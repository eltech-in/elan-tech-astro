import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
const analytics = layout.match(/<!-- Optional analytics:[\s\S]*?<script is:inline>([\s\S]*?)<\/script>/)[1];
// The thank-you script uses define:vars (product slugs), so read it from the build, where the values are filled in.
const confirmation = Array.from(readFileSync('dist/thank-you/index.html', 'utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g), m => m[1])
  .find(script => script.includes('elan:lead-conversion-pending'));
function runtime({ gtm = false, consent = null, hostname = 'elan-tech.net', pending = null, signal = false, debug = false, form = 'contact' } = {}) {
  const scripts = [], events = {}, store = new Map(pending ? [['elan:lead-conversion-pending', JSON.stringify(pending)]] : []);
  const sandbox = {
    URL, URLSearchParams, Date, Object, Element: class {}, Event: class { constructor(type) { this.type = type; } },
    location: { hostname, href: `https://${hostname}/thank-you/?form=${form}&email=private@example.com&utm_source=linkedin${debug ? '&analytics_debug=1' : ''}`, pathname: '/thank-you/', search: `?form=${form}${debug ? '&analytics_debug=1' : ''}` },
    navigator: { globalPrivacyControl: signal },
    localStorage: { getItem: () => consent && JSON.stringify(consent) },
    sessionStorage: { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) },
    document: { querySelector: () => gtm ? {} : null, cookie: '', referrer: 'https://example.com/article/?email=private@example.com',
      createElement: () => ({ setAttribute(name, value) { this[name] = value; } }), head: { appendChild: item => scripts.push(item.src) },
      getElementsByTagName: () => [{ parentNode: { insertBefore: item => scripts.push(item.src) } }],
      addEventListener: (type, callback) => { events[`document:${type}`] = callback; } },
    addEventListener: (type, callback) => { (events[type] ||= []).push(callback); },
    dispatchEvent: event => { for (const callback of events[event.type] || []) callback(); },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(analytics, sandbox);
  return { sandbox, scripts, store, runConfirmation: () => vm.runInContext(confirmation, sandbox),
    clickContact: href => {
      const link = new sandbox.Element();
      link.closest = () => link;
      link.getAttribute = key => key === 'href' ? href : null;
      events['document:click']({ target: link });
    },
    calls: () => sandbox.dataLayer.map(args => Array.from(args)) };
}
const optedIn = { version: 2, analytics: true };
const denied = runtime();
assert.equal(denied.scripts.length, 0, 'No analytics requests before consent');
assert.equal(denied.sandbox.__elanTrackEvent('phone_click', {}), false);
const accepted = runtime({ consent: optedIn });
assert.equal(accepted.scripts.filter(src => src.includes('/gtag/js?id=G-EC0W1VE3NS')).length, 1);
assert.ok(!accepted.scripts.some(src => src.includes('/gtm.js')), 'No duplicate GTM route');
const config = accepted.calls().find(call => call[0] === 'config')[2];
assert.ok(!config.page_location.includes('email='));
assert.ok(!config.page_referrer.includes('?'));
assert.ok(!('debug_mode' in config), 'Normal visitors must not match developer filters');
const debugSession = runtime({ consent: optedIn, debug: true });
assert.equal(debugSession.calls().find(call => call[0] === 'config')[2].debug_mode, true, 'Explicit QA visits are developer traffic');
accepted.runConfirmation();
assert.equal(accepted.calls().filter(call => call[1] === 'generate_lead').length, 0, 'Direct thank-you visits do not convert');
accepted.clickContact('tel:+919822231642');
accepted.clickContact('https://wa.me/918788834630');
assert.equal(accepted.calls().filter(call => call[1] === 'phone_click').length, 1);
assert.equal(accepted.calls().filter(call => call[1] === 'whatsapp_click').length, 1);
assert.equal(accepted.calls().filter(call => call[1] === 'generate_lead').length, 0, 'Contact clicks never create lead conversions');
const lead = runtime({ consent: optedIn, pending: { formType: 'contact', createdAt: Date.now() } });
lead.runConfirmation(); lead.runConfirmation();
assert.equal(lead.calls().filter(call => call[1] === 'generate_lead').length, 1, 'Confirmed lead is counted once');
for (const form of ['contact', 'website-audit', 'get-quote', 'rush-assessment', 'request-demo']) {
  const submission = runtime({ consent: optedIn, form, pending: { formType: form, createdAt: Date.now() } });
  submission.runConfirmation(); submission.runConfirmation();
  assert.equal(submission.calls().filter(call => call[1] === 'generate_lead').length, 1, `${form}: one conversion per accepted submission`);
}
for (const pending of [
  { formType: 'contact', createdAt: Date.now() - 300001 },
  { formType: 'contact', createdAt: Date.now() + 60000 },
  { formType: 'website-audit', createdAt: Date.now() },
]) {
  const invalid = runtime({ consent: optedIn, pending });
  invalid.runConfirmation();
  assert.equal(invalid.calls().filter(call => call[1] === 'generate_lead').length, 0, 'Expired, future or mismatched receipts do not convert');
}
const delayed = runtime({ pending: { formType: 'contact', createdAt: Date.now() } });
delayed.runConfirmation();
assert.equal(delayed.calls().filter(call => call[1] === 'generate_lead').length, 0);
delayed.sandbox.__elanLoadOptionalAnalytics();
assert.equal(delayed.calls().filter(call => call[1] === 'generate_lead').length, 1);
accepted.sandbox.__elanRevokeOptionalAnalytics();
assert.equal(accepted.sandbox.__elanTrackEvent('whatsapp_click', {}), false);
accepted.sandbox.__elanLoadOptionalAnalytics();
assert.equal(accepted.sandbox.__elanTrackEvent('whatsapp_click', {}), true);
// GA4, Clarity and Ahrefs Web Analytics (21 Dec 2026), each loaded once and only after consent.
assert.equal(accepted.scripts.length, 3, 'Re-consenting does not duplicate tags');
assert.equal(accepted.scripts.filter(src => src === 'https://analytics.ahrefs.com/analytics.js').length, 1, 'Ahrefs loads once after consent');
assert.ok(!denied.scripts.some(src => String(src).includes('ahrefs')), 'Ahrefs never loads before consent');
assert.equal(runtime({ consent: optedIn, hostname: 'localhost' }).scripts.length, 0);
assert.equal(runtime({ consent: optedIn, signal: true }).scripts.length, 0);
assert.equal(runtime({ consent: { ...optedIn, signalOverride: true }, signal: true }).scripts.length, 3);
console.log('Measurement checks passed: consent, single GA4 route, Ahrefs after consent, privacy-safe URL, confirmed-lead deduplication, withdrawal, development and browser privacy signal.');

const pendingContact = { formType: 'contact', createdAt: Date.now() };
const routed = runtime({ gtm: true, consent: optedIn, pending: pendingContact });
routed.runConfirmation();
routed.runConfirmation();
const routedEvents = ctx => (ctx.sandbox.dataLayer || []).filter(item => item.event === 'elan_enquiry_success');
assert.equal(routedEvents(routed).length, 1);
assert.equal(routedEvents(routed)[0].form_name, 'contact');
assert.equal(routed.calls().filter(call => call[1] === 'generate_lead').length, 0);
assert.equal(routed.scripts.filter(src => src.includes('gtm.js?id=GTM-5B67BP5V')).length, 1);
for (const options of [{}, { consent: optedIn, signal: true }, { consent: optedIn, hostname: 'localhost' }]) {
  const blocked = runtime({ gtm: true, pending: pendingContact, ...options });
  blocked.runConfirmation();
  assert.equal(blocked.scripts.length, 0);
  assert.equal(routedEvents(blocked).length, 0);
}
const noLead = runtime({ gtm: true, consent: optedIn });
noLead.runConfirmation();
noLead.clickContact('mailto:test@example.com');
noLead.clickContact('/assets/elan-technology-uae-profile.pdf');
assert.equal(routedEvents(noLead).length, 0);
for (const name of ['email_click', 'brochure_download']) {
  assert.equal(noLead.calls().filter(call => call[1] === name).length, 1);
}
assert.ok(!JSON.stringify(noLead.sandbox.dataLayer).includes('test@example.com'));
console.log('GTM lead routing and contact intent checks passed.');
