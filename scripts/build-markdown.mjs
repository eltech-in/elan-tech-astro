// Markdown versions of every built page, for AI agents (4 Dec 2026).
// Writes dist/<page>/index.md beside each dist/<page>/index.html. public/.htaccess serves it when a
// request sends "Accept: text/markdown", and every page advertises it with a Link header and
// <link rel="alternate" type="text/markdown">. Only the <main> content is converted: no navigation,
// footer, scripts, styles, icons, decorative (aria-hidden) copies or form fields.
// Redirect stubs (pages without <main>) get no Markdown file.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const SITE = 'https://elan-tech.net';
const dist = join(process.cwd(), 'dist');

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name === '_astro' || name === 'api') continue;
      yield* pages(path);
    } else if (name === 'index.html') {
      yield path;
    }
  }
}

const decode = (s) => s
  .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&');
const yaml = (s) => JSON.stringify(s);

const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' });
td.use(gfm);
td.remove(['script', 'style', 'noscript', 'template', 'svg', 'iframe', 'video', 'audio', 'canvas', 'input', 'select', 'textarea', 'button', 'dialog']);
// Icon-only links (share buttons): use the accessible label, or drop them.
td.addRule('icon-links', {
  filter: (node) => node.nodeName === 'A' && !node.textContent.trim() && !node.querySelector('img[alt]:not([alt=""])'),
  replacement: (content, node) => {
    const label = node.getAttribute('aria-label') || node.getAttribute('title');
    return label ? `[${label}](${node.getAttribute('href')})` : '';
  },
});
td.addRule('hidden', {
  // Interactive carousels replace the old decorative tracks. Keep the text
  // alternative concise without hiding these links from screen readers.
  filter: (node) => node.getAttribute?.('aria-hidden') === 'true' || node.hasAttribute?.('hidden') || node.hasAttribute?.('data-work-rail'),
  replacement: () => '',
});
td.addRule('decorative-images', {
  filter: (node) => node.nodeName === 'IMG' && !(node.getAttribute('alt') || '').trim(),
  replacement: () => '',
});
td.addRule('forms', {
  filter: 'form',
  replacement: (content, node) => {
    const label = node.getAttribute('aria-label') || 'Form';
    return `\n\n*${label}: open this page in a browser to fill it in.*\n\n`;
  },
});
// Cards wrap whole blocks (headings, lists) in one <a>: keep the content, then add the link
// after it, instead of one long Markdown link around several paragraphs.
td.addRule('block-links', {
  filter: (node) => node.nodeName === 'A' && !!node.querySelector('div, p, h2, h3, h4, ul, ol, li'),
  replacement: (content, node) => {
    const first = content.trim().split('\n')[0].replace(/[*#_`\[\]]/g, '').trim();
    const label = node.querySelector('h2, h3, h4')?.textContent.trim() || first || 'Open';
    return `\n\n${content.trim()}\n\n[Open: ${label}](${node.getAttribute('href')})\n\n`;
  },
});
// Tailwind "block" spans split headings into lines on screen; keep a space between them in text.
td.addRule('block-spans', {
  filter: (node) => node.nodeName === 'SPAN' && /(^|\s)block(\s|$)/.test(node.getAttribute('class') || ''),
  replacement: (content) => ` ${content} `,
});

let written = 0;
let htmlBytes = 0;
let mdBytes = 0;
for (const file of pages(dist)) {
  const html = readFileSync(file, 'utf8');
  const start = html.indexOf('<main');
  const end = html.lastIndexOf('</main>');
  if (start === -1 || end === -1) continue;

  const url = `${SITE}/${relative(dist, file).replace(/index\.html$/, '')}`;
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? url;

  const main = html
    .slice(start, end + '</main>'.length)
    // Labelled icons (pricing ticks and crosses) keep their meaning as text.
    .replace(/<svg\b(?![^>]*aria-hidden="true")[^>]*\baria-label="([^"]+)"[^>]*>[\s\S]*?<\/svg>/g, ' <span>$1</span> ')
    .replace(/\s(href|src)="\/(?!\/)/g, ` $1="${SITE}/`)
    .replace(/\s(srcset|sizes|style|data-[\w-]+)="[^"]*"/g, '');

  const body = td.turndown(main)
    .replace(/[ \t]+$/gm, '')
    .replace(/(\S) {2,}(?=\S)/g, '$1 ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const md = [
    '---',
    `title: ${yaml(title)}`,
    description ? `description: ${yaml(description)}` : null,
    `url: ${canonical}`,
    'source: Markdown version of the HTML page at the URL above',
    '---',
    '',
    body,
    '',
  ].filter((line) => line !== null).join('\n');

  writeFileSync(file.replace(/index\.html$/, 'index.md'), md, 'utf8');
  written += 1;
  htmlBytes += html.length;
  mdBytes += md.length;
}

console.log(`Markdown versions written for ${written} pages (${Math.round(mdBytes / 1024)} KB vs ${Math.round(htmlBytes / 1024)} KB of HTML).`);
