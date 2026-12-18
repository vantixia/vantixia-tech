// Runs each Playwright spec file on Firefox and WebKit as its own process with a hard timeout, so one slow file cannot stall the rest.
import { spawnSync } from 'node:child_process';
import { appendFileSync, writeFileSync, readdirSync } from 'node:fs';
const out = 'docs/qa/rebuild/phase6/e2e-engines.txt';
writeFileSync(out, '');
const specs = readdirSync('tests/e2e').filter((f) => f.endsWith('.spec.ts'));
for (const eng of process.argv.slice(2).length ? process.argv.slice(2) : ['firefox', 'webkit']) {
  for (const s of specs) {
    const t0 = Date.now();
    const r = spawnSync('npx', ['playwright', 'test', `tests/e2e/${s}`, `--project=${eng}`, '--reporter=dot', '--timeout=45000'], { env: { ...process.env, E2E_ORIGIN: 'http://127.0.0.1:5174', E2E_JSON: 'docs/qa/rebuild/phase6/_tmp.json' }, timeout: 420000, shell: true, encoding: 'utf8', killSignal: 'SIGKILL' });
    const tail = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-4).join(' | ').replace(/\s+/g, ' ').slice(0, 260);
    appendFileSync(out, `${eng} ${s} (${Math.round((Date.now() - t0) / 1000)}s) exit=${r.status ?? 'TIMEOUT'} :: ${tail}\n`);
  }
}
appendFileSync(out, 'ALLDONE\n');
