// Fails the build when a post breaks a house rule. Runs before every deploy.
import { readdirSync, readFileSync } from 'node:fs';
import { newsletter, legalReady } from '../src/lib/site.mjs';

const dir = new URL('../src/content/posts/', import.meta.url);
const RESERVED = ['about', 'index', '404', 'rss', 'impressum', 'privacy', 'projects', 'og', 'images', 'home', 'llms'];
const BANNED = [/\bdelve/i, /\btapestry\b/i, /\blandscape\b/i, /\bunlock/i, /\bgame.?changer/i, /in today's/i, /here's the thing/i, /let that sink in/i, /\bnot just\b/i, /\blizard brain\b/i, /\blinchpin\b/i, /people like us/i, /\btribe/i];
// Exhibits (code, diagrams, images) are taken out before anything is counted or checked as prose.
const CODE = /```[\s\S]*?```/g;
const FIGURE = /<figure[\s\S]*?<\/figure>/g;
const NOTES = /^\[\^[^\]]+\]:.*$/gm;
const strip = (s) => s.replace(CODE, ' ').replace(FIGURE, ' ').replace(NOTES, ' ').replace(/\[\^[^\]]+\]/g, '').replace(/<\/?mark>/g, '');
const words = (s) => strip(s).split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;

const seen = new Map();
let failed = false;
for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
  const m = readFileSync(new URL(file, dir), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) { console.error(`FAIL ${file}: no front matter`); failed = true; continue; }
  const [, head, body] = m;
  const prose = strip(body);
  const code = body.match(CODE) ?? [];
  const figures = body.match(FIGURE) ?? [];
  const errors = [];
  const get = (k) => head.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim();
  const n = Number(get('number') ?? NaN);
  const count = words(body);
  if (!/^[a-z0-9-]+\.md$/.test(file) || RESERVED.includes(file.slice(0, -3))) errors.push('file name must be lowercase-with-hyphens and not a reserved page');
  if (!Number.isInteger(n) || n < 1) errors.push('number missing');
  if (seen.has(n)) errors.push(`number ${n} already used by ${seen.get(n)}`);
  seen.set(n, file);
  if (count > 300) errors.push(`${count} words, the limit is 300`);
  if (count < 150 && get('short') !== 'true') errors.push(`${count} words, the minimum is 150 (set short: true if deliberate)`);
  if (/[\u2014\u2013]/.test(head + body)) errors.push('contains an em or en dash');
  if (prose.includes('!')) errors.push('contains an exclamation mark');
  if (/\[ASK/i.test(prose)) errors.push('has an open [ASK] gap');
  if (/^#{1,6} /m.test(prose)) errors.push('contains a heading');
  if (code.some((c) => /^```\s*\n/.test(c))) errors.push('snippet needs a language after the opening ```');
  // A block ending in <cite> is somebody else's words. Any other block is a highlight.
  const blocks = prose.match(/^>.*(?:\n>.*)*/gm) ?? [];
  const quotes = blocks.filter((q) => q.includes('<cite>'));
  if (quotes.length > 1) errors.push('more than 1 quote from somebody else');
  for (const q of quotes) {
    if (!/<cite>.*(\]\(https?:|href="https?:|\[\^).*<\/cite>/.test(q)) errors.push('quote needs a link or footnote to its source inside <cite>');
    if (words(q.replace(/<cite>.*<\/cite>/, '')) > 40) errors.push('quote is over 40 words');
  }
  if ((body.match(/<mark>/g) ?? []).length + blocks.length - quotes.length > 2) errors.push('more than 2 highlights');
  const refs = new Set([...body.matchAll(/\[\^([^\]]+)\](?!:)/g)].map((x) => x[1]));
  const defs = new Set([...body.matchAll(/^\[\^([^\]]+)\]:/gm)].map((x) => x[1]));
  for (const r of refs) if (!defs.has(r)) errors.push(`footnote ${r} has no note`);
  for (const d of defs) if (!refs.has(d)) errors.push(`note ${d} is never cited`);
  if (code.length + figures.length > 2) errors.push(`${code.length + figures.length} exhibits, the limit is 2`);
  for (const c of code) {
    const lines = c.split('\n').slice(1, -1);
    if (lines.length > 15) errors.push(`snippet has ${lines.length} lines, the limit is 15`);
    if (lines.some((l) => l.length > 72)) errors.push('snippet has a line over 72 characters');
  }
  for (const f of figures) {
    if (/\n\s*\n/.test(f)) errors.push('figure contains a blank line, which breaks Markdown');
    if (!/<svg[^>]*aria-label="[^"]{15,}"/.test(f) && !/<img[^>]*alt="[^"]{15,}"/.test(f)) errors.push('figure needs a real description (aria-label on svg, alt on img)');
    // An original cartoon made for the post needs a short caption instead of a credit.
    const cartoon = f.startsWith('<figure class="cartoon">');
    if (cartoon) {
      const caption = words((f.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? '').replace(/<[^>]+>/g, ''));
      if (!caption) errors.push('cartoon needs a caption');
    }
    if (!cartoon && /<img/.test(f) && !/<figcaption>[\s\S]*(<a |by Efe)/.test(f)) errors.push('image needs a credit in its caption, with a link');
  }
  if (/!\[|<img|<svg/.test(prose)) errors.push('put images and diagrams inside <figure>');
  for (const b of BANNED) if (b.test(prose)) errors.push(`banned phrase: ${prose.match(b)[0]}`);
  if (errors.length) failed = true;
  console.log(`${errors.length ? 'FAIL' : 'ok  '} ${String(n).padStart(2, '0')} ${file} (${count} words${code.length + figures.length ? `, ${code.length + figures.length} exhibit` : ''})${errors.map((e) => `\n       ${e}`).join('')}`);
}
if (newsletter.action && !(legalReady && newsletter.provider)) {
  console.error('FAIL site.mjs: the signup form needs the Impressum and privacy details filled in first');
  failed = true;
}
if (failed) process.exit(1);
