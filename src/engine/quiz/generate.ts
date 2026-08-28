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

  if (kind === 'freeFall') {
    return [
      mcq('ff-mass', 'Ignoring air, free-fall time depends on mass as', 'বায়ু বাদ দিলে পতনকাল ভরের উপর', 'Independent of mass', 'ভর-নিরপেক্ষ', [['Proportional to m', 'm-এর সমানুপাতিক'], ['Inversely to m', 'ব্যস্তানুপাতিক'], ['Proportional to m²', 'm²-এর সমানুপাতিক']], 'g is the same for all masses near Earth.', 'পৃথিবীর কাছে সব ভরের g একই।', seed + 1),
      mcq('ff-t', 'Time to fall from rest through height h is', 'বিশ্রাম থেকে h পড়তে সময়', '√(2h/g)', '√(2h/g)', [['2h/g', '2h/g'], ['h/g', 'h/g'], ['√(h/g)', '√(h/g)']], 'y = ½gt² ⇒ t = √(2h/g).', 'y = ½gt² ⇒ t = √(2h/g)।', seed + 2),
      mcq('ff-g', 'On the Moon (smaller g) the same drop takes', 'চাঁদে (ছোট g) একই পতন', 'longer', 'বেশি সময়', [['less time', 'কম সময়'], ['the same time', 'একই সময়'], ['zero time', 'শূন্য সময়']], 't ∝ 1/√g.', 't ∝ 1/√g।', seed + 3),
    ]
  }
  if (kind === 'atwood') {
    const m1 = params.m1 ?? 1.2
    const m2 = params.m2 ?? 2
    const a = ((m2 - m1) / (m1 + m2)) * g
    return [
      mcq('aw-eq', 'If m₁ = m₂ the Atwood acceleration is', 'm₁ = m₂ হলে অ্যাটউড ত্বরণ', 'zero', 'শূন্য', [['g', 'g'], ['g/2', 'g/2'], ['infinite', 'অসীম']], 'Net force vanishes when the masses match.', 'ভর সমান হলে নেট বল শূন্য।', seed + 1),
      mcq('aw-dir', 'The heavier mass', 'ভারী ভর', 'descends', 'নামে', [['rises', 'ওঠে'], ['does not move', 'নাড়ে না'], ['floats', 'ভাসে']], 'Net force is toward the heavier side.', 'নেট বল ভারী দিকে।', seed + 2),
      mcq('aw-a', `m₁=${roundPretty(m1)}, m₂=${roundPretty(m2)} → a ≈`, `m₁=${roundPretty(m1)}, m₂=${roundPretty(m2)} → a ≈`, `${roundPretty(a, 2)} m/s²`, `${roundPretty(a, 2)} m/s²`, [[`${roundPretty(g, 2)} m/s²`, `${roundPretty(g, 2)} m/s²`], [`${roundPretty(a * 2, 2)} m/s²`, `${roundPretty(a * 2, 2)} m/s²`], ['0', '0']], 'a = (m₂−m₁)g/(m₁+m₂).', 'a = (m₂−m₁)g/(m₁+m₂)।', seed + 3),
    ]
  }
  if (kind === 'circular') {
    return [
      mcq('ci-dir', 'Centripetal acceleration points', 'কেন্দ্রমুখী ত্বরণের দিক', 'toward the centre', 'কেন্দ্রের দিকে', [['outward', 'বাইরের দিকে'], ['tangent', 'স্পর্শক বরাবর'], ['up', 'উপরে']], 'a = v²/r radially inward.', 'a = v²/r ব্যাসার্ধ বরাবর ভিতরে।', seed + 1),
      mcq('ci-r', 'At fixed v, if r is halved, a becomes', 'v স্থির, r অর্ধেক হলে a', '4×', '৪ গুণ', [['2×', '২ গুণ'], ['½×', '½ গুণ'], ['unchanged', 'অপরিবর্তিত']], 'a = v²/r so a ∝ 1/r.', 'a = v²/r তাই a ∝ 1/r।', seed + 2),
      mcq('ci-f', 'The centripetal force is', 'কেন্দ্রমুখী বল', 'm v² / r', 'm v² / r', [['m v r', 'm v r'], ['m g', 'm g'], ['v / r', 'v / r']], 'Newton: F = ma with a = v²/r.', 'F = ma এবং a = v²/r।', seed + 3),
    ]
  }
  if (kind === 'coulomb') {
    return [
      mcq('co-sign', 'Opposite charges', 'বিপরীত চার্জ', 'attract', 'আকর্ষণ করে', [['repel', 'বিকর্ষণ করে'], ['ignore each other', 'একে অপরকে মানে না'], ['orbit always', 'সবসময় ঘোরে']], 'Coulomb force is attractive for opposite signs.', 'বিপরীত চিহ্নে কুলম্ব বল আকর্ষণ।', seed + 1),
      mcq('co-r', 'If r doubles, |F| becomes', 'r দ্বিগুণ হলে |F|', '1/4', '১/৪', [['1/2', '১/২'], ['2×', '২ গুণ'], ['4×', '৪ গুণ']], 'F ∝ 1/r².', 'F ∝ 1/r²।', seed + 2),
      mcq('co-k', "Coulomb's law is", 'কুলম্বের সূত্র', 'F = k q₁ q₂ / r²', 'F = k q₁ q₂ / r²', [['F = q / r', 'F = q / r'], ['F = k q r', 'F = k q r'], ['F = m a', 'F = m a']], 'Inverse-square electric force.', 'বর্গের ব্যস্তানুপাতিক তড়িৎ বল।', seed + 3),
    ]
  }
  if (kind === 'refraction') {
    return [
      mcq('rf-snell', "Snell's law is", 'স্নেলের সূত্র', 'n₁ sinθ₁ = n₂ sinθ₂', 'n₁ sinθ₁ = n₂ sinθ₂', [['n₁ θ₁ = n₂ θ₂', 'n₁ θ₁ = n₂ θ₂'], ['sin n = θ', 'sin n = θ'], ['n = c / θ', 'n = c / θ']], 'The ratio of sines follows the indices.', 'সাইন-এর অনুপাত চ্যুতি গুণাঙ্ক মেনে চলে।', seed + 1),
      mcq('rf-tir', 'TIR can happen when light goes', 'TIR হয় যখন আলো যায়', 'denser → rarer, beyond critical angle', 'ঘন → হালকা, ক্রান্তি কোণের পরে', [['rarer → denser always', 'হালকা → ঘন সবসময়'], ['in vacuum only', 'শুধু শূন্যে'], ['if n = 1', 'n = ১ হলে']], 'Need n₁ > n₂ and θ > θ_c.', 'n₁ > n₂ এবং θ > θ_c লাগে।', seed + 2),
      mcq('rf-air', 'From glass to air, the ray in air bends', 'কাচ থেকে বাতাসে রশ্মি', 'away from the normal', 'অভিলম্ব থেকে দূরে', [['toward the normal', 'অভিলম্বের দিকে'], ['not at all', 'মোটেই না'], ['into the glass', 'কাচের ভিতরে']], 'n decreases so θ increases.', 'n কমলে θ বাড়ে।', seed + 3),
    ]
  }
  if (kind === 'photoelectric') {
    return [
      mcq('ph-cut', 'Below cutoff frequency, raising intensity', 'কাটঅফের নিচে তীব্রতা বাড়ালে', 'emits no electrons', 'ইলেকট্রন ছাড়ে না', [['emits more electrons', 'বেশি ইলেকট্রন ছাড়ে'], ['raises KE', 'KE বাড়ায়'], ['stops the metal', 'ধাতু থামায়']], 'Einstein: hf must exceed φ.', 'hf > φ হতে হবে।', seed + 1),
      mcq('ph-ke', 'Maximum KE of photoelectrons is', 'ফটোইলেকট্রনের সর্বোচ্চ KE', 'hf − φ', 'hf − φ', [['hf', 'hf'], ['φ', 'φ'], ['h / f', 'h / f']], 'Leftover energy after the work function.', 'কার্যফলনের পর অবশিষ্ট শক্তি।', seed + 2),
      mcq('ph-int', 'Intensity (above cutoff) controls', 'তীব্রতা (কাটঅফের উপরে) নিয়ন্ত্রণ করে', 'the number of electrons', 'ইলেকট্রনের সংখ্যা', [['the cutoff frequency', 'কাটঅফ কম্পাঙ্ক'], ['φ', 'φ'], ['Planck’s h', 'প্ল্যাঙ্কের h']], 'More photons → more electrons, not more KE each.', 'বেশি ফোটন = বেশি ইলেকট্রন, প্রতিটির KE নয়।', seed + 3),
    ]
  }
  if (kind === 'bohr') {
    return [
      mcq('bo-e', 'Energy of level n is', 'স্তর n-এর শক্তি', '−13.6 eV / n²', '−13.6 eV / n²', [['−13.6 n', '−13.6 n'], ['13.6 n²', '13.6 n²'], ['0', '0']], 'Hydrogen Bohr formula.', 'হাইড্রোজেন বোর সূত্র।', seed + 1),
      mcq('bo-r', 'Radius grows with n as', 'ব্যাসার্ধ n-এর সাথে', 'n²', 'n²', [['n', 'n'], ['1/n', '1/n'], ['n³', 'n³']], 'rₙ = n² a₀.', 'rₙ = n² a₀।', seed + 2),
      mcq('bo-1', 'The ground state is', 'গ্রাউন্ড স্টেট', 'n = 1', 'n = ১', [['n = 0', 'n = ০'], ['n = ∞', 'n = ∞'], ['n = 2', 'n = ২']], 'Smallest n, most negative energy.', 'সবচেয়ে ছোট n, সবচেয়ে ঋণাত্মক শক্তি।', seed + 3),
    ]
  }
  if (kind === 'circuit') {
    return [
      mcq('ck-ohm', "Ohm's law", 'ওমের সূত্র', 'V = I R', 'V = I R', [['V = I / R', 'V = I / R'], ['P = I + V', 'P = I + V'], ['I = R / V', 'I = R / V']], 'Voltage drop across a resistor.', 'রোধে বিভব পতন।', seed + 1),
      mcq('ck-tau', 'The time constant of an RC circuit is', 'RC বর্তনীর সময় ধ্রুবক', 'RC', 'RC', [['R / C', 'R / C'], ['C / R', 'C / R'], ['R + C', 'R + C']], 'Q(t) relaxes as e^{−t/RC}.', 'Q(t) e^{−t/RC} মতো বদলায়।', seed + 2),
      mcq('ck-p', 'Instantaneous power is', 'তাৎক্ষণিক ক্ষমতা', 'P = V I', 'P = V I', [['P = V / I', 'P = V / I'], ['P = I − V', 'P = I − V'], ['P = R', 'P = R']], 'Electrical power into the circuit.', 'বর্তনীতে তড়িৎ ক্ষমতা।', seed + 3),
    ]
  }
  if (kind === 'wave') {
    return [
      mcq('wv-lam', 'For a string fixed at both ends, the nth harmonic has wavelength', 'দুই প্রান্ত বাঁধা দড়িতে n-তম হারমোনিকের তরঙ্গদৈর্ঘ্য', '2L / n', '2L / n', [['L / n', 'L / n'], ['n L / 2', 'n L / 2'], ['2 n L', '2 n L']], 'n half-wavelengths fit in L, so λ = 2L/n.', 'L-এ nটি অর্ধ-তরঙ্গ ধরে, তাই λ = 2L/n।', seed + 1),
      mcq('wv-node', 'A node on a standing wave is a point that', 'স্থির তরঙ্গের নোড এমন বিন্দু যেখানে', 'does not move', 'নড়ে না', [['has maximum amplitude', 'বিস্তার সর্বোচ্চ'], ['travels with the wave', 'তরঙ্গের সাথে যায়'], ['is always at the antinode', 'সবসময় অ্যান্টিনোডে'],], 'Displacement stays zero at a node.', 'নোডে সরণ শূন্য থাকে।', seed + 2),
      mcq('wv-v', 'Wave speed on the string is', 'দড়িতে তরঙ্গের বেগ', 'f λ', 'f λ', [['f / λ', 'f / λ'], ['λ / f', 'λ / f'], ['f + λ', 'f + λ']], 'v = fλ for any harmonic.', 'যেকোনো হারমোনিকে v = fλ।', seed + 3),
    ]
  }
  if (kind === 'orbit') {
    return [
      mcq('or-v', 'Circular-orbit speed is', 'বৃত্তাকার কক্ষের বেগ', '√(GM / r)', '√(GM / r)', [['GM / r', 'GM / r'], ['GM r', 'GM r'], ['√(G r / M)', '√(G r / M)']], 'Centripetal a = v²/r equals GM/r².', 'কেন্দ্রমুখী a = v²/r এবং GM/r² সমান।', seed + 1),
      mcq('or-slow', 'If the planet is too slow for its radius it will', 'বেগ কম হলে গ্রহ', 'fall inward', 'ভিতরে পড়ে', [['escape immediately', 'সঙ্গে সঙ্গে ছুটে যায়'], ['stop in place', 'জায়গায় থেমে যায়'], ['grow mass', 'ভর বাড়ায়']], 'Gravity then exceeds the needed centripetal force.', 'মহাকর্ষ তখন দরকারি কেন্দ্রমুখী বলের চেয়ে বেশি।', seed + 2),
      mcq('or-kep', "Kepler's 3rd law says T² is proportional to", 'কেপলারের তৃতীয় সূত্র: T² সমানুপাতিক', 'r³', 'r³', [['r', 'r'], ['r²', 'r²'], ['1/r', '1/r']], 'T = 2π √(r³ / GM) so T² ∝ r³.', 'T = 2π √(r³ / GM) তাই T² ∝ r³।', seed + 3),
    ]
  }
  if (kind === 'vectorAdd') {
    return [
      mcq('va-90', 'If A ⊥ B, the resultant magnitude is', 'A ⊥ B হলে লব্ধির মান', '√(A² + B²)', '√(A² + B²)', [['A + B', 'A + B'], ['A − B', 'A − B'], ['A B', 'A B']], 'cos 90° = 0, so R² = A² + B².', 'cos 90° = 0, তাই R² = A² + B²।', seed + 1),
      mcq('va-0', 'When θ = 0° the vectors', 'θ = ০° হলে ভেক্টর দুটো', 'add in a straight line', 'এক সরলরেখায় যোগ হয়', [['cancel completely', 'পুরোপুরি কাটে'], ['are always equal', 'সবসময় সমান'], ['become scalars', 'স্কেলার হয়ে যায়']], 'R = A + B when they are parallel.', 'সমান্তরাল হলে R = A + B।', seed + 2),
      mcq('va-180', 'When θ = 180° and A = B, the resultant is', 'θ = ১৮০° এবং A = B হলে লব্ধি', 'zero', 'শূন্য', [['2A', '2A'], ['A', 'A'], ['infinite', 'অসীম']], 'Equal-and-opposite vectors cancel.', 'সমান ও বিপরীত ভেক্টর কাটে।', seed + 3),
    ]
  }
  if (kind === 'buoyancy') {
    return [
      mcq('by-float', 'A block floats when its density is', 'ব্লক ভাসে যখন তার ঘনত্ব', 'less than the fluid', 'তরলের চেয়ে কম', [['greater than the fluid', 'তরলের চেয়ে বেশি'], ['exactly zero', 'ঠিক শূন্য'], ['equal to g', 'g-এর সমান']], 'Then weight < maximum buoyant force.', 'তখন ওজন সর্বোচ্চ উচ্ছ্বাসের চেয়ে কম।', seed + 1),
      mcq('by-arch', "Archimedes’ principle: buoyant force equals", 'আর্কিমিডিস: উচ্ছ্বাস সমান', 'weight of displaced fluid', 'অপসারিত তরলের ওজন', [['weight of the block', 'ব্লকের ওজন'], ['ρ of air only', 'শুধু বাতাসের ρ'], ['mass × v', 'ভর × v']], 'F_b = ρ_fluid V_sub g.', 'F_b = ρ_fluid V_sub g।', seed + 2),
      mcq('by-sink', 'If block density > fluid density the block', 'ব্লকের ঘনত্ব তরলের চেয়ে বেশি হলে', 'sinks', 'ডুবে', [['hovers in air', 'বাতাসে ভাসে'], ['becomes massless', 'ভরহীন হয়'], ['boils the fluid', 'তরল ফুটায়']], 'Weight exceeds the fully submerged buoyancy.', 'পূর্ণ নিমজ্জিত উচ্ছ্বাসের চেয়ে ওজন বেশি।', seed + 3),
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
