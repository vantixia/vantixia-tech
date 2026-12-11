// Builds docs/qa/e2e-report.md from docs/qa/e2e/results.json and docs/qa/e2e/lighthouse.json (if present).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const res = JSON.parse(readFileSync('docs/qa/e2e/results.json', 'utf8'));
const lh = existsSync('docs/qa/e2e/lighthouse.json') ? JSON.parse(readFileSync('docs/qa/e2e/lighthouse.json', 'utf8')) : [];
const tests = [];
const walk = (s, file) => {
  for (const sp of s.specs ?? []) for (const t of sp.tests) {
    const r = t.results.at(-1);
    tests.push({ title: sp.title, file: sp.file, project: t.projectName, status: r.status, errors: r.errors ?? [], ann: t.annotations });
  }
  for (const c of s.suites ?? []) walk(c, file);
};
res.suites.forEach((s) => walk(s, s.file));

const strip = (s) => s.replace(/\u001b\[[0-9;]*m/g, '');
const projects = [...new Set(tests.map((t) => t.project))];
const groupOf = (t) => t.title.split(':')[0];
const groups = [...new Set(tests.map(groupOf))];

const fails = []; // {browser,group,title,tag,evidence}
for (const t of tests) for (const e of t.errors) {
  const m = strip(e.message ?? '');
  const tag = m.match(/\[([a-z0-9-]+)\]/)?.[1] ?? 'test-error';
  const ev = m.replace(/\n[\s\S]*/, '').replace(/^Error: /, '') || m.slice(0, 200);
  const detail = tag === 'test-error' ? m.split('\n').slice(0, 3).join(' ').slice(0, 300) : ev.replace(`[${tag}] `, '');
  fails.push({ browser: t.project, group: groupOf(t), title: t.title, tag, evidence: detail.slice(0, 400) });
}

const count = (p, g) => {
  const ts = tests.filter((t) => t.project === p && (!g || groupOf(t) === g));
  const bad = ts.filter((t) => t.status === 'failed' || t.status === 'timedOut').length;
  const sk = ts.filter((t) => t.status === 'skipped').length;
  return { total: ts.length, pass: ts.length - bad - sk, fail: bad, skip: sk };
};
let out = `# E2E QA report\n\nGenerated ${new Date().toISOString()}. Suite: \`tests/e2e/\`, run with \`npm run e2e\`. Site: http://127.0.0.1:8080/ (static preview), 22 sitemap URLs plus 404.html.\n\n`;
const tot = projects.map((p) => count(p)).reduce((a, c) => ({ total: a.total + c.total, pass: a.pass + c.pass, fail: a.fail + c.fail, skip: a.skip + c.skip }), { total: 0, pass: 0, fail: 0, skip: 0 });
out += `## Totals\n\n**${tot.pass} passed, ${tot.fail} failed, ${tot.skip} skipped of ${tot.total} tests** (a test = one page+width, or one scenario; one test can hold several checks).\n\n`;
out += `| Check group | ${projects.join(' | ')} |\n|---|${projects.map(() => '---').join('|')}|\n`;
for (const g of groups) out += `| ${g} | ${projects.map((p) => { const c = count(p, g); return `${c.pass}/${c.total}${c.fail ? ' FAIL' : ''}${c.skip ? ' (' + c.skip + ' skipped)' : ''}`; }).join(' | ')} |\n`;
out += `| **all** | ${projects.map((p) => { const c = count(p); return `${c.pass}/${c.total}`; }).join(' | ')} |\n\n`;

// Per-check matrix (by tag)
const tagsFailed = [...new Set(fails.map((f) => f.tag))].sort();
out += `## Failures\n\n`;
if (!fails.length) out += `None. Every check passed in every browser.\n\n`;
else {
  out += `Distinct failing checks: ${tagsFailed.join(', ')}.\n\n| Browser | Test (page, width) | Check | Evidence |\n|---|---|---|---|\n`;
  for (const f of fails) out += `| ${f.browser} | ${f.title.replace(/\|/g, '/')} | ${f.tag} | ${f.evidence.replace(/\|/g, '/').replace(/\n/g, ' ')} |\n`;
  out += '\n';
}

// Check-level matrix from the per-check annotations emitted by check()
const cm = {};
for (const t of tests) for (const an of t.ann) if (an.type === 'check') {
  const [tag, r] = an.description.split('|');
  const c = ((cm[tag] ??= {})[t.project] ??= { pass: 0, fail: 0 });
  c[r]++;
}
const sum = (pr) => Object.values(cm).reduce((a, m) => { const c = m[pr]; return c ? { pass: a.pass + c.pass, fail: a.fail + c.fail } : a; }, { pass: 0, fail: 0 });
out += `## Check-level results (pass/fail counts, each count is one assertion instance)\n\n| Check | ${projects.join(' | ')} |\n|---|${projects.map(() => '---').join('|')}|\n`;
for (const tag of Object.keys(cm).sort()) out += `| ${tag} | ${projects.map((p) => { const c = cm[tag][p]; return c ? `${c.pass} pass${c.fail ? ' / ' + c.fail + ' FAIL' : ''}` : 'skipped'; }).join(' | ')} |\n`;
out += `| **total checks** | ${projects.map((p) => { const c = sum(p); return `${c.pass} pass / ${c.fail} fail`; }).join(' | ')} |\n\n`;
const skipped = tests.filter((t) => t.status === 'skipped');
if (skipped.length) out += `Skipped (harness limitation): ${skipped.map((t) => `[${t.project}] ${t.title}`).join('; ')}. Playwright WebKit follows Safari's default of not tabbing to links, so the link-based keyboard path cannot run there.\n\n`;
const totalChecks = projects.reduce((a, p) => { const c = sum(p); return { pass: a.pass + c.pass, fail: a.fail + c.fail }; }, { pass: 0, fail: 0 });
out += `**Total assertions: ${totalChecks.pass} passed, ${totalChecks.fail} failed.**\n\n`;
console.log('CHECKS', JSON.stringify(totalChecks));

// Weights
out += `## Page weight (transferred bytes: response headers + body, fresh cache, after scrolling the page)\n\n`;
const w = {};
for (const t of tests) if (t.file.includes('pages.spec') && t.title.includes('@')) {
  const m = t.title.match(/pages: (\S+) @(\d+)/);
  const a = t.ann.find((x) => x.type === 'weight');
  if (m && a) (w[m[1]] ??= {})[`${t.project}-${m[2]}`] = Number(a.description);
}
const kb = (n) => (n === undefined ? 'n/a' : (n / 1024).toFixed(1));
out += `| Page | chromium 1440 KB | chromium 390 KB | firefox 1440 KB | webkit 1440 KB |\n|---|---|---|---|---|\n`;
for (const p of Object.keys(w)) out += `| ${p} | ${kb(w[p]['chromium-1440'])} | ${kb(w[p]['chromium-390'])} | ${kb(w[p]['firefox-1440'])} | ${kb(w[p]['webkit-1440'])} |\n`;
out += '\n';

if (lh.length) {
  out += `## Lighthouse (Chrome stable via CLI, simulated throttling defaults, local server)\n\n| URL | Form | Perf | A11y | Best Practices | SEO | LCP | CLS | TBT |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of lh) out += `| ${r.url} | ${r.form} | ${r.performance} | ${r.accessibility} | ${r['best-practices']} | ${r.seo} | ${r.lcp} | ${r.cls} | ${r.tbt} |\n`;
  out += '\n';
  const notes = lh.flatMap((r) => (r.failedAudits ?? []).map((a) => `${r.url} (${r.form}): ${a}`));
  if (notes.length) out += `Lighthouse audits scoring below 1 in a11y/best-practices/SEO:\n\n${notes.map((n) => `- ${n}`).join('\n')}\n\n`;
}
out += `## Notes\n\n- The contact tests mask \`navigator.webdriver\` because the EmailJS SDK is configured with \`blockHeadless: true\` and would refuse (451) any automated browser before sending. All \`api.emailjs.com\` traffic is fulfilled by \`page.route\` stubs; nothing reaches EmailJS.\n- External links are only checked for syntax, https and \`rel\` (noopener); none were requested.\n- Weights are measured against the local static server; production (GitHub Pages) serves gzip/brotli, so text asset sizes here may be overstated if the local server does not compress. Check response sizes in firefox/webkit are non-zero (see table).\n- Links test runs per browser but is DOM-based and expected to behave identically.\n`;
writeFileSync('docs/qa/e2e-report.md', out);
console.log(out.slice(0, 1500));
