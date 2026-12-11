import { test } from '@playwright/test';
import { SITEMAP_PATHS, ORIGIN, check } from './helpers';

test('links: every internal href and asset src returns 200; externals are well-formed', async ({ page, request }) => {
  test.setTimeout(240_000);
  const pages = [...SITEMAP_PATHS, '/404.html'];
  const internal = new Map<string, Set<string>>();
  const ids = new Map<string, Set<string>>();
  const anchors: { from: string; target: string; hash: string }[] = [];
  const externals = new Map<string, { rel: string; target: string; from: string }>();

  for (const p of pages) {
    await page.goto(p, { waitUntil: 'domcontentloaded' });
    const data = await page.evaluate(() => {
      const refs: { url: string; kind: string; rel: string; target: string; tag: string }[] = [];
      const add = (url: string | null, el: Element, kind: string) => {
        if (url) refs.push({ url, kind, rel: el.getAttribute('rel') ?? '', target: el.getAttribute('target') ?? '', tag: el.tagName });
      };
      document.querySelectorAll('a[href]').forEach((e) => add(e.getAttribute('href'), e, 'href'));
      document.querySelectorAll('link[href]').forEach((e) => add(e.getAttribute('href'), e, 'asset'));
      document.querySelectorAll('[src]').forEach((e) => add(e.getAttribute('src'), e, 'asset'));
      document.querySelectorAll('[srcset]').forEach((e) =>
        e.getAttribute('srcset')!.split(',').forEach((s) => add(s.trim().split(/\s+/)[0], e, 'asset')),
      );
      document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]').forEach((e) => add(e.getAttribute('content'), e, 'asset'));
      return { refs, ids: [...document.querySelectorAll('[id]')].map((e) => e.id) };
    });
    ids.set(p, new Set(data.ids));
    for (const r of data.refs) {
      let u: URL;
      try {
        u = new URL(r.url, ORIGIN + p);
      } catch {
        check('link-syntax', false, `${p}: invalid URL "${r.url}"`);
        continue;
      }
      if (u.protocol === 'mailto:' || u.protocol === 'tel:') {
        check('link-mailto-syntax', /^mailto:[^@\s]+@[^@\s?]+/.test(u.href) || u.protocol === 'tel:', `${p}: ${r.url}`);
        continue;
      }
      const isLocalHost = u.origin === ORIGIN;
      const isSelfProd = u.hostname === 'tech.vantixia.in' && r.tag !== 'A';
      if (isLocalHost || (isSelfProd && r.kind === 'asset') || (u.hostname === 'tech.vantixia.in')) {
        const target = u.pathname + u.search;
        if (!internal.has(target)) internal.set(target, new Set());
        internal.get(target)!.add(p);
        if (u.hash.length > 1 && isLocalHost) anchors.push({ from: p, target: u.pathname, hash: u.hash.slice(1) });
      } else if (u.protocol === 'https:' || u.protocol === 'http:') {
        check('link-external-https', u.protocol === 'https:', `${p}: ${r.url} is not https`);
        if (r.tag === 'A' && !externals.has(u.href)) externals.set(u.href, { rel: r.rel, target: r.target, from: p });
        if (r.tag === 'A') check('link-external-rel', /noopener/.test(r.rel), `${p}: ${u.href} rel="${r.rel}"`);
        if (r.tag !== 'A') check('link-external-asset', false, `${p}: external asset ${u.href}`);
      } else {
        check('link-syntax', false, `${p}: unexpected scheme ${r.url}`);
      }
    }
  }

  for (const [url, from] of internal) {
    const res = await request.get(ORIGIN + url, { maxRedirects: 0 });
    check('link-internal-200', res.status() === 200, `${url} -> ${res.status()} (linked from ${[...from].slice(0, 3).join(', ')})`);
  }
  for (const a of anchors) {
    const key = a.target === '' ? a.from : a.target;
    const set = ids.get(key);
    if (set) check('link-anchor-exists', set.has(a.hash), `${a.from} -> ${key}#${a.hash} has no matching id`);
  }
  test.info().annotations.push({ type: 'stats', description: `${internal.size} internal URLs, ${externals.size} external, ${anchors.length} anchors` });
});
