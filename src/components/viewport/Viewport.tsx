import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import { engine } from '@/engine/SimulationEngine'
import { useSimStore } from '@/store/simStore'
import { useUIStore } from '@/store/uiStore'
import { fmt, fmtTime } from '@/lib/format'
import { useT } from '@/hooks/useT'
import { SPRING_WALL_X } from '@/engine/scenes/springMass'
import { getPivotY } from '@/engine/scenes/pendulum'
import { INCLINE_LEN } from '@/engine/scenes/inclinedPlane'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BodyState, Vec3 } from '@/types/scene'
import { PresentationOverlay } from '@/components/presentation/PresentationMode'
import { LabVisuals } from '@/components/viewport/LabVisuals'
import { syncTwin, twinEngine } from '@/engine/twin'

export function Viewport() {
  const t = useT()
  const perf = useUIStore((s) => s.perfMode)
  const locale = useUIStore((s) => s.locale)
  const time = useSimStore((s) => s.time)
  const derived = useSimStore((s) => s.derived)
  const fps = useSimStore((s) => s.fps)
  useSimStore((s) => s.rev)
  const kind = engine.scene.meta.id
  const cam = engine.scene.camera
  const meta = engine.scene.meta
  const hudBits = [`t ${fmtTime(time)}`, `${fmt(fps, 0)} FPS`]
  if (derived.T != null) hudBits.push(`T ${fmt(derived.T, 2)} s`)
  if (derived.R != null) hudBits.push(`R ${fmt(derived.R, 2)}`)
  if (derived.F != null) hudBits.push(`F ${fmt(derived.F)} N`)
  if (derived.I != null) hudBits.push(`I ${fmt(derived.I)} A`)
  if (derived.KE != null) hudBits.push(`KE ${fmt(derived.KE)} eV`)
  if (derived.E != null && kind === 'bohr') hudBits.push(`E ${fmt(derived.E)} eV`)
  if (derived.theta2 != null) hudBits.push(`θ₂ ${fmt(derived.theta2, 1)}°`)
  if (derived.lambda != null) hudBits.push(`λ ${fmt(derived.lambda, 2)} m`)
  if (derived.tir === 1) hudBits.push('TIR')
  if (derived.emitting === 0) hudBits.push(locale === 'bn' ? 'কাটঅফের নিচে' : 'below cutoff')

  return (
    <div className="viewport">
      <Canvas
        shadows={!perf}
        dpr={perf ? [1, 1] : [1, 1.5]}
        gl={{ antialias: !perf, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
        camera={{ position: cam.position, fov: 45, near: 0.1, far: 200 }}
        onPointerMissed={() => useUIStore.getState().setSelectedId(null)}
      >
        <color attach="background" args={['#07090f']} />
        <fog attach="fog" args={['#07090f', 18, 55]} />
        <hemisphereLight args={['#9eb6ff', '#1a1810', 0.55]} />
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[8, 14, 6]}
          intensity={1.15}
          castShadow={!perf}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <SimLoop />
        <Grid
          infiniteGrid
          fadeDistance={40}
          fadeStrength={4}
          cellSize={0.5}
          sectionSize={2}
          sectionColor="#1e6f64"
          cellColor="#1a2233"
          position={[0, 0.001, 0]}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <planeGeometry args={[80, 80]} />
          <meshStandardMaterial color="#0c1018" roughness={1} metalness={0} />
        </mesh>
        <SceneExtras key={kind} />
        <LabVisuals key={`${kind}-lab`} />
        <Bodies key={`${kind}-bodies`} />
        <Traces />
        <Vectors />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
        <CameraRig sceneId={kind} />
      </Canvas>
      <div className="vp-hud">
        <div className="hud-pill hud-scene">
          {locale === 'bn' ? meta.nameBn : meta.name}
          <small>{meta.curriculum}</small>
        </div>
        <div className="hud-pill">{hudBits.join(' · ')}</div>
        <div className="hud-pill legend">
          <span>
            <i className="sw" style={{ background: '#5cff8d' }} /> {t('vector.velocity')}
          </span>
          <span>
            <i className="sw" style={{ background: '#6aa8ff' }} /> {t('vector.acceleration')}
          </span>
          <span>
            <i className="sw" style={{ background: '#ff4d6d' }} /> {t('vector.force')}
          </span>
        </div>
      </div>
      <PresentationOverlay />
    </div>
  )
}

function SimLoop() {
  const lastPub = useRef(0)
  const frames = useRef(0)
  const lastFps = useRef(performance.now())
  useFrame((_, dt) => {
    engine.tick(dt)
    const ui = useUIStore.getState()
    if (ui.twinOn) {
      if (twinEngine.scene.meta.id !== engine.scene.meta.id) syncTwin(engine.scene.meta.id, engine.params)
      twinEngine.playing = engine.playing
      twinEngine.speed = engine.speed
      if (engine.time < 1e-6 && twinEngine.time > 1e-6) twinEngine.reset(false)
      twinEngine.tick(dt)
    }
    frames.current++
    const now = performance.now()
    if (now - lastFps.current > 500) {
      const fps = (frames.current * 1000) / (now - lastFps.current)
      frames.current = 0
      lastFps.current = now
      if (now - lastPub.current > 40) {
        lastPub.current = now
        useSimStore.getState().publishRuntime({
          time: engine.time,
          playing: engine.playing,
          speed: engine.speed,
          energy: engine.getEnergy(),
          derived: engine.getDerived(),
          fps,
        })
      }
    } else if (now - lastPub.current > 50) {
      lastPub.current = now
      useSimStore.getState().publishRuntime({
        time: engine.time,
        playing: engine.playing,
        energy: engine.getEnergy(),
        derived: engine.getDerived(),
      })
    }
  })
  return null
}

function CameraRig({ sceneId }: { sceneId: string }) {
  const { camera, controls } = useThree()
  const fitNonce = useUIStore((s) => s.fitNonce)
  const orbit = controls as unknown as { target: THREE.Vector3; update: () => void } | undefined

  useEffect(() => {
    const cam = engine.scene.camera
    camera.position.set(...cam.position)
    camera.lookAt(...cam.target)
    if (orbit?.target) {
      orbit.target.set(...cam.target)
      orbit.update()
    }
  }, [camera, orbit, sceneId])

  useEffect(() => {
    if (fitNonce === 0) return
    const box = new THREE.Box3()
    for (const b of engine.getBodies()) {
      box.expandByPoint(new THREE.Vector3(...b.position))
    }
    if (box.isEmpty()) return
    const center = new THREE.Vector3()
    const size = new THREE.Vector3()
    box.getCenter(center)
    box.getSize(size)
    const radius = Math.max(size.length(), 2)
    const dir = camera.position.clone().sub(center)
    if (dir.lengthSq() < 1e-6) dir.set(1, 0.45, 1)
    dir.normalize()
    camera.position.copy(center).addScaledVector(dir, radius * 2.4)
    camera.lookAt(center)
    if (orbit?.target) {
      orbit.target.copy(center)
      orbit.update()
    }
  }, [camera, orbit, fitNonce])

  return null
}

function Bodies() {
  const group = useRef<THREE.Group>(null)
  const selected = useUIStore((s) => s.selectedId)
  useFrame(() => {
    const g = group.current
    if (!g) return
    const bodies = engine.getBodies()
    for (let i = 0; i < g.children.length; i++) {
      const child = g.children[i]
      const b = bodies[i]
      if (!child || !b) continue
      const p = b.renderPosition
      child.position.set(p[0], p[1], p[2])
      child.rotation.set(b.rotation[0], b.rotation[1], b.rotation[2])
    }
  })
  const snapshot = engine.getBodies()
  return (
    <group ref={group}>
      {snapshot.map((b) => (
        <BodyMesh key={b.id} body={b} selected={selected === b.id} />
      ))}
    </group>
  )
}

function BodyMesh({ body, selected }: { body: BodyState; selected: boolean }) {
  const onClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    useUIStore.getState().setSelectedId(body.id)
  }
  const color = selected ? '#ffffff' : body.color
  if (body.type === 'sphere' || body.type === 'anchor') {
    return (
      <mesh castShadow onClick={onClick}>
        <sphereGeometry args={[body.radius ?? 0.2, 32, 24]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
      </mesh>
    )
  }
  if (body.type === 'cylinder') {
    const r = body.radius ?? 0.2
    const h = body.size?.[1] ?? 0.3
    return (
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]} onClick={onClick}>
        <cylinderGeometry args={[r, r, h, 24]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
      </mesh>
    )
  }
  const size = body.size ?? [0.5, 0.5, 0.5]
  return (
    <mesh castShadow onClick={onClick}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.08} />
    </mesh>
  )
}

function Traces() {
  const on = useUIStore((s) => s.tracesOn)
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(1800 * 3), 3))
    g.setDrawRange(0, 0)
    const m = new THREE.LineBasicMaterial({ color: '#3ee0c5', transparent: true, opacity: 0.85 })
    return new THREE.Line(g, m)
  }, [])
  useFrame(() => {
    const geom = line.geometry
    const attr = geom.getAttribute('position') as THREE.BufferAttribute
    const pts = engine.traces
    if (!on || pts.length < 2) {
      line.visible = false
      return
    }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]!
      attr.setXYZ(i, p[0], p[1], p[2])
    }
    attr.needsUpdate = true
    geom.setDrawRange(0, pts.length)
    line.visible = true
  })
  return <primitive object={line} />
}

function Vectors() {
  const on = useUIStore((s) => s.vectorsOn)
  if (!on) return null
  return <LiveArrows />
}

function LiveArrows() {
  const group = useRef<THREE.Group>(null)
  const helpers = useRef<THREE.ArrowHelper[]>([])
  useFrame(() => {
    if (!useUIStore.getState().vectorsOn) {
      for (const h of helpers.current) h.visible = false
      return
    }
    const sets = engine.getVectors()
    const needed: { origin: Vec3; dir: Vec3; color: number; len: number }[] = []
    const velScale = 0.22
    const accScale = 0.18
    const fScale = 0.08
    for (const s of sets) {
      const vlen = Math.hypot(...s.velocity)
      if (vlen > 0.05) needed.push({ origin: s.origin, dir: s.velocity, color: 0x5cff8d, len: Math.min(3, vlen * velScale) })
      const alen = Math.hypot(...s.acceleration)
      if (alen > 0.05) needed.push({ origin: s.origin, dir: s.acceleration, color: 0x6aa8ff, len: Math.min(3, alen * accScale) })
      for (const f of s.forces) {
        const fl = Math.hypot(...f.vec)
        if (fl > 0.05) needed.push({ origin: s.origin, dir: f.vec, color: new THREE.Color(f.color).getHex(), len: Math.min(3, fl * fScale) })
      }
    }
    while (helpers.current.length < needed.length) {
      const h = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0xffffff, 0.18, 0.1)
      helpers.current.push(h)
      group.current?.add(h)
    }
    for (let i = 0; i < helpers.current.length; i++) {
      const h = helpers.current[i]!
      const n = needed[i]
      if (!n) {
        h.visible = false
        continue
      }
      h.visible = true
      const dir = new THREE.Vector3(...n.dir)
      if (dir.lengthSq() < 1e-8) {
        h.visible = false
        continue
      }
      dir.normalize()
      h.position.set(...n.origin)
      h.setDirection(dir)
      h.setLength(Math.max(0.2, n.len), 0.16, 0.09)
      h.setColor(n.color)
    }
  })
  return <group ref={group} />
}

function SceneExtras() {
  const kind = engine.scene.meta.id
  if (kind === 'pendulum') return <PendulumRope />
  if (kind === 'springMass') return <SpringVisual />
  if (kind === 'inclinedPlane') return <Wedge />
  if (kind === 'projectile') return <Cannon />
  if (kind === 'collision') return <Track />
  return null
}

function PendulumRope() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const bob = engine.getBodies().find((b) => b.id === 'bob')
    if (!bob || !ref.current) return
    const L = engine.params.L ?? 2.5
    const a = new THREE.Vector3(0, getPivotY(L), 0)
    const b = new THREE.Vector3(...bob.renderPosition)
    const mid = a.clone().add(b).multiplyScalar(0.5)
    const len = a.distanceTo(b)
    ref.current.position.copy(mid)
    ref.current.scale.set(1, Math.max(len, 0.05), 1)
    const dir = b.clone().sub(a)
    if (dir.lengthSq() < 1e-10) return
    const n = dir.normalize()
    const up = new THREE.Vector3(0, 1, 0)
    if (n.y < -0.999) ref.current.quaternion.set(1, 0, 0, 0)
    else ref.current.quaternion.setFromUnitVectors(up, n)
  })
  return (
    <mesh ref={ref}>
      <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
      <meshStandardMaterial color="#c5ccd8" metalness={0.4} roughness={0.3} />
    </mesh>
  )
}

function SpringVisual() {
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(241 * 3), 3))
    const m = new THREE.LineBasicMaterial({ color: '#8be9d0' })
    return new THREE.Line(g, m)
  }, [])
  useFrame(() => {
    const mass = engine.getBodies().find((b) => b.id === 'mass')
    if (!mass) return
    const x1 = SPRING_WALL_X
    const x2 = mass.renderPosition[0] - 0.28
    const length = Math.max(0.2, x2 - x1)
    const coils = 12
    const n = 240
    const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const y = 0.45 + 0.16 * Math.sin(t * coils * Math.PI * 2)
      const z = 0.16 * Math.cos(t * coils * Math.PI * 2)
      const x = x1 + t * length
      attr.setXYZ(i, x, i === 0 || i === n ? 0.45 : y, i === 0 || i === n ? 0 : z)
    }
    attr.needsUpdate = true
  })
  return <primitive object={line} />
}

function Wedge() {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const theta = ((engine.params.theta ?? 30) * Math.PI) / 180
    if (!mesh.current) return
    const L = INCLINE_LEN
    const cx = (L * Math.cos(theta)) / 2
    const cy = (L * Math.sin(theta)) / 2
    mesh.current.position.set(cx, cy, 0)
    mesh.current.rotation.set(0, 0, -theta)
  })
  return (
    <mesh ref={mesh} receiveShadow>
      <boxGeometry args={[INCLINE_LEN, 0.12, 2.2]} />
      <meshStandardMaterial color="#243044" roughness={0.8} />
    </mesh>
  )
}

function Cannon() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const theta = ((engine.params.theta ?? 45) * Math.PI) / 180
    if (!ref.current) return
    ref.current.rotation.z = theta
  })
  return (
    <mesh ref={ref} position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 4]}>
      <cylinderGeometry args={[0.12, 0.16, 0.9, 12]} />
      <meshStandardMaterial color="#4a5568" metalness={0.5} roughness={0.3} />
    </mesh>
  )
}

function Track() {
  return (
    <mesh position={[0, 0.08, 0]} receiveShadow>
      <boxGeometry args={[14, 0.12, 1.4]} />
      <meshStandardMaterial color="#1c2433" />
    </mesh>
  )
}
