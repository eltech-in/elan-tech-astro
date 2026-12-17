import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'elan-dubai-reel-'));
const out = process.argv[2] || 'public/videos/elan-dubai-services-reel.mp4';
const scenes = [
  ['DIGITAL DELIVERY FROM NAGPUR', 'Built for UAE businesses', 'Websites, commerce and connected business systems', 'market-bilingual.avif'],
  ['01 / DESIGN & DEVELOPMENT', 'Build a better website', 'Brand identity, responsive design, web apps and portals', 'market-collaboration.avif'],
  ['02 / ECOMMERCE', 'Make the whole store work', 'Shopify, Medusa.js, WooCommerce and Zoho Commerce', 'market-commerce.avif'],
  ['03 / HEADLESS CMS', 'Publish across languages', 'English / Arabic layouts, Astro and structured content', 'market-bilingual.avif'],
  ['04 / CRM & ERP', 'Connect your operations', 'Custom workflows, ERPNext, inventory and reporting', 'market-systems.avif'],
  ['05 / INTEGRATIONS', 'Keep systems in sync', 'Payments, shipping, stock and accounting', 'market-integrations.avif'],
  ['06 / MOBILE & PORTALS', 'Put workflows in reach', 'Mobile apps and configurable portals for your team', 'market-collaboration.avif'],
  ['07 / ACCESSIBILITY & PRIVACY', 'Remove barriers', 'WCAG testing, code fixes and scoped privacy controls', 'market-bilingual.avif'],
  ['08 / SEARCH & MARKETING', 'Help buyers find you', 'Technical SEO, content and digital marketing', 'market-commerce.avif'],
  ['09 / MAINTENANCE', 'Keep launches healthy', 'Performance, security and ongoing support', 'market-systems.avif'],
  ['ELAN TECHNOLOGY', 'Let’s discuss your project', 'elan-tech.net  |  Request a scoped consultation', 'market-bilingual.avif'],
];
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const run = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

for (const [i, [tag, headline, sub, photo]] of scenes.entries()) {
  const frame = join(dir, `frame-${i}.png`);
  const picture = await sharp(`src/assets/uae/${photo}`).resize(1050, 525).png().toBuffer();
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
    <defs><linearGradient id="shade" x2="0" y2="1"><stop offset="0" stop-color="#081329" stop-opacity="0"/><stop offset=".84" stop-color="#081329" stop-opacity=".96"/></linearGradient></defs>
    <rect x="115" y="325" width="1050" height="325" fill="url(#shade)"/>
    <rect x="115" y="48" width="36" height="4" fill="#ff9b55"/>
    <text x="165" y="56" fill="#dbe8ff" font-family="Arial" font-weight="bold" font-size="20" letter-spacing="2">${esc(tag)}</text>
    <text x="143" y="566" fill="#fff" font-family="Arial" font-weight="bold" font-size="55">${esc(headline)}</text>
    <text x="145" y="610" fill="#e1ebff" font-family="Arial" font-size="24">${esc(sub)}</text>
    <rect x="115" y="681" width="1050" height="3" fill="#304460"/><rect x="115" y="681" width="${1050*(i+1)/scenes.length}" height="3" fill="#ff9b55"/>
    </svg>`);
  await sharp({create:{width:1280,height:720,channels:3,background:'#081329'}})
    .composite([{input:picture,left:115,top:92},{input:overlay,left:0,top:0}]).png().toFile(frame);
  run('-i',frame,'-vf',`zoompan=z='1+on*0.00022':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=96:s=1280x720:fps=24,format=yuv420p`,'-frames:v','96','-c:v','libx264','-preset','fast','-crf','19',join(dir,`clip-${i}.mp4`));
}
const inputs = scenes.flatMap((_,i)=>['-i',join(dir,`clip-${i}.mp4`)]);
run(...inputs, '-ss','6','-i','outputs/dubai-trip/film/music.wav',
  '-filter_complex',scenes.map((_,i)=>`[${i}:v]`).join('')+`concat=n=${scenes.length}:v=1:a=0[v]`,
  '-map','[v]','-map',`${scenes.length}:a`, '-af','volume=0.75,afade=t=in:d=0.25,afade=t=out:st=42:d=2',
  '-t','44','-c:v','libx264','-preset','fast','-crf','21','-c:a','aac','-b:a','128k','-movflags','+faststart',out);
run('-ss','1','-i',out,'-frames:v','1','-q:v','3',out.replace(/\.mp4$/,'.jpg'));
