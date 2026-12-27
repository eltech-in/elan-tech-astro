import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync('dist/thank-you/index.html', 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>(.*?)<\/script>/gs)].map(m => m[1]);
const init = scripts.find(s => s.includes('elan:qa-until'));
const confirm = scripts.find(s => s.includes('elan:lead-conversion-pending'));
assert(!html.includes('name="elan-gtm-leads" content="enabled"'));
function visit({host='elan-tech.net', search='', referrer='', consent=true, session=new Map(), gpc=false}={}) {
  const loaded = [], dataLayer = [], location = new URL('https://' + host + '/thank-you/?form=contact' + search);
  const document = {
    referrer, cookie:'', querySelector:()=>null, addEventListener(){},
    createElement:()=>({setAttribute(){}}),
    head:{appendChild:s=>loaded.push(s.src)},
    getElementsByTagName:()=>[{parentNode:{insertBefore:s=>loaded.push(s.src)}}]
  };
  const ctx = {document, location, dataLayer, URL, URLSearchParams, Event,
    navigator:{globalPrivacyControl:gpc}, dispatchEvent(){}, addEventListener(){},
    localStorage:{getItem:()=>JSON.stringify({version:2, analytics:consent})},
    sessionStorage:{getItem:k=>session.get(k), setItem:(k,v)=>session.set(k,v), removeItem:k=>session.delete(k)}
  };
  ctx.window=ctx;
  runInNewContext(init,ctx);
  const key='elan:lead-conversion-pending';
  session.set(key,JSON.stringify({formType:'contact',category:'eCommerce',source:'/contact/',createdAt:Date.now()}));
  runInNewContext(confirm,ctx);
  runInNewContext(confirm,ctx);
  const leads=dataLayer.filter(e=>e[1]==='generate_lead');
  const configs=dataLayer.filter(e=>e[0]==='config');
  if (!loaded.length) {
    assert.equal(leads.length + configs.length,0);
    assert.equal(ctx.__elanAnalyticsAllowed,false);
    return 'off';
  }
  assert.equal(configs.length,1);
  assert.equal(configs[0][1],'G-EC0W1VE3NS');
  assert.equal(leads.length,1);
  assert.equal(leads[0][2].send_to,configs[0][1]);
  assert.equal(leads[0][2].service_category,'eCommerce');
  assert.equal(leads[0][2].lead_source_path,'/contact/');
  assert.equal(configs[0][2].page_location,location.origin+'/thank-you/');
  ctx.__elanRevokeOptionalAnalytics();
  assert.equal(ctx.__elanTrackEvent('generate_lead',{}),false);
  if (configs[0][2].debug_mode===true) {
    assert.deepEqual(loaded,['https://www.googletagmanager.com/gtag/js?id=G-EC0W1VE3NS']);
    return 'debug';
  }
  assert(!('debug_mode' in configs[0][2]));
  assert.deepEqual(loaded.map(u=>new URL(u).hostname),['www.googletagmanager.com','www.clarity.ms','analytics.ahrefs.com']);
  return 'normal';
}
for (const host of ['localhost','127.0.0.1','[::1]','192.168.1.14','preview.elan-tech.net','test.netlify.app','elan-tech.net.example.org']) {
  for (const search of ['', '&analytics_debug=1']) assert.equal(visit({host,search}),'off');
}
for (const host of ['elan-tech.net','www.elan-tech.net']) {
  assert.equal(visit({host}),'normal');
  assert.equal(visit({host,consent:false}),'off');
  assert.equal(visit({host,gpc:true}),'off');
  assert.equal(visit({host,search:'&analytics_debug=1',consent:false}),'off');
}
for (const options of [{search:'&analytics_debug=1'},{search:'&gtm_debug=123'},{referrer:'https://tagassistant.google.com/'}]) {
  const session=new Map();
  assert.equal(visit({...options,session}),'debug');
  assert.equal(visit({session}),'debug');
  assert.equal(visit({session,search:'&analytics_debug=0'}),'normal');
  assert.equal(visit({session}),'normal');
}
assert.equal(visit({session:new Map([['elan:qa-until','1']])}),'normal');
console.log('Production, consent, preview exclusion, QA navigation, expiry and lead checks passed.');
