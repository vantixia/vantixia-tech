// Runs the pinned Lighthouse runner (scripts/qa-lh-run.mjs) over a set of pages, desktop and mobile, three runs each.
// Usage: node scripts/qa-lh-set.mjs <outDir> <baseUrl> <name:path> ...   e.g. about:/about/
import { spawnSync } from 'node:child_process';
const [out, base, ...pairs] = process.argv.slice(2);
for (const pair of pairs) {
  const [name, path] = pair.split(':');
  for (const form of ['desktop', 'mobile']) {
    console.log(`== ${name} ${form}`);
    spawnSync('node', ['scripts/qa-lh-run.mjs', base + path, form, '3', `${out}/${name}-${form}`], { stdio: 'inherit' });
  }
}
console.log('ALLDONE');
