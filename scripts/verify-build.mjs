#!/usr/bin/env node
/**
 * verify-build.mjs — post-build sanity checker for elan-tech.net
 *
 * Usage:
 *   node scripts/verify-build.mjs          # after npm run build
 *   npm run verify                          # shortcut
 *
 * Exit code 0 = all checks passed. Exit code 1 = one or more failures.
 *
 * Checks are grouped:
 *   A. Critical files exist
 *   B. Digital Launchpad landing page
 *   C. Pricing page (Step 4)
 *   D. Homepage (Steps 5–6)
 *   E. Header + Footer (Step 7B/7C)
 *   F. .htaccess (Step 7D)
 *   G. Sitemap (Step 7A)
 *   H. CTR metadata for GSC near-win pages
 *   I. Expanded city pages
 *   J. Page-specific Open Graph images
 *   K. Analytics disclosure
 *   L. Responsive image optimization
 *   M. Font loading
 *   P. Homepage SEO stability window
 *   Q. Nishant Barde digital contact card
 */

import { existsSync, readFileSync, readdirSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';

const DIST = resolve(process.cwd(), 'dist');
const SRC = resolve(process.cwd(), 'src');

// ── Helpers ──────────────────────────────────────────────────────────────────

const PASS  = '\x1b[32m✔\x1b[0m';
const FAIL  = '\x1b[31m✘\x1b[0m';
const BOLD  = '\x1b[1m';
const RESET = '\x1b[0m';
const DIM   = '\x1b[2m';

let passed = 0;
let failed = 0;

function check(label, ok, detail = '') {
  if (ok) {
    console.log(`  ${PASS} ${label}`);
    passed++;
  } else {
    console.log(`  ${FAIL} ${label}${detail ? `  ${DIM}← ${detail}${RESET}` : ''}`);
    failed++;
  }
}

function section(title) {
  console.log(`\n${BOLD}${title}${RESET}`);
}

function fileExists(rel) {
  return existsSync(join(DIST, rel));
}

function fileNotExists(rel) {
  return !existsSync(join(DIST, rel));
}

// A page's text plus the stylesheets it links (4 Dec 2026: site CSS moved out of the HTML into
// cached /_astro/*.css files), so style checks still see the CSS a page actually loads.
function distText(rel) {
  const content = readFileSync(join(DIST, rel), 'utf8');
  if (!rel.endsWith('.html')) return content;
  const css = [...content.matchAll(/<link rel="stylesheet" href="\/(_astro\/[^"]+\.css)"/g)]
    .map(([, href]) => join(DIST, href))
    .filter((path) => existsSync(path))
    .map((path) => readFileSync(path, 'utf8'));
  return [content, ...css].join('\n');
}

function fileContains(rel, ...needles) {
  const path = join(DIST, rel);
  if (!existsSync(path)) return false;
  const content = distText(rel);
  return needles.every(n => content.includes(n));
}

function fileNotContains(rel, needle) {
  const path = join(DIST, rel);
  if (!existsSync(path)) return true;
  return !distText(rel).includes(needle);
}

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(astro|mdx|tsx)$/.test(entry.name) ? [path] : [];
  });
}

function generatedHtmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return generatedHtmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

function allGeneratedImageFilesExist() {
  return generatedHtmlFiles(DIST).every((htmlPath) => {
    const html = readFileSync(htmlPath, 'utf8');
    const imageTags = html.match(/<img(?:\s|>)[^>]*>/g) ?? [];

    return imageTags.every((tag) => {
      const candidates = [];
      const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
      const srcset = tag.match(/\ssrcset="([^"]+)"/)?.[1];
      if (src) candidates.push(src);
      if (srcset) {
        candidates.push(...srcset.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]));
      }

      return candidates.every((candidate) => {
        if (!candidate || /^(?:https?:|data:)/.test(candidate)) return true;
        const cleanPath = candidate.split('?')[0].split('#')[0];
        const assetPath = cleanPath.startsWith('/')
          ? join(DIST, cleanPath.replace(/^\//, ''))
          : resolve(dirname(htmlPath), cleanPath);
        return existsSync(assetPath);
      });
    });
  });
}

// ── Start ─────────────────────────────────────────────────────────────────────

console.log(`\n${BOLD}elan-tech.net build verification${RESET}  ${DIM}dist: ${DIST}${RESET}\n${'─'.repeat(60)}`);

// ── A. Critical files ─────────────────────────────────────────────────────────

section('A  Critical files');
check('dist/ exists',                           existsSync(DIST));
check('index.html',                             fileExists('index.html'));
check('404.html',                               fileExists('404.html'));
check('.htaccess',                              fileExists('.htaccess'));
check('sitemap-index.xml',                      fileExists('sitemap-index.xml'));
check('sitemap-0.xml',                          fileExists('sitemap-0.xml'));
check('Human-readable sitemap stylesheet',      fileContains('sitemap-index.xml', '<?xml-stylesheet', '/sitemap.xsl') && fileExists('sitemap.xsl'));
check('robots.txt',                             fileExists('robots.txt'));
check('pricing/index.html',                     fileExists('pricing/index.html'));
check('lead backup endpoint',                   fileContains('api/submit-lead.php', 'elan-tech-private/leads', 'info@elan-tech.net'));
check('thank-you conversion event',             fileContains('thank-you/index.html', '__elanTrackEvent', 'generate_lead', 'lead-conversion-pending'));
check('Branded Open Graph image set',           [
  'home.png', 'services.png', 'accessibility.png', 'pricing.png', 'contact.png',
  'locations-india.png', 'international.png', 'products.png', 'blog.png', 'website-audit.png',
].every((file) => fileExists(`images/og/${file}`)));
check('Cloudflare _headers excluded',           fileNotExists('_headers'));
check('Cloudflare _redirects excluded',         fileNotExists('_redirects'));
check('Cloudflare _routes.json excluded',       fileNotExists('_routes.json'));

// Hostinger must never receive pre-compressed HTML/XML or unsupported Zstd
// variants. Also verify each generated gzip/Brotli file round-trips correctly.
function buildFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? buildFiles(path) : [path];
  });
}
const compressionFiles = existsSync(DIST) ? buildFiles(DIST) : [];
const compressedAssets = compressionFiles.filter((path) => /\.(?:br|gz)$/.test(path));
check('No pre-compressed HTML or XML files', !compressionFiles.some((path) => /\.(?:html|xml)\.(?:br|gz|zst)$/.test(path)));
check('No unsupported Zstandard sidecars', !compressionFiles.some((path) => path.endsWith('.zst')));
check('Gzip and Brotli asset variants exist',
  compressedAssets.some((path) => path.endsWith('.gz')) && compressedAssets.some((path) => path.endsWith('.br')));
check('Compressed assets decode to the original files', compressedAssets.length > 0 && compressedAssets.every((path) => {
  try {
    const original = path.replace(/\.(?:br|gz)$/, '');
    const decode = path.endsWith('.gz') ? gunzipSync : brotliDecompressSync;
    return existsSync(original) && decode(readFileSync(path)).equals(readFileSync(original));
  } catch {
    return false;
  }
}));

// ── B. Digital Launchpad landing page ─────────────────────────────────────────

section('B  Retired Digital Launchpad');
const LP = 'pricing/digital-launchpad/index.html';
check('Retired page redirects to current pricing', fileContains(LP, 'http-equiv="refresh"', '/pricing/'));
check('No active booking or offer schema remains', fileNotContains(LP, 'lp-form') && fileNotContains(LP, '"@type":"Offer"'));
check('Campaign backup retained outside published routes', existsSync(join(process.cwd(), 'backups/campaigns/digital-launchpad-september-2026.astro.txt')));
section('C  Current pricing');
const PR = 'pricing/index.html';
check('Current standard prices are displayed', fileContains(PR, '20,999', '30,999'));
check('Current page counts and revisions are displayed', fileContains(PR, 'Up to 10 Pages', 'Up to 20 Pages'));
check('Enterprise has custom pricing', fileContains(PR, 'Contact for Pricing'));
check('Expired campaign is not promoted', fileNotContains(PR, '/pricing/digital-launchpad/'));
check('Existing FAQs intact', fileContains(PR, 'monthly payment plans', 'hidden fees'));
section('D  Homepage');
const HP = 'index.html';
check('DigiBizID remains a venture', fileContains(HP, 'Discover DigiBizID', '/ventures/digibizid/'));
check('Expired Launchpad promotion is absent', fileNotContains(HP, '/pricing/digital-launchpad/'));
check('Accessibility-first footer wording', fileContains(HP, 'Accessibility-first development'));
check('"ISO Certified" removed', fileNotContains(HP, 'ISO Certified'));
check('Homepage service-focus pre-heading', fileContains(HP, 'Web design · eCommerce · Accessibility · Since 2002'));
check('Raipur city link in subheading', fileContains(HP, 'web-design-company-raipur'));
check('Homepage does not link de-indexed location pages', ['bhopal', 'mumbai', 'brazil', 'saudi-arabia'].every(slug => fileNotContains(HP, `href="/web-design-company-${slug}/"`)));

// ── E. Header + Footer ────────────────────────────────────────────────────────

section('E  Header + Footer  (Steps 7B/7C)');
// 27 Nov 2026: /pricing/ stays reachable but is no longer in the header, mobile or footer menus.
check('Pricing page is out of the menus but still reachable', fileExists('pricing/index.html') && fileNotContains(HP, '>Pricing</a>', '"label":"Pricing"', '&quot;label&quot;:[0,&quot;Pricing&quot;]'));
check('No expired Launchpad footer price', fileNotContains(HP, 'Digital Launchpad: ₹32,000 + GST'));
check('7C: Footer orange link colour',          fileContains(HP, 'F26722'));
check('Search icon in header',                  fileContains(HP, '/search/'));
check('Verified social profiles in footer/schema', fileContains(
  HP,
  'instagram.com/elan_tech',
  'youtube.com/c/eLanTechnology',
  'x.com/eLanTechnology',
) && fileNotContains(HP, 'instagram.com/elantechnology'));

// ── F. .htaccess ──────────────────────────────────────────────────────────────

section('F  .htaccess  (Step 7D)');
const HT = '.htaccess';
check('All retired campaign aliases redirect permanently', fileContains(HT, '^(?:pricing/digital-launchpad|launchpad|4year|offer)/?$ /pricing/ [L,R=301]'));
check('Consolidated Astro routes redirect in one hop', fileContains(HT, '^blog/(?:technology-trends/)?astro-7-business-websites/?$ /blog/technology-trends/what-is-astro-7-business-guide/ [R=301,L]'));
check('Retired campaign URLs avoid 404 errors', fileContains(HT, '/pricing/ [L,R=301]'));
check('HTTPS force rule intact',                fileContains(HT, 'Force HTTPS'));
check('Security headers intact',                fileContains(HT, 'Strict-Transport-Security'));
check('Brevo iframe allowed by CSP',             fileContains(HT, 'https://*.sibforms.com'));
check('Cloudflare Turnstile allowed by CSP',     fileContains(HT, 'https://challenges.cloudflare.com'));
check('No FormSubmit route: forms post only to our server', fileNotContains(HT, 'formsubmit.co'));
// A lead form clicked before it hydrates would submit natively (a page reload with the visitor's details in the URL).
// Owner's style rule (23 Nov 2026): no em dashes anywhere on the website, and no spaced en dashes used as dashes.
// Every image needs an alt attribute; a bare \`alt\` (Astro's output for alt="") marks a decorative image.
check('Every image on every page has an alt attribute', generatedHtmlFiles(DIST).every((path) => [...readFileSync(path, 'utf8').matchAll(/<img\b[^>]*>/g)].every((m) => /\salt(=|[\s>\/])/.test(m[0]))));
check('Web fonts have metric-matched fallbacks (no layout shift on font swap)', fileContains('index.html', 'DM Sans Fallback', 'Sora Fallback', 'size-adjust:104.53%', 'size-adjust:105.63%'));
// 27 Nov 2026: corners use Tailwind's default scale (cards rounded-xl 12px, buttons rounded-lg 8px), not overrides.
check('Corner radii use Tailwind defaults, not overridden values', fileContains('index.html', '--radius-lg:.5rem', '--radius-xl:.75rem') && fileNotContains('index.html', '--radius-card', 'a.rounded-full[class*="px-"]'));
check('No em dashes on the website', generatedHtmlFiles(DIST).every((path) => !/—|&mdash;|&#8212;|&#x2014;|\s–\s/i.test(readFileSync(path, 'utf8'))));
check('Lead and checkout forms load with the page, not on scroll', ['contact/index.html', 'request-demo/index.html', 'get-quote/index.html', 'website-audit/index.html', 'pricing/index.html', 'services/ada-compliant-web-design/emergency-remediation/index.html']
  .every((page) => { const html = readFileSync(join(DIST, page), 'utf8');
    return [...html.matchAll(/<astro-island[^>]*component-url="[^"]*(?:ContactForm|GetQuoteForm|RequestDemoForm|RushAssessmentForm|PaidCheckout)[^"]*"[^>]*>/g)].length > 0
      && [...html.matchAll(/<astro-island[^>]*component-url="[^"]*(?:ContactForm|GetQuoteForm|RequestDemoForm|RushAssessmentForm)[^"]*"[^>]*>/g)].every((m) => /client="load"/.test(m[0])); }));
// Payment forms may load on scroll: their server-rendered pay button is disabled until the form is ready.
// 27 Nov 2026: no package prices on country pages; audits and the booking advance in local currency.
check('Country pages show audits and the booking advance in their own currency, no package prices', [
  ['web-design-company-usa/index.html', 'US$22', 'US$99'],
  ['web-design-company-canada/index.html', 'C$25', 'C$139'],
  ['web-design-company-australia/index.html', 'A$29', 'A$149'],
  ['web-design-company-new-zealand/index.html', 'NZ$29', 'NZ$169'],
  ['web-design-company-japan/index.html', '¥2,900', '¥14,900'],
  ['web-design-company-dubai-uae/index.html', 'AED 79', 'AED 369'],
  ['web-design-company-european-union/index.html', '€19', '€89'],
].every(([page, ...needles]) => fileContains(page, ...needles, 'id="book-online"', 'Pay booking advance', 'Every project is quoted to its scope')
  && fileNotContains(page, 'US$590', 'C$790', 'A$890', 'NZ$990', '¥89,000', 'AED 2,190', '€549')));
check('Every service page offers the booking advance', ['services/index.html', 'services/website-design/index.html', 'services/ecommerce/medusa-js-development/index.html', 'services/seo/index.html', 'services/ada-compliant-web-design/emergency-remediation/index.html'].every((page) => fileContains(page, 'id="book-online"', '&quot;product&quot;:[0,&quot;booking-advance&quot;]')));
check('Pay buttons cannot submit before the payment form loads', ['pricing/index.html', 'services/website-design/index.html', 'web-design-company-canada/index.html'].every((page) => /<form[^>]*data-paid-checkout[\s\S]*?<button type="submit" disabled=""/.test(readFileSync(join(DIST, page), 'utf8'))));
check('Lead endpoint requires a form token and runs spam checks', existsSync(join(DIST, 'api/form-guard.php')) && existsSync(join(DIST, 'api/form-token.php'))
  && fileContains('api/submit-lead.php', "guardCheckToken((string) ($request['formToken']", 'guardCheckTurnstile(', 'guardSpamReason($cleanFields)')
  && fileContains('api/form-guard.php', "if (!defined('ELAN_FORM_GUARD'))"));
check('Turnstile site key is built into the form script', readdirSync(join(DIST, '_astro')).some((name) => name.endsWith('.js') && readFileSync(join(DIST, '_astro', name), 'utf8').includes('0x4AAAAAAGOVIIpasQ5O6BiM')));
check('No secret Turnstile key in the website files', !readFileSync(join(DIST, 'api/form-guard.php'), 'utf8').match(/0x4AAAAA[A-Za-z0-9_-]{20,}/)
  && generatedHtmlFiles(DIST).every((path) => !/formsubmit\.co/.test(readFileSync(path, 'utf8'))));
check('Calendly widget script allowed by CSP',   fileContains(HT, 'https://assets.calendly.com'));
check('Calendly frames allowed by CSP',          fileContains(HT, 'https://*.calendly.com'));
check('Old ADA service URL redirects to current service', fileContains(
  HT,
  '^ada-compliant-web-design/?$  /services/ada-compliant-web-design/ [L,R=301]',
));
check('Old appointments URL redirects to consultation', fileContains(
  HT,
  '^appointments/?$    /schedule-consultation/   [L,R=301]',
));
check('Malformed literal wildcard URL returns 410', fileContains(
  HT,
  '^\\*$                   -  [G,L]',
));
check('Former digital-card product URL redirects to DigiBizID venture', fileContains(
  HT,
  '^products/digital-business-card/?$ /ventures/digibizid/ [L,R=301]',
));

// ── G. Sitemap ────────────────────────────────────────────────────────────────

section('G  Sitemap  (Step 7A)');
const SM = 'sitemap-0.xml';
check('Expired campaign is absent from sitemap', fileNotContains(SM, 'pricing/digital-launchpad'));
check('Retired Astro article is absent from sitemap', fileNotContains(SM, '/astro-7-business-websites/'));
check('DigiBizID venture page and sitemap entry', fileContains('ventures/digibizid/index.html', 'DigiBizID', 'An eLan Technology venture', 'elanvcard.elantech.cloud') && fileContains(SM, 'ventures/digibizid'));
check('DigiBizID is absent from the products catalogue', fileNotContains('products/index.html', '/products/digital-business-card/') && fileNotContains('products/index.html', 'elanvcard.elantech.cloud') && !fileContains(SM, 'products/digital-business-card'));
check('Homepage priority = 1.0',               fileContains(SM, '<priority>1.0</priority>'));
check('/pricing/ still in sitemap',             fileContains(SM, '<loc>https://elan-tech.net/pricing/</loc>'));
check('Every canonical blog page has exactly one H1', (() => {
  const sitemapPath = join(DIST, SM);
  if (!existsSync(sitemapPath)) return false;
  const sitemap = readFileSync(sitemapPath, 'utf8');
  const blogUrls = [...sitemap.matchAll(/<loc>https:\/\/elan-tech\.net\/(blog\/[^<]*)<\/loc>/g)];
  if (blogUrls.length === 0) return false;

  return blogUrls.every((match) => {
    const relativePath = match[1].replace(/\/$/, '') + '/index.html';
    const outputPath = join(DIST, relativePath);
    if (!existsSync(outputPath)) return false;
    const html = readFileSync(outputPath, 'utf8');
    return (html.match(/<h1(?:\s|>)/g) ?? []).length === 1;
  });
})());

// ── H. CTR metadata ──────────────────────────────────────────────────────────

section('H  CTR metadata for GSC near-win pages');
check('Homepage: web design + development title', fileContains(
  HP,
  '<title>Web Design &amp; Development Company in Nagpur | eLan Technology</title>',
));
check('ADA service: remediation + WCAG title and 48-hour target response', fileContains(
  'services/ada-compliant-web-design/index.html',
  '<title>ADA Website Remediation Services &amp; WCAG Audits | eLan Technology</title>',
  'Target response within 48 hours for urgent requests.',
));
{
  // The India fee is ₹499 during the New Year offer (to 26 Jan 2027), otherwise ₹1,999.
  const { AUDIT_PRICES } = await import(new URL('../src/data/auditPricing.ts', import.meta.url).href);
  check('Website audit: concise title with the fee', fileContains(
    'website-audit/index.html',
    `<title>Website Audit from ₹${AUDIT_PRICES.website.INR.toLocaleString('en-IN')}: Scope, Findings &amp; Next Steps</title>`,
  ));
}
check('Trends article: title matches what the article delivers', fileContains(
  'blog/technology-trends/website-development-trends-april-2026/index.html',
  '<title>Web Development Trends 2026: What Is Worth Adopting</title>',
));
check('AI article: query-aligned title', fileContains(
  'blog/technology-trends/ai-web-development-2026/index.html',
  '<title>AI in Web Development 2026: Business Guide | eLan Technology</title>',
));
check('25 August Shopify SEO checklist is published and indexed', fileContains(
  'blog/ecommerce/shopify-seo-checklist-india/index.html',
  '<title>Shopify SEO Checklist for Indian Stores (2026) | eLan Technology</title>',
  '<link rel="canonical" href="https://elan-tech.net/blog/ecommerce/shopify-seo-checklist-india/">',
  '2026-08-25T03:30:00.000Z',
  'HowTo',
  'FAQPage',
) && fileContains(
  'sitemap-0.xml',
  'https://elan-tech.net/blog/ecommerce/shopify-seo-checklist-india/',
));
check('1 September Astro 7 business guide is published and indexed', fileContains(
  'blog/technology-trends/what-is-astro-7-business-guide/index.html',
  '<title>What Is Astro 7? Benefits, Costs &amp; When to Use It (2026) | eLan Technology</title>',
  '<link rel="canonical" href="https://elan-tech.net/blog/technology-trends/what-is-astro-7-business-guide/">',
  '2026-09-01T00:00:00.000Z',
  'FAQPage',
  'What is Astro 7 in simple terms?',
) && fileContains(
  'sitemap-0.xml',
  'https://elan-tech.net/blog/technology-trends/what-is-astro-7-business-guide/',
));
check('15 September website quotation guide is published and indexed', fileContains(
  'blog/web-design/what-should-a-website-quote-include/index.html',
  'What Should a Website Quote Include',
  'website-quote-checklist',
) && fileContains(
  'sitemap-0.xml',
  'https://elan-tech.net/blog/web-design/what-should-a-website-quote-include/',
));
check('Medusa comparison matches dominant query order', fileContains(
  'blog/ecommerce/shopify-vs-medusa-js-2026/index.html',
  'Medusa.js vs Shopify: Costs, Ownership',
));
check('Astro articles are consolidated', fileContains('blog/technology-trends/astro-7-business-websites/index.html', 'http-equiv="refresh"', '/blog/technology-trends/what-is-astro-7-business-guide/') && fileContains('blog/technology-trends/what-is-astro-7-business-guide/index.html', 'Before migration: editing, security and launch checks'));
check('WCAG explainer uses query-aligned heading', fileContains(
  'blog/accessibility/wcag-explained-business-owners/index.html',
  'WCAG 2.2 AA Requirements in Plain English',
));

// ── I. Expanded city pages ───────────────────────────────────────────────────

section('I  Expanded city pages');
const expandedCities = [
  ['Indore', 'indore', 'Web Design &amp; Development Company in Indore'],
  ['Kolkata', 'kolkata', 'Web Design &amp; Development Company in Kolkata'],
  ['Lucknow', 'lucknow', 'Web Design &amp; Development Company in Lucknow'],
  // Over 65 characters with the brand ending, so SEOHead drops it (audit F2, 14 Dec 2026).
  ['Chandigarh', 'chandigarh', 'Web Design Company in Chandigarh | Websites &amp; Landing Pages', ''],
];

for (const [name, slug, title, ending = ' | eLan Technology'] of expandedCities) {
  const page = `web-design-company-${slug}/index.html`;
  check(`${name}: page, canonical and service-area schema`, fileContains(
    page,
    `<title>${title}${ending}</title>`,
    `<link rel="canonical" href="https://elan-tech.net/web-design-company-${slug}/">`,
    '"areaServed"',
  ));
  check(`${name}: market guide and canonical CTA`, fileContains(
    page,
    `What ${name} Businesses Usually Need From a Website`,
    'href="/get-quote/"',
  ));
  check(`${name}: honest project proof with real website links`, fileContains(
    page,
    `not presented as local ${name} clients`,
    'target="_blank"',
  ));
}

check('Fabricated local portfolio labels removed', expandedCities.every(
  ([, slug]) => fileNotContains(
    `web-design-company-${slug}/index.html`,
    slug === 'indore'
      ? 'Indore Textile Exporter'
      : slug === 'kolkata'
        ? 'Kolkata Finance Portal'
        : slug === 'lucknow'
          ? 'UP Government Portal'
          : 'Chandigarh Education Portal',
  )
));

// ── J. Open Graph images ─────────────────────────────────────────────────────

section('J  Page-specific Open Graph images');
const ogImageChecks = [
  ['Homepage', 'index.html', '/images/og/home.png'],
  ['Services hub', 'services/index.html', '/images/og/services.png'],
  ['Web development service', 'services/web-development/index.html', '/images/og/services.png'],
  ['Accessibility service', 'services/ada-compliant-web-design/index.html', '/images/accessibility-remediation.jpg'],
  ['eCommerce service', 'services/ecommerce/index.html', '/images/ecommerce-og-2026.png'],
  ['Pricing', 'pricing/index.html', '/images/og/pricing.png'],
  ['Contact', 'contact/index.html', '/images/og/contact.png'],
  ['Website audit', 'website-audit/index.html', '/images/og/website-audit.png'],
  ['Products', 'products/index.html', '/images/og/products.png'],
  ['Blog hub', 'blog/index.html', '/images/og/blog.png'],
  ['India city page', 'web-design-company-nagpur/index.html', '/images/og/locations-india.png'],
  ['International page', 'web-design-company-canada/index.html', '/images/og/international.png'],
];

for (const [label, page, image] of ogImageChecks) {
  check(`${label}: relevant social image`, fileContains(page, image));
}

// ── K. Analytics disclosure ──────────────────────────────────────────────────

section('K  Analytics disclosure');
check('Consent choices and withdrawal remain available', fileContains(HP, 'id="privacy-consent-banner"', 'id="privacy-accept"', 'id="privacy-reject"', 'id="privacy-choices-float"'));
check('Consent-first GA4 route uses the verified stream', fileContains(HP, "var MEASUREMENT_ID = 'G-EC0W1VE3NS'", '__elanAnalyticsAllowed', 'window.__elanLoadOptionalAnalytics') && fileNotContains(HP, "j.src = 'https://www.googletagmanager.com/gtm.js"));
check('Separate intent and missing-page events are present', fileContains(HP, 'whatsapp_click', 'phone_click') && fileContains('404.html', 'page_not_found', 'referring_page'));
check('GPC and DNT privacy signals are respected', fileContains(
  HP,
  'globalPrivacyControl',
  'doNotTrack',
));
check('Unconditional GTM noscript iframe removed', fileNotContains(
  HP,
  'googletagmanager.com/ns.html',
));
check('Cookie policy names analytics providers', fileContains(
  'cookie-policy/index.html',
  'Google Analytics 4',
  'Microsoft Clarity',
  'Global Privacy Control',
));

// ── L. Responsive image optimization ────────────────────────────────────────

section('L  Responsive image optimization');
check('No unapproved raw image tags remain in source templates', sourceFiles(SRC).every(
  (path) => path.endsWith(join('about', 'nishant-barde.astro')) || !/<img(?:\s|>)/.test(readFileSync(path, 'utf8')),
));
check('Homepage emits optimized image assets', fileContains(
  HP,
  '/_astro/',
  'srcset=',
));
check('Blog cards emit responsive image choices', fileContains(
  'blog/index.html',
  '/_astro/',
  'srcset=',
  'sizes=',
));
check('Portfolio cards emit responsive image choices', fileContains(
  'portfolio/index.html',
  '/_astro/',
  'srcset=',
  'sizes=',
));
check('Individual portfolio case-study pages are withheld until verified',
  !fileExists('portfolio/case-study'));
check('Previously published image URLs remain available', fileExists(
  'blog/featuredblog.avif',
) && fileExists('portfolio/mahavir.avif'));
check('Every generated local image candidate exists', allGeneratedImageFilesExist());

// ── M. Font loading ──────────────────────────────────────────────────────────

section('M  Font loading');
check('DM Sans uses font-display swap', fileContains(
  HP,
  '@font-face{font-family:DM Sans',
  'font-display:swap',
  'dm-sans-latin.woff2',
));
check('Sora uses font-display swap', fileContains(
  HP,
  '@font-face{font-family:Sora',
  'font-display:swap',
  'sora-latin.woff2',
));
check('Both local fonts are preloaded', fileContains(
  HP,
  'rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/dm-sans-latin.woff2?v=20260817"',
  'rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/sora-latin.woff2?v=20260817"',
));
check('Both font files are included in the build', fileExists(
  'fonts/dm-sans-latin.woff2',
) && fileExists('fonts/sora-latin.woff2'));

// ── N. GSC indexing policy ───────────────────────────────────────────────────

section('N  GSC indexing policy');
check('Quote form remains intentionally noindex', fileContains(
  'get-quote/index.html',
  '<meta name="robots" content="noindex,nofollow">',
  '<link rel="canonical" href="https://elan-tech.net/get-quote/">',
));
check('Search results remain intentionally noindex', fileContains(
  'search/index.html',
  '<meta name="robots" content="noindex,nofollow">',
  '<link rel="canonical" href="https://elan-tech.net/search/">',
));
check('Conversion and utility pages remain crawlable for noindex discovery',
  fileNotContains('robots.txt', 'Disallow: /thank-you')
  && fileNotContains('robots.txt', 'Disallow: /schedule-consultation')
  && fileNotContains('robots.txt', 'Disallow: /request-demo')
  && fileNotContains('robots.txt', 'Disallow: /search')
);
check('Tracking parameters remain crawlable for canonical discovery',
  fileNotContains('robots.txt', 'utm_source=')
  && fileNotContains('robots.txt', 'utm_medium=')
  && fileNotContains('robots.txt', 'utm_campaign=')
);
check('Thin SEO archive remains noindex and absent from sitemap', fileContains('blog/category/seo/index.html', '<meta name="robots" content="noindex,nofollow">') && fileNotContains('sitemap-0.xml', '/blog/category/seo/'));
{
  // Audit F1 (14 Dec 2026): no sitemap URL may carry a noindex robots tag.
  const sitemapUrls = [...readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8').matchAll(/<loc>https:\/\/elan-tech\.net(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  const noindexInSitemap = sitemapUrls.filter((path) => {
    const file = join(DIST, path, 'index.html');
    return existsSync(file) && /<meta name="robots" content="[^"]*noindex/i.test(readFileSync(file, 'utf8'));
  });
  check('No noindex page is listed in the sitemap', sitemapUrls.length > 50 && noindexInSitemap.length === 0, noindexInSitemap.join(', '));
}{
  // Audit F2 (14 Dec 2026): no indexed title runs past 65 characters because of the brand
  // ending, apart from the pages in the running title test (src/data/seoStability.ts).
  const testPaths = ['/blog/technology-trends/what-is-astro-7-business-guide/', '/contact/', '/faq/', '/services/web-development/', '/services/digital-marketing/', '/services/website-design/'];
  const decode = (t) => t.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const sitemapPaths = [...readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8').matchAll(/<loc>https:\/\/elan-tech\.net(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  const longBranded = sitemapPaths.filter((path) => {
    if (testPaths.includes(path)) return false;
    const title = decode(readFileSync(join(DIST, path, 'index.html'), 'utf8').match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    return title.length > 65 && /[|\-–] eLan Technology$/.test(title);
  });
  check('Long titles drop the brand ending (except the title-test pages)', longBranded.length === 0, longBranded.join(', '));
  check('Title-test pages keep their 5 Dec titles', fileContains('services/web-development/index.html', '<title>Custom Web Development: Portals, Web Apps &amp; Websites | eLan Technology</title>'));
}
check('security.txt is published with a contact and expiry', fileContains('.well-known/security.txt', 'Contact: mailto:info@elan-tech.net', 'Expires: 2027-'));
check('Server rules: WordPress probes 410, manifest type, sitemap.xml redirect', fileContains('.htaccess',
  'RewriteRule ^(wp-admin|wp-includes|wp-content|wp-json)(/.*)?$  -  [G,L]',
  'RewriteRule ^(wp-login|xmlrpc)\\.php$',
  'AddType application/manifest+json .webmanifest',
  'RewriteRule ^sitemap\\.xml$  /sitemap-index.xml  [L,R=301]',
) && fileNotContains('.htaccess', 'RewriteRule ^wp-login\\.php$         /  [L,R=301]'));
// 15 Dec 2026: Cloudflare's Email Obfuscation must skip every page (it broke mailto links).
check('Every page opts out of Cloudflare email obfuscation', generatedHtmlFiles(DIST).every((path) => {
  const html = readFileSync(path, 'utf8');
  const off = html.indexOf('<!--email_off-->');
  const mail = html.indexOf('href="mailto:');
  return mail === -1 || (off !== -1 && off < mail && html.lastIndexOf('<!--/email_off-->') > html.lastIndexOf('href="mailto:'));
}));
check('Homepage LCP image is fetched at high priority', fileContains('index.html', 'fetchpriority="high"'));
// 14 Dec 2026: dates must be shown in India time. A UTC build showed this 24 Nov post as 23 Nov.
check('Blog dates are shown in India time (build with TZ=Asia/Kolkata)', fileContains('blog/web-design/custom-business-portal-development/index.html', '24 November 2026'));

check('Useful web-design archive is indexed after content expansion', fileContains('blog/category/web-design/index.html', '<meta name="robots" content="index,follow">') && fileContains('sitemap-0.xml', '/blog/category/web-design/'));
check('Internal CTAs avoid crawlable form parameters',
  generatedHtmlFiles(DIST).every((path) => {
    const html = readFileSync(path, 'utf8');
    return !/href="\/(?:get-quote|website-audit)\/\?/.test(html);
  })
);
check('International pages avoid unsupported savings and compliance guarantees',
  fileNotContains('web-design-company-usa/index.html', 'Save 70-85%')
  && fileNotContains('web-design-company-usa/index.html', 'every website we build meets')
  && fileNotContains('web-design-company-canada/index.html', 'Included free')
  && fileNotContains('web-design-company-canada/index.html', 'satisfies AODA')
);
check('Consultation, demo and thank-you pages remain intentionally noindex',
  fileContains(
    'schedule-consultation/index.html',
    '<meta name="robots" content="noindex,nofollow">',
    '<link rel="canonical" href="https://elan-tech.net/schedule-consultation/">',
  ) && fileContains(
    'request-demo/index.html',
    '<meta name="robots" content="noindex,nofollow">',
    '<link rel="canonical" href="https://elan-tech.net/request-demo/">',
  ) && fileContains(
    'thank-you/index.html',
    '<meta name="robots" content="noindex,nofollow">',
    '<link rel="canonical" href="https://elan-tech.net/thank-you/">',
  )
);
check('Emergency quote URL redirects directly to canonical ADA service', fileContains(
  '.htaccess',
  '^get-quote/?$ /services/ada-compliant-web-design/? [L,R=301]',
));
check('Homepage keeps valid WebSite schema', fileContains(
  'index.html',
  '"@type":"WebSite"',
  '"name":"eLan Technology"',
  '"url":"https://elan-tech.net"',
));
check('Obsolete sitelinks SearchAction schema is removed', fileNotContains(
  'index.html',
  'SearchAction',
  'search_term_string',
));
check('Emergency accessibility timing is confirmed against scope and availability', fileContains(
  'services/ada-compliant-web-design/emergency-remediation/index.html',
  'We prioritise emergency assessment requests',
  'availability and technical scope',
) && fileNotContains(
  'services/ada-compliant-web-design/emergency-remediation/index.html',
  'emergency assessment within 24 hours',
  'emergency remediations within 24 hours',
  'delivered in 24–72 hours',
));
check('Free audit page has no 24-hour emergency accessibility promise', fileNotContains(
  'website-audit/index.html',
  'we deliver in 24 hours',
  '24-hour emergency audits',
));
check('Emergency accessibility guide promises a 48-hour response', fileContains(
  'blog/accessibility/ada-lawsuit-emergency-website-remediation/index.html',
  'emergency assessment request within 48 hours',
));
check('AI-readable accessibility service copy promises 48 hours', fileContains(
  'llms.txt',
  'emergency WCAG 2.1 AA assessment requests have a target response within 48 hours',
) && fileNotContains('llms.txt', 'emergency 24-hour WCAG'));

// ── O. Portfolio showcase ───────────────────────────────────────────────────

section('O  Portfolio showcase');
check('Latest Beautiphi launch is featured on its production domain', fileContains(
  'portfolio/index.html',
  'Launched 25 August 2026',
  'Beautiphi Esthetic Clinics',
  'https://beautiphiclinic.com/',
));
check('Recent launches are present', fileContains(
  'portfolio/index.html',
  'KEN Global Designs',
  'https://kenglobal.in/',
  'ISA Nagpur',
  'https://www.isanagpur.org/',
  'MDFWala',
  'https://deetyaa.com/',
  'Ophthalmological Society Nagpur',
  'Samarth Realty',
  'Phoenix Luminaries',
));
check('Five ecommerce projects are showcased', fileContains(
  'portfolio/index.html',
  'Rangresha',
  'Featured work: Healthy Genie',
  'Mahavir Mevawala',
  'Stems Flower Studio',
  'Larisha Ayurved',
));
check('Commerce platforms are prominent and linked', fileContains(
  'portfolio/index.html',
  '>Shopify</span>',
  '>Medusa.js</span>',
  '>WooCommerce</span>',
  '/services/ecommerce/#shopify',
  '/services/ecommerce/medusa-js-development/',
));
check('Upcoming work includes new previews and retains earlier projects', fileContains(
  'portfolio/index.html',
  'Healthy Genie', 'Jog Hospitality', 'Chandak Instruments Pvt. Ltd.',
  'AviForge', 'AnyCore BPO', 'MASS Architects', 'New Edge Ventures',
  'CITL',
));
check('ASBIM and Parekh use production domains and Divine is removed', fileContains('portfolio/index.html', 'https://asbimconsulting.com/', 'https://theparekhopticals.in/') && fileNotContains('portfolio/index.html', 'Divine Advisory') && fileNotContains('portfolio/index.html', 'https://asbim.elantech.cloud/') && fileNotContains('portfolio/index.html', 'https://parekh.elantech.in/'));
check('Beautiphi is featured as a live production launch', fileContains(
  'portfolio/index.html',
  'Beautiphi Esthetic Clinics',
  'https://beautiphiclinic.com/',
  'Launched 25 August 2026',
) && fileNotContains('portfolio/index.html', 'https://bec.elantech.in/'));
check('Ekalavya website and JUD portal are both showcased', fileContains(
  'portfolio/index.html',
  'Ekalavya',
  'https://ekalavya.co.in/',
  'Ekalavya JUD Portal',
  'https://jud.ekalavya.co.in/',
  '/_astro/ekalavya-main.',
  '/_astro/ekalavya-jud-portal.',
));
// 27 Dec 2026 (owner): Alessanddra Nirrwaan Photography removed from the portfolio.
check('Alessanddra Nirrwaan Photography is no longer in the portfolio',
  fileNotContains('portfolio/index.html', 'alessanddranirrwaan.com') &&
  fileNotContains('portfolio/index.html', 'Alessanddra Nirrwaan') &&
  fileNotContains('index.html', 'Alessanddra Nirrwaan'));
// 4 Dec 2026 (owner): the eLan Real Estate demo replaces every PropertyCab link and card.
check('Confirmed launch domains are displayed', fileContains(
  'portfolio/index.html',
  'kenglobal.in',
  'asbimconsulting.com',
  'https://elanrealestate.elantech.cloud/',
  // 15 Dec 2026 (owner): PropertyCab's own live site is back on the portfolio as a client launch.
  'https://propertycab.in/',
  'Real Estate Portal',
  '/_astro/propertycab.',
));
check('No page links the old PropertyCab preview; the Real Estate demo is eLan Real Estate', generatedHtmlFiles(DIST).every((path) => !readFileSync(path, 'utf8').includes('propertycab.elantech.cloud'))
  && fileNotContains('llms.txt', 'propertycab')
  && fileContains('products/real-estate-portal/index.html', 'href="https://elanrealestate.elantech.cloud/"', 'Try the live demo'));
check('International client projects are added once to the portfolio', fileContains(
  'portfolio/index.html',
  'Wind-Tech Auto Glass',
  'https://wind-tech.com/',
  'Pan Pro Windows',
  'https://panprowindows.ca/',
  'Rushmore Group',
  'https://rushmoregroup.com.au/',
  'Stems Flower Studio',
  'https://stemsflowerstudio.co.nz/',
) && fileNotContains('portfolio/index.html', 'https://stemsflowerstudio.co.nz/-'));
check('Country pages contain accurate project proof', [
  ['web-design-company-usa/index.html', 'Wind-Tech Auto Glass', 'Seattle, Washington', 'https://wind-tech.com/', 'Ribolator USA', 'https://ribolator.com/'],
  ['web-design-company-canada/index.html', 'Pan Pro Windows', 'Scarborough, Ontario', 'https://panprowindows.ca/'],
  ['web-design-company-australia/index.html', 'Rushmore Group', 'Australia', 'https://rushmoregroup.com.au/'],
  ['web-design-company-new-zealand/index.html', 'Stems Flower Studio', 'Auckland, New Zealand', 'https://stemsflowerstudio.co.nz/'],
].every(([page, ...needles]) => fileContains(page, ...needles)));
check('Removed portfolio projects are absent', fileNotContains(
  'portfolio/index.html',
  'Pranamya',
  'STDA India',
  'H Square Media',
));
check('Earlier portfolio archive is restored', fileContains(
  'portfolio/index.html',
  'Earlier projects and long-term client work',
  'additional projects',
  'Silaris',
  '6 Simplex',
  'Aastha Hospital',
  'Trimit Architects',
  'ABC Wiindo',
  'Ribolator USA',
));
check('Recently redesigned Astro websites are shown on the portfolio', fileContains(
  'portfolio/index.html',
  'id="redesigned-work"',
  'https://www.trimitarch.com/',
  'https://abhaytembhurne.in/',
  'https://www.dizviz.com/',
  'Land Surveying · Redesigned',
) && fileNotContains('portfolio/index.html', 'Dizviz Production', 'Personal branding website'));
check('Correct project-specific archive thumbnails are rendered', fileContains(
  'portfolio/index.html',
  '/_astro/elitefx.',
  '/_astro/silaris.',
  '/_astro/Indo-Advisors.',
  '/_astro/gokhales.',
  '/_astro/nexus-cowork.',
  '/_astro/6simplex.',
  '/_astro/dizviz.',
  '/_astro/abhay-tembhurne.',
  '/_astro/77mishti-packaging.',
  '/_astro/aastha-hospital.',
  '/_astro/icon-hospital.',
  '/_astro/cipfarm.',
  '/_astro/cement-pipe-nagpur.',
  '/_astro/gps-india.',
  '/_astro/ribolator-usa.',
  '/_astro/csri-bsb.',
));
check('Requested portfolio removals are complete', fileNotContains(
  'portfolio/index.html',
  'Harmony Pain &amp; Palliative Clinic',
  'Yog For Yourself',
  'Resort Management Portal',
) && !fileExists('portfolio/case-study'));
check('Portfolio has no links to unpublished case studies', fileNotContains(
  'portfolio/index.html',
  '/portfolio/case-study/',
));
check('Portfolio copy contains no em dash', fileNotContains('portfolio/index.html', '—'));

// ── P. Homepage SEO stability window ─────────────────────────────────────────

section('P  Homepage SEO stability window (review on or after 10 Dec 2026)');
check('Homepage title remains on the 90-day baseline', fileContains(
  HP,
  '<title>Web Design &amp; Development Company in Nagpur | eLan Technology</title>',
));
check('Homepage description remains on the 90-day baseline', fileContains(
  HP,
  "Nagpur web design and development company with 24+ years' experience and 500+ clients. Custom websites, eCommerce, ADA/WCAG accessibility and website audits.",
));
check('Homepage H1 remains on the 90-day baseline', fileContains(
  HP,
  'Web Design &amp; Development',
  'Trusted by 500+ Businesses',
));
check('Homepage recent work leads with MM Sintered Products (latest launch), then BrandEar', (() => {
  const names = [...readFileSync(join(DIST, 'index.html'), 'utf8').matchAll(/<figcaption[^>]*><b[^>]*>([^<]+)<\/b>/g)].map((m) => m[1]);
  return names[0] === 'MM Sintered Products' && names[1] === 'BrandEar' && names.includes('PropertyCab') && names.includes('Phoenix Luminaries') && names.includes('Trimit Architects');
})());
check('Homepage uses qualified accessibility claims', fileContains(
  HP,
  'Accessibility-first',
  'WCAG Testing',
) && fileNotContains(HP, '>ADA Compliant<'));

// ── Q. Nishant Barde digital contact card ────────────────────────────────────

section('Q  Nishant Barde digital contact card');
check('Profile page and downloadable contact exist',
  fileExists('about/nishant-barde/index.html') && fileExists('contact/nishant-barde.vcf'));
check('Profile contact details are correct', fileContains(
  'about/nishant-barde/index.html',
  'Nishant Barde',
  'Digital Growth Consultant',
  '+918788834630',
  'nishant@elan-tech.net',
));
check('Call, WhatsApp, save-contact and QR actions are rendered', fileContains(
  'about/nishant-barde/index.html',
  'tel:+918788834630',
  'wa.me/918788834630',
  '/contact/nishant-barde.vcf',
  'data-qr-dialog',
));
check('Share stays inside the page and uses the native share or copy fallback', fileContains(
  'about/nishant-barde/index.html',
  'data-share-card',
  'Share this digital card',
  'navigator.share',
  'navigator.clipboard.writeText',
));
check('Obsolete portrait tick label is absent', fileNotContains(
  'about/nishant-barde/index.html',
  'Available for new projects',
));
check('Mobile profile header uses the redesigned portrait composition', fileContains(
  'about/nishant-barde/index.html',
  'mobile-portrait-halo',
  'cover-specialisms',
  'CRM &amp; ERP',
  'Commerce',
) && fileNotContains('about/nishant-barde/index.html', 'Professional focus'));
// 15 Dec 2026 (owner): the profile leads with eCommerce, custom CRM / ERP, ADA / WCAG accessibility and website audits.
check('Profile covers its four focus areas with proof and links', fileContains(
  'about/nishant-barde/index.html',
  'id="ecommerce"', 'id="crm-erp"', 'id="accessibility"', 'id="audits"', '/services/ada-compliant-web-design/',
  'https://rangresha.com/', 'https://healthygenie.in/',
  '/services/ecommerce/medusa-js-development/', '/services/custom-crm-erp-solutions/', '/website-audit/',
  '"@type":"ProfilePage"',
) && (() => {
  // 15 Dec 2026 (owner): "How can I help you?" is the centre of the page, and every reply bubble leads to an answer.
  const html = readFileSync(join(DIST, 'about/nishant-barde/index.html'), 'utf8');
  return /How can I<\/span> <span[^>]*>help you\?/.test(html) && ['ecommerce', 'crm-erp', 'accessibility', 'audits', 'something-else'].every((id) => html.includes(`href="#${id}"`) && html.includes(`id="${id}"`));
})());
check('vCard uses version 3.0 with complete core fields', fileContains(
  'contact/nishant-barde.vcf',
  'BEGIN:VCARD',
  'VERSION:3.0',
  'FN:Nishant Barde',
  'ORG:eLan Technology',
  'END:VCARD',
));
check('Person schema and profile canonical are present', fileContains(
  'about/nishant-barde/index.html',
  'https://schema.org',
  'Digital Growth Consultant',
  'rel="canonical" href="https://elan-tech.net/about/nishant-barde/"',
));
check('Profile URL is included in the sitemap', fileContains(
  'sitemap-0.xml',
  '<loc>https://elan-tech.net/about/nishant-barde/</loc>',
));
check('Profile has its dedicated 1200×630 social image',
  fileExists('images/og/nishant-barde-digital-card.jpg') && fileContains(
    'about/nishant-barde/index.html',
    'property="og:type" content="profile"',
    'https://elan-tech.net/images/og/nishant-barde-digital-card.jpg',
  ));

section('R  Zoho Commerce capability');
check('eCommerce page includes the dedicated Zoho section and scoped FAQ', fileContains(
  'services/ecommerce/index.html', 'id="zoho-commerce"',
  'Can eLan Technology implement and customise Zoho Commerce?',
  'Features and integrations depend on the selected Zoho plan',
  'no partner or certification status is implied',
));
// 26 Nov 2026 compact homepage: Zoho stays linked from the homepage; the full Zoho card lives on the eCommerce page.
check('Homepage links the Zoho Commerce practice', fileContains('index.html', 'Zoho Commerce', '/services/ecommerce/#zoho-commerce'));
// 26 Nov 2026: no prices anywhere on the homepage (visible text, meta descriptions or price widgets).
// 26 Nov 2026 testimonials page: each review once, correct source labels, filterable.
check('Testimonials page lists every review exactly once with its true source', (() => {
  const html = readFileSync(join(DIST, 'testimonials/index.html'), 'utf8');
  const quotes = [...html.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g)].map((m) => m[1].trim());
  const unique = new Set(quotes).size === quotes.length && quotes.length >= 16;
  const kedar = html.indexOf('Kedar A.');
  const kedarSource = html.slice(kedar, kedar + 1500).includes('Google review');
  return unique && kedar > -1 && kedarSource && html.includes('id="f-google"');
})());
check('Homepage shows no prices', (() => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  return !/data-price=/.test(html) && !/(₹|US\$|C\$|A\$|NZ\$|AED\s?|£|€|¥)\s?\d/.test(visible);
})());
check('Compact homepage: nine sections, services and products in tiles, start-here band', fileContains('index.html', 'id="services-heading"', 'id="products-heading"', 'id="start-heading"', 'id="final-cta-heading"', 'Discover DigiBizID', '/pricing/#booking-advance')
  && fileNotContains('index.html', 'Company statistics', 'One CMS behind every new website we build'));
check('Service catalogue and integration page include Zoho',
  fileContains('services/index.html', 'Zoho Commerce') &&
  fileContains('services/integrations/index.html', 'Zoho Commerce', 'Store implementation and supported API workflows'));
check('AI discovery file includes the scoped Zoho capability', fileContains(
  'llms.txt', 'Zoho Commerce implementation and customisation',
  'No Zoho client case study is claimed here.',
));

section('S  Evidence-led international and ecommerce pages');
check('US page has focused positioning, genuine project context and scoped delivery', fileContains(
  'web-design-company-usa/index.html', 'Scope my US project', 'WCAG audit',
  'barbecue rotisserie brand', 'Wind-Tech Auto Glass', 'Bob G.', 'signed proposal',
));
check('Canada page has relevant proof and qualified accessibility scope', fileContains(
  'web-design-company-canada/index.html', 'Scope my Canadian project', 'Pan Pro Windows',
  'Eric H.', 'Regal Health Services', 'AODA applicability', 'French translation',
));
check('Comparison has both project examples, operating costs and migration checkpoints', fileContains(
  'blog/ecommerce/shopify-vs-medusa-js-2026/index.html', 'Rangresha', 'Puritas',
  'like-for-like cost estimate', 'Cutover and rollback', 'comparison-table',
  '/services/ecommerce/#shopify', '/services/ecommerce/medusa-js-development/',
));
check('Generated image recovery rules do not redirect probes to sales pages',
  fileContains('.htaccess', '# BEGIN LEGACY CLIENT ASSETS', '/_astro/') &&
  fileNotContains('.htaccess', 'RewriteRule ^probe-test') &&
  fileNotContains('.htaccess', 'RewriteRule ^__probe'));

// ── Summary ───────────────────────────────────────────────────────────────────

section('T  Focused UAE, audit preview and city buying information');
check('UAE page qualifies language, location and integration scope', fileContains('web-design-company-dubai-uae/index.html', 'Scope my UAE project', 'qualified Arabic specialist', 'merchant onboarding', 'not UAE client claims', 'signed scope'));
check('Website audit preserves positioning and labels sample findings', fileContains('website-audit/index.html', 'A website audit with a clear scope', 'fictional examples', 'Not included:', 'Three short steps:', 'Book and pay'));
check('Website audit is booked only by payment (no unpaid request form)', fileNotContains('website-audit/index.html', 'WebsiteAuditForm') && fileNotContains('website-audit/index.html', 'Request audit')
  && fileContains('website-audit/index.html', 'PaidCheckout', '&quot;product&quot;:[0,&quot;website-audit&quot;]'));
// Razorpay Orders API: fixed server-side prices must match the prices shown on the site.
{
  const phpPay = readFileSync(join(resolve(DIST, '..'), 'public/api/payments-common.php'), 'utf8');
  const { PAY_PRICES, WEBSITE_AUDIT_STANDARD, AUDIT_OFFER, AUDIT_OFFER_LIVE } = await import(new URL('../src/data/auditPricing.ts', import.meta.url).href);
  const mismatches = [];
  // The PHP table holds standard prices; payProducts() applies the New Year offer by date.
  const standard = { ...PAY_PRICES, 'website-audit': WEBSITE_AUDIT_STANDARD };
  for (const [product, table] of Object.entries(standard)) {
    const row = phpPay.match(new RegExp(`'${product}' => \\[[^\\n]*'amounts' => \\[([^\\]]*)\\]`));
    const amounts = Object.fromEntries([...(row?.[1] ?? '').matchAll(/'([A-Z]{3})' => (\d+)/g)].map((m) => [m[1], +m[2]]));
    for (const [currency, major] of Object.entries(table)) {
      const minor = currency === 'JPY' ? major : major * 100; // Razorpay: JPY in whole yen, others in cents
      if (amounts[currency] !== minor) mismatches.push(`${product} ${currency}`);
    }
  }
  check('Razorpay prices match the site in every currency', mismatches.length === 0, mismatches.join(', '));
  const offerGraceEnd = new Date(new Date(AUDIT_OFFER.endsAt).getTime() + 12 * 3600 * 1000);
  check('Checkout charges the ₹499 New Year offer on the same dates as the pages (12 h grace for the 27 Jan rebuild)',
    phpPay.includes(`const AUDIT_OFFER_INR = ${AUDIT_OFFER.inr * 100};`)
    && phpPay.includes(`const AUDIT_OFFER_STARTS = '${AUDIT_OFFER.startsAt}';`)
    && new Date(phpPay.match(/const AUDIT_OFFER_ENDS = '([^']+)'/)?.[1] ?? 0).getTime() === offerGraceEnd.getTime()
    && readFileSync(join(resolve(DIST, '..'), 'public/api/razorpay-order.php'), 'utf8').includes('$products = payProducts();')
    && PAY_PRICES['website-audit'].INR === (AUDIT_OFFER_LIVE ? AUDIT_OFFER.inr : WEBSITE_AUDIT_STANDARD.INR)
    && PAY_PRICES['website-audit'].USD === WEBSITE_AUDIT_STANDARD.USD);
  check('Security policy allows Razorpay Checkout', fileContains('.htaccess', 'https://checkout.razorpay.com', 'frame-src \'self\' https://api.razorpay.com'));
  check('Lead endpoint requires a paid order for audit bookings', readFileSync(join(resolve(DIST, '..'), 'public/api/submit-lead.php'), 'utf8').includes("respond(402, ['ok' => false, 'error' => 'Payment is required before this request'])"));
}

// From 15 November 2026 nothing on the site is offered free: audits are paid (src/data/auditPricing.ts).
{
  const freeOffer = /\b(free (website |seo |local seo |brand |technical |security |rush |initial |accessibility |strategy )?(audit|review|assessment|consultation|quote|demo|call|session)|get free audit|claim free|completely free|100% free|no credit card)\b/i;
  const offenders = generatedHtmlFiles(DIST)
    .filter((path) => freeOffer.test(readFileSync(path, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/href="[^"]*"/g, '')));
  check('No page offers a free audit, review, consultation or quote', offenders.length === 0, offenders.slice(0, 5).map((f) => f.replace(DIST + '/', '')).join(', '));
}
await (async () => {
  const { AUDIT_OFFER_LIVE, AUDIT_PRICES } = await import(new URL('../src/data/auditPricing.ts', import.meta.url).href);
  const fee = AUDIT_PRICES.website.INR;
  check(`Audit page shows the ₹${fee.toLocaleString('en-IN')} fee and paid schema offer`, fileContains('website-audit/index.html', `₹${fee.toLocaleString('en-IN')}`, `"price":"${fee}"`, 'Accessibility Quick Check', 'US and international websites only'));
  check(AUDIT_OFFER_LIVE ? 'New Year offer shows ₹499 with the usual ₹1,999 and its end date' : 'New Year offer has ended and is gone from the audit page',
    AUDIT_OFFER_LIVE
      ? fileContains('website-audit/index.html', 'data-audit-offer', 'New Year offer for India:', '<s', '₹1,999', '26 January (Republic Day)', '"priceValidUntil":"2027-01-26"')
      : fileNotContains('website-audit/index.html', 'data-audit-offer'));
})();
// 27 Nov 2026: ADA / WCAG accessibility services are international only. No INR price anywhere for them,
// the server refuses INR for the quick check, India's country page does not offer them, and the ADA page
// shows the price ladder (quick check, full audit, remediation range, ACR, monitoring).
await (async () => {
  const { AUDIT_PRICES, PAY_PRICES, ACCESSIBILITY_PRICES } = await import(new URL('../src/data/auditPricing.ts', import.meta.url).href);
  const php = readFileSync(join(resolve(DIST, '..'), 'public/api/payments-common.php'), 'utf8');
  const phpRow = php.match(/'accessibility-audit' => \[[^\n]*/)?.[0] ?? '';
  const noInr = !('INR' in AUDIT_PRICES.accessibility) && !('INR' in PAY_PRICES['accessibility-audit'])
    && Object.values(ACCESSIBILITY_PRICES).every((t) => !('INR' in t)) && phpRow && !phpRow.includes("'INR'");
  check('Accessibility services are priced for international markets only (no INR)', noInr);
})();
check('India country page does not offer accessibility services; other country pages do', fileNotContains('web-design-company-india/index.html', 'Accessibility quick check')
  && fileContains('web-design-company-usa/index.html', 'Accessibility quick check', 'US$990'));
check('ADA page shows the accessibility price ladder', fileContains('services/ada-compliant-web-design/index.html', 'Accessibility quick check', 'WCAG 2.2 AA audit and remediation plan', 'US$990', 'US$1,490', 'US$4,990', 'ACR / VPAT', 'US$490', 'US$129'));
check('Country pages show audit prices in their own currency', fileContains('web-design-company-dubai-uae/index.html', 'AED 79', 'AED 369')
  && fileContains('web-design-company-canada/index.html', 'C$25', 'C$139')
  && fileContains('web-design-company-usa/index.html', 'US$22', 'US$99')
  && fileContains('web-design-company-australia/index.html', 'A$29')
  && fileContains('web-design-company-japan/index.html', '¥2,900')
  && fileContains('web-design-company-new-zealand/index.html', 'NZ$29'));
for (const city of ['nagpur', 'bhopal', 'raipur']) {
  check(`${city} has actionable buying questions and linked evidence`, fileContains(`web-design-company-${city}/index.html`, 'See the work before choosing the scope', 'page/revision limits', 'No ranking or enquiry-volume guarantee'));
}
section('U  20 October Canada accessibility article');
const canadaAuditArticle = 'blog/accessibility/website-accessibility-audit-deliverables-canada/index.html';
check('Canada audit article is emitted with practical scope and limitations', fileContains(canadaAuditArticle, 'What Should a Website Accessibility Audit Deliver?', 'Ontario legislation', 'Retesting with a record', 'Illustrative finding', 'not legal advice'));
check('Canada audit article links authoritative guidance and service journeys', fileContains(canadaAuditArticle, 'https://www.ontario.ca/page/how-make-websites-accessible', 'https://www.w3.org/WAI/test-evaluate/', '/web-design-company-canada/', '/services/ada-compliant-web-design/', '/get-quote/'));
check('Canada page and earlier article link the new guide', fileContains('web-design-company-canada/index.html', '/blog/accessibility/website-accessibility-audit-deliverables-canada/') && fileContains('blog/accessibility/accessibility-audit-vs-remediation/index.html', '/blog/accessibility/website-accessibility-audit-deliverables-canada/'));
check('Canada guide remains discoverable from blog and sitemap', fileContains('blog/index.html', 'website-accessibility-audit-deliverables-canada') && fileContains('sitemap-0.xml', '/blog/accessibility/website-accessibility-audit-deliverables-canada/'));
// 14 Dec 2026: the homepage lists only the newest three posts, so newer posts push this one off it.
// Requiring the homepage would block the daily rebuild that publishes future-dated posts.
check('24 November portal guide is discoverable from the blog and sitemap', ['blog/index.html', 'sitemap-0.xml'].every(path => fileContains(path, '/blog/web-design/custom-business-portal-development/')));
check('November and December calendar posts are published at their URLs', [
  'blog/accessibility/ada-website-remediation-guide/index.html',
  'blog/ecommerce/shopify-vs-zoho-commerce-vs-medusa-js/index.html',
  'blog/business-automation/custom-crm-vs-erpnext/index.html',
].every((page) => fileContains(page, '"datePublished"')) && fileContains('blog/accessibility/ada-website-remediation-guide/index.html', '17 November 2026'));
check('Platform guide names only real Shopify work (KEN Global is not a Shopify build)', fileContains('blog/ecommerce/shopify-vs-zoho-commerce-vs-medusa-js/index.html', 'https://rangresha.com/') && fileNotContains('blog/ecommerce/shopify-vs-zoho-commerce-vs-medusa-js/index.html', 'Ken Global'));
section('V  Late-October UAE article and portfolio release');
const uaeGuidePath = 'blog/ecommerce/uae-ecommerce-implementation-checklist/';
check('UAE guide has scoped bilingual, payment and operational guidance', fileContains(`${uaeGuidePath}index.html`, 'UAE Ecommerce Checklist', 'Zoho Commerce', 'stock', 'Arabic', 'qualified', 'https://u.ae/en/information-and-services/business/ecommerce/', '/web-design-company-dubai-uae/'));
// 14 Dec 2026: not the homepage, which lists only the newest three posts.
check('UAE guide is linked from the blog, market page and sitemap', ['blog/index.html', 'web-design-company-dubai-uae/index.html', 'sitemap-0.xml'].every(path => fileContains(path, uaeGuidePath)));
section('V-b  December editorial calendar (15, 22 and 29 Dec)');
// 26 Dec 2026: the 22 Dec guide missed its date because deploys failed from 21 Dec.
const crmGuidePath = 'blog/business-automation/uae-website-enquiry-crm-automation/';
check('22 Dec UAE CRM guide is live in Business Automation, with its calendar date and service links', fileContains(`${crmGuidePath}index.html`, '"datePublished":"2026-12-22', '/web-design-company-dubai-uae/', '/services/custom-crm-erp-solutions/', '/services/integrations/', 'illustrative') && fileNotContains(`${crmGuidePath}index.html`, 'Dubai office in'));
check('UAE CRM guide is linked from the blog, UAE page and sitemap', ['blog/index.html', 'web-design-company-dubai-uae/index.html', 'sitemap-0.xml'].every(path => fileContains(path, crmGuidePath)));
check('27 Dec Astro 7 refresh keeps its URL, date, service links and version table', fileContains('blog/technology-trends/what-is-astro-7-business-guide/index.html', '"dateModified":"2026-12-27', 'What is new in Astro 7?', '22 June 2026', '/services/web-development/', '/services/headless-cms-development/', 'Astro 7.5'));
const medusaGuide = 'blog/ecommerce/shopify-vs-medusa-js-2026/index.html';
const medusaModified = readFileSync(join(DIST, medusaGuide), 'utf8').match(/"dateModified":"([^"]+)"/)?.[1] ?? '';
check('29 Dec Medusa.js refresh has its decision table and links, and never shows a future update date', fileContains(medusaGuide, 'quick decision table', '/services/ecommerce/medusa-js-development/', '/blog/ecommerce/medusa-js-implementation-running-costs/', 'https://healthygenie.in/') && medusaModified !== '' && new Date(medusaModified).getTime() <= Date.now(), medusaModified);
const octoberPortfolio = readFileSync(join(DIST, 'portfolio/index.html'), 'utf8');
const octoberUpcoming = octoberPortfolio.match(/<section id="launching-soon"[\s\S]*?<\/section>/)?.[0] ?? '';
check('ASBIM and Parekh are no longer upcoming', octoberUpcoming.length > 0 && !/ASBIM Consulting|Parekh Opticals|Divine Advisory/.test(octoberUpcoming));
check('Remaining supplied preview URLs are present', ['https://jog-hospitality.netlify.app/', 'https://starlit-semolina-bd9639.netlify.app/', 'https://aviforge.netlify.app/', 'https://wandering-frost-5791.elantech-pms.workers.dev/'].every(url => octoberUpcoming.includes(url)));
check('Projects awaiting preview have no empty destination links', octoberUpcoming.includes('MASS Architects') && octoberUpcoming.includes('New Edge Ventures') && octoberUpcoming.includes('Preview link coming soon') && !/href=""/.test(octoberUpcoming));
// 26 November 2026: Phoenix Luminaries is the latest launch; Healthy Genie stays a launched production project.
check('Phoenix Luminaries stays on the portfolio as a recent launch', fileContains('portfolio/index.html', 'Phoenix Luminaries', 'https://phoenixlightings.com/', 'Industrial Lighting Manufacturer'));
// 14 December 2026: MM Sintered Products launched (latest launch); BrandEar rebuilt in Astro (recent redesign).
const decPortfolio = readFileSync(join(DIST, 'portfolio/index.html'), 'utf8');
const decRedesigns = decPortfolio.match(/<section id="redesigned-work"[\s\S]*?<\/section>/)?.[0] ?? '';
check('MM Sintered Products is the latest launch on the portfolio', fileContains('portfolio/index.html', 'MM Sintered Products', 'https://mmsintered.com/', 'Latest launch', 'Sintered Components Manufacturer') && !octoberUpcoming.includes('MMSintered') && !octoberUpcoming.includes('mmsintered'));
// 19 Dec 2026 (owner): the portfolio must list every launch shown on the homepage, in the same order.
{
  const titles = (html, pattern) => [...html.matchAll(pattern)].map((m) => m[1].trim());
  const homeWork = titles(readFileSync(join(DIST, 'index.html'), 'utf8').match(/class="tile t-work"[\s\S]*?<\/a>/)?.[0] ?? '', /<figcaption[^>]*><b[^>]*>([^<]+)<\/b>/g);
  const recentWork = titles(decPortfolio.match(/<section id="recent-work"[\s\S]*?<\/section>/)?.[0] ?? '', /<h3[^>]*>([^<]+)<\/h3>/g);
  check('Portfolio launches start with every homepage launch, in the same order', homeWork.length >= 6
    && homeWork.every((title, i) => recentWork[i] === title) && new Set(recentWork).size === recentWork.length);
}
check('No page links the old MMSintered preview', fileNotContains('portfolio/index.html', 'mmsintered.netlify.app') && fileNotContains('index.html', 'mmsintered.netlify.app'));
check('BrandEar is listed under recent redesigns with its new screenshot', decRedesigns.includes('BrandEar') && decRedesigns.includes('https://brandear.in/') && decRedesigns.includes('Performance Marketing'));
check('MM Sintered logo is in the homepage client carousel', fileContains('index.html', 'MM Sintered - eLan Technology client'));
check('Healthy Genie remains a launched production project, not upcoming', fileContains('portfolio/index.html', 'Medusa.js Meal Commerce', 'https://healthygenie.in/', 'Production launch') && !octoberUpcoming.includes('Healthy Genie') && fileNotContains('portfolio/index.html', 'healthygenie.elantech.cloud'));
check('Phoenix Luminaries logo is in the homepage client carousel', fileContains('index.html', 'Phoenix Luminaries - eLan Technology client'));
// 27 Nov 2026: one eCommerce page leads with Medusa.js and Shopify; the Shopify page redirects to its section,
// the Medusa.js page stays for agency and implementation-partner searches.
check('eCommerce page combines Shopify, Medusa.js, WooCommerce and Zoho; Shopify URL redirects', fileContains('services/ecommerce/index.html', 'id="shopify"', 'id="medusa"', 'id="woocommerce"', 'id="zoho-commerce"', '/services/ecommerce/medusa-js-development/')
  && !fileExists('services/ecommerce/shopify-development/index.html')
  && fileContains('.htaccess', 'RewriteRule ^services/ecommerce/shopify-development/?$ /services/ecommerce/#shopify [NE,L,R=301]'));
check('Service pages target their Search Console queries', fileContains('services/ecommerce/medusa-js-development/index.html', 'Medusa.js Development Agency and Implementation Partner', 'implementation partner in the UK, Europe or the US', 'Medusa Cloud or self-hosting')
  && fileContains('services/ada-compliant-web-design/index.html', 'Website Accessibility Remediation for ADA', 'What is website accessibility remediation?', 'WCAG remediation services for ecommerce'));
check('Healthy Genie service proof reflects production status', fileContains('services/ecommerce/medusa-js-development/index.html', 'Medusa.js meal commerce', 'Launched', 'https://healthygenie.in/', 'Visit launched website') && fileNotContains('services/ecommerce/medusa-js-development/index.html', 'healthygenie.elantech.cloud'));
// 27 Nov 2026: Medusa.js page shows delivered work first (Healthy Genie and Puritas) and a scoped integration example;
// the Medusa guides route readers to it. ADA page leads with remediation: an illustrative finding, three separate
// ways to start, a 48-hour TARGET (not a promise) and plain wording that the audit plan does not include the fixes.
check('Medusa.js page shows Healthy Genie and Puritas work and an ERP integration example', fileContains('services/ecommerce/medusa-js-development/index.html',
  'Medusa.js work we have delivered', 'What the business needed', 'Puritas', 'https://puritas.in/', 'Razorpay and PhonePe payment integrations', 'Your ERP owns inventory', 'none is included by default')
  && ['blog/ecommerce/shopify-vs-medusa-js-2026/index.html', 'blog/ecommerce/medusa-js-implementation-running-costs/index.html'].every((page) => fileContains(page, 'See our Medusa.js development service'))
  && fileContains('portfolio/index.html', '/services/ecommerce/medusa-js-development/#work'));
// 27 Dec 2026: ADA page answers provider searches: testing methods, quick check vs audit, questions to ask.
check('ADA page explains testing methods, quick check vs audit and how to choose a provider', fileContains('services/ada-compliant-web-design/index.html',
  'id="how-we-test"', 'Screen reader testing on agreed journeys', 'Automated checks with IBM Equal Access, WAVE and Lighthouse', 'White-label accessibility services for agencies', 'id="check-vs-audit"', 'A spot check', 'id="choosing-a-provider"', 'How do I choose an ADA website remediation company?'));
// 27 Dec 2026: "medusa js vs shopify plus" impressions doubled; the comparison gets its own Shopify Plus section.
check('Medusa vs Shopify guide answers the Shopify Plus and migration searches', fileContains('blog/ecommerce/shopify-vs-medusa-js-2026/index.html',
  'id="medusajs-vs-shopify-plus">Medusa.js vs Shopify Plus</h2>', 'Shopify to Medusa.js migration', 'current Plus pricing'));
// 27 Dec 2026 (owner): Nagpur page slipped from ~30 to ~48 in Google; six live Nagpur projects, buying FAQs and
// descriptive links from the homepage hero, Pune and Raipur. No package prices on location pages.
check('Nagpur page shows six live Nagpur projects and buying FAQs; descriptive links point to it', fileContains('web-design-company-nagpur/index.html',
  'https://mmsintered.com/', 'https://propertycab.in/', 'https://abhaytembhurne.in/', 'https://www.trimitarch.com/', 'https://www.dizviz.com/', 'https://cementpipenagpur.com/', 'Which Nagpur businesses have you built websites for?')
  && /href="\/web-design-company-nagpur\/"[^>]*>web design company in Nagpur<\/a>/.test(readFileSync(join(DIST, 'index.html'), 'utf8'))
  && ['web-design-company-pune/index.html', 'web-design-company-raipur/index.html'].every((page) => fileContains(page, '>web design studio in Nagpur</a>')));
// 27 Dec 2026 (owner): UK/EU working terms on the Medusa.js page (IST hours, GBP for the UK, EUR for the rest of
// Europe, "implementation partner" is our service, not Medusa accreditation); own-site accessibility audit as proof.
check('Medusa.js page states UK and Europe terms without claiming accreditation', fileContains('services/ecommerce/medusa-js-development/index.html',
  'id="uk-europe"', 'Working with UK and European clients', 'GBP for UK clients', 'EUR for clients in the rest of Europe', 'Standard Indian business hours', 'not an official Medusa-certified')
  && fileContains('blog/ecommerce/medusa-js-implementation-running-costs/index.html', '/services/ecommerce/medusa-js-development/#uk-europe'));
check('ADA page shows the labelled own-site audit; audit guide shows real findings', fileContains('services/ada-compliant-web-design/index.html',
  'id="own-audit"', 'We audited elan-tech.net', 'This is our website, not a client', '2.5.3 Label in Name', 'not a guarantee of legal compliance')
  && fileContains('blog/web-design/website-audit-findings-explained/index.html', 'what we found on our own website', 'href="/website-audit/"', 'How to track the impact of fixes after a website audit', 'How to read audit scores and colour codes', 'Small changes worth making first'));
{
  // Plain tables are wider than a phone; every article table sits in a labelled scroll box.
  const bareTables = generatedHtmlFiles(join(DIST, 'blog'))
    .filter((file) => {
      const html = readFileSync(file, 'utf8');
      const article = html.split('class="blog-article')[1] ?? '';
      const tables = (article.match(/<table/g) ?? []).length;
      const wrapped = (article.match(/class="comparison-table"[^>]*>\s*<table/g) ?? []).length;
      return tables > wrapped;
    })
    .map((file) => file.slice(DIST.length));
  check('Blog tables scroll inside a labelled box on phones', bareTables.length === 0, bareTables.join(', '));
}
check('No axe DevTools mentions; free testing tools named', generatedHtmlFiles(DIST).every((file) => !/axe DevTools|axe-core/i.test(readFileSync(file, 'utf8')))
  && fileContains('services/ada-compliant-web-design/index.html', 'IBM Equal Access Accessibility Checker', 'WAVE'));
check('Homepage strips move with a Pause control (WCAG 2.2.2)', fileContains('index.html', 'data-rail-toggle', 'moving strips', 'data-reverse', 'data-duration="80"'));
check('EAA guide covers e-commerce requirements, burden, penalties, ADA comparison and checklist', fileContains('blog/accessibility/european-accessibility-act-eaa-compliance-guide/index.html',
  'What the EAA Requires of a Website or Online Store', 'The Disproportionate Burden Exception', 'Penalties and Enforcement', 'EUR 100,000', 'EAA vs ADA: How They Compare', 'EAA Compliance Checklist for an Online Store', 'href="/blog/accessibility/ada-wcag-compliance-us-canada-2026/"', '2026-12-27'));
check('Link names include their visible text (WCAG 2.5.3)', [': view product"', 'aria-label="Recent work', 'aria-label="Open privacy and cookie choices"'].every((needle) => fileNotContains('index.html', needle))
  && fileNotContains('portfolio/index.html', ', opens in a new tab"')
  && fileContains('index.html', 'aria-label="Client testimonials" tabindex="0"'));
check('ADA page leads with remediation, an illustrative finding and three separate ways to start', fileContains('services/ada-compliant-web-design/index.html',
  'Discuss remediation', 'Illustrative example', 'not taken from a client report', 'What accessibility support do you need?', 'Existing audit report', 'Compare audit options', 'It is not a full audit', 'Implementing them is quoted separately', 'delivery is confirmed after scope review')
  && fileNotContains('services/ada-compliant-web-design/index.html', 'Emergency help within 48 hours')
  && fileContains('website-audit/index.html', 'fixing them is quoted separately') && fileNotContains('website-audit/index.html', 'every template and journey')
  && fileContains('services/ada-compliant-web-design/emergency-remediation/index.html', 'target response within 48 hours'));
// 27 Nov 2026: each service page has a distinct job; these sections carry it (hub by need, scope, workflows, comparisons).
check('Service pages carry their distinct-job sections', [
  ['services/index.html', 'What do you need to do?', 'Fix accessibility', 'Improve an existing website'],
  ['services/website-design/index.html', 'What a website design project includes', 'Revisions'],
  ['services/web-development/index.html', 'Web development, or a more specialist service?'],
  ['services/ecommerce/index.html', 'Choose your path'],
  ['services/seo/index.html', 'What you receive from our SEO service', 'Paid website audit'],
  ['services/digital-marketing/index.html', 'Google Ads, social campaigns and lead generation', 'How quickly can Google Ads bring enquiries?'],
  ['services/mobile-app-development/index.html', 'Do you need a mobile app or a responsive web app?', 'What happens at release and after'],
  ['services/maintenance-security/index.html', 'Recurring care, one-off fixes and incidents', 'They are targets, not guarantees'],
  ['services/integrations/index.html', 'Your store takes the order. Who owns what?'],
  ['services/custom-crm-erp-solutions/index.html', 'ERPNext customisation or custom development?', 'What is included in discovery and handover'],
  ['services/dpdp-compliance-implementation/index.html', 'What we deliver, and what we do not', 'compliance certificate'],
  ['services/headless-cms-development/index.html', 'When is a headless CMS worth it?', 'How an editor goes from draft to preview to publish', 'What the client needs', 'Contentful, Strapi, Payload CMS &amp; Directus Implementation', 'Headless Frontends With Astro, Next.js &amp; Gatsby', 'Astro + Contentful development', '>Headless CMS Development</h1>'],
  ['services/payload-directus-development/index.html', 'Payload CMS or Directus?'],
].every(([page, ...text]) => fileContains(page, ...text)));
check('Emergency page makes no unconditional timeline or unverified client claim', fileContains('services/ada-compliant-web-design/emergency-remediation/index.html',
  'Emergency ADA Website Remediation Services', 'Request a rush assessment', 'confirmed after review',
  'Submitting this enquiry is free', '50% of the rapid audit fee', 'US$3,000', 'within 30 days', 'US$1,990', 'US$5,990', 'US$399')
  && fileNotContains('services/ada-compliant-web-design/emergency-remediation/index.html', 'in 30 Days')
  && fileNotContains('services/ada-compliant-web-design/emergency-remediation/index.html', 'UK, and Australian clients')
  && fileNotContains('services/ada-compliant-web-design/emergency-remediation/index.html', 'Almost always, yes'));
// 27 Nov 2026 portfolio: descriptive H1, completed work first with what eLan delivered and the matching service, own share image.
check('Portfolio leads with a descriptive H1 and featured completed work linked to services', fileContains('portfolio/index.html',
  'Website Design &amp; eCommerce Portfolio</h1>', 'id="featured-work"', 'KEN Global Designs', 'Rangresha', 'Healthy Genie',
  'href="/services/ecommerce/medusa-js-development/#work"', 'href="/services/ecommerce/#shopify"', 'href="/services/website-design/"',
  '/images/og/portfolio.png') && fileNotContains('portfolio/index.html', 'View live site')
  && existsSync(join(DIST, 'images/og/portfolio.png'))
  && fileContains('services/ecommerce/medusa-js-development/index.html', '/portfolio/#featured-work')
  && fileContains('services/ecommerce/index.html', 'More commerce work in our portfolio'));
// 27 Nov 2026 products: every product is selectable in the walkthrough form and accepted by the server; links preselect
// the product; only public demos are linked; the hub is a buying guide; no RERA-Ready claim; Central CMS vs service.
await (async () => {
  const { products: catalogue } = await import(new URL('../src/data/products.ts', import.meta.url).href);
  const php = readFileSync(join(resolve(DIST, '..'), 'public/api/submit-lead.php'), 'utf8');
  const demoBlock = php.slice(php.indexOf('$allowedDemoProducts = ['), php.indexOf('];', php.indexOf('$allowedDemoProducts = [')));
  check('Every catalogue product is accepted by the walkthrough request server', catalogue.every((p) => demoBlock.includes(`'${p.title}'`)));
  check('Product pages link to the walkthrough form with their product preselected', catalogue.every((p) => fileContains(`products/${p.slug}/index.html`, `/request-demo/?product=${p.slug}`)));
  check('Only public demos are linked; walkthrough-only demo URLs never appear', catalogue.filter((p) => p.demoUrl && p.contactForDemo).every((p) => catalogue.every((q) => fileNotContains(`products/${q.slug}/index.html`, p.demoUrl)) && fileNotContains('products/index.html', p.demoUrl)));
})();
check('Products hub is a buying guide and product pages avoid unverified claims', fileContains('products/index.html', 'Configurable Business Software &amp; Portals</h1>', 'For: ', 'Workflow: ', 'Set by your signed proposal')
  && ['real-estate-portal', 'ima-society-portal', 'medical-conference-portal', 'resort-management-system'].every((slug) => fileNotContains(`products/${slug}/index.html`, 'RERA-Ready') && fileNotContains(`products/${slug}/index.html`, 'RERA-ready') && fileNotContains(`products/${slug}/index.html`, 'Live Demo Coming Soon'))
  && fileContains('products/real-estate-portal/index.html', 'From listing to enquiry to follow-up', 'eLan Real Estate, our own white-label build')
  && fileContains('products/elan-central-cms/index.html', 'headless-cms-development', 'Review')
  && fileNotContains('products/ima-society-portal/index.html', '- eLan | eLan Technology'));
// 27 Nov 2026 (owner): phone / WhatsApp is required on every enquiry form, in the browser and on the server.
check('Phone / WhatsApp is required on every enquiry form and enforced by the server', ['ContactForm', 'GetQuoteForm', 'PaidCheckout', 'RequestDemoForm', 'RushAssessmentForm', 'WebsiteAuditForm'].every((f) => {
  const src = readFileSync(join(resolve(DIST, '..'), `src/islands/${f}.tsx`), 'utf8');
  return src.includes('phoneError(') && src.includes('PHONE_LABEL') && !/Phone[^<]{0,20}<span[^>]*>\(optional\)/.test(src) && !src.includes('Phone (optional)');
}) && readFileSync(join(resolve(DIST, '..'), 'public/api/submit-lead.php'), 'utf8').includes("'A phone or WhatsApp number is required'")
  && readFileSync(join(resolve(DIST, '..'), 'public/api/razorpay-order.php'), 'utf8').includes('Please enter a phone or WhatsApp number')
  && fileNotContains('privacy-policy/index.html', 'optional phone'));
// 27 Nov 2026 location pages: each answers why choose eLan there, what work can be shown and how delivery works.
check('Location pages lead with local proof and delivery, with current prices and no unverified claims', fileContains('web-design-company-nagpur/index.html',
  'Websites we have built for Nagpur businesses', 'https://www.trimitarch.com/', 'https://www.dizviz.com/', 'https://cementpipenagpur.com/', 'Request a Website Quote', '15 August 2005', 'What affects the cost of a website in Nagpur')
  && fileContains('web-design-company-pune/index.html', 'Healthy Genie', '/services/ecommerce/medusa-js-development/', 'Where delivery is based', 'ASBIM Consulting', 'https://asbimconsulting.com/')
  && fileNotContains('web-design-company-raipur/index.html', 'lack professional web presence') && fileContains('web-design-company-raipur/index.html', 'What affects the cost of a website for a Raipur business')
  && fileNotContains('faq/index.html', 'rice milling') && fileNotContains('faq/index.html', 'rank on page one')
  && ['nagpur', 'raipur', 'pune', 'bhopal', 'indore', 'kolkata', 'lucknow', 'chandigarh'].every((slug) => fileNotContains(`web-design-company-${slug}/index.html`, '₹45,000') && fileNotContains(`web-design-company-${slug}/index.html`, '₹21,000'))
  && fileNotContains('web-design-company-bhopal/index.html', 'best web design company in Bhopal')
  && fileContains('web-design-company-usa/index.html', 'Code-level ADA &amp; WCAG remediation', '/services/ada-compliant-web-design/emergency-remediation/', 'not an accessibility case study')
  && fileContains('web-design-company-canada/index.html', 'WCAG audits, reporting and remediation for Canadian organisations', '/blog/accessibility/website-accessibility-audit-deliverables-canada/')
  && fileContains('web-design-company-australia/index.html', 'Rushmore Group', 'How we work with Australia clients')
  && fileContains('web-design-company-new-zealand/index.html', 'Stems Flower Studio', 'How we work with New Zealand clients')
  && fileContains('web-design-company-japan/index.html', 'Headless CMS and frontend development for Japanese businesses'));
// 17 Dec 2026 (owner): the Dubai trip is over. The UAE meeting deck and the trip videos are removed; old links redirect to the UAE page.
check('Dubai trip deck and videos removed, old links redirect to the UAE page', !existsSync(join(DIST, 'profile/uae/index.html'))
  && !existsSync(join(DIST, 'videos')) && fileContains('.htaccess', 'RewriteRule ^profile/uae/?$ /web-design-company-dubai-uae/ [L,R=301]')
  && ['Meet us in Dubai', '<video', 'data-trip'].every((text) => fileNotContains('web-design-company-dubai-uae/index.html', text)));
section('Agent readiness (4 Dec 2026)');
{
  const sitemapXml = existsSync(join(DIST, 'sitemap-0.xml')) ? readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8') : '';
  const urlCount = (sitemapXml.match(/<url>/g) || []).length;
  const lastmodCount = (sitemapXml.match(/<lastmod>\d{4}-\d{2}-\d{2}T[^<]+<\/lastmod>/g) || []).length;
  check('Sitemap gives every URL a lastmod date', urlCount > 50 && lastmodCount === urlCount, `${lastmodCount} of ${urlCount}`);
  check('Sitemap index carries a lastmod date', /<sitemap><loc>https:\/\/elan-tech\.net\/sitemap-0\.xml<\/loc><lastmod>\d{4}-\d{2}-\d{2}T/.test(readFileSync(join(DIST, 'sitemap-index.xml'), 'utf8')));
  check('robots.txt declares content signals', /^Content-Signal: search=yes, ai-input=yes, ai-train=yes$/m.test(readFileSync(join(DIST, 'robots.txt'), 'utf8')));
  const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
  const llmsLinks = (llms.match(/\]\(https:\/\/[^)]+\)/g) || []).length;
  check('llms.txt follows the format: title, summary, sections of Markdown links', /^# eLan Technology\n\n> /.test(llms) && /^## Key pages$/m.test(llms) && llmsLinks >= 40 && !/^\s*- [^[\n]*: https:\/\//m.test(llms), `${llmsLinks} links`);

  const pagesWithMain = generatedHtmlFiles(DIST).filter((path) => !path.includes(`${DIST}/api/`) && path.endsWith('index.html') && readFileSync(path, 'utf8').includes('<main'));
  const missingMd = pagesWithMain.filter((path) => !existsSync(path.replace(/index\.html$/, 'index.md')));
  check('Every page has a Markdown copy (index.md)', pagesWithMain.length > 100 && missingMd.length === 0, missingMd.slice(0, 3).join(', '));
  const homeMd = readFileSync(join(DIST, 'index.md'), 'utf8');
  check('Markdown copies hold page text only (front matter, no markup)', homeMd.startsWith('---\ntitle: ') && homeMd.includes('url: https://elan-tech.net/') && !/<(script|style|svg|div)\b/.test(homeMd) && homeMd.length < 30000);
  check('Pages advertise their Markdown copy', fileContains('index.html', '<link rel="alternate" type="text/markdown" href="/index.md">') && fileContains('services/ecommerce/index.html', 'href="/services/ecommerce/index.md"') && fileNotContains('404.html', '<link rel="alternate" type="text/markdown"'));
  const htaccess = readFileSync(join(DIST, '.htaccess'), 'utf8');
  check('Server sends Markdown for Accept: text/markdown, with Vary and Link headers', htaccess.includes('RewriteCond %{HTTP_ACCEPT} text/markdown [NC]') && htaccess.includes('RewriteCond %{HTTP_ACCEPT} !text/html [NC,OR]') && htaccess.includes('RewriteCond %{HTTP_ACCEPT} text/markdown.*text/html [NC]') && htaccess.includes('robots\\.txt|llms\\.txt)$">\n    Header set Cache-Control "public, max-age=300"') && htaccess.includes('RewriteRule ^(.*/)?$ /$1index.md [L]') && htaccess.includes('Header merge Vary "Accept"') && htaccess.includes(`Header add Link '<index.md>; rel="alternate"; type="text/markdown"'`) && htaccess.includes(`Header add Link '</llms.txt>; rel="describedby"; type="text/plain"'`) && htaccess.includes('Header set Content-Type "text/markdown; charset=utf-8"') && !htaccess.includes('Header add Link "') && htaccess.includes('Header set Cache-Control "private, max-age=0, must-revalidate"'));
  check('Markdown rule runs before the index.html fallback', htaccess.indexOf('RewriteCond %{HTTP_ACCEPT} text/markdown') < htaccess.indexOf('RewriteRule ^(.+?)/?$ /$1/index.html [L]'));
  check('WebMCP tools register on page load (read-only)', fileContains('index.html', 'registerTool', 'get_page_content', 'list_site_pages', 'get_pricing', 'get_contact_details', 'readOnlyHint') && fileNotContains('index.html', 'toolautosubmit'));
  const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
  const biggestInlineStyle = Math.max(0, ...[...homeHtml.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1].length));
  check('Site stylesheet is a cached file, not pasted into each page', homeHtml.includes('<link rel="stylesheet" href="/_astro/') && biggestInlineStyle < 8000, `largest inline style ${biggestInlineStyle} bytes`);
  check('Homepage products tile counts the seven software products (DigiBizID is a venture)', fileContains('index.html', '<p class="num" data-astro-cid-zddjh6nt>7<span data-astro-cid-zddjh6nt> ready-to-adapt products', '+2 more'));
  check('Portfolio page has one main landmark', (readFileSync(join(DIST, 'portfolio/index.html'), 'utf8').match(/<main\b/g) || []).length === 1);
}

section('W  Location-page index policy (src/data/indexPolicy.ts)');
const indexedLocations = ['nagpur', 'pune', 'raipur', 'usa', 'canada', 'australia', 'japan', 'new-zealand', 'dubai-uae'];
const noindexLocations = [
  'ahmedabad', 'bangalore', 'bhopal', 'chandigarh', 'chennai', 'delhi', 'hyderabad', 'indore', 'jaipur', 'kochi', 'kolkata', 'lucknow', 'mumbai',
  'brazil', 'european-union', 'ghana', 'saudi-arabia',
];
check('Core city and country pages are indexable and in the sitemap', indexedLocations.every(slug =>
  fileContains(`web-design-company-${slug}/index.html`, '<meta name="robots" content="index,follow">')
  && fileContains('sitemap-0.xml', `/web-design-company-${slug}/`)));
check('Other city and country pages are noindex and absent from the sitemap', noindexLocations.every(slug =>
  fileContains(`web-design-company-${slug}/index.html`, '<meta name="robots" content="noindex,nofollow">')
  && fileNotContains('sitemap-0.xml', `/web-design-company-${slug}/`)));
check('NDA experience notes appear on US, Canada and Japan only', ['usa', 'canada', 'japan'].every(slug =>
  fileContains(`web-design-company-${slug}/index.html`, 'Confidential client work', '/nda-confidentiality-policy/'))
  && ['australia', 'new-zealand', 'nagpur'].every(slug => fileNotContains(`web-design-company-${slug}/index.html`, 'Confidential client work')));
check('NDA notes name no clients, sectors or stacks', ['usa', 'canada', 'japan'].every(slug =>
  fileNotContains(`web-design-company-${slug}/index.html`, 'WordPress project')
  && fileNotContains(`web-design-company-${slug}/index.html`, 'Contentful')));
check('Site-wide link blocks skip de-indexed location pages', ['index.html', 'about/index.html', 'services/seo/index.html', 'web-design-company-nagpur/index.html', 'search/index.html'].every(page =>
  ['bhopal', 'mumbai', 'delhi', 'kochi', 'brazil', 'saudi-arabia'].every(slug => fileNotContains(page, `/web-design-company-${slug}/`))));

// Every page URL written into HTML attributes or JSON-LD must end in "/".
// A slash-less URL 301s, and Google then files it under "Page with redirect".
{
  const htmlFiles = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) htmlFiles.push(full);
    }
  };
  walk(DIST);
  const urlPattern = /https:(?:\\?\/){2}elan-tech\.net((?:\\?\/)[^"'\s<>)]*)/g;
  const offenders = new Set();
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(urlPattern)) {
      const path = match[1].replace(/\\\//g, '/').replace(/&amp;/g, '&').split(/[?#]/)[0].replace(/[\\.,;]+$/, '');
      if (path === '' || path.endsWith('/')) continue;
      if (/\.[a-z0-9]{2,11}$/i.test(path)) continue; // files: images, feeds, manifests
      offenders.add(path);
    }
  }
  if (offenders.size > 0) console.log(`    slash-less page URLs: ${[...offenders].slice(0, 10).join(', ')}`);
  check('No slash-less page URLs anywhere in built HTML (attributes and JSON-LD)', offenders.size === 0);
}

// Every question in FAQPage markup must also be readable on the page.
// Google requires marked-up content to be visible to visitors.
{
  const pages = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'index.html') pages.push(full);
    }
  };
  walk(DIST);
  const decode = (text) => text
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
  const hidden = [];
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const questions = [];
    for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      let data;
      try { data = JSON.parse(match[1]); } catch { continue; }
      const nodes = Array.isArray(data) ? data : (data['@graph'] ?? [data]);
      for (const node of nodes) {
        if (node?.['@type'] !== 'FAQPage') continue;
        for (const item of node.mainEntity ?? []) if (item?.name) questions.push(item.name);
      }
    }
    if (questions.length === 0) continue;
    const visible = decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' '));
    const missing = questions.filter((q) => !visible.includes(decode(q)));
    if (missing.length > 0) hidden.push(`${file.replace(DIST, '')} (${missing.length} of ${questions.length})`);
  }
  if (hidden.length > 0) console.log(`    FAQ markup not visible on: ${hidden.slice(0, 12).join(', ')}`);
  check('Every FAQ question in structured data is visible on its page', hidden.length === 0);
}

// Technology stacks: shown only where a project or product proves them.
// 27 Nov 2026 (owner): Puritas restored on the portfolio as a second Medusa.js project beside Healthy Genie.
check('Portfolio features Healthy Genie and Puritas as Medusa.js projects', fileContains('portfolio/index.html', 'Featured work: Healthy Genie and Puritas', 'https://puritas.in/', 'https://healthygenie.in/'));
check('Technologies page lists proven stacks with proof links', fileContains(
  'technologies/index.html',
  'Technologies we build with', 'Next.js', 'Medusa.js', 'Shopify', 'WordPress',
  'https://healthygenie.in/', '/products/medical-conference-portal/', '/services/ecommerce/medusa-js-development/',
));
const productSlugs = ['elan-central-cms', 'real-estate-portal', 'medical-conference-portal', 'ima-society-portal', 'resort-management-system', 'project-management-system', 'insurance-agency-management-portal'];
check('All seven product pages exist and show their stack', productSlugs.every(slug =>
  fileContains(`products/${slug}/index.html`, 'id="product-stack-heading"', 'href="/technologies/"')));
check('Product stacks come from one list: no Next.js on the React single-page products', ['medical-conference-portal', 'resort-management-system', 'project-management-system'].every(slug =>
  fileNotContains(`products/${slug}/index.html`, '>Next.js<')));
check('Insurance portal states its stack, features and planned module', fileContains('products/insurance-agency-management-portal/index.html',
  'NestJS', 'MySQL', 'Commission management', 'Sub-agent management', 'Customer family management', 'Planned, not yet available', 'Stock management'));
check('Project Management System page describes the workspace without exposing it', fileContains('products/project-management-system/index.html',
  'Portfolio dashboard', 'Domain renewals', 'Request a walkthrough') && fileNotContains('products/project-management-system/index.html', 'pms.elantech.cloud'));
check('Products index and llms.txt list seven products', productSlugs.every(slug => fileContains('products/index.html', `/products/${slug}/`) && fileContains('llms.txt', `/products/${slug}/`)));
check('Portfolio archive cards name real technologies only', fileContains('portfolio/index.html', 'Built with WordPress') && fileNotContains('portfolio/index.html', 'Built with CSS3') && fileNotContains('portfolio/index.html', 'Custom UI,'));

// 27 Nov 2026 (owner): Puritas is shown again on the Medusa.js service page only, beside Healthy Genie.
check('Service, location and homepage proof features Healthy Genie, not Puritas (except the Medusa.js page)', ['services/ecommerce/index.html', 'index.html', 'web-design-company-dubai-uae/index.html', 'web-design-company-raipur/index.html', 'llms.txt'].every(page =>
  fileNotContains(page, 'Puritas') && fileNotContains(page, 'puritas.in'))
  && fileContains('services/ecommerce/medusa-js-development/index.html', 'Explore live implementations', 'href="#work"', 'https://healthygenie.in/', 'Meal plans and subscriptions')
  && fileContains('services/ecommerce/index.html', 'Healthy Genie - meal plans and subscriptions'));

check('UAE page is indexable, linked site-wide and still makes no UAE client claim', fileContains('web-design-company-dubai-uae/index.html',
  '<meta name="robots" content="index,follow">', 'not UAE client claims', 'Products that fit UAE sectors', 'https://wa.me/918788834630', 'href="/technologies/"', 'href="/products/real-estate-portal/"')
  && ['index.html', 'about/index.html'].every(page => fileContains(page, 'href="/web-design-company-dubai-uae/"')));
await (async () => {
  // 1 Jan 2027 posts for the missed weekly slots; both carry the audit note, which follows the offer dates.
  const { AUDIT_OFFER_LIVE } = await import(new URL('../src/data/auditPricing.ts', import.meta.url).href);
  const posts = ['blog/web-design/new-year-website-checklist-2027/index.html', 'blog/technology-trends/core-web-vitals-explained-business-owners/index.html'];
  check('New year checklist and Core Web Vitals posts are live, linked and carry the audit note',
    posts.every((p) => fileContains(p, '"datePublished":"2027-01-01', 'aria-label="Website audit"', 'href="/website-audit/"')
      && (AUDIT_OFFER_LIVE ? fileContains(p, 'New Year offer for India: ₹499') : fileNotContains(p, 'New Year offer')))
    && fileContains(posts[0], 'href="/blog/technology-trends/core-web-vitals-explained-business-owners/"')
    && fileContains(posts[1], 'href="/blog/web-design/new-year-website-checklist-2027/"')
    && ['blog/index.html', 'sitemap-0.xml'].every((p) => fileContains(p, 'new-year-website-checklist-2027', 'core-web-vitals-explained-business-owners')));
})();
check('Arabic UAE page is right to left, linked both ways with hreflang, and keeps the honesty rules',
  fileContains('ar/web-design-company-dubai-uae/index.html', '<html lang="ar"', 'lang="ar" dir="rtl"', '<div class="contents" lang="en">',
    '<meta name="robots" content="index,follow">', 'content="ar_AE"',
    'hreflang="ar" href="https://elan-tech.net/ar/web-design-company-dubai-uae/"', 'hreflang="x-default" href="https://elan-tech.net/web-design-company-dubai-uae/"',
    'مختص مؤهل في اللغة العربية', 'لا ادعاءات بعملاء في الإمارات', 'نعمل ونتواصل باللغة الإنجليزية', 'AED 79', 'AED 369')
  && fileContains('web-design-company-dubai-uae/index.html', 'hreflang="ar" href="https://elan-tech.net/ar/web-design-company-dubai-uae/"', 'href="/ar/web-design-company-dubai-uae/"')
  && fileContains('sitemap-0.xml', 'https://elan-tech.net/ar/web-design-company-dubai-uae/')
  && fileNotContains('index.html', 'hreflang='));

// The Dubai and BNI presentations are independent files, not website pages.
// Deploys mirror dist/ to the server with --delete, so server-only files must live in public/.
check('Google Search Console verification file is deployed', fileContains('googlec89e8a0254460df4.html', 'google-site-verification: googlec89e8a0254460df4.html'));
check('No Dubai trip page or trip banner on the website', !existsSync(join(DIST, 'dubai/index.html')) && fileNotContains('index.html', 'id="trip-banner"'));
// The BNI Conclave (Raipur, 21 November 2026) material was removed from the website on 22 November;
// links handed out at the event redirect to the Raipur page.
check('No BNI Conclave pages, files or links on the website', !existsSync(join(DIST, 'bni-raipur'))
  && generatedHtmlFiles(DIST).every((path) => !/bni-raipur|BNI Conclave/i.test(readFileSync(path, 'utf8'))));
check('AVIF images are served as images', fileContains('.htaccess', 'AddType image/avif .avif'));
check('Old BNI share links redirect to the Raipur page', fileContains('.htaccess', 'RewriteRule ^bni-raipur(?:/.*)?$ /web-design-company-raipur/ [L,R=301]'));

const total = passed + failed;
console.log(`\n${'─'.repeat(60)}`);
if (failed === 0) {
  console.log(`\n${PASS} ${BOLD}All ${total} checks passed.${RESET} Build is ready to deploy.\n`);
  process.exit(0);
} else {
  console.log(`\n${FAIL} ${BOLD}${failed} of ${total} checks failed.${RESET} Fix the issues above before deploying.\n`);
  process.exit(1);
}
