/**
 * Search-performance baseline for the homepage.
 *
 * Keep these ranking-critical fields stable while GSC gathers a clean
 * comparison window. Review them on or after 10 December 2026 using the
 * preceding 90 days of query, page, country and device data.
 */
export const homepageSeoBaseline = {
  title: 'Web Design & Development Company in Nagpur | eLan Technology',
  description:
    "Nagpur web design and development company with 24+ years' experience and 500+ clients. Custom websites, eCommerce, ADA/WCAG accessibility and website audits.",
  // 26 Nov 2026: "Audits from ₹999." removed at the owner's request (no prices on the homepage); rest unchanged.
  h1Lead: 'Web Design & Development',
  h1Proof: 'Trusted by 500+ Businesses',
  measurementStarted: '2026-09-11',
  reviewOnOrAfter: '2026-12-10',
} as const;

/**
 * Pages whose titles and descriptions changed on 5 Dec 2026 to test click-through
 * (GSC baseline 15 Oct–30 Nov). Leave their titles exactly as written, including the
 * brand ending, until CTR is compared in early January 2027.
 */
export const titleTestPaths: readonly string[] = [
  '/blog/technology-trends/what-is-astro-7-business-guide/',
  '/contact/',
  '/faq/',
  '/services/web-development/',
  '/services/digital-marketing/',
  '/services/website-design/',
];

/**
 * 14 Dec 2026 (audit F2): Google cuts titles at about 60 characters. When a title
 * with the brand ending would be longer than this, the ending is dropped; Google
 * shows the site name (from the WebSite schema) separately.
 */
export const TITLE_LIMIT = 65;
