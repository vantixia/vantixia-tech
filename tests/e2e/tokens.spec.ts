import { expect, test } from '@playwright/test';

// The chapter system (css/site.css, layer "chapter"): every text token must reach 4.5:1 and every UI
// boundary token 3:1 against each surface of its ground, read from the browser's computed values.
const TEXT = ['--text-strong', '--text', '--muted', '--faint', '--blue-text', '--blue-text-hover', '--red-text', '--ok', '--err'];
const UI = ['--blue-ui', '--red-ui', '--line-input'];
const SURFACES = ['--ground', '--raised', '--raised-2'];

for (const chapter of ['ink', 'paper'] as const) {
  test(`tokens: contrast on ${chapter}`, async ({ page }) => {
    await page.goto('/404.html');
    const rows = await page.evaluate(
      ({ chapter, TEXT, UI, SURFACES }) => {
        const host = document.createElement('section');
        host.dataset.chapter = chapter;
        document.body.append(host);
        const probe = document.createElement('span');
        host.append(probe);
        // resolve a token to rgb() through a real property, so var() chains are followed
        const rgb = (token: string) => {
          probe.style.color = `var(${token})`;
          const m = getComputedStyle(probe).color.match(/[\d.]+/g)!.map(Number);
          return m.slice(0, 3);
        };
        const lum = ([r, g, b]: number[]) => {
          const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const ratio = (a: number[], b: number[]) => {
          const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
          return (x + 0.05) / (y + 0.05);
        };
        const out: { token: string; surface: string; ratio: number; need: number }[] = [];
        for (const s of SURFACES) {
          const bg = rgb(s);
          for (const t of TEXT) out.push({ token: t, surface: s, ratio: ratio(rgb(t), bg), need: 4.5 });
          for (const t of UI) out.push({ token: t, surface: s, ratio: ratio(rgb(t), bg), need: 3 });
        }
        out.push({ token: '--btn-text', surface: '--btn-bg', ratio: ratio(rgb('--btn-text'), rgb('--btn-bg')), need: 4.5 });
        out.push({ token: '--btn-text', surface: '--btn-bg-hover', ratio: ratio(rgb('--btn-text'), rgb('--btn-bg-hover')), need: 4.5 });
        host.remove();
        return out;
      },
      { chapter, TEXT, UI, SURFACES },
    );
    const low = rows.filter((r) => r.ratio < r.need).map((r) => `${r.token} on ${r.surface} ${r.ratio.toFixed(2)}`);
    expect(low, `tokens below their contrast floor on ${chapter}`).toEqual([]);
    expect(rows.length).toBe(SURFACES.length * (TEXT.length + UI.length) + 2);
  });
}

test('tokens: a paper chapter swaps ground and text', async ({ page }) => {
  await page.goto('/404.html');
  const [ink, paper] = await page.evaluate(() => {
    const read = (c: string) => {
      const s = document.createElement('section');
      s.dataset.chapter = c;
      s.textContent = 'x';
      document.body.append(s);
      const cs = getComputedStyle(s);
      const v = [cs.backgroundColor, cs.color];
      s.remove();
      return v;
    };
    return [read('ink'), read('paper')];
  });
  expect(ink).toEqual(['rgb(7, 9, 13)', 'rgb(223, 228, 236)']);
  expect(paper).toEqual(['rgb(232, 235, 240)', 'rgb(31, 38, 54)']);
});
