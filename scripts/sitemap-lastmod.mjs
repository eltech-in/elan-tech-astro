// Adds <lastmod> to every URL in dist/sitemap-0.xml (4 Dec 2026), so crawlers and agents can see
// what changed. Dates are real, never the build time:
//   - blog posts: the post's updatedDate, else publishDate (the same date the page shows)
//   - blog index and category pages: the newest post they list (or the route file, if newer)
//   - every other page: the last git commit of its route file, or of a src/data file it imports
// Needs full git history: the deploy workflow checks out with fetch-depth 0. A page whose source
// can't be found fails the build rather than getting a made-up date.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const root = process.cwd();
const sitemapPath = join(root, 'dist', 'sitemap-0.xml');
const pagesDir = join(root, 'src', 'pages');
const blogDir = join(root, 'src', 'content', 'blog');

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
if (git('rev-parse', '--is-shallow-repository') === 'true') {
  throw new Error('sitemap-lastmod: shallow git clone. Check out with fetch-depth: 0 so page dates are real.');
}

const commitCache = new Map();
function lastCommit(file) {
  if (!commitCache.has(file)) {
    const out = git('log', '-1', '--format=%cI', '--', file);
    commitCache.set(file, out ? new Date(out) : null);
  }
  return commitCache.get(file);
}
const newest = (dates) => dates.filter(Boolean).reduce((a, b) => (b > a ? b : a), null);

const now = new Date();

// Blog posts from front matter (same fields the post layout uses for dateModified).
const posts = readdirSync(blogDir)
  .filter((f) => /\.mdx?$/.test(f))
  .map((f) => {
    const fm = readFileSync(join(blogDir, f), 'utf8').split('---')[1] ?? '';
    const field = (name) => fm.match(new RegExp(`^${name}:\\s*["']?([0-9]{4}-[0-9]{2}-[0-9]{2})`, 'm'))?.[1];
    const toDate = (value) => (value ? new Date(`${value}T00:00:00+05:30`) : null);
    const published = toDate(field('publishDate'));
    const updated = toDate(field('updatedDate'));
    // 14 Dec 2026: never list a future date. A post whose publishDate is still ahead is hidden
    // (unless publishEarly), so it adds nothing; an updatedDate still ahead falls back to the
    // file's last commit, which is when the change really went out.
    const hidden = published > now && !/^publishEarly:\s*true/m.test(fm);
    let date = updated ?? published;
    if (date > now) date = newest([lastCommit(join(blogDir, f)), published && published <= now ? published : null]);
    return {
      slug: f.replace(/\.mdx?$/, ''),
      category: fm.match(/^category:\s*["']?([a-z-]+)/m)?.[1],
      date: hidden ? null : date,
    };
  });

function routeFile(path) {
  const base = path ? join(pagesDir, path) : join(pagesDir, 'index');
  for (const candidate of [`${base}.astro`, `${base}.md`, `${base}.mdx`, join(base, 'index.astro'), join(base, 'index.md'), join(base, 'index.mdx')]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

// src/data modules the route imports directly (e.g. cities.ts, products.ts): their edits change the page.
function dataImports(file) {
  const source = readFileSync(file, 'utf8');
  const files = [];
  for (const [, spec] of source.matchAll(/from\s+['"](\.{1,2}\/[^'"]*\/data\/[^'"]+)['"]/g)) {
    const base = resolve(dirname(file), spec);
    const hit = [base, `${base}.ts`, `${base}.js`, `${base}.json`].find((p) => existsSync(p) && !p.endsWith('/'));
    if (hit) files.push(hit);
  }
  return files;
}

// Before a new route's first commit, use its actual edit time for local release builds.
const fileDate = (file) => newest([lastCommit(file) ?? statSync(file).mtime, ...dataImports(file).map(lastCommit)]);

function lastmodFor(path) {
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'blog') {
    if (parts.length === 3 && parts[1] !== 'category') {
      return posts.find((p) => p.slug === parts[2] && p.category === parts[1])?.date ?? null;
    }
    if (parts[1] === 'category' && parts.length === 3) {
      return newest([fileDate(join(pagesDir, 'blog/category/[category].astro')), ...posts.filter((p) => p.category === parts[2]).map((p) => p.date)]);
    }
    if (parts.length === 1) return newest([fileDate(routeFile('blog')), ...posts.map((p) => p.date)]);
  }
  if (parts[0] === 'products' && parts.length === 2) {
    return fileDate(join(pagesDir, 'products/[slug].astro'));
  }
  const file = routeFile(parts.join('/'));
  return file ? fileDate(file) : null;
}

const xml = readFileSync(sitemapPath, 'utf8');
const missing = [];
let count = 0;
const updated = xml.replace(/<url><loc>([^<]+)<\/loc>(?!<lastmod>)/g, (match, loc) => {
  const date = lastmodFor(new URL(loc).pathname);
  if (!date) {
    missing.push(loc);
    return match;
  }
  count += 1;
  return `<url><loc>${loc}</loc><lastmod>${date.toISOString()}</lastmod>`;
});
if (missing.length) throw new Error(`sitemap-lastmod: no source date for ${missing.join(', ')}`);
writeFileSync(sitemapPath, updated, 'utf8');

// The index (the file robots.txt points to) gets the newest page date, so readers that stop at
// the index still see when the site last changed.
const indexPath = join(root, 'dist', 'sitemap-index.xml');
const newestDate = [...updated.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(([, d]) => d).sort().at(-1);
const indexXml = readFileSync(indexPath, 'utf8');
writeFileSync(indexPath, indexXml.replace(/(<sitemap><loc>[^<]+<\/loc>)(?!<lastmod>)/g, `$1<lastmod>${newestDate}</lastmod>`), 'utf8');
console.log(`Sitemap lastmod added to ${count} URLs (index: ${newestDate}).`);
