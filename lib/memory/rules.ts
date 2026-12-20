// Pure, deterministic memory logic (no I/O) so it can be unit tested.

const STOP = new Set('a an the and or but of to in on at for with is are was were be been am i me my you your it its this that these those as by from user'.split(' '));

export const tokens = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

export const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').replace(/[.!?\s]+$/, '').trim();

export function jaccard(a: string, b: string) {
  const A = new Set(tokens(a)), B = new Set(tokens(b));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

/** Card numbers, SSN-like and private-key material are never stored, regardless of account rules. */
export function looksSensitive(s: string) {
  const digits = s.replace(/[\s-]/g, '');
  return /\b(?:\d[ -]?){13,19}\b/.test(s) && /\d{13,19}/.test(digits) || /\b\d{3}-\d{2}-\d{4}\b/.test(s) || /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(s) || /\bsk_(live|test)_[A-Za-z0-9]{10,}/.test(s);
}

const CUES = /\b(i|i'm|i've|i'd|my|me|we|our|always|never|prefer|prefers|hate|hates|love|loves|like|likes|dislike|allergic|allergy|live|lives|moved|work|works|working|need|needs|want|wants|favorite|favourite|usually|only|don't|do not|can't|cannot)\b/i;

const LABELS: Record<string, string[]> = {
  travel: ['flight', 'fly', 'seat', 'hotel', 'airline', 'trip', 'travel', 'airport', 'booking', 'passport'],
  food: ['vegetarian', 'vegan', 'meal', 'allergic', 'allergy', 'diet', 'dietary', 'eat', 'coffee', 'restaurant', 'gluten'],
  work: ['job', 'work', 'company', 'role', 'team', 'manager', 'project', 'deadline', 'meeting', 'engineer'],
  health: ['doctor', 'medication', 'medical', 'symptom', 'therapy', 'blood', 'pain'],
  finance: ['budget', 'invoice', 'payment', 'salary', 'price', 'subscription', 'billing'],
  preferences: ['prefer', 'always', 'never', 'hate', 'love', 'like', 'favorite', 'favourite'],
  location: ['live', 'lives', 'moved', 'city', 'based in', 'timezone', 'from'],
  learning: ['learn', 'student', 'course', 'exam', 'study', 'homework', 'lesson'],
};

export function autoLabels(s: string, extra: string[] = []) {
  const l = s.toLowerCase();
  const out = new Set<string>();
  for (const [label, words] of Object.entries(LABELS)) if (words.some((w) => new RegExp(`\\b${w}`).test(l))) out.add(label);
  for (const e of extra) if (jaccard(e, s) > 0.12 || l.includes(e.toLowerCase())) out.add(e.toLowerCase());
  return [...out].slice(0, 5);
}

export interface Rules { include: string[]; exclude: string[]; labels: string[] }
export interface Candidate { content: string; labels: string[] }

/** Rule-based extraction used when no LLM key is configured, and as the fallback if the LLM call fails. */
export function heuristicExtract(text: string, rules: Rules): Candidate[] {
  const clauses = text
    .split(/(?<=[.!?])\s+|\n+|;\s+|\s+but\s+|,\s+(?=(?:and\s+)?i\s)/i)
    .map((c) => c.trim()).filter((c) => c.length > 3);
  let picked = clauses.filter((c) => CUES.test(c));
  if (!picked.length && text.trim().length <= 400) picked = [text.trim()];
  const out: Candidate[] = [];
  for (const raw of picked) {
    if (looksSensitive(raw)) continue;
    if (rules.exclude.some((x) => matchesRule(raw, x))) continue;
    if (rules.include.length && !rules.include.some((x) => matchesRule(raw, x))) continue;
    out.push({ content: toThirdPerson(raw), labels: autoLabels(raw, rules.labels) });
  }
  return dedupe(out);
}

/** A rule like "Passport and ID numbers" matches when most of its meaningful words appear. */
export function matchesRule(text: string, rule: string) {
  const r = tokens(rule);
  if (!r.length) return false;
  const t = new Set(tokens(text).map(stem));
  const hit = r.filter((w) => t.has(stem(w))).length;
  return r.length === 1 ? hit === 1 : hit / r.length >= 0.5;
}
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, '').slice(0, 5);

export function toThirdPerson(s: string) {
  let t = s.trim().replace(/[.!?]+$/, '');
  t = t.replace(/\bI'm\b/gi, 'User is').replace(/\bI've\b/gi, 'User has').replace(/\bI'd\b/gi, 'User would')
    .replace(/\bI am\b/gi, 'User is').replace(/\bI\b/g, 'User').replace(/\bmy\b/gi, "User's").replace(/\bme\b/gi, 'User');
  t = t.replace(/^(Always|Never)\b/, 'User: $1').replace(/\bUser User\b/g, 'User');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function dedupe(list: Candidate[]) {
  const seen = new Set<string>();
  return list.filter((c) => { const k = normalize(c.content); if (seen.has(k)) return false; seen.add(k); return true; });
}

export type Decision = { kind: 'duplicate'; existingId: string } | { kind: 'supersede'; existingId: string } | { kind: 'new' };

export const SUPERSEDE_THRESHOLD = 0.5;
/** Attributes a person has one value of at a time — a new value for these replaces the old one. */
const SINGLETON = new Set('lives live based moved works work job role name age email phone timezone favorite favourite employer city address birthday'.split(' '));

function overlapSingleton(a: string, b: string) {
  const A = new Set(tokens(a)), B = new Set(tokens(b));
  const shared = [...A].filter((t) => B.has(t));
  return shared.some((t) => SINGLETON.has(t)) && shared.length / Math.min(A.size, B.size) >= 0.5;
}

/** Truth maintenance: decide how a new fact relates to what is already stored in the same scope. */
export function decide(content: string, existing: { id: string; content: string }[]): Decision {
  let best: { id: string; sim: number } | null = null;
  for (const e of existing) {
    if (normalize(e.content) === normalize(content)) return { kind: 'duplicate', existingId: e.id };
    const sim = Math.max(jaccard(content, e.content), overlapSingleton(content, e.content) ? SUPERSEDE_THRESHOLD : 0);
    if (!best || sim > best.sim) best = { id: e.id, sim };
  }
  return best && best.sim >= SUPERSEDE_THRESHOLD ? { kind: 'supersede', existingId: best.id } : { kind: 'new' };
}
