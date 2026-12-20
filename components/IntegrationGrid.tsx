'use client';
import { useState } from 'react';
import { Code } from './Interactive';
import { API_BASE } from '@/lib/snippets';

const KEY = 'process.env.CONTEXTKEEPER_API_KEY';
const loop = (call: string) => call;

const ITEMS = [
  { name: 'cURL', cat: 'Languages', d: 'Test any endpoint from your terminal.', lang: 'bash', code: `curl -X POST ${API_BASE}/memories/search \\\n  -H "Authorization: Bearer $CONTEXTKEEPER_API_KEY" -H "Content-Type: application/json" \\\n  -d '{"query":"travel preferences","user_id":"michael_r"}'` },
  { name: 'Python', cat: 'Languages', d: 'Use requests or httpx with two small helpers.', lang: 'python', code: `import os, requests\nH = {"Authorization": "Bearer " + os.environ["CONTEXTKEEPER_API_KEY"]}\n\ndef remember(text, user_id):\n    return requests.post("${API_BASE}/memories", headers=H, json={"text": text, "user_id": user_id}).json()\n\ndef recall(query, user_id, limit=5):\n    return requests.post("${API_BASE}/memories/search", headers=H, json={"query": query, "user_id": user_id, "limit": limit}).json()["results"]` },
  { name: 'TypeScript / Node.js', cat: 'Languages', d: 'Uses the built-in fetch, no dependency.', lang: 'ts', code: `const H = { Authorization: \`Bearer \${${KEY}}\`, "Content-Type": "application/json" };\nexport const remember = (text: string, user_id: string) =>\n  fetch("${API_BASE}/memories", { method: "POST", headers: H, body: JSON.stringify({ text, user_id }) }).then((r) => r.json());\nexport const recall = (query: string, user_id: string) =>\n  fetch("${API_BASE}/memories/search", { method: "POST", headers: H, body: JSON.stringify({ query, user_id, limit: 5 }) }).then((r) => r.json());` },
  { name: 'Go', cat: 'Languages', d: 'Standard library only.', lang: 'go', code: `body := strings.NewReader(\`{"query":"travel preferences","user_id":"michael_r"}\`)\nreq, _ := http.NewRequest("POST", "${API_BASE}/memories/search", body)\nreq.Header.Set("Authorization", "Bearer "+os.Getenv("CONTEXTKEEPER_API_KEY"))\nreq.Header.Set("Content-Type", "application/json")\nres, err := http.DefaultClient.Do(req)` },
  { name: 'Next.js route handler', cat: 'Frameworks', d: 'Recall before the model call, remember after.', lang: 'ts', code: `// app/api/chat/route.ts\nexport async function POST(req: Request) {\n  const { message, userId } = await req.json();\n  const { results } = await recall(message, userId);\n  const context = results.map((r: any) => "- " + r.content).join("\\n");\n  const reply = await callYourModel(\`Known about the user:\\n\${context}\\n\\nUser: \${message}\`);\n  await remember(message, userId);\n  return Response.json({ reply });\n}` },
  { name: 'Express', cat: 'Frameworks', d: 'A middleware that adds memory to req.', lang: 'js', code: `app.use(async (req, _res, next) => {\n  const userId = req.user?.id;\n  req.memory = userId && req.body?.message ? (await recall(req.body.message, userId)).results : [];\n  next();\n});` },
  { name: 'Any LLM provider', cat: 'Model providers', d: 'The same three steps work with Gemini, Claude, OpenAI or a local model.', lang: 'text', code: `1. results = POST /memories/search { query: userMessage, user_id }\n2. prompt  = "Known about the user:\\n" + results.map(r => "- " + r.content) + "\\n\\n" + userMessage\n3. reply   = yourModel(prompt)\n4. POST /memories { text: userMessage, user_id }` },
  { name: 'Gemini', cat: 'Model providers', d: 'Optional: ContextKeeper can use Gemini for higher-quality extraction when a key is configured on the server.', lang: 'text', code: `GEMINI_API_KEY=your-key   # server environment\nGEMINI_MODEL=gemini-2.0-flash\n\n# Without a key, a deterministic rule-based extractor is used.` },
];
const CATS = ['All', 'Languages', 'Frameworks', 'Model providers'];

export function IntegrationGrid() {
  const [cat, setCat] = useState('All');
  const list = ITEMS.filter((i) => cat === 'All' || i.cat === cat);
  return (
    <div>
      <div className="flex flex-wrap gap-2 border-b border-line bg-white px-5 py-5 sm:px-10" role="tablist">
        {CATS.map((c) => <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`px-4 py-2 font-mono text-[12px] uppercase ${cat === c ? 'bg-dark text-white' : 'border border-line hover:border-ink'}`}>{c}</button>)}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 [&>*]:min-w-0">
        {list.map((i) => (
          <div key={i.name} className="border-b border-line bg-white p-6 sm:p-8 md:border-r md:even:border-r-0">
            <p className="font-mono text-[11px] uppercase text-mute">{i.cat}</p>
            <h3 className="mt-2 text-[24px] font-medium tracking-tight">{i.name}</h3>
            <p className="mb-5 mt-2 text-[16px] text-ink/65">{i.d}</p>
            <Code code={loop(i.code)} lang={i.lang} />
          </div>
        ))}
      </div>
    </div>
  );
}
