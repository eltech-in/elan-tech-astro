// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import react from '@astrojs/react'
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap'
import mdx from '@astrojs/mdx'
import compressor from 'astro-compressor'
import { readFileSync } from 'node:fs'
import { isIndexedLocationSlug } from './src/data/indexPolicy.ts'

// The sitemap is written after the pages, so its filter can read each built page.
// 14 Dec 2026 (audit F1): any page that tells search engines "noindex" stays out
// of the sitemap automatically (for example a blog category with under 3 posts).
const distDir = new URL('./dist/', import.meta.url)
/** @param {string} page */
function isNoindexPage(page) {
  try {
    const html = readFileSync(new URL(`.${new URL(page).pathname}index.html`, distDir), 'utf8')
    return /<meta name="robots" content="[^"]*noindex/i.test(html)
  } catch {
    return false
  }
}

export default defineConfig({
  site: 'https://elan-tech.net',
  // Apache mod_dir (DirectorySlash on) 301-redirects /foo → /foo/ for Astro's
  // directory-format build. trailingSlash: 'always' keeps canonical tags and
  // sitemap URLs in sync with the server's canonical form.
  trailingSlash: 'always',
  output: 'static',

  build: {
    format: 'directory',
    // 4 Dec 2026: the site stylesheet (~145 KB) is one cached file instead of being pasted into
    // every page; only small per-page styles (under 4 KB) stay inline.
    inlineStylesheets: 'auto',
  },

  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => {
        // Exclude noindex / conversion pages from sitemap
        const excluded = [
          '/api/',
          '/thank-you',
          '/get-quote',
          '/schedule-consultation',
          '/request-demo',
          '/profile/',
          '/search',
          '/blog/category/seo',
          '/pricing/digital-launchpad',
          '/blog/technology-trends/astro-7-business-websites',
          '/blog/astro-7-business-websites',
        ]
        if (excluded.some((path) => page.includes(path))) return false

        // City and country pages are indexable only when listed in
        // src/data/indexPolicy.ts, the same list the layouts use for robots meta.
        const location = page.match(/\/web-design-company-([a-z-]+)\/?$/)
        if (location && !isIndexedLocationSlug(location[1])) return false

        if (isNoindexPage(page)) return false

        return true
      },
      changefreq: 'weekly',
      priority: 0.7,
      serialize(item) {
        // Strip trailing slash for pattern matching; the emitted item.url
        // retains it (trailingSlash: 'always' is the canonical form).
        const url = item.url.replace(/\/$/, '')

        // Homepage — highest priority
        if (url === 'https://elan-tech.net' || item.url === 'https://elan-tech.net/') {
          item.priority = 1.0
          item.changefreq = ChangeFreqEnum.DAILY
          return item
        }

        // Services hub + core indexed service pages
        if (
          url.endsWith('/services') ||
          url.endsWith('/services/website-design') ||
          url.endsWith('/services/mobile-app-development') ||
          url.endsWith('/services/ada-compliant-web-design') ||
          url.endsWith('/services/ecommerce') ||
          url.endsWith('/services/ecommerce/shopify-development') ||
          url.endsWith('/services/ecommerce/medusa-js-development')
        ) {
          item.priority = 0.95
          item.changefreq = ChangeFreqEnum.WEEKLY
          return item
        }

        // All other service subpages
        if (url.includes('/services/')) {
          item.priority = 0.9
          item.changefreq = ChangeFreqEnum.WEEKLY
          return item
        }

        // City + country landing pages
        if (url.includes('/web-design-company-')) {
          item.priority = 0.9
          item.changefreq = ChangeFreqEnum.MONTHLY
          return item
        }

        // Product pages
        if (url.endsWith('/products') || url.includes('/products/')) {
          item.priority = 0.85
          item.changefreq = ChangeFreqEnum.MONTHLY
          return item
        }

        // eLan Technology ventures
        if (url.includes('/ventures/')) {
          item.priority = 0.85
          item.changefreq = ChangeFreqEnum.MONTHLY
          return item
        }

        // Blog posts: /blog/<category>/<slug>
        if (url.match(/\/blog\/[a-z-]+\/[a-z0-9-]+$/)) {
          item.priority = 0.8
          item.changefreq = ChangeFreqEnum.MONTHLY
          return item
        }

        // Blog index + category pages
        if (url.endsWith('/blog') || url.includes('/blog/category/')) {
          item.priority = 0.7
          item.changefreq = ChangeFreqEnum.WEEKLY
          return item
        }

        // Portfolio index
        if (url.endsWith('/portfolio')) {
          item.priority = 0.75
          item.changefreq = ChangeFreqEnum.WEEKLY
          return item
        }

        // High-value utility pages
        if (url.endsWith('/pricing') || url.endsWith('/faq')) {
          item.priority = 0.7
          item.changefreq = ChangeFreqEnum.MONTHLY
          return item
        }

        // About, contact, careers, audit, testimonials
        if (
          url.endsWith('/about') ||
          url.endsWith('/contact') ||
          url.endsWith('/careers') ||
          url.endsWith('/website-audit') ||
          url.endsWith('/testimonials')
        ) {
          item.priority = 0.8
          item.changefreq = ChangeFreqEnum.MONTHLY
          return item
        }

        // Legal pages
        const legalPaths = [
          '/privacy-policy',
          '/cookie-policy',
          '/terms-conditions',
          '/disclaimer',
          '/cancellation-refund-policy',
          '/nda-confidentiality-policy',
          '/accessibility-statement',
        ]
        if (legalPaths.some((p) => url.endsWith(p))) {
          item.priority = 0.3
          item.changefreq = ChangeFreqEnum.YEARLY
          return item
        }

        item.priority = 0.5
        item.changefreq = ChangeFreqEnum.MONTHLY
        return item
      },
    }),
    // Pre-compress static assets (JS/CSS/SVG/XML/JSON) but NOT HTML.
    // Hostinger's LiteSpeed mishandles serving .html.br/.html.gz files —
    // it ships the compressed bytes without setting Content-Encoding,
    // which the browser then renders as raw garbage. LiteSpeed compresses
    // HTML on-the-fly anyway, so dropping pre-compressed HTML loses nothing.
    compressor({
      gzip: true,
      brotli: true,
      // Hostinger rules serve gzip/Brotli variants, not Zstandard sidecars.
      zstd: false,
      // XML stays uncompressed in dist so the postbuild step can attach the
      // human-readable sitemap stylesheet. LiteSpeed compresses it in transit.
      hooks: {
        fileFilter: ({ filePath }) => /\.(?:css|js|mjs|svg|json)$/.test(filePath),
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: true,
    },

    resolve: {
      dedupe: ['react', 'react-dom'],
    },
  },

  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
    // Source SVGs are repository-owned artwork. Allow Astro to rasterise them
    // into the requested responsive AVIF variants used by blog cards.
    dangerouslyProcessSVG: true,
  },

  redirects: {
    '/pricing/digital-launchpad': '/pricing/',
    '/blog/technology-trends/astro-7-business-websites': '/blog/technology-trends/what-is-astro-7-business-guide/',
    '/blog/astro-7-business-websites': '/blog/technology-trends/what-is-astro-7-business-guide/',
    '/about-elantech': '/about/',
    '/services/web-design': '/services/website-design/',
    '/services/social-media': '/services/digital-marketing/',
    '/services/mobile-app': '/services/mobile-app-development/',
    '/integrations': '/services/integrations/',

    // ── Reclaim equity from indexed URLs now 404ing (GSC 404 report, Jun 2026) ──
    // Old flat blog URLs → current /blog/<category>/<slug>/ structure
    '/blog/website-development-trends-april-2026': '/blog/technology-trends/website-development-trends-april-2026/',
    '/blog/ai-web-development-2026': '/blog/technology-trends/ai-web-development-2026/',
    '/blog/wcag-explained-business-owners': '/blog/accessibility/wcag-explained-business-owners/',
    // Old service / audit URLs
    '/ada-compliant-web-design': '/services/ada-compliant-web-design/',
    '/wcag-accessibility-audit': '/services/ada-compliant-web-design/',
    '/free-website-audit': '/website-audit/',
    '/free-audit': '/website-audit/',
    '/appointments': '/schedule-consultation/',
    // No India national page yet — send to flagship Nagpur HQ page
    '/web-design-company-india': '/web-design-company-nagpur/',
  },
})
