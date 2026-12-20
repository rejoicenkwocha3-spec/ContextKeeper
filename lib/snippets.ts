const BASE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://your-domain.com').replace(/\/$/, '') + '/api/v1';
export const API_BASE = BASE;

export const SNIPPETS = {
  rest: `# 1. Store what the user said
curl -X POST ${BASE}/memories \\
  -H "Authorization: Bearer $CONTEXTKEEPER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"text": "I always want a window seat and I hate aisle seats.", "user_id": "michael_r"}'

# 2. Retrieve what matters for the next request
curl -X POST ${BASE}/memories/search \\
  -H "Authorization: Bearer $CONTEXTKEEPER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"query": "Book my usual flight for Thursday", "user_id": "michael_r", "limit": 5}'`,
  ts: `const BASE = "${BASE}";
const headers = {
  Authorization: \`Bearer \${process.env.CONTEXTKEEPER_API_KEY}\`,
  "Content-Type": "application/json",
};

await fetch(\`\${BASE}/memories\`, {
  method: "POST", headers,
  body: JSON.stringify({ text: "I always want a window seat.", user_id: "michael_r" }),
});

const { results } = await fetch(\`\${BASE}/memories/search\`, {
  method: "POST", headers,
  body: JSON.stringify({ query: "Book my usual flight", user_id: "michael_r", limit: 5 }),
}).then((r) => r.json());`,
  py: `import os, requests

BASE = "${BASE}"
H = {"Authorization": f"Bearer {os.environ['CONTEXTKEEPER_API_KEY']}"}

requests.post(f"{BASE}/memories", headers=H,
              json={"text": "I always want a window seat.", "user_id": "michael_r"})

hits = requests.post(f"{BASE}/memories/search", headers=H,
                     json={"query": "Book my usual flight", "user_id": "michael_r", "limit": 5}).json()["results"]`,
};
