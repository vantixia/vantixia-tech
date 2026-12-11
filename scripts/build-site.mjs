// Copies only the public website files into _site/ for GitHub Pages.
// Anything not on the allow-list (docs, drafts, notes, tooling) never gets published.
// Also strips TODO(rajnish) notes so internal reminders do not ship in public HTML or JS,
// and prints every note it strips so the build log shows what is still open.
// Finally minifies the published CSS (see minifyCss below).
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALLOW } from './site-files.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, '_site');
const VENDOR = `${sep}js${sep}vendor${sep}`;

// A comment containing TODO(rajnish), however many lines it spans.
const HTML_COMMENT = '<!--(?:(?!-->)[\\s\\S])*?TODO\\(rajnish\\)[\\s\\S]*?-->';
// Comment alone on its line(s): remove the whole line so no blank or indented orphan is left.
const HTML_TODO_LINE = new RegExp(`^[ \\t]*${HTML_COMMENT}[ \\t]*\\r?\\n`, 'gm');
// Comment sharing a line with markup: remove just the comment.
const HTML_TODO_INLINE = new RegExp(HTML_COMMENT, 'g');
// `// TODO(rajnish)` lines and TODO lines inside block comments.
const JS_TODO_LINE = /^[ \t]*(?:\/\/|\*)?[ \t]*TODO\(rajnish\).*\r?\n/gm;

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const oneLine = (text) => text.trim().replace(/^<!--|-->$/g, '').replace(/\s+/g, ' ').trim();

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const entry of ALLOW) {
  const src = join(ROOT, entry);
  if (!existsSync(src)) {
    console.error(`Missing allow-listed path: ${entry}`);
    process.exit(1);
  }
  cpSync(src, join(OUT, entry), { recursive: true });
}

const notes = [];
let strippedFiles = 0;
for (const file of walk(OUT)) {
  const ext = extname(file);
  if (ext !== '.html' && ext !== '.js') continue;
  if (file.includes(VENDOR)) continue;
  const rel = relative(OUT, file).split(sep).join('/');
  const before = readFileSync(file, 'utf8');
  const record = (match) => {
    notes.push({ file: rel, text: oneLine(match) });
    return '';
  };
  const after = ext === '.html'
    ? before.replace(HTML_TODO_LINE, record).replace(HTML_TODO_INLINE, record)
    : before.replace(JS_TODO_LINE, record);
  if (after !== before) {
    writeFileSync(file, after);
    strippedFiles++;
  }
}

// Conservative CSS minifier, zero dependencies: drops comments, collapses whitespace,
// and trims spaces only around { } ; , and after a colon. Strings and url(...) are
// copied untouched, and spaces around + - * / > ~ are kept (calc() and selectors need them).
function minifyCss(css) {
  let out = "";
  let i = 0;
  const n = css.length;
  const pushSpace = () => {
    if (out && !out.endsWith(" ")) out += " ";
  };
  while (i < n) {
    const ch = css[i];
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
      pushSpace();
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && css[j] !== ch) j += css[j] === "\\" ? 2 : 1;
      out += css.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (/^url\(/i.test(css.slice(i, i + 4))) {
      const end = css.indexOf(")", i);
      out += css.slice(i, end + 1);
      i = end + 1;
      continue;
    }
    if (/\s/.test(ch)) {
      while (i < n && /\s/.test(css[i])) i++;
      pushSpace();
      continue;
    }
    if ("{};,".includes(ch)) {
      out = out.replace(/ $/, "");
      if (ch === "}") out = out.replace(/;$/, "");
      out += ch;
      i++;
      while (i < n && /\s/.test(css[i])) i++;
      continue;
    }
    if (ch === ":") {
      out += ch;
      i++;
      while (i < n && /\s/.test(css[i])) i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out.trim() + "\n";
}

let cssBefore = 0;
let cssAfter = 0;
for (const file of walk(OUT).filter((f) => extname(f) === ".css")) {
  const before = readFileSync(file, "utf8");
  const after = minifyCss(before);
  cssBefore += Buffer.byteLength(before);
  cssAfter += Buffer.byteLength(after);
  writeFileSync(file, after);
}
if (cssBefore) console.log(`Minified CSS: ${cssBefore} -> ${cssAfter} bytes.`);

const leftovers = walk(OUT).filter((f) => /\.(html|js)$/.test(f) && !f.includes(VENDOR))
  .filter((f) => readFileSync(f, 'utf8').includes('TODO(rajnish)'))
  .map((f) => relative(OUT, f));

if (leftovers.length) {
  console.error(`TODO(rajnish) still present in published files:\n  ${leftovers.join('\n  ')}`);
  process.exit(1);
}

if (notes.length) {
  console.log(`Stripped ${notes.length} TODO(rajnish) note(s) from published files (not a failure; still open):`);
  for (const n of notes) console.log(`  ${n.file}: ${n.text}`);
}
console.log(`Built _site/ from ${ALLOW.length} allow-listed paths; stripped notes from ${strippedFiles} files.`);
