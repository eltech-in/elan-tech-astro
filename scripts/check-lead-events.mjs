import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const html = readFileSync('dist/thank-you/index.html', 'utf8');
const scripts = Array.from(html.matchAll(/<script[^>]*>(.*?)<\/script>/gs), m => m[1]);
const tracker = scripts.find(s => s.includes('__elanTrackEvent = function'));
const confirm = scripts.find(s => s.includes('elan:lead-conversion-pending'));
for (const useGtmLeads of [false, true]) {
  for (const formType of ['contact','request-demo','get-quote','website-audit','paid-booking','rush-assessment']) {
    const events = [];
    let ready;
    let pending;
    const window = { addEventListener: (_, fn) => { ready = fn; }, dataLayer: [] };
    const context = { window, useGtmLeads, isDevelopment: false, MEASUREMENT_ID: 'test',
      gtag: (...args) => events.push(args), URLSearchParams,
      sessionStorage: { getItem: () => pending, removeItem: () => { pending = null; } } };
    window.location = { search: '?form=' + formType };
    runInNewContext(tracker.slice(tracker.indexOf('window.__elanTrackEvent ='), tracker.indexOf("document.addEventListener('click'")), context);
    const visit = () => runInNewContext(confirm, context);
    const record = { formType, category: formType === 'request-demo' ? 'real-estate-portal' : 'private@example.com', source: '/contact/', createdAt: Date.now() };
    window.__elanAnalyticsAllowed = true;
    visit();
    pending = JSON.stringify({ ...record, createdAt: 1 });
    visit();
    pending = JSON.stringify({ ...record, formType: 'wrong' });
    visit();
    window.__elanAnalyticsAllowed = false;
    pending = JSON.stringify(record);
    visit();
    assert.equal(events.length + window.dataLayer.length, 0);
    window.__elanAnalyticsAllowed = true;
    ready();
    ready();
    visit();
    assert.equal(events.length, useGtmLeads ? 0 : 1);
    assert.equal(window.dataLayer.length, useGtmLeads ? 1 : 0);
    const data = useGtmLeads ? window.dataLayer[0] : events[0][2];
    assert.equal(useGtmLeads ? data.event : events[0][1], useGtmLeads ? 'elan_enquiry_success' : 'generate_lead');
    assert.equal(data.form_name, formType);
    assert.equal(data.lead_source_path, '/contact/');
    if (formType === 'request-demo') assert.equal(data.product_category, record.category);
    assert(!JSON.stringify(data).includes('@'));
  }
}
console.log('Six form types passed in direct and GTM handoff modes.');
