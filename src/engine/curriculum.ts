import type { SceneKind } from '@/types/scene'

export interface Chapter {
  id: string
  paper: 1 | 2
  title: string
  titleBn: string
  scenes: SceneKind[]
}

export const CHAPTERS: Chapter[] = [
  { id: 'p1-2', paper: 1, title: 'Vectors', titleBn: 'ভেক্টর', scenes: ['vectorAdd'] },
  { id: 'p1-3', paper: 1, title: 'Dynamics / Motion', titleBn: 'গতিবিদ্যা', scenes: ['projectile', 'freeFall'] },
  { id: 'p1-4', paper: 1, title: 'Newtonian Mechanics', titleBn: 'নিউটনীয় বলবিদ্যা', scenes: ['inclinedPlane', 'atwood', 'circular'] },
  { id: 'p1-5', paper: 1, title: 'Work, Energy & Momentum', titleBn: 'কাজ, শক্তি, ভরবেগ', scenes: ['collision', 'springMass'] },
  { id: 'p1-6', paper: 1, title: 'Gravitation', titleBn: 'মহাকর্ষ', scenes: ['orbit', 'freeFall'] },
  { id: 'p1-7', paper: 1, title: 'Properties of Matter', titleBn: 'পদার্থের ধর্ম', scenes: ['buoyancy'] },
  { id: 'p1-8', paper: 1, title: 'Periodic Motion', titleBn: 'পর্যাবৃত্ত গতি', scenes: ['pendulum', 'springMass'] },
  { id: 'p1-9', paper: 1, title: 'Waves', titleBn: 'তরঙ্গ', scenes: ['wave'] },
  { id: 'p2-2', paper: 2, title: 'Electrostatics', titleBn: 'স্থির তড়িৎ', scenes: ['coulomb'] },
  { id: 'p2-3', paper: 2, title: 'Current Electricity', titleBn: 'চল তড়িৎ', scenes: ['circuit'] },
  { id: 'p2-6', paper: 2, title: 'Ray Optics', titleBn: 'জ্যামিতিক আলো', scenes: ['refraction'] },
  { id: 'p2-8', paper: 2, title: 'Modern Physics', titleBn: 'আধুনিক পদার্থ', scenes: ['photoelectric'] },
  { id: 'p2-9', paper: 2, title: 'Atomic Model', titleBn: 'পরমাণু মডেল', scenes: ['bohr'] },
]

export const HINTS: Record<SceneKind, { en: string; bn: string }> = {
  projectile: { en: 'Try 45° — then add air drag and watch the ghost path miss.', bn: '৪৫° দাও, তারপর বায়ু প্রতিরোধ চালু করে গোস্ট পথ দেখো।' },
  pendulum: { en: 'Double L and watch T grow as √2 — mass barely matters.', bn: 'L দ্বিগুণ করো — T √২ গুণ হয়, ভর প্রায় কাজে লাগে না।' },
  springMass: { en: 'Turn damping up: energy leaks, amplitude dies.', bn: 'ড্যাম্পিং বাড়াও: শক্তি ক্ষয়, বিস্তার মরে।' },
  inclinedPlane: { en: 'Raise μ until the block refuses to slide (μ ≥ tan θ).', bn: 'μ বাড়াও যতক্ষণ ব্লক না নড়ে (μ ≥ tan θ)।' },
  collision: { en: 'Set e = 0 vs e = 1. Momentum stays; KE does not.', bn: 'e = ০ ও e = ১। ভরবেগ থাকে, গতিশক্তি থাকে না।' },
  freeFall: { en: 'Change mass — the fall time stays the same (no drag).', bn: 'ভর বদলাও — পতনকাল একই থাকে (বায়ু না থাকলে)।' },
  atwood: { en: 'Make m₁ = m₂: acceleration should vanish.', bn: 'm₁ = m₂ করো: ত্বরণ শূন্য হবে।' },
  vectorAdd: { en: 'At 90° the resultant is √(a²+b²). At 0° they just add.', bn: '৯০°-এ লব্ধি √(a²+b²)। ০°-এ যোগ হয়।' },
  circular: { en: 'Halve the radius at the same speed — centripetal a quadruples.', bn: 'একই বেগে r অর্ধেক: কেন্দ্রমুখী ত্বরণ চারগুণ।' },
  orbit: { en: 'Lower M or raise r and the planet may escape.', bn: 'M কমাও বা r বাড়াও — গ্রহ ছুটে যেতে পারে।' },
  wave: { en: 'Integer n only. Count the still spots — those are nodes.', bn: 'n পূর্ণসংখ্যা। যেখানে দড়ি স্থির, সেগুলো নোড।' },
  coulomb: { en: 'Flip a sign: attraction becomes repulsion.', bn: 'চিহ্ন উল্টো: আকর্ষণ বিকর্ষণ হয়।' },
  circuit: { en: 'Bigger C → slower glow fade. That is the time constant RC.', bn: 'C বড় হলে আলো ধীরে মরে — সেটাই RC।' },
  refraction: { en: 'From glass to air, raise θ until the ray reflects inside.', bn: 'কাচ থেকে বাতাসে θ বাড়াও যতক্ষণ রশ্মি ভিতরে প্রতিফলিত হয়।' },
  photoelectric: { en: 'Drop frequency below cutoff — intensity cannot emit electrons.', bn: 'কম্পাঙ্ক কাটঅফের নিচে নামাও — তীব্রতা ইলেকট্রন ছাড়াতে পারে না।' },
  bohr: { en: 'n = 1 is smallest and most tightly bound.', bn: 'n = ১ সবচেয়ে ছোট ও শক্ত বাঁধা।' },
  buoyancy: { en: 'If block density > fluid density, it sinks. Swap the numbers.', bn: 'ব্লকের ঘনত্ব তরলের চেয়ে বেশি হলে ডুবে। সংখ্যা উল্টো দাও।' },
}

export function chapterFor(kind: SceneKind): Chapter | undefined {
  return CHAPTERS.find((c) => c.scenes.includes(kind))
}
