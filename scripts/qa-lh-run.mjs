// Pinned Lighthouse runner: node scripts/qa-lh-run.mjs <url> <mobile|desktop> <runs> <outPrefix> [blockedPattern]
// Writes <outPrefix>-<n>.json (git-ignored raw output) and prints one summary line per run plus the median.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const [url, form, runs, prefix, blocked] = process.argv.slice(2);
const scores = [];
for (let i = 1; i <= Number(runs); i++) {
  const out = `${prefix}-${i}.json`;
  const args = ['--yes', 'lighthouse@13.8.0', url, '--output=json', `--output-path=${out}`, '--quiet', '--chrome-flags=--headless=new --no-sandbox'];
  if (form === 'desktop') args.push('--preset=desktop');
  if (blocked) args.push(`--blocked-url-patterns=${blocked}`);
  spawnSync('npx', args, { stdio: 'ignore', shell: true });
  const r = JSON.parse(readFileSync(out, 'utf8'));
  const a = r.audits;
  const s = Math.round(r.categories.performance.score * 100);
  scores.push(s);
  console.log(`${form} run ${i}: perf ${s} a11y ${Math.round(r.categories.accessibility.score * 100)} LCP ${a['largest-contentful-paint'].displayValue} TBT ${a['total-blocking-time'].displayValue} CLS ${a['cumulative-layout-shift'].displayValue}`);
}
scores.sort((x, y) => x - y);
console.log(`${form} median perf: ${scores[Math.floor(scores.length / 2)]}`);
