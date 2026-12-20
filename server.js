// Startup file for Hostinger Node.js hosting (and any Node host).
// Hostinger sets PORT; run `npm run build` first. Equivalent to `next start`.
const { createServer } = require('node:http');
const next = require('next');

const port = parseInt(process.env.PORT || '3000', 10);
const app = next({ dev: false, hostname: '0.0.0.0', port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => handle(req, res)).listen(port, '0.0.0.0', () => console.log(`ContextKeeper ready on :${port}`));
}).catch((err) => { console.error(err); process.exit(1); });
