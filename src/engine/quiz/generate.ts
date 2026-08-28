import type { QuizQuestion, SceneKind } from '@/types/scene'

function roundPretty(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '—'
  const p = Math.pow(10, digits)
  const v = Math.round(n * p) / p
  return String(v)
}

function shuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items]
  let s = seed || 1
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647
    const j = s % (i + 1)
    const tmp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = tmp
  }
  return arr
}

function mcq(
  id: string,
  prompt: string,
  promptBn: string,
  answer: string,
  answerBn: string,
  distractors: [string, string][],
  explanation: string,
  explanationBn: string,
  seed: number,
): QuizQuestion {
  const pool = [{ en: answer, bn: answerBn, ok: true }, ...distractors.map(([en, bn]) => ({ en, bn, ok: false }))]
  const mixed = shuffle(pool, seed)
  const answerIndex = mixed.findIndex((x) => x.ok)
  return {
    id,
    prompt,
    promptBn,
    options: mixed.map((x) => x.en),
    optionsBn: mixed.map((x) => x.bn),
    answerIndex: answerIndex < 0 ? 0 : answerIndex,
    explanation,
    explanationBn,
  }
}

export function generateQuiz(kind: SceneKind, params: Record<string, number>): QuizQuestion[] {
  const g = params.g ?? 9.8
  const L = params.L ?? 2.5
  const m = params.m ?? 1
  const k = params.k ?? 40
  const u = params.u ?? 20
  const theta = params.theta ?? 45
  const mu = params.mu ?? 0.2
  const e = params.e ?? 1
  const seed = Math.round((g + L + m + k + u + theta) * 10)

  if (kind === 'pendulum') {
    const T = 2 * Math.PI * Math.sqrt(L / g)
    return [
      mcq(
        'p-double-L',
        'If the length L is doubled, the period T becomes',
        'দৈর্ঘ্য L দ্বিগুণ করলে পর্যায়কাল T হয়',
        '√2 T',
        '√2 T',
        [
          ['2 T', '2 T'],
          ['T / 2', 'T / 2'],
          ['4 T', '4 T'],
        ],
        'T = 2π√(L/g), so T scales with √L.',
        'T = ২π√(L/g), তাই T √L-এর সাথে সমানুপাতিক।',
        seed + 1,
      ),
      mcq(
        'p-mass',
        'For a simple pendulum the period depends on mass m as',
        'সরল দোলকের পর্যায়কাল ভর m-এর উপর',
        'Independent of m',
        'm-এর উপর নির্ভর করে না',
        [
          ['Proportional to m', 'm-এর সমানুপাতিক'],
          ['Proportional to √m', '√m-এর সমানুপাতিক'],
          ['Inversely to m', 'm-এর ব্যস্তানুপাতিক'],
        ],
        'The m in mgL sinθ cancels with the m in Iα. Period is independent of mass.',
        'mgL sinθ-এর m এবং Iα-এর m কাটে। পর্যায়কাল ভর-নিরপেক্ষ।',
        seed + 2,
      ),
      mcq(
        'p-value',
        `With L = ${roundPretty(L)} m and g = ${roundPretty(g)} m/s², T is closest to`,
        `L = ${roundPretty(L)} m এবং g = ${roundPretty(g)} m/s² হলে T প্রায়`,
        `${roundPretty(T, 2)} s`,
        `${roundPretty(T, 2)} সেকেন্ড`,
        [
          [`${roundPretty(T * 2, 2)} s`, `${roundPretty(T * 2, 2)} সেকেন্ড`],
          [`${roundPretty(T / 2, 2)} s`, `${roundPretty(T / 2, 2)} সেকেন্ড`],
          [`${roundPretty(Math.PI * L, 2)} s`, `${roundPretty(Math.PI * L, 2)} সেকেন্ড`],
        ],
        'Plug into T = 2π√(L/g).',
        'T = ২π√(L/g) সূত্রে বসাও।',
        seed + 3,
      ),
    ]
  }

  if (kind === 'projectile') {
    const range = (u * u * Math.sin((2 * theta * Math.PI) / 180)) / g
    return [
      mcq(
        'j-angle',
        'On level ground, the launch angle that maximises range is',
        'সমতলে সর্বোচ্চ পাল্লার জন্য নিক্ষেপ কোণ',
        '45°',
        '৪৫°',
        [
          ['30°', '৩০°'],
          ['60°', '৬০°'],
          ['90°', '৯০°'],
        ],
        'R ∝ sin 2θ, which peaks at 2θ = 90° → θ = 45°.',
        'R ∝ sin 2θ, সর্বোচ্চ হয় ২θ = ৯০° অর্থাৎ θ = ৪৫°-এ।',
        seed + 1,
      ),
      mcq(
        'j-double-u',
        'If the launch speed u is doubled (same angle, no drag), range becomes',
        'আদি বেগ u দ্বিগুণ করলে (একই কোণ, বায়ু নেই) পাল্লা হয়',
        '4×',
        '৪ গুণ',
        [
          ['2×', '২ গুণ'],
          ['√2×', '√2 গুণ'],
          ['unchanged', 'অপরিবর্তিত'],
        ],
        'R = u² sin2θ / g so range scales with u².',
        'R = u² sin2θ / g, তাই পাল্লা u²-এর সাথে বাড়ে।',
        seed + 2,
      ),
      mcq(
        'j-range',
        `u = ${roundPretty(u)} m/s, θ = ${roundPretty(theta)}°, g = ${roundPretty(g)} → range ≈`,
        `u = ${roundPretty(u)} m/s, θ = ${roundPretty(theta)}°, g = ${roundPretty(g)} → পাল্লা ≈`,
        `${roundPretty(range, 1)} m`,
        `${roundPretty(range, 1)} মি`,
        [
          [`${roundPretty(range * 0.5, 1)} m`, `${roundPretty(range * 0.5, 1)} মি`],
          [`${roundPretty(range * 2, 1)} m`, `${roundPretty(range * 2, 1)} মি`],
          [`${roundPretty(u * Math.sin((theta * Math.PI) / 180), 1)} m`, `${roundPretty(u * Math.sin((theta * Math.PI) / 180), 1)} মি`],
        ],
        'Use R = u² sin 2θ / g.',
        'R = u² sin 2θ / g ব্যবহার করো।',
        seed + 3,
      ),
    ]
  }

  if (kind === 'springMass') {
    const T = 2 * Math.PI * Math.sqrt(m / k)
    return [
      mcq(
        's-mass4',
        'If mass is quadrupled and k stays the same, the period',
        'ভর চারগুণ করলে এবং k অপরিবর্তিত থাকলে পর্যায়কাল',
        'doubles',
        'দ্বিগুণ হয়',
        [
          ['halves', 'অর্ধেক হয়'],
          ['quadruples', 'চারগুণ হয়'],
          ['is unchanged', 'অপরিবর্তিত থাকে'],
        ],
        'T = 2π√(m/k) so T ∝ √m. √4 = 2.',
        'T = ২π√(m/k) তাই T ∝ √m। √৪ = ২।',
        seed + 1,
      ),
      mcq(
        's-hooke',
        'Hooke’s law for the spring force is',
        'স্প্রিং বলের হুকের সূত্র',
        'F = −k x',
        'F = −k x',
        [
          ['F = k x', 'F = k x'],
          ['F = −k / x', 'F = −k / x'],
          ['F = m g', 'F = m g'],
        ],
        'The restoring force is opposite the displacement.',
        'পুনঃস্থাপন বল সরণের বিপরীত দিকে।',
        seed + 2,
      ),
      mcq(
        's-T',
        `m = ${roundPretty(m)} kg, k = ${roundPretty(k)} N/m → T ≈`,
        `m = ${roundPretty(m)} kg, k = ${roundPretty(k)} N/m → T ≈`,
        `${roundPretty(T, 2)} s`,
        `${roundPretty(T, 2)} সেকেন্ড`,
        [
          [`${roundPretty(T * 2, 2)} s`, `${roundPretty(T * 2, 2)} সেকেন্ড`],
          [`${roundPretty(Math.sqrt(k / m), 2)} s`, `${roundPretty(Math.sqrt(k / m), 2)} সেকেন্ড`],
          [`${roundPretty(T / 3, 2)} s`, `${roundPretty(T / 3, 2)} সেকেন্ড`],
        ],
        'T = 2π√(m/k).',
        'T = ২π√(m/k)।',
        seed + 3,
      ),
    ]
  }

  if (kind === 'inclinedPlane') {
    const willSlide = mu < Math.tan((theta * Math.PI) / 180)
    const a = g * (Math.sin((theta * Math.PI) / 180) - mu * Math.cos((theta * Math.PI) / 180))
    return [
      mcq(
        'i-static',
        'The block remains at rest on the incline when',
        'নত তলে ব্লক স্থির থাকে যখন',
        'μ ≥ tan θ',
        'μ ≥ tan θ',
        [
          ['μ ≥ sin θ', 'μ ≥ sin θ'],
          ['μ ≥ cos θ', 'μ ≥ cos θ'],
          ['μ = 0', 'μ = 0'],
        ],
        'mg sinθ ≤ μ mg cosθ ⇒ μ ≥ tanθ.',
        'mg sinθ ≤ μ mg cosθ ⇒ μ ≥ tanθ।',
        seed + 1,
      ),
      mcq(
        'i-mu0',
        'If μ = 0 the acceleration down the plane is',
        'μ = ০ হলে তল বরাবর ত্বরণ',
        'g sin θ',
        'g sin θ',
        [
          ['g cos θ', 'g cos θ'],
          ['g tan θ', 'g tan θ'],
          ['g', 'g'],
        ],
        'Only the parallel component of weight remains: mg sinθ / m.',
        'ওজনের সমান্তরাল উপাংশই থাকে: mg sinθ / m।',
        seed + 2,
      ),
      mcq(
        'i-now',
        `θ = ${roundPretty(theta)}°, μ = ${roundPretty(mu)} — the block`,
        `θ = ${roundPretty(theta)}°, μ = ${roundPretty(mu)} — ব্লক`,
        willSlide ? 'slides (a > 0)' : 'stays at rest',
        willSlide ? 'পিছলে যায় (a > 0)' : 'স্থির থাকে',
        [
          [willSlide ? 'stays at rest' : 'slides (a > 0)', willSlide ? 'স্থির থাকে' : 'পিছলে যায়'],
          ['flies off the plane', 'তল ছেড়ে উড়ে যায়'],
          [`accelerates at ${roundPretty(g)} m/s²`, `${roundPretty(g)} m/s² ত্বরণে চলে`],
        ],
        willSlide
          ? `a = g(sinθ − μ cosθ) ≈ ${roundPretty(a, 2)} m/s².`
          : 'μ is large enough that static friction balances the parallel weight.',
        willSlide
          ? `a = g(sinθ − μ cosθ) ≈ ${roundPretty(a, 2)} m/s²।`
          : 'μ যথেষ্ট বড় — স্থিতি ঘর্ষণ সমান্তরাল ওজনকে সামলায়।',
        seed + 3,
      ),
    ]
  }

  // collision
  const equal = Math.abs((params.m1 ?? 2) - (params.m2 ?? 2)) < 1e-6
  return [
    mcq(
      'c-elastic-swap',
      'For a 1D elastic collision of two equal masses, the velocities',
      'দুটি সমান ভরের ১ডি স্থিতিস্থাপক সংঘর্ষে বেগ',
      'are exchanged',
      'বিনিময় হয়',
      [
        ['both reverse', 'দুটোই উল্টো হয়'],
        ['both become zero', 'দুটোই শূন্য হয়'],
        ['are unchanged', 'অপরিবর্তিত থাকে'],
      ],
      'With m₁ = m₂ and e = 1 the collision map is v₁′ = u₂, v₂′ = u₁.',
      'm₁ = m₂ এবং e = ১ হলে v₁′ = u₂, v₂′ = u₁।',
      seed + 1,
    ),
    mcq(
      'c-ke',
      'Kinetic energy of the system is conserved when',
      'তন্ত্রের গতিশক্তি সংরক্ষিত থাকে যখন',
      'e = 1 (elastic)',
      'e = ১ (স্থিতিস্থাপক)',
      [
        ['e = 0', 'e = ০'],
        ['always', 'সবসময়'],
        ['never', 'কখনোই না'],
      ],
      'Momentum is always conserved (no external impulse). KE only if e = 1.',
      'বাহ্যিক ইম্পালস না থাকলে ভরবেগ সবসময় সংরক্ষিত। KE কেবল e = ১-এ।',
      seed + 2,
    ),
    mcq(
      'c-now',
      `Current e = ${roundPretty(e)}. After the collision, total KE is`,
      `এখন e = ${roundPretty(e)}। সংঘর্ষের পর মোট KE`,
      e >= 0.999 ? 'the same as before' : 'smaller than before',
      e >= 0.999 ? 'আগের সমান' : 'আগের চেয়ে কম',
      [
        [e >= 0.999 ? 'smaller than before' : 'the same as before', e >= 0.999 ? 'আগের চেয়ে কম' : 'আগের সমান'],
        ['larger than before', 'আগের চেয়ে বেশি'],
        [equal ? 'exactly zero' : 'infinite', equal ? 'ঠিক শূন্য' : 'অসীম'],
      ],
      e >= 0.999 ? 'Elastic: KE conserved.' : 'Inelastic collisions dissipate kinetic energy.',
      e >= 0.999 ? 'স্থিতিস্থাপক: KE সংরক্ষিত।' : 'অস্থিতিস্থাপক সংঘর্ষে গতিশক্তি ক্ষয় হয়।',
      seed + 3,
    ),
  ]
}
