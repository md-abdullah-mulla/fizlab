import type { SceneDocument, SceneKind } from '@/types/scene'
import { collisionSim } from './collision'
import { inclinedPlaneSim } from './inclinedPlane'
import { pendulumSim } from './pendulum'
import { projectileSim } from './projectile'
import { springMassSim } from './springMass'
import { EXTRA_ORDER, EXTRA_SCENES, EXTRA_SIMULATORS } from './extras'
import type { SceneSimulator } from '@/engine/physics/types'

export const SIMULATORS = {
  projectile: projectileSim,
  pendulum: pendulumSim,
  springMass: springMassSim,
  inclinedPlane: inclinedPlaneSim,
  collision: collisionSim,
  ...EXTRA_SIMULATORS,
} as Record<SceneKind, SceneSimulator>

export const PRESET_SCENES = {
  projectile: {
    version: 1,
    meta: {
      id: 'projectile',
      name: 'Projectile Motion',
      nameBn: 'প্রক্ষেপণ গতি',
      topic: 'Kinematics in 2D',
      topicBn: 'দ্বিমাত্রিক গতিবিদ্যা',
      curriculum: 'HSC-1, Ch-3 · O-Level: Motion',
      description: 'Launch a ball. Range, hang time and max height follow the kinematic formulas — live.',
      descriptionBn: 'একটি বল নিক্ষেপ করুন। পাল্লা, উড্ডয়নকাল ও সর্বোচ্চ উচ্চতা সূত্র মেনে লাইভ বদলায়।',
    },
    objects: [
      {
        id: 'ball',
        type: 'sphere',
        position: [0, 0.18, 0],
        rotation: [0, 0, 0],
        velocity: [14.14, 14.14, 0],
        mass: 1,
        color: '#ffb020',
        radius: 0.18,
        label: 'Projectile',
        labelBn: 'প্রক্ষিপ্ত কণা',
      },
    ],
    constraints: [],
    forces: [{ type: 'gravity', value: [0, -9.8, 0], var: 'g' }],
    formulas: [
      {
        id: 'range',
        raw: 'R = u^2 * sin(2*theta) / g',
        latex: 'R = \\frac{u^{2}\\sin 2\\theta}{g}',
        bindings: { u: 'u', theta: 'theta', g: 'g' },
        description: 'Horizontal range on level ground',
        descriptionBn: 'সমতলে অনুভূমিক পাল্লা',
      },
      {
        id: 'height',
        raw: 'h = u^2 * sin(theta)^2 / (2*g)',
        latex: 'h = \\frac{u^{2}\\sin^{2}\\theta}{2g}',
        bindings: { u: 'u', theta: 'theta', g: 'g' },
      },
      {
        id: 'tof',
        raw: 'T = 2*u*sin(theta)/g',
        latex: 'T = \\frac{2u\\sin\\theta}{g}',
        bindings: { u: 'u', theta: 'theta', g: 'g' },
      },
    ],
    sliders: [
      { var: 'u', min: 2, max: 50, value: 20, step: 0.5, unit: 'm/s', label: 'Initial speed u', labelBn: 'আদি বেগ u' },
      { var: 'theta', min: 5, max: 85, value: 45, step: 1, unit: '°', label: 'Launch angle θ', labelBn: 'নিক্ষেপ কোণ θ' },
      { var: 'g', min: 1.6, max: 20, value: 9.8, step: 0.1, unit: 'm/s²', label: 'Gravity g', labelBn: 'অভিকর্ষ g' },
      { var: 'm', min: 0.1, max: 10, value: 1, step: 0.1, unit: 'kg', label: 'Mass m', labelBn: 'ভর m' },
      { var: 'Cd', min: 0, max: 1, value: 0, step: 0.01, unit: '', label: 'Air drag', labelBn: 'বায়ু প্রতিরোধ' },
    ],
    camera: { position: [8, 5, 14], target: [8, 2, 0] },
    graphSeries: [
      { id: 'x', label: 'x', labelBn: 'x', color: '#3ee0c5', unit: 'm' },
      { id: 'y', label: 'y', labelBn: 'y', color: '#ffb020', unit: 'm' },
      { id: 'v', label: 'speed', labelBn: 'বেগ', color: '#5cff8d', unit: 'm/s' },
      { id: 'ke', label: 'KE', labelBn: 'গতিশক্তি', color: '#6aa8ff', unit: 'J' },
      { id: 'pe', label: 'PE', labelBn: 'স্থিতিশক্তি', color: '#ff4d6d', unit: 'J' },
    ],
  },
  pendulum: {
    version: 1,
    meta: {
      id: 'pendulum',
      name: 'Simple Pendulum',
      nameBn: 'সরল দোলক',
      topic: 'SHM',
      topicBn: 'সরল ছন্দিত গতি',
      curriculum: 'HSC-1, Ch-8 · A-Level: Oscillations',
      description: 'Period T = 2π√(L/g). Drag the length slider — the rope and the graph update together.',
      descriptionBn: 'পর্যায়কাল T = ২π√(L/g)। দৈর্ঘ্য স্লাইডার টানলে দড়ি ও গ্রাফ একসাথে বদলায়।',
    },
    objects: [
      { id: 'pivot', type: 'anchor', position: [0, 3.2, 0], rotation: [0, 0, 0], velocity: [0, 0, 0], mass: 0, color: '#8b95a8' },
      { id: 'bob', type: 'sphere', position: [1.06, 0.93, 0], rotation: [0, 0, 0], velocity: [0, 0, 0], mass: 1, color: '#ff6d3d', radius: 0.22, label: 'Bob', labelBn: 'দোলক গুলি' },
    ],
    constraints: [{ type: 'rope', a: 'pivot', b: 'bob', length: 2.5, var: 'L' }],
    forces: [{ type: 'gravity', value: [0, -9.8, 0], var: 'g' }],
    formulas: [
      {
        id: 'period',
        raw: 'T = 2*pi*sqrt(L/g)',
        latex: 'T = 2\\pi\\sqrt{\\frac{L}{g}}',
        bindings: { L: 'constraints[0].length', g: 'forces[0].magnitude' },
        description: 'Small-angle period',
        descriptionBn: 'ক্ষুদ্র কোণের পর্যায়কাল',
      },
    ],
    sliders: [
      { var: 'L', min: 0.5, max: 5, value: 2.5, step: 0.05, unit: 'm', label: 'Length L', labelBn: 'দৈর্ঘ্য L' },
      { var: 'm', min: 0.2, max: 8, value: 1, step: 0.1, unit: 'kg', label: 'Mass m', labelBn: 'ভর m' },
      { var: 'g', min: 1.6, max: 20, value: 9.8, step: 0.1, unit: 'm/s²', label: 'Gravity g', labelBn: 'অভিকর্ষ g' },
      { var: 'theta', min: 5, max: 70, value: 25, step: 1, unit: '°', label: 'Start angle θ', labelBn: 'আদি কোণ θ' },
      { var: 'c', min: 0, max: 2, value: 0, step: 0.05, unit: 'N·s/m', label: 'Damping', labelBn: 'ড্যাম্পিং' },
    ],
    camera: { position: [5.5, 2.2, 7], target: [0, 1.6, 0] },
    graphSeries: [
      { id: 'y', label: 'θ', labelBn: 'θ', color: '#ffb020', unit: '°' },
      { id: 'v', label: 'ω', labelBn: 'ω', color: '#5cff8d', unit: 'rad/s' },
      { id: 'ke', label: 'KE', labelBn: 'গতিশক্তি', color: '#6aa8ff', unit: 'J' },
      { id: 'pe', label: 'PE', labelBn: 'স্থিতিশক্তি', color: '#ff4d6d', unit: 'J' },
      { id: 'energy', label: 'E', labelBn: 'মোট', color: '#3ee0c5', unit: 'J' },
    ],
  },
  springMass: {
    version: 1,
    meta: {
      id: 'springMass',
      name: 'Spring–Mass System',
      nameBn: 'স্প্রিং–ভর তন্ত্র',
      topic: 'SHM / Hooke',
      topicBn: 'সরল ছন্দিত গতি / হুক',
      curriculum: 'HSC-1, Ch-8 · Elasticity',
      description: 'F = −kx. Period T = 2π√(m/k). Watch kinetic and elastic energy trade places.',
      descriptionBn: 'F = −kx। পর্যায়কাল T = ২π√(m/k)। গতিশক্তি ও স্থিতিস্থাপক শক্তি একে অপরের সাথে বিনিময় করে।',
    },
    objects: [
      { id: 'mass', type: 'box', position: [3, 0.45, 0], rotation: [0, 0, 0], velocity: [0, 0, 0], mass: 1, color: '#3ee0c5', size: [0.55, 0.55, 0.55] },
    ],
    constraints: [{ type: 'spring', a: 'wall', b: 'mass', restLength: 2.2, stiffness: 40, var: 'k' }],
    forces: [],
    formulas: [
      {
        id: 'period',
        raw: 'T = 2*pi*sqrt(m/k)',
        latex: 'T = 2\\pi\\sqrt{\\frac{m}{k}}',
        bindings: { m: 'mass', k: 'k' },
      },
      {
        id: 'hooke',
        raw: 'F = -k * x',
        latex: 'F = -kx',
        bindings: { k: 'k', x: 'x' },
      },
    ],
    sliders: [
      { var: 'k', min: 4, max: 160, value: 40, step: 1, unit: 'N/m', label: 'Spring k', labelBn: 'স্প্রিং ধ্রুবক k' },
      { var: 'm', min: 0.2, max: 8, value: 1, step: 0.1, unit: 'kg', label: 'Mass m', labelBn: 'ভর m' },
      { var: 'A', min: 0.15, max: 1.6, value: 0.8, step: 0.05, unit: 'm', label: 'Amplitude A', labelBn: 'বিস্তার A' },
      { var: 'c', min: 0, max: 4, value: 0, step: 0.05, unit: 'N·s/m', label: 'Damping', labelBn: 'ড্যাম্পিং' },
    ],
    camera: { position: [3.2, 1.6, 6.5], target: [2.2, 0.5, 0] },
    graphSeries: [
      { id: 'x', label: 'x', labelBn: 'x', color: '#3ee0c5', unit: 'm' },
      { id: 'v', label: 'v', labelBn: 'v', color: '#5cff8d', unit: 'm/s' },
      { id: 'ke', label: 'KE', labelBn: 'গতিশক্তি', color: '#6aa8ff', unit: 'J' },
      { id: 'pe', label: 'Elastic', labelBn: 'স্থিতিস্থাপক', color: '#ff4d6d', unit: 'J' },
      { id: 'energy', label: 'E', labelBn: 'মোট', color: '#ffb020', unit: 'J' },
    ],
  },
  inclinedPlane: {
    version: 1,
    meta: {
      id: 'inclinedPlane',
      name: 'Inclined Plane',
      nameBn: 'নত তল',
      topic: "Newton's 2nd law / Friction",
      topicBn: 'নিউটনের দ্বিতীয় সূত্র / ঘর্ষণ',
      curriculum: 'HSC-1, Ch-4 · Dynamics',
      description: 'a = g(sinθ − μ cosθ). If μ ≥ tanθ the block stays put — static friction wins.',
      descriptionBn: 'a = g(sinθ − μ cosθ)। μ ≥ tanθ হলে ব্লক নড়ে না — স্থিতি ঘর্ষণ জিতে যায়।',
    },
    objects: [
      { id: 'block', type: 'box', position: [0, 3, 0], rotation: [0, 0, 0], velocity: [0, 0, 0], mass: 2, color: '#6aa8ff', size: [0.5, 0.32, 0.5] },
    ],
    constraints: [],
    forces: [{ type: 'gravity', value: [0, -9.8, 0], var: 'g' }],
    formulas: [
      {
        id: 'accel',
        raw: 'a = g*(sin(theta) - mu*cos(theta))',
        latex: 'a = g(\\sin\\theta - \\mu\\cos\\theta)',
        bindings: { g: 'g', theta: 'theta', mu: 'mu' },
      },
      {
        id: 'normal',
        raw: 'N = m*g*cos(theta)',
        latex: 'N = mg\\cos\\theta',
        bindings: { m: 'm', g: 'g', theta: 'theta' },
      },
    ],
    sliders: [
      { var: 'theta', min: 5, max: 60, value: 30, step: 1, unit: '°', label: 'Incline θ', labelBn: 'নতি কোণ θ' },
      { var: 'mu', min: 0, max: 1.1, value: 0.2, step: 0.01, unit: '', label: 'Friction μ', labelBn: 'ঘর্ষণ μ' },
      { var: 'm', min: 0.2, max: 12, value: 2, step: 0.1, unit: 'kg', label: 'Mass m', labelBn: 'ভর m' },
      { var: 'g', min: 1.6, max: 20, value: 9.8, step: 0.1, unit: 'm/s²', label: 'Gravity g', labelBn: 'অভিকর্ষ g' },
    ],
    camera: { position: [4, 3.2, 9], target: [2.2, 1.4, 0] },
    graphSeries: [
      { id: 'x', label: 's', labelBn: 's', color: '#3ee0c5', unit: 'm' },
      { id: 'v', label: 'v', labelBn: 'v', color: '#5cff8d', unit: 'm/s' },
      { id: 'a', label: 'a', labelBn: 'a', color: '#6aa8ff', unit: 'm/s²' },
      { id: 'ke', label: 'KE', labelBn: 'গতিশক্তি', color: '#ffb020', unit: 'J' },
      { id: 'pe', label: 'PE', labelBn: 'স্থিতিশক্তি', color: '#ff4d6d', unit: 'J' },
    ],
  },
  collision: {
    version: 1,
    meta: {
      id: 'collision',
      name: 'Elastic / Inelastic Collision',
      nameBn: 'স্থিতিস্থাপক / অস্থিতিস্থাপক সংঘর্ষ',
      topic: 'Momentum conservation',
      topicBn: 'ভরবেগ সংরক্ষণ',
      curriculum: 'HSC-1, Ch-5 · Momentum',
      description: 'Momentum is always conserved. Kinetic energy is conserved only when e = 1.',
      descriptionBn: 'ভরবেগ সবসময় সংরক্ষিত। গতিশক্তি কেবল e = ১ হলে সংরক্ষিত থাকে।',
    },
    objects: [
      { id: 'ball1', type: 'sphere', position: [-2.4, 0.45, 0], rotation: [0, 0, 0], velocity: [8, 0, 0], mass: 2, color: '#ffb020', radius: 0.4, label: 'm₁' },
      { id: 'ball2', type: 'sphere', position: [2.4, 0.45, 0], rotation: [0, 0, 0], velocity: [-4, 0, 0], mass: 2, color: '#3ee0c5', radius: 0.4, label: 'm₂' },
    ],
    constraints: [],
    forces: [],
    formulas: [
      {
        id: 'momentum',
        raw: 'p = m1*v1 + m2*v2',
        latex: 'p = m_1 v_1 + m_2 v_2',
        bindings: { m1: 'm1', v1: 'v1', m2: 'm2', v2: 'v2' },
      },
      {
        id: 'restitution',
        raw: 'e = (v2 - v1)/(u1 - u2)',
        latex: 'e = \\frac{v_2 - v_1}{u_1 - u_2}',
        bindings: { e: 'e' },
      },
    ],
    sliders: [
      { var: 'm1', min: 0.4, max: 12, value: 2, step: 0.1, unit: 'kg', label: 'Mass m₁', labelBn: 'ভর m₁' },
      { var: 'm2', min: 0.4, max: 12, value: 2, step: 0.1, unit: 'kg', label: 'Mass m₂', labelBn: 'ভর m₂' },
      { var: 'v1', min: -16, max: 16, value: 8, step: 0.2, unit: 'm/s', label: 'u₁', labelBn: 'u₁' },
      { var: 'v2', min: -16, max: 16, value: -4, step: 0.2, unit: 'm/s', label: 'u₂', labelBn: 'u₂' },
      { var: 'e', min: 0, max: 1, value: 1, step: 0.05, unit: '', label: 'Restitution e', labelBn: 'স্থিতিস্থাপক গুণাঙ্ক e' },
    ],
    camera: { position: [0, 2.2, 9], target: [0, 0.4, 0] },
    graphSeries: [
      { id: 'x', label: 'x₁', labelBn: 'x₁', color: '#ffb020', unit: 'm' },
      { id: 'y', label: 'x₂', labelBn: 'x₂', color: '#3ee0c5', unit: 'm' },
      { id: 'v', label: 'v₁', labelBn: 'v₁', color: '#5cff8d', unit: 'm/s' },
      { id: 'a', label: 'v₂', labelBn: 'v₂', color: '#6aa8ff', unit: 'm/s' },
      { id: 'energy', label: 'KE', labelBn: 'গতিশক্তি', color: '#ff4d6d', unit: 'J' },
    ],
  },
  ...EXTRA_SCENES,
} as Record<SceneKind, SceneDocument>

export const SCENE_ORDER: SceneKind[] = [
  'projectile',
  'pendulum',
  'springMass',
  'inclinedPlane',
  'collision',
  ...EXTRA_ORDER,
]

export function cloneScene(kind: SceneKind): SceneDocument {
  return structuredClone(PRESET_SCENES[kind])
}

export function defaultParams(doc: SceneDocument): Record<string, number> {
  const out: Record<string, number> = {}
  for (const s of doc.sliders) out[s.var] = s.value
  return out
}

export const FORMULA_LIBRARY: {
  id: string
  raw: string
  latex: string
  topic: string
  topicBn: string
  scene: SceneKind
}[] = [
  { id: 'v-uat', raw: 'v = u + a*t', latex: 'v = u + at', topic: 'Kinematics', topicBn: 'গতিবিদ্যা', scene: 'projectile' },
  { id: 's-ut', raw: 's = u*t + 0.5*a*t^2', latex: 's = ut + \\tfrac{1}{2}at^{2}', topic: 'Kinematics', topicBn: 'গতিবিদ্যা', scene: 'projectile' },
  { id: 'range', raw: 'R = u^2 * sin(2*theta) / g', latex: 'R = \\frac{u^{2}\\sin 2\\theta}{g}', topic: 'Projectile', topicBn: 'প্রক্ষেপণ', scene: 'projectile' },
  { id: 'height', raw: 'h = u^2 * sin(theta)^2 / (2*g)', latex: 'h = \\frac{u^{2}\\sin^{2}\\theta}{2g}', topic: 'Projectile', topicBn: 'প্রক্ষেপণ', scene: 'projectile' },
  { id: 'pend-T', raw: 'T = 2*pi*sqrt(L/g)', latex: 'T = 2\\pi\\sqrt{\\frac{L}{g}}', topic: 'SHM', topicBn: 'সরল ছন্দিত গতি', scene: 'pendulum' },
  { id: 'spring-T', raw: 'T = 2*pi*sqrt(m/k)', latex: 'T = 2\\pi\\sqrt{\\frac{m}{k}}', topic: 'SHM', topicBn: 'সরল ছন্দিত গতি', scene: 'springMass' },
  { id: 'hooke', raw: 'F = -k*x', latex: 'F = -kx', topic: 'Elasticity', topicBn: 'স্থিতিস্থাপকতা', scene: 'springMass' },
  { id: 'incline-a', raw: 'a = g*(sin(theta) - mu*cos(theta))', latex: 'a = g(\\sin\\theta - \\mu\\cos\\theta)', topic: 'Friction', topicBn: 'ঘর্ষণ', scene: 'inclinedPlane' },
  { id: 'normal', raw: 'N = m*g*cos(theta)', latex: 'N = mg\\cos\\theta', topic: 'Friction', topicBn: 'ঘর্ষণ', scene: 'inclinedPlane' },
  { id: 'momentum', raw: 'p = m1*v1 + m2*v2', latex: 'p = m_1 v_1 + m_2 v_2', topic: 'Momentum', topicBn: 'ভরবেগ', scene: 'collision' },
  { id: 'freefall', raw: 'y = h - 0.5*g*t^2', latex: 'y = h - \\tfrac{1}{2}gt^{2}', topic: 'Free fall', topicBn: 'মুক্ত পতন', scene: 'freeFall' },
  { id: 'atwood', raw: 'a = (m2-m1)*g/(m1+m2)', latex: 'a = \\frac{(m_2-m_1)g}{m_1+m_2}', topic: 'Newton', topicBn: 'নিউটন', scene: 'atwood' },
  { id: 'centrip', raw: 'a = v^2/r', latex: 'a = v^{2}/r', topic: 'Circular motion', topicBn: 'বৃত্তীয় গতি', scene: 'circular' },
  { id: 'coulomb', raw: 'F = k*q1*q2/r^2', latex: 'F = kq_1q_2/r^{2}', topic: 'Electrostatics', topicBn: 'স্থির তড়িৎ', scene: 'coulomb' },
  { id: 'ohm', raw: 'I = V/R', latex: 'I = V/R', topic: 'Current', topicBn: 'চল তড়িৎ', scene: 'circuit' },
  { id: 'snell', raw: 'n1*sin(theta)=n2*sin(theta2)', latex: 'n_1\\sin\\theta_1=n_2\\sin\\theta_2', topic: 'Optics', topicBn: 'আলো', scene: 'refraction' },
  { id: 'photo', raw: 'KE = h*f - W', latex: 'K = hf-\\phi', topic: 'Modern', topicBn: 'আধুনিক', scene: 'photoelectric' },
  { id: 'bohr', raw: 'E = -13.6/n^2', latex: 'E_n=-13.6/n^{2}', topic: 'Atom', topicBn: 'পরমাণু', scene: 'bohr' },
  { id: 'vec-R', raw: 'R = sqrt(a^2 + b^2 + 2*a*b*cos(theta))', latex: 'R=\\\\sqrt{a^{2}+b^{2}+2ab\\\\cos\\\\theta}', topic: 'Vectors', topicBn: 'ভেক্টর', scene: 'vectorAdd' },
  { id: 'orbit-v', raw: 'v = sqrt(G*M/r)', latex: 'v=\\\\sqrt{GM/r}', topic: 'Gravitation', topicBn: 'মহাকর্ষ', scene: 'orbit' },
  { id: 'wave-lam', raw: 'lambda = 2*L/n', latex: '\\\\lambda=2L/n', topic: 'Waves', topicBn: 'তরঙ্গ', scene: 'wave' },
  { id: 'buoy', raw: 'F = rho * V * g', latex: 'F_b=\\\\rho V g', topic: 'Fluids', topicBn: 'তরল', scene: 'buoyancy' },
]
