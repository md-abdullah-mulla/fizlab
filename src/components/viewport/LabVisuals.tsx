import { engine } from '@/engine/SimulationEngine'
import { twinEngine } from '@/engine/twin'
import { useUIStore } from '@/store/uiStore'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { rad } from '@/engine/physics/rk4'

export function LabVisuals() {
  const kind = engine.scene.meta.id
  const ghostOn = useUIStore((s) => s.ghostOn)
  const twinOn = useUIStore((s) => s.twinOn)
  return (
    <>
      {kind === 'wave' && <WaveString />}
      {kind === 'atwood' && <AtwoodRopes />}
      {kind === 'refraction' && (
        <>
          <RefractionMedia />
          <RefractionRays />
        </>
      )}
      {kind === 'bohr' && <BohrRings />}
      {kind === 'buoyancy' && <Water />}
      {kind === 'circular' && <OrbitRing />}
      {kind === 'circuit' && <CircuitKit />}
      {kind === 'photoelectric' && <PhotoBeam />}
      {kind === 'orbit' && <StarGlow />}
      {ghostOn && kind === 'projectile' && <GhostParabola />}
      {twinOn && <TwinGhost />}
    </>
  )
}

function WaveString() {
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(121 * 3), 3))
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#3ee0c5' }))
  }, [])
  useFrame(() => {
    const L = engine.params.L ?? 6
    const A = engine.params.A ?? 0.55
    const n = Math.max(1, Math.round(engine.params.n ?? 2))
    const f = engine.params.f ?? 0.7
    const t = engine.time
    const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i <= 120; i++) {
      const x = (i / 120) * L
      const y = 2 * A * Math.sin((n * Math.PI * x) / L) * Math.cos(2 * Math.PI * f * t)
      attr.setXYZ(i, x, 0.9 + y, 0)
    }
    attr.needsUpdate = true
  })
  return <primitive object={line} />
}

function AtwoodRopes() {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const m1 = engine.getBodies().find((x) => x.id === 'm1')
    const m2 = engine.getBodies().find((x) => x.id === 'm2')
    const pul = engine.getBodies().find((x) => x.id === 'pulley')
    if (!m1 || !m2 || !pul || !a.current || !b.current) return
    placeRope(a.current, [-0.35, pul.position[1], 0], m1.renderPosition)
    placeRope(b.current, [0.35, pul.position[1], 0], m2.renderPosition)
  })
  return (
    <>
      <mesh ref={a}>
        <cylinderGeometry args={[0.015, 0.015, 1, 6]} />
        <meshStandardMaterial color="#c5ccd8" />
      </mesh>
      <mesh ref={b}>
        <cylinderGeometry args={[0.015, 0.015, 1, 6]} />
        <meshStandardMaterial color="#c5ccd8" />
      </mesh>
    </>
  )
}

function placeRope(mesh: THREE.Mesh, from: number[], to: number[]) {
  const A = new THREE.Vector3(from[0], from[1], from[2])
  const B = new THREE.Vector3(to[0], to[1], to[2])
  const mid = A.clone().add(B).multiplyScalar(0.5)
  const len = Math.max(0.05, A.distanceTo(B))
  mesh.position.copy(mid)
  mesh.scale.set(1, len, 1)
  const dir = B.clone().sub(A)
  if (dir.lengthSq() < 1e-10) return
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
}

function RefractionRays() {
  const inc = useMemo(() => new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffb020' })), [])
  const out = useMemo(() => new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#3ee0c5' })), [])
  useFrame(() => {
    const th1 = rad(engine.params.theta ?? 40)
    const n1 = engine.params.n1 ?? 1.5
    const n2 = engine.params.n2 ?? 1
    const s = (n1 / n2) * Math.sin(th1)
    const tir = Math.abs(s) > 1
    const th2 = tir ? th1 : Math.asin(Math.min(1, Math.max(-1, s)))
    const L = 3.2
    setSeg(inc, [0, 0.02, 0], [-L * Math.sin(th1), L * Math.cos(th1), 0])
    if (tir) setSeg(out, [0, 0.02, 0], [L * Math.sin(th1), L * Math.cos(th1), 0])
    else setSeg(out, [0, 0.02, 0], [L * Math.sin(th2), -L * Math.cos(th2), 0])
  })
  return (
    <>
      <primitive object={inc} />
      <primitive object={out} />
    </>
  )
}

function setSeg(line: THREE.Line, a: number[], b: number[]) {
  line.geometry.setFromPoints([new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(b[0], b[1], b[2])])
}

function RefractionMedia() {
  return (
    <>
      <mesh position={[0, -2.05, 0]}>
        <boxGeometry args={[8, 4, 4.2]} />
        <meshStandardMaterial color="#16324f" transparent opacity={0.42} />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <boxGeometry args={[8, 4, 4.2]} />
        <meshStandardMaterial color="#8ec8ff" transparent opacity={0.07} />
      </mesh>
    </>
  )
}

function CircuitKit() {
  const light = useRef<THREE.PointLight>(null)
  useFrame(() => {
    const I = Math.abs(engine.getDerived().I ?? 0)
    if (light.current) light.current.intensity = Math.min(5, 0.3 + I * 2.2)
  })
  return (
    <>
      <pointLight ref={light} position={[1.6, 0.55, 0]} color="#ffb020" intensity={1.2} distance={7} />
      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[3.2, 0.035, 0.035]} />
        <meshStandardMaterial color="#c5ccd8" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[3.2, 0.035, 0.035]} />
        <meshStandardMaterial color="#c5ccd8" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[-1.6, 0.55, 0]}>
        <boxGeometry args={[0.035, 0.74, 0.035]} />
        <meshStandardMaterial color="#c5ccd8" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[1.6, 0.35, 0]}>
        <boxGeometry args={[0.035, 0.34, 0.035]} />
        <meshStandardMaterial color="#c5ccd8" metalness={0.55} roughness={0.3} />
      </mesh>
    </>
  )
}

function PhotoBeam() {
  const line = useMemo(
    () => new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffb020' })),
    [],
  )
  useFrame(() => {
    const emitting = (engine.getDerived().emitting ?? 0) > 0
    const mat = line.material as THREE.LineBasicMaterial
    mat.color.set(emitting ? '#ffb020' : '#5c6478')
    setSeg(line, [-2.4, 2.4, 0], [0, 0.22, 0])
  })
  return <primitive object={line} />
}

function StarGlow() {
  return <pointLight position={[0, 0.4, 0]} color="#ffb020" intensity={2.4} distance={10} />
}

function BohrRings() {
  const n = Math.max(1, Math.round(engine.params.n ?? 2))
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const r = (i + 1) * (i + 1) * 0.35
        return (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
            <torusGeometry args={[r, 0.012, 8, 48]} />
            <meshBasicMaterial color={i + 1 === n ? '#6aa8ff' : '#2a3348'} />
          </mesh>
        )
      })}
    </group>
  )
}

function Water() {
  return (
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[3.2, 1.1, 2.2]} />
      <meshStandardMaterial color="#1d4e89" transparent opacity={0.35} />
    </mesh>
  )
}

function OrbitRing() {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const r = Math.max(0.3, engine.params.r ?? 2.2)
    if (mesh.current) mesh.current.scale.set(r, r, r)
  })
  return (
    <mesh ref={mesh} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.18, 0]}>
      <torusGeometry args={[1, 0.012, 8, 64]} />
      <meshBasicMaterial color="#2a4a44" />
    </mesh>
  )
}

function GhostParabola() {
  const line = useMemo(
    () => new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: 0.25, gapSize: 0.12 })),
    [],
  )
  useFrame(() => {
    const u = engine.params.u ?? 20
    const th = rad(engine.params.theta ?? 45)
    const g = engine.params.g ?? 9.8
    const pts: THREE.Vector3[] = []
    const T = (2 * u * Math.sin(th)) / g
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * T
      const x = u * Math.cos(th) * t
      const y = u * Math.sin(th) * t - 0.5 * g * t * t
      pts.push(new THREE.Vector3(x, Math.max(0, y) + 0.18, 0))
    }
    line.geometry.setFromPoints(pts)
    line.computeLineDistances()
  })
  return <primitive object={line} />
}

function TwinGhost() {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const b = twinEngine.getBodies().find((x) => x.type === 'sphere') ?? twinEngine.getBodies()[0]
    if (!b || !mesh.current) return
    mesh.current.position.set(...b.renderPosition)
    mesh.current.visible = true
  })
  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[0.16, 16, 12]} />
      <meshStandardMaterial color="#c084fc" transparent opacity={0.45} />
    </mesh>
  )
}
