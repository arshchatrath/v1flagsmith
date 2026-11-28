export const TIERS = {
  plankton: { name: 'Plankton', score: 10, emoji: '🫧', color: '#8fa3c4', blurb: 'The answer everyone blurts out.' },
  tooclever: { name: 'Too Clever', score: 15, emoji: '🤡', color: '#ff9f43', blurb: 'The obscure answer the whole school thought of.' },
  schooler: { name: 'Schooler', score: 30, emoji: '🐟', color: '#4de3ff', blurb: 'Solid — swims with the school.' },
  rare: { name: 'Rare', score: 60, emoji: '🦑', color: '#ff5252', blurb: 'An uncommon answer. Nice pull.' },
  deepcut: { name: 'Deep Cut', score: 85, emoji: '🏮', color: '#9d7bff', blurb: 'True obscurity. Few go this deep.' },
  krillion: { name: 'One in a Krillion', score: 100, emoji: '🌟', color: '#ffd166', blurb: 'The designated gem. Trench floor.' },
};
export const BANDS = [
  { min: 0, max: 150, tier: 'plankton', name: 'Plankton', text: 'Plenty of ocean left down there.' },
  { min: 151, max: 250, tier: 'schooler', name: 'Schooler', text: 'Swimming with the school.' },
  { min: 251, max: 350, tier: 'rare', name: 'Rare', text: 'Below the thermocline. Nice.' },
  { min: 351, max: 449, tier: 'deepcut', name: 'Deep cut', text: 'Seriously deep dive.' },
  { min: 450, max: 700, tier: 'krillion', name: 'One in a krillion', text: 'Trench dweller. Absurd.' },
];
export const ROUND_MS = 25000;
export const PREVIEW_MS = 3000;
export const ROUNDS = 7;
export const SALARY_LADDER = [
  { at: 0, salary: '₹20K' }, { at: 150, salary: '₹1L' }, { at: 300, salary: '₹3L' },
  { at: 450, salary: '₹5L' }, { at: 600, salary: '₹10L' },
];
export const salaryLevel = score => SALARY_LADDER.findLastIndex(step => score >= step.at);
export const salaryFor = score => SALARY_LADDER[Math.max(0, salaryLevel(score))].salary;
// CTC offer: climbs in a straight line between rungs, so every scored answer raises it.
const CTC_STEPS = [[0, 20000], [150, 100000], [300, 300000], [450, 500000], [600, 1000000]];
export function ctcFor(score) {
  const i = CTC_STEPS.findIndex(([at]) => at > score);
  if (i < 0) return CTC_STEPS.at(-1)[1];
  if (i === 0) return CTC_STEPS[0][1];
  const [a, low] = CTC_STEPS[i - 1], [b, high] = CTC_STEPS[i];
  return Math.round(low + (high - low) * (score - a) / (b - a));
}
export const rupees = value => !value ? `₹0` : value < 100000 ? `₹${Math.round(value / 1000)}K` : `₹${+(Math.floor(value / 10000) / 10).toFixed(1)}L`;
export const ctcText = score => rupees(ctcFor(score));
// Rupees one answer adds, on top of the score already earned.
export const ctcGain = (before, score) => rupees(ctcFor(before + score) - ctcFor(before));
export const scoreBefore = (results, i) => results.slice(0, i).reduce((s, r) => s + r.score, 0);
// Money units dropped on the pile after one question: at least 1, so the pile grows every time.
export const moneyFor = score => Math.max(1, Math.round(score / 10));
export const bandFor = score => [...BANDS].reverse().find(b => score >= b.min) || BANDS[0];
export const normalize = value => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
// Daily puzzles roll over at midnight India time (IST has no DST).
export function etDate(now = Date.now()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
}
export function resetAt(date) {
  const next = new Date(date + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
  return Date.parse(next.toISOString().slice(0, 10) + 'T00:00:00+05:30');
}
export function distance(a, b, limit = Infinity) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...next) > limit) return limit + 1;
    row = next;
  }
  return row[b.length];
}
export function matchAnswer(input, answers) {
  const key = normalize(input);
  if (!key || key.length > 256) return null;
  const commonAliases = { mashedpotatoes: ['mashed', 'mash'], frenchfries: ['fries'], bakedpotato: ['baked potato', 'jacket potato'] };
  const entries = answers.flatMap(a => [a.answer, ...(a.aliases || []), ...(commonAliases[normalize(a.answer)] || [])].map(word => ({ word, a, key: normalize(word) })));
  const exact = entries.find(e => e.key === key);
  if (exact) return { ...exact.a, correction: key !== normalize(exact.a.answer) };
  const allowance = key.length < 4 ? 0 : key.length < 8 ? 1 : 2;
  const candidates = entries.map(e => ({ ...e, d: distance(key, e.key, allowance) })).filter(e => e.d <= allowance).sort((a, b) => a.d - b.d);
  if (candidates.length && (!candidates[1] || candidates[0].d < candidates[1].d || candidates[0].a.answer === candidates[1].a.answer)) return { ...candidates[0].a, correction: true };
  return null;
}
export function shareText(day, results) {
  const score = results.reduce((s, r) => s + r.score, 0);
  return `Thapar Dive #${day} 🦐\nCTC offer ${ctcText(score)}\n${results.map(r => TIERS[r.tier]?.emoji || '⬛').join('')}\nhttps://thapar-dive.vercel.app`;
}
