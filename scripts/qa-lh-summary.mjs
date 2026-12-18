// Summarises Lighthouse JSON files: node scripts/qa-lh-summary.mjs file.json ...
// Prints performance, LCP, TBT, CLS and the five longest main-thread tasks per run.
import { readFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  const r = JSON.parse(readFileSync(file, 'utf8'));
  const a = r.audits;
  const tasks = (a['long-tasks']?.details?.items || []).slice(0, 4).map((t) => `${Math.round(t.duration)}ms@${Math.round(t.startTime)} ${String(t.url || '').split('/').pop()}`);
  console.log(
    file.split(/[\\/]/).pop(),
    Math.round(r.categories.performance.score * 100),
    'LCP', a['largest-contentful-paint'].displayValue,
    'TBT', a['total-blocking-time'].displayValue,
    'CLS', a['cumulative-layout-shift'].displayValue,
    '| tasks:', tasks.join('; ') || 'none',
  );
}
