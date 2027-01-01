/**
 * Paid audit prices, from 15 November 2026. Nothing on the site is free any more.
 *
 * India pays the INR price (ADA / WCAG accessibility services are international only and have no INR
 * price). Other countries pay international prices chosen by eLan Technology on
 * 16 November 2026: clean local price points above a straight conversion of the INR price.
 * Change any value here and every page, CTA and schema node updates on the next build.
 *
 * Pages show INR by default; a small script in BaseLayout switches to the visitor's currency from
 * their device time zone (no IP lookup). Country pages pin their own currency (UAE = AED, etc.).
 */
export type Currency = 'INR' | 'USD' | 'CAD' | 'AUD' | 'NZD' | 'JPY' | 'AED' | 'GBP' | 'EUR';

/** Website audit: public-page review of SEO, speed, mobile and public security signals. */
/** 14 Dec 2026 (owner): India ₹1,999; US$ and AED set to the equivalent of ₹2,000 (about ₹92.9 per US$; AED pegged at 3.6725). */
export const WEBSITE_AUDIT_STANDARD = { INR: 1999, USD: 22, CAD: 25, AUD: 29, NZD: 29, JPY: 2900, AED: 79, GBP: 15, EUR: 19 } as const;

/**
 * New Year offer (owner, 1 Jan 2027): the website audit is ₹499 in India from 1 to 26 January 2027
 * (Republic Day), inclusive, India time. International prices do not change.
 * Pages take the price at build time; the daily 10:15 IST rebuild on 27 January drops the offer.
 * public/api/payments-common.php charges the offer price until 27 Jan 12:00 IST, so checkout
 * agrees with the pages until that rebuild has gone live (verify-build.mjs checks both).
 */
export const AUDIT_OFFER = {
  name: 'New Year offer',
  inr: 499,
  /** First and last day, India time (inclusive). */
  startsOn: '2027-01-01',
  endsOn: '2027-01-26',
  endsLabel: '26 January (Republic Day)',
  /** Build cut-off: the first moment after the last day, India time. */
  endsAt: '2027-01-27T00:00:00+05:30',
  startsAt: '2027-01-01T00:00:00+05:30',
} as const;
export const auditOfferActive = (now: Date = new Date()): boolean =>
  now >= new Date(AUDIT_OFFER.startsAt) && now < new Date(AUDIT_OFFER.endsAt);
/** True when this build falls inside the offer. */
export const AUDIT_OFFER_LIVE = auditOfferActive();

export const AUDIT_PRICES = {
  website: AUDIT_OFFER_LIVE ? { ...WEBSITE_AUDIT_STANDARD, INR: AUDIT_OFFER.inr } : WEBSITE_AUDIT_STANDARD,
  /** Accessibility quick check (ADA / WCAG). International only: no INR price (see ACCESSIBILITY_PRICES). */
  accessibility: { USD: 99, CAD: 139, AUD: 149, NZD: 169, JPY: 14900, AED: 369, GBP: 79, EUR: 89 },
} as const satisfies Record<string, Partial<Record<Currency, number>>>;

/** Currencies the ADA / WCAG accessibility services are sold in. */
export type IntlCurrency = Exclude<Currency, 'INR'>;

/**
 * ADA / WCAG accessibility price ladder. Owner, 27 Nov 2026; cut on 29 Dec 2026 to compete with
 * offshore accessibility providers (audits about US$840 to 1,400, Shopify fix packages about
 * US$399 to 1,350). These services are for the US and other international markets only, so there is
 * no INR price; visitors in India see US dollars. Local prices follow the 27 Nov ratios, rounded to
 * clean price points. Every page reads these values, so change them here only.
 */
export const ACCESSIBILITY_PRICES = {
  /** Automated scan plus manual spot checks of the homepage and one key journey. Paid online. */
  quickCheck: AUDIT_PRICES.accessibility,
  /** Full WCAG 2.2 AA audit and remediation plan, up to about 10 page templates and 2 to 3 journeys. */
  audit: { USD: 990, CAD: 1390, AUD: 1490, NZD: 1690, JPY: 150000, AED: 3690, GBP: 789, EUR: 849 },
  /** Typical code-level remediation of a small website. */
  remediationFrom: { USD: 1490, CAD: 2090, AUD: 2290, NZD: 2590, JPY: 225000, AED: 5590, GBP: 1190, EUR: 1290 },
  remediationTo: { USD: 4990, CAD: 6990, AUD: 7590, NZD: 8590, JPY: 750000, AED: 18590, GBP: 3990, EUR: 4290 },
  /** Typical Shopify and ecommerce store remediation (checkout, product options, apps). */
  ecomRemediationFrom: { USD: 1990, CAD: 2790, AUD: 2990, NZD: 3390, JPY: 300000, AED: 7390, GBP: 1590, EUR: 1690 },
  ecomRemediationTo: { USD: 5990, CAD: 8290, AUD: 9090, NZD: 10290, JPY: 900000, AED: 22290, GBP: 4790, EUR: 5190 },
  /** A defined set of agreed code corrections, not a full review. */
  targetedFixes: { USD: 399, CAD: 559, AUD: 599, NZD: 689, JPY: 59900, AED: 1490, GBP: 319, EUR: 339 },
  redesignFrom: { USD: 3000, CAD: 4190, AUD: 4490, NZD: 5090, JPY: 450000, AED: 11190, GBP: 2390, EUR: 2690 },
  redesignTo: { USD: 12000, CAD: 16790, AUD: 18090, NZD: 20490, JPY: 1800000, AED: 44690, GBP: 9590, EUR: 10790 },
  /** Accessibility Conformance Report (VPAT template), after an audit. */
  acr: { USD: 490, CAD: 679, AUD: 749, NZD: 849, JPY: 73900, AED: 1790, GBP: 389, EUR: 419 },
  /** Monitoring, per month. */
  monitoring: { USD: 129, CAD: 179, AUD: 199, NZD: 219, JPY: 18900, AED: 479, GBP: 99, EUR: 109 },
  /** One quarterly retest. */
  retest: { USD: 299, CAD: 419, AUD: 459, NZD: 519, JPY: 44900, AED: 1090, GBP: 239, EUR: 259 },
  /** Approve remediation of at least this much within 30 days of a rapid audit to get 50% of the audit fee credited. */
  creditThreshold: { USD: 3000, CAD: 4200, AUD: 4600, NZD: 5200, JPY: 450000, AED: 11000, GBP: 2400, EUR: 2600 },
} as const satisfies Record<string, Record<IntlCurrency, number>>;

export type AuditKind = keyof typeof AUDIT_PRICES;

/**
 * Website packages (pricing page and country pages), international premium prices chosen by
 * eLan Technology on 23 November 2026. Enterprise is always quoted.
 */
export const PACKAGE_PRICES = {
  starter: { INR: 20999, USD: 590, CAD: 790, AUD: 890, NZD: 990, JPY: 89000, AED: 2190, GBP: 469, EUR: 549 },
  professional: { INR: 30999, USD: 1190, CAD: 1590, AUD: 1790, NZD: 1990, JPY: 179000, AED: 4390, GBP: 949, EUR: 1099 },
} as const satisfies Record<string, Record<Currency, number>>;

/**
 * What can be paid online, in every currency (Razorpay international payments are enabled).
 * public/api/payments-common.php must charge exactly these amounts (verify-build.mjs checks it).
 * The accessibility quick check has no INR price (international only); the booking advance has every currency.
 */
export const PAY_PRICES = {
  'website-audit': AUDIT_PRICES.website,
  /** The accessibility quick check: international currencies only. */
  'accessibility-audit': AUDIT_PRICES.accessibility,
  'booking-advance': { INR: 9999, USD: 99, CAD: 139, AUD: 149, NZD: 169, JPY: 14900, AED: 369, GBP: 79, EUR: 89 },
} as const satisfies Record<string, Partial<Record<Currency, number>>>;
export type PayProduct = keyof typeof PAY_PRICES;
export const CURRENCIES: Currency[] = ['INR', 'USD', 'CAD', 'AUD', 'NZD', 'JPY', 'AED', 'GBP', 'EUR'];

/** The visitor's currency from the device time zone (no location lookup). Mirrors BaseLayout's script. */
export function currencyFromTimeZone(tz: string): Currency {
  if (/^Asia\/(Kolkata|Calcutta)$/.test(tz)) return 'INR';
  if (tz === 'Asia/Dubai') return 'AED';
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit|Glace_Bay|Goose_Bay|Swift_Current|Dawson_Creek|Fort_Nelson|Rankin_Inlet|Resolute|Cambridge_Bay|Inuvik|Atikokan|Thunder_Bay|Nipigon|Rainy_River)$/.test(tz)) return 'CAD';
  if (/^(America\/|Pacific\/Honolulu$)/.test(tz)) return 'USD';
  if (/^Australia\//.test(tz)) return 'AUD';
  if (/^Pacific\/(Auckland|Chatham)$/.test(tz)) return 'NZD';
  if (tz === 'Asia/Tokyo') return 'JPY';
  if (/^Europe\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/.test(tz)) return 'GBP';
  if (/^Europe\//.test(tz)) return 'EUR';
  return tz ? 'USD' : 'INR';
}

const SYMBOL: Record<Currency, string> = {
  INR: '₹', USD: 'US$', CAD: 'C$', AUD: 'A$', NZD: 'NZ$', JPY: '¥', AED: 'AED ', GBP: '£', EUR: '€',
};

export function formatPrice(amount: number, currency: Currency): string {
  return SYMBOL[currency] + amount.toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US');
}

/** The currency a price table is shown in: the requested one if the table has it, otherwise US dollars. */
export const priceCurrency = (prices: Readonly<Partial<Record<Currency, number>>>, currency: Currency = 'INR'): Currency =>
  prices[currency] != null ? currency : 'USD';
/** Format a price from a table, falling back to US dollars when the table has no price in that currency. */
export const tablePrice = (prices: Readonly<Partial<Record<Currency, number>>>, currency: Currency = 'INR'): string => {
  const cur = priceCurrency(prices, currency);
  return formatPrice(prices[cur] as number, cur);
};
export const auditPrice = (kind: AuditKind, currency: Currency = 'INR') => tablePrice(AUDIT_PRICES[kind], currency);

/** Country slug (src/data/countries.ts) to the currency its page shows. */
export const COUNTRY_CURRENCY: Record<string, Currency> = {
  india: 'INR', usa: 'USD', canada: 'CAD', australia: 'AUD', 'new-zealand': 'NZD', japan: 'JPY', 'dubai-uae': 'AED',
  uk: 'GBP', 'united-kingdom': 'GBP', 'european-union': 'EUR',
};
export const currencyForCountry = (slug: string): Currency => COUNTRY_CURRENCY[slug] ?? 'USD';

/** Symbols and grouping, shared with the browser script that localises prices. */
export const PRICE_SYMBOLS = SYMBOL;
