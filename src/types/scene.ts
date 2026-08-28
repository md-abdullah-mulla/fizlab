export type Vec3 = [number, number, number]

export type SceneKind =
  | 'projectile'
  | 'pendulum'
  | 'springMass'
  | 'inclinedPlane'
  | 'collision'
  | 'freeFall'
  | 'atwood'
  | 'vectorAdd'
  | 'circular'
  | 'orbit'
  | 'wave'
  | 'coulomb'
  | 'circuit'
  | 'refraction'
  | 'photoelectric'
  | 'bohr'
  | 'buoyancy'

export type ObjectType = 'sphere' | 'box' | 'cylinder' | 'anchor' | 'plane' | 'wedge'

export interface SceneObject {
  id: string
  type: ObjectType
  position: Vec3
  rotation: Vec3
  velocity: Vec3
  mass: number
  color: string
  radius?: number
  size?: Vec3
  restitution?: number
  friction?: number
  locked?: boolean
  label?: string
  labelBn?: string
}

export interface Constraint {
  type: 'rope' | 'spring' | 'hinge' | 'slider'
  a: string
  b: string
  length?: number
  restLength?: number
  stiffness?: number
  var?: string
}

export interface Force {
  type: 'gravity' | 'drag' | 'custom'
  value: Vec3
  var?: string
}

export interface FormulaDef {
  id: string
  raw: string
  latex: string
  bindings: Record<string, string>
  description?: string
  descriptionBn?: string
}

export interface SliderDef {
  var: string
  min: number
  max: number
  value: number
  step: number
  unit: string
  label: string
  labelBn: string
  precision?: number
}

export interface CameraState {
  position: Vec3
  target: Vec3
}

export interface SceneMeta {
  id: SceneKind
  name: string
  nameBn: string
  topic: string
  topicBn: string
  curriculum: string
  description: string
  descriptionBn: string
}

export interface GraphSeriesDef {
  id: string
  label: string
  labelBn: string
  color: string
  unit: string
}

export interface SceneDocument {
  version: 1
  meta: SceneMeta
  objects: SceneObject[]
  constraints: Constraint[]
  forces: Force[]
  formulas: FormulaDef[]
  sliders: SliderDef[]
  camera: CameraState
  graphSeries: GraphSeriesDef[]
}

export interface BodyState {
  id: string
  position: Vec3
  prevPosition: Vec3
  renderPosition: Vec3
  velocity: Vec3
  acceleration: Vec3
  rotation: Vec3
  radius?: number
  size?: Vec3
  color: string
  type: ObjectType
  mass: number
}

export interface EnergyState {
  ke: number
  pe: number
  elastic: number
  dissipated: number
  total: number
}

export interface ForceVector {
  name: string
  nameBn: string
  color: string
  vec: Vec3
}

export interface VectorSet {
  origin: Vec3
  velocity: Vec3
  acceleration: Vec3
  forces: ForceVector[]
}

export interface Readout {
  time: number
  values: Record<string, number>
  energy: EnergyState
  playing: boolean
  landed: boolean
}

export interface FormulaParseResult {
  ok: boolean
  raw: string
  expr: string
  lhs: string | null
  rhs: string | null
  variables: string[]
  independent: string[]
  derived: string[]
  unknown: string[]
  value: number | null
  error: string | null
  latex: string
  suggestedScene: SceneKind | null
}

export interface QuizQuestion {
  id: string
  prompt: string
  promptBn: string
  options: string[]
  optionsBn: string[]
  answerIndex: number
  explanation: string
  explanationBn: string
}

export interface TimelineSnapshot {
  t: number
  scalars: Record<string, number>
  flags: Record<string, boolean>
}

export type Locale = 'en' | 'bn'
export type Theme = 'dark' | 'light'
export type FormulaMode = 'text' | 'latex' | 'preset'
export type WorkspaceId = 'lecture' | 'editing' | 'analysis'

export const FIXED_DT = 1 / 60
export const MAX_STEPS_PER_FRAME = 8
export const TIMELINE_STRIDE = 2
export const GRAPH_CAPACITY = 2400
export const TRACE_CAPACITY = 1800
