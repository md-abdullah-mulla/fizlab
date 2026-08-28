import {
  FIXED_DT,
  GRAPH_CAPACITY,
  MAX_STEPS_PER_FRAME,
  TIMELINE_STRIDE,
  TRACE_CAPACITY,
  type BodyState,
  type EnergyState,
  type FormulaParseResult,
  type QuizQuestion,
  type Readout,
  type SceneDocument,
  type SceneKind,
  type TimelineSnapshot,
  type VectorSet,
  type Vec3,
} from '@/types/scene'
import { GraphBuffer } from '@/engine/physics/graphBuffer'
import { cloneBag, type SimBag } from '@/engine/physics/types'
import { defaultSlider, isInitialParam } from '@/engine/math/bindings'
import { parseFormula, evaluateParsed } from '@/engine/math/formula'
import { generateQuiz } from '@/engine/quiz/generate'
import { cloneScene, defaultParams, SIMULATORS } from '@/engine/scenes/catalog'
import { UndoStack } from '@/engine/history'

export interface EngineFrame {
  time: number
  bodies: BodyState[]
  energy: EnergyState
  vectors: VectorSet[]
  derived: Record<string, number>
  traces: Vec3[]
  landed: boolean
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function lerpVec(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

export class SimulationEngine {
  readonly dt = FIXED_DT
  scene: SceneDocument
  params: Record<string, number>
  bag: SimBag
  time = 0
  playing = false
  speed = 1
  accumulator = 0
  graph: GraphBuffer
  timeline: TimelineSnapshot[] = []
  traces: Vec3[] = []
  lastBodies: BodyState[] = []
  currBodies: BodyState[] = []
  formula: FormulaParseResult | null = null
  formulaValue: number | null = null
  readonly undo = new UndoStack()
  private stepCount = 0
  private listeners = new Set<() => void>()

  constructor(kind: SceneKind = 'projectile') {
    this.scene = cloneScene(kind)
    this.params = defaultParams(this.scene)
    this.bag = SIMULATORS[kind].init(this.params)
    this.graph = new GraphBuffer(['x', 'y', 'v', 'a', 'ke', 'pe', 'energy'], GRAPH_CAPACITY)
    this.currBodies = this.sim().bodies(this.bag, this.params)
    this.lastBodies = this.currBodies.map((b) => ({ ...b, position: [...b.position] as Vec3 }))
    this.applyPrimaryFormula()
  }

  onChange(fn: () => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit() {
    for (const fn of this.listeners) fn()
  }

  private sim() {
    return SIMULATORS[this.scene.meta.id]
  }

  snapshotParams(): string {
    return JSON.stringify({ id: this.scene.meta.id, params: this.params, formula: this.formula?.raw ?? null })
  }

  private restoreParams(json: string) {
    const data = JSON.parse(json) as { id: SceneKind; params: Record<string, number>; formula: string | null }
    if (data.id !== this.scene.meta.id) this.loadKind(data.id, false)
    this.params = { ...data.params }
    if (data.formula) this.setFormula(data.formula, false)
    this.reset(false)
  }

  loadKind(kind: SceneKind, recordUndo = true) {
    const before = this.snapshotParams()
    this.scene = cloneScene(kind)
    this.params = defaultParams(this.scene)
    this.reset(false)
    this.applyPrimaryFormula()
    if (recordUndo) this.undo.push(`Load ${this.scene.meta.name}`, before, this.snapshotParams())
    this.emit()
  }

  loadDocument(doc: SceneDocument, recordUndo = true) {
    const before = this.snapshotParams()
    this.scene = structuredClone(doc)
    this.params = defaultParams(this.scene)
    this.reset(false)
    this.applyPrimaryFormula()
    if (recordUndo) this.undo.push('Load scene', before, this.snapshotParams())
    this.emit()
  }

  applyPrimaryFormula() {
    const f = this.scene.formulas[0]
    if (f) this.setFormula(f.raw, false)
  }

  setParam(name: string, value: number, recordUndo = false) {
    const slider = this.scene.sliders.find((s) => s.var === name)
    const min = slider?.min ?? -1e6
    const max = slider?.max ?? 1e6
    const clamped = Math.min(max, Math.max(min, value))
    const before = recordUndo ? this.snapshotParams() : ''
    this.params = { ...this.params, [name]: clamped }
    if (isInitialParam(this.scene.meta.id, name)) {
      this.reset(false)
    } else {
      this.refreshBodies()
    }
    this.recomputeFormula()
    if (recordUndo) this.undo.push(`Set ${name}`, before, this.snapshotParams())
    this.emit()
  }

  addUnknownSlider(name: string) {
    if (this.scene.sliders.some((s) => s.var === name)) return
    const def = defaultSlider(name)
    this.scene = { ...this.scene, sliders: [...this.scene.sliders, def] }
    this.params = { ...this.params, [name]: def.value }
    this.emit()
  }

  setFormula(raw: string, recordUndo = true): FormulaParseResult {
    const before = recordUndo ? this.snapshotParams() : ''
    const parsed = parseFormula(raw)
    this.formula = parsed
    if (parsed.ok) {
      for (const u of parsed.unknown) this.addUnknownSlider(u)
      this.recomputeFormula()
    } else {
      this.formulaValue = null
    }
    if (recordUndo) this.undo.push('Formula', before, this.snapshotParams())
    this.emit()
    return parsed
  }

  recomputeFormula() {
    if (!this.formula?.ok) {
      this.formulaValue = null
      return
    }
    const derived = this.sim().derived(this.bag, this.params)
    // Sliders store angles in degrees; math.js sin/cos expect radians.
    // Never treat derived.theta (often already in degrees) as radians.
    const thetaDeg = this.params.theta ?? 0
    const thetaRad = (thetaDeg * Math.PI) / 180
    const scope: Record<string, number> = {
      ...this.params,
      ...derived,
      t: this.time,
      pi: Math.PI,
      thetaDeg,
      theta: thetaRad,
    }
    if (typeof derived.theta2 === 'number') {
      scope.theta2 = (derived.theta2 * Math.PI) / 180
    }
    try {
      this.formulaValue = evaluateParsed(this.formula, scope)
      if (this.formula.lhs) {
        derived[this.formula.lhs] = this.formulaValue
      }
    } catch {
      this.formulaValue = null
    }
  }

  play() {
    this.playing = true
    this.emit()
  }
  pause() {
    this.playing = false
    this.emit()
  }
  toggle() {
    this.playing = !this.playing
    this.emit()
  }

  setSpeed(speed: number) {
    this.speed = Math.min(4, Math.max(0.1, speed))
    this.emit()
  }

  reset(emit = true) {
    this.time = 0
    this.accumulator = 0
    this.stepCount = 0
    this.bag = this.sim().init(this.params)
    this.graph.clear()
    this.timeline = []
    this.traces = []
    this.currBodies = this.sim().bodies(this.bag, this.params)
    this.lastBodies = this.currBodies.map((b) => ({
      ...b,
      position: [...b.position] as Vec3,
      prevPosition: [...b.position] as Vec3,
      renderPosition: [...b.position] as Vec3,
    }))
    this.recomputeFormula()
    this.pushGraph()
    if (emit) this.emit()
  }

  stepOnce() {
    this.physicsStep()
    this.syncBodies(1)
    this.emit()
  }

  tick(realDt: number) {
    if (!this.playing) {
      this.syncBodies(1)
      return
    }
    const clamped = Math.min(Math.max(realDt, 0), 0.1) * this.speed
    this.accumulator += clamped
    let steps = 0
    while (this.accumulator >= this.dt && steps < MAX_STEPS_PER_FRAME) {
      this.physicsStep()
      this.accumulator -= this.dt
      steps++
    }
    const alpha = this.dt > 0 ? this.accumulator / this.dt : 0
    this.syncBodies(alpha)
  }

  private physicsStep() {
    this.lastBodies = this.currBodies.map((b) => ({
      ...b,
      position: [...b.position] as Vec3,
    }))
    this.sim().step(this.bag, this.params, this.dt)
    this.time += this.dt
    this.stepCount++
    this.currBodies = this.sim().bodies(this.bag, this.params)
    this.pushGraph()
    this.pushTrace()
    if (this.stepCount % TIMELINE_STRIDE === 0) {
      this.timeline.push({
        t: this.time,
        scalars: { ...this.bag.scalars },
        flags: { ...this.bag.flags },
      })
      if (this.timeline.length > 1800) this.timeline.shift()
    }
    this.recomputeFormula()
  }

  private pushGraph() {
    const values = this.sim().graphValues(this.bag, this.params)
    this.graph.push(this.time, values)
  }

  private pushTrace() {
    const main = this.currBodies.find((b) => b.type === 'sphere') ?? this.currBodies[0]
    if (!main) return
    this.traces.push([...main.position] as Vec3)
    if (this.traces.length > TRACE_CAPACITY) this.traces.shift()
  }

  private syncBodies(alpha: number) {
    const a = Math.min(1, Math.max(0, alpha))
    this.currBodies = this.currBodies.map((b, i) => {
      const prev = this.lastBodies[i]
      const pos = prev ? lerpVec(prev.position, b.position, a) : b.position
      return { ...b, prevPosition: prev?.position ?? b.position, renderPosition: pos }
    })
  }

  restoreTime(t: number) {
    if (this.timeline.length === 0) return
    let best = this.timeline[0]!
    let bestD = Math.abs(best.t - t)
    for (const s of this.timeline) {
      const d = Math.abs(s.t - t)
      if (d < bestD) {
        best = s
        bestD = d
      }
    }
    this.bag = { scalars: { ...best.scalars }, flags: { ...best.flags } }
    this.time = best.t
    this.playing = false
    this.refreshBodies()
    this.recomputeFormula()
    this.emit()
  }

  private refreshBodies() {
    this.currBodies = this.sim().bodies(this.bag, this.params)
    this.lastBodies = this.currBodies.map((b) => ({
      ...b,
      position: [...b.position] as Vec3,
      prevPosition: [...b.position] as Vec3,
      renderPosition: [...b.position] as Vec3,
    }))
  }

  getBodies(): BodyState[] {
    return this.currBodies
  }

  getEnergy(): EnergyState {
    return this.sim().energy(this.bag, this.params)
  }

  getVectors(): VectorSet[] {
    return this.sim().vectors(this.bag, this.params)
  }

  getDerived(): Record<string, number> {
    const d = this.sim().derived(this.bag, this.params)
    if (this.formula?.lhs && this.formulaValue != null) d[this.formula.lhs] = this.formulaValue
    d.t = this.time
    return d
  }

  getReadout(): Readout {
    return {
      time: this.time,
      values: this.getDerived(),
      energy: this.getEnergy(),
      playing: this.playing,
      landed: !!this.bag.flags.landed || !!this.bag.flags.finished,
    }
  }

  getQuiz(): QuizQuestion[] {
    return generateQuiz(this.scene.meta.id, this.params)
  }

  exportCsv(): string {
    return this.graph.toCsv()
  }

  toJSON(): SceneDocument {
    const doc = structuredClone(this.scene)
    doc.sliders = doc.sliders.map((s) => ({ ...s, value: this.params[s.var] ?? s.value }))
    return doc
  }

  doUndo() {
    const e = this.undo.undo()
    if (!e) return
    this.restoreParams(e.before)
    this.emit()
  }

  doRedo() {
    const e = this.undo.redo()
    if (!e) return
    this.restoreParams(e.after)
    this.emit()
  }

  /** Run N physics steps synchronously — for tests. */
  stepN(n: number) {
    for (let i = 0; i < n; i++) this.physicsStep()
    this.syncBodies(1)
  }

  cloneBag(): SimBag {
    return cloneBag(this.bag)
  }
}

export const engine = new SimulationEngine('projectile')
