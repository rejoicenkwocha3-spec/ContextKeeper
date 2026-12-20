import type { Metadata } from 'next';
import Link from 'next/link';
import { Code, CodeTabs } from '@/components/Interactive';
import { API_BASE, SNIPPETS } from '@/lib/snippets';

export const metadata: Metadata = { title: 'Docs', description: 'Quickstart and API reference for ContextKeeper.' };

const endpoints = [
  { m: 'POST', p: '/memories', d: 'Add memory. Extracts facts from text or messages and stores them.', body: '{ "text": "…" | "messages": [{role, content}], "user_id"?, "agent_id"?, "app_id"?, "run_id"?, "metadata"?, "infer"? }', res: '{ "results": [{ "id", "content", "labels", "event": "ADD" | "SUPERSEDE" | "NONE" }], "engine": "rules" | "gemini" | "verbatim" }' },
  { m: 'POST', p: '/memories/search', d: 'Retrieve the memories that matter for a query, ranked by relevance.', body: '{ "query": "…", "user_id"?, "agent_id"?, "app_id"?, "run_id"?, "limit"?: 1-50, "threshold"?: 0-1 }', res: '{ "results": [{ "id", "content", "labels", "score", "created_at", … }] }' },
  { m: 'GET', p: '/memories', d: 'List active memories. Filter with ?user_id=&agent_id=&app_id=&run_id=&limit=.', body: '', res: '{ "results": [ … ] }' },
  { m: 'GET', p: '/memories/{id}', d: 'Fetch one memory with its history.', body: '', res: '{ "id", "content", …, "history": [{ "event", "old_content", "new_content", "created_at" }] }' },
  { m: 'PUT', p: '/memories/{id}', d: 'Edit the text of a memory. The change is recorded in history.', body: '{ "content": "…" }', res: '{ "id", "content" }' },
  { m: 'DELETE', p: '/memories/{id}', d: 'Permanently delete a memory.', body: '', res: '{ "deleted": true }' },
];

export default function Docs() {
  return (
    <div className="border-b border-line">
      <div className="frame bg-white">
        <div className="grid lg:grid-cols-[260px_1fr]">
          <aside className="hidden border-r border-line p-8 lg:block"><nav className="sticky top-28 space-y-2 font-mono text-[12px] uppercase">
            {[['Quickstart', 'quickstart'], ['Authentication', 'auth'], ['Scopes', 'scopes'], ['API reference', 'api'], ['Errors & limits', 'errors'], ['Truth maintenance', 'truth']].map(([l, h]) => <a key={h} href={`#${h}`} className="block py-1.5 text-ink/70 hover:text-lav-600">{l}</a>)}
          </nav></aside>
          <article className="min-w-0 px-5 py-14 sm:px-10 sm:py-20 [&_h2]:mt-16 [&_h2]:scroll-mt-28 [&_h2]:text-[32px] [&_h2]:font-medium [&_h2]:tracking-tight [&_h3]:mt-10 [&_h3]:text-[20px] [&_h3]:font-medium [&_p]:mt-4 [&_p]:max-w-[720px] [&_p]:leading-relaxed [&_p]:text-ink/75 [&_code]:bg-lav-200/60 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[13px]">
            <p className="eyebrow !text-left">[ DOCUMENTATION ]</p>
            <h1 className="h1 mt-4 !text-[44px] sm:!text-[56px]">ContextKeeper docs</h1>
            <p className="lead mt-5 max-w-[640px]">Everything you need to add memory to an agent: a quickstart, the authentication model and every endpoint.</p>

            <h2 id="quickstart">Quickstart</h2>
            <p>1. <Link href="/signup" className="underline">Create an account</Link>. 2. Open <b>API keys</b> in the dashboard and create a key (it is shown once). 3. Store and retrieve a memory:</p>
            <div className="mt-6"><CodeTabs tabs={[{ label: 'REST', code: SNIPPETS.rest }, { label: 'TypeScript', code: SNIPPETS.ts }, { label: 'Python', code: SNIPPETS.py }]} /></div>
            <p>Then put the returned <code>content</code> values in your model prompt. You can check what is stored, and test queries, from the dashboard Playground.</p>

            <h2 id="auth">Authentication</h2>
            <p>Send your key in the <code>Authorization</code> header as <code>Bearer ck_live_…</code> (or in <code>X-API-Key</code>). Keys are shown once, stored only as hashes and can be revoked at any time. Call the API from your server, never from a browser or mobile app, because anyone holding the key can read and write that account&apos;s memory.</p>
            <p>Base URL: <code>{API_BASE}</code></p>

            <h2 id="scopes">Scopes</h2>
            <p>Every add and search must include at least one of <code>user_id</code>, <code>agent_id</code>, <code>app_id</code>, <code>run_id</code>. A memory is stored with exactly the identifiers you send, and a search returns only memories stored with matching identifiers, so one user&apos;s memory never appears in another user&apos;s results.</p>

            <h2 id="api">API reference</h2>
            <div className="mt-6 space-y-5">{endpoints.map((e) => (
              <div key={e.m + e.p} className="border border-line">
                <div className="flex flex-wrap items-center gap-3 border-b border-line bg-paper px-4 py-3"><span className={`px-2 py-0.5 font-mono text-[11px] text-white ${e.m === 'DELETE' ? 'bg-coral' : e.m === 'GET' ? 'bg-ink' : 'bg-lav-600'}`}>{e.m}</span><code className="!bg-transparent">/api/v1{e.p}</code></div>
                <div className="p-4"><p className="!mt-0">{e.d}</p>{e.body && <><p className="label !mb-1 mt-4">Request body</p><Code code={e.body} /></>}<p className="label !mb-1 mt-4">Response</p><Code code={e.res} /></div>
              </div>))}</div>
            <p>Add accepts <code>infer: false</code> to store the text exactly as given, without extraction.</p>

            <h2 id="errors">Errors and limits</h2>
            <div className="mt-4 overflow-x-auto border border-line"><table className="w-full text-left text-[15px]"><tbody>{[['400', 'Invalid request body or no scope provided'], ['401', 'Missing, malformed or revoked API key'], ['404', 'Memory not found'], ['429', 'Monthly add or retrieval limit for your plan reached'], ['500', 'Unexpected error']].map(([c, d]) => <tr key={c} className="border-b border-line last:border-0"><td className="px-4 py-3 font-mono">{c}</td><td className="px-4 py-3 text-ink/75">{d}</td></tr>)}</tbody></table></div>
            <p>Errors are JSON: <code>{`{ "error": "message" }`}</code>. Add and retrieval counts are metered per calendar month (UTC); see <Link href="/pricing" className="underline">pricing</Link>.</p>

            <h2 id="truth">Truth maintenance</h2>
            <p>When a new fact closely matches an existing one in the same scope, the older memory is marked superseded and no longer appears in search, but stays in history. Exact duplicates are ignored. Attributes a person has only one of (where they live, their employer, their email) are replaced when they change. Details are on the <Link href="/how-it-works" className="underline">how it works</Link> page.</p>
          </article>
        </div>
      </div>
    </div>
  );
}
