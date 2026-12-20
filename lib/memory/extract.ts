import 'server-only';
import { heuristicExtract, looksSensitive, matchesRule, autoLabels, dedupe, type Candidate, type Rules } from './rules';

/**
 * Turns raw text into compact memories. Uses Gemini when GEMINI_API_KEY is set (structured JSON output,
 * validated), otherwise — or if the call fails — the deterministic rule-based extractor.
 */
export async function extractMemories(text: string, rules: Rules): Promise<{ items: Candidate[]; engine: 'gemini' | 'rules' }> {
  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const items = await viaGemini(text, rules, key);
      return { items, engine: 'gemini' };
    } catch (e) {
      console.error('[extract] Gemini failed, using rules:', (e as Error).message);
    }
  }
  return { items: heuristicExtract(text, rules), engine: 'rules' };
}

async function viaGemini(text: string, rules: Rules, key: string): Promise<Candidate[]> {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const prompt = [
    'Extract durable facts and preferences about the user from the text below. One short third-person sentence per fact. Ignore small talk.',
    rules.include.length ? `ONLY keep facts about: ${rules.include.join('; ')}.` : '',
    rules.exclude.length ? `NEVER keep facts about: ${rules.exclude.join('; ')}.` : '',
    rules.labels.length ? `Prefer these labels when they fit: ${rules.labels.join(', ')}.` : '',
    'Return JSON: {"memories":[{"content":string,"labels":string[]}]}. Return {"memories":[]} if nothing qualifies.',
    '--- TEXT ---', text.slice(0, 8000),
  ].filter(Boolean).join('\n');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0 } }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const json = await res.json();
  const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed?.memories)) throw new Error('Unexpected Gemini response shape');
  const out: Candidate[] = [];
  for (const m of parsed.memories.slice(0, 20)) {
    if (typeof m?.content !== 'string' || m.content.length < 3 || m.content.length > 500) continue;
    if (looksSensitive(m.content) || rules.exclude.some((x) => matchesRule(m.content, x))) continue;
    const labels = Array.isArray(m.labels) ? m.labels.filter((l: unknown) => typeof l === 'string').map((l: string) => l.toLowerCase().slice(0, 30)).slice(0, 5) : [];
    out.push({ content: m.content.trim(), labels: labels.length ? labels : autoLabels(m.content, rules.labels) });
  }
  return dedupe(out);
}
