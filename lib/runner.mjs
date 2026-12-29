import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { createRequire } from 'node:module';

export const MOCK_PORT = 4010;
const N8N_PORT = 5690;

// Solutions may only use these nodes, so nobody has to run arbitrary shell or file access.
const ALLOWED = new Set(['webhook', 'httpRequest', 'if', 'switch', 'filter', 'set', 'code', 'merge',
  'splitOut', 'aggregate', 'removeDuplicates', 'splitInBatches', 'wait', 'noOp', 'respondToWebhook',
  'stopAndError', 'dateTime', 'limit', 'sort', 'summarize', 'stickyNote'].map((n) => `n8n-nodes-base.${n}`));

const require = createRequire(import.meta.url);
const n8nBin = join(dirname(require.resolve('n8n/package.json')), 'bin', 'n8n');

export function loadWorkflow(file) {
  const wf = JSON.parse(readFileSync(file, 'utf8'));
  const bad = wf.nodes.filter((n) => !ALLOWED.has(n.type)).map((n) => `${n.name} (${n.type})`);
  if (bad.length) throw new Error(`Node types not allowed: ${bad.join(', ')}`);
  const hooks = wf.nodes.filter((n) => n.type === 'n8n-nodes-base.webhook');
  if (hooks.length !== 1) throw new Error('Workflow needs exactly one Webhook node');
  Object.assign(hooks[0].parameters, { path: 'challenge', httpMethod: 'POST' });
  hooks[0].webhookId = 'challenge';
  // Keep only what is needed to run: pinned data and other export extras are dropped.
  const nodes = wf.nodes.map(({ credentials, ...node }) => node);
  return { nodes, connections: wf.connections, settings: { executionOrder: 'v1' }, id: 'challenge00000001', name: 'challenge', active: false };
}

function startMock(handler) {
  const calls = [];
  const server = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const url = new URL(req.url, 'http://mock');
    let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { body = raw; }
    const call = { method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body };
    calls.push(call);
    const [status, json] = handler(call) ?? [404, { error: 'unknown route' }];
    res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(json));
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(MOCK_PORT, '127.0.0.1', () => resolve({ server, calls }));
  });
}

export async function runChallenge(challenge, workflowFile) {
  const workflow = loadWorkflow(workflowFile);
  const home = mkdtempSync(join(tmpdir(), 'n8n-check-'));
  const env = {
    ...process.env, N8N_USER_FOLDER: home, N8N_PORT: String(N8N_PORT), N8N_LISTEN_ADDRESS: '127.0.0.1',
    N8N_DIAGNOSTICS_ENABLED: 'false', N8N_VERSION_NOTIFICATIONS_ENABLED: 'false',
    N8N_TEMPLATES_ENABLED: 'false', N8N_RUNNERS_BROKER_PORT: '5691',
    NO_PROXY: '127.0.0.1,localhost', no_proxy: '127.0.0.1,localhost',
  };
  let n8n, mock, log = '';
  try {
    const file = join(home, 'workflow.json');
    writeFileSync(file, JSON.stringify(workflow));
    const cli = (...args) => execFileSync(process.execPath, [n8nBin, ...args], { env, stdio: 'pipe' });
    cli('import:workflow', `--input=${file}`);
    cli('publish:workflow', `--id=${workflow.id}`);

    const test = challenge.create();
    mock = await startMock(test.handler);
    n8n = spawn(process.execPath, [n8nBin, 'start'], { env });
    n8n.stdout.on('data', (d) => { log += d; });
    n8n.stderr.on('data', (d) => { log += d; });
    const deadline = Date.now() + 90_000;
    while (!log.includes('Editor is now accessible')) {
      if (Date.now() > deadline || n8n.exitCode !== null) throw new Error(`n8n did not start:\n${log}`);
      await new Promise((r) => setTimeout(r, 250));
    }
    const send = async (payload) => {
      // n8n registers webhooks a moment after it reports ready.
      let out = await post(payload);
      for (let i = 0; i < 40 && out.status === 404 && JSON.stringify(out.body).includes('not registered'); i++) {
        await new Promise((r) => setTimeout(r, 500));
        out = await post(payload);
      }
      return out;
    };
    const post = async (payload) => {
      const res = await fetch(`http://127.0.0.1:${N8N_PORT}/webhook/challenge`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(30_000),
      });
      const text = await res.text();
      let body = text;
      try { body = JSON.parse(text); } catch { /* not JSON */ }
      return { status: res.status, body };
    };
    try { await test.run({ send, calls: mock.calls }); } finally { if (process.env.CHECK_DEBUG) console.log(log); }
  } finally {
    if (n8n && n8n.exitCode === null) {
      const gone = new Promise((r) => n8n.once('exit', r));
      n8n.kill('SIGTERM');
      const force = setTimeout(() => n8n.kill('SIGKILL'), 10_000);
      await gone;
      clearTimeout(force);
    }
    mock?.server.closeAllConnections();
    mock?.server.close();
    rmSync(home, { recursive: true, force: true });
  }
}
