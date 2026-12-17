import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'elan-showreel-'));
const tablet = process.argv.includes('--tablet');
const out = tablet ? 'public/videos/elan-technology-tablet-showreel.mp4' : 'public/videos/elan-technology-showreel.mp4';
const scenes = [
  ['ELAN TECHNOLOGY','Build. Sell. Operate.','Websites, commerce and software from Nagpur.'],
  ['01 / BUILD','Websites that work','Branding, responsive design, web development and mobile apps.','site-rangresha.png'],
  ['02 / SELL','Commerce built to fit','Shopify, Medusa.js, WooCommerce and Zoho Commerce.','site-healthygenie.png'],
  ['03 / PUBLISH','Give editors control','Headless CMS with Contentful, Strapi, Payload or Directus.','central-cms.png'],
  ['04 / OPERATE','Connect the workflow','Custom CRM, ERPNext, inventory and API integrations.'],
  ['05 / IMPROVE','Make every visit count','SEO, digital marketing, speed, security and maintenance.'],
  ['06 / INCLUDE','Find and fix barriers','ADA / WCAG audits, code-level remediation and DPDP implementation.'],
  ['PRODUCTS / 01','eLan Central CMS','An editorial dashboard for Astro websites.','central-cms.png'],
  ['PRODUCTS / 02','Real Estate Portal','Listings, agent workflows and enquiry capture.','real-estate.png'],
  ['PRODUCTS / 03','Medical Conference Portal','Registration, abstracts, programmes and certificates.','conference.png'],
  ['PRODUCTS / 04','IMA Society Portal','Memberships, renewals, events and documents.','society.png'],
  ['PRODUCTS / 05','Resort Management','Bookings and day-to-day resort operations.','resort.png'],
  ['PRODUCTS / 06','Project Management','Clients, projects, tasks, billing and renewals.','pms.png'],
  ['PRODUCTS / 07','Insurance Agency Portal','Policies, commissions, sub-agents and renewals.','insurance.png'],
  ['ELAN TECHNOLOGY','Let’s talk about your build','elan-tech.net  /  Explore services or request a demo.'],
];
if (tablet) {
  scenes.splice(3, 0,
    ['COMMERCE / LIVE PROJECT','Healthy Genie','Medusa.js meal discovery, subscriptions and corporate enquiries.','site-healthygenie.png'],
    ['COMMERCE / LIVE PROJECT','Rangresha','A custom Shopify storefront built around the brand and catalogue.','site-rangresha.png']);
  scenes.splice(9, 0,
    ['DELIVERY / DISCOVERY','Start with one workflow','Define the users, systems, first release and acceptance criteria.']);
}
const esc = (s) => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const run = (...args) => execFileSync('ffmpeg',['-y','-loglevel','error',...args],{stdio:'inherit'});
const sceneSeconds = tablet ? 9 : 4, frames = sceneSeconds * 24;
const rate = 44100, seconds = scenes.length * sceneSeconds, samples = rate * seconds;
const wav = Buffer.alloc(44 + samples * 2);
wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8,4); wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28); wav.writeUInt16LE(2,32);
wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(samples*2,40);
let seed = 31;
for(let i=0;i<samples;i++){
  const t=i/rate, beat=t%0.5, off=(t+.25)%0.5, phrase=t%2;
  const root=[55,65.41,49,58.27][Math.floor(t/2)%4];
  seed=(seed*16807)%2147483647;
  const noise=seed/2147483647*2-1;
  const kick=.38*Math.exp(-beat*22)*Math.sin(2*Math.PI*(47*beat+2.5*(1-Math.exp(-beat*35))));
  const hat=.075*noise*Math.exp(-off*58);
  const snare=phrase>=.5&&phrase<.75||phrase>=1.5&&phrase<1.75?.13*noise*Math.exp(-beat*35):0;
  const bass=.16*Math.sin(2*Math.PI*root*t)*Math.exp(-off*6)*(1-Math.exp(-off*80));
  const note=root*[4,6,8,6,5,6,8,6][Math.floor(t*4)%8], tick=t%.25;
  const arp=.082*Math.sin(2*Math.PI*note*t)*Math.exp(-tick*13)*(1-Math.exp(-tick*80));
  const fade=Math.min(1,t*5,(seconds-t)*.7);
  wav.writeInt16LE(Math.round((kick+hat+snare+bass+arp)*fade*30000),44+i*2);
}
const music=join(dir,'score.wav'); writeFileSync(music,wav);
for(const [i,[tag,title,sub,photo]] of scenes.entries()){
  const accent=i%2?'#63ebd5':'#ff9a58', frame=join(dir,`frame-${i}.png`);
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
    <rect width="1280" height="720" fill="#0b1630"/>
    <path d="M840 0h440v720H600Z" fill="#14274c"/>
    <path d="M1070 0h210v720H830Z" fill="#1a335b"/>
    <rect x="72" y="76" width="52" height="5" fill="${accent}"/>
    <text x="72" y="128" fill="${accent}" font-family="Arial" font-size="21" font-weight="bold" letter-spacing="2">${esc(tag)}</text>
    <text x="72" y="${photo?545:366}" fill="#fff" font-family="Arial" font-weight="bold" font-size="${photo?54:92}">${esc(title)}</text>
    <text x="74" y="${photo?592:429}" fill="#d5e3ff" font-family="Arial" font-size="25">${esc(sub)}</text>
    <text x="74" y="664" fill="#8da7cf" font-family="Arial" font-size="18">ELAN TECHNOLOGY</text>
    <rect x="72" y="688" width="1136" height="3" fill="#375174"/><rect x="72" y="688" width="${1136*(i+1)/scenes.length}" height="3" fill="${accent}"/>
    </svg>`);
  const picture=photo?await sharp(`src/assets/uae/${photo}`).resize(670,345,{fit:'contain',background:'#101c35'}).png().toBuffer():null;
  if (tablet && picture) {
    const plate=join(dir,`screen-${i}.png`);
    await sharp({create:{width:690,height:365,channels:3,background:accent}}).composite([{input:picture,left:10,top:10}]).png().toFile(plate);
    await sharp(svg).png().toFile(frame);
    run('-loop','1','-framerate','24','-i',frame,'-loop','1','-framerate','24','-i',plate,
      '-filter_complex',`[1:v]format=rgba,fade=t=in:d=0.6:alpha=1[screen];[0:v][screen]overlay=x='510+220*pow(max(0,1-t/0.85),3)':y='136+10*sin(t*0.65)':eval=frame,fade=t=in:d=0.23:color=0x0b1630,fade=t=out:st=${sceneSeconds-0.33}:d=0.33:color=0x0b1630,format=yuv420p`,
      '-frames:v',String(frames),'-c:v','libx264','-preset','fast','-crf','19',join(dir,`clip-${i}.mp4`));
  } else {
    await sharp(svg).composite(picture?[{input:picture,left:528,top:136}]:[]).png().toFile(frame);
    const fades=tablet?`,fade=t=in:d=0.23:color=0x0b1630,fade=t=out:st=${sceneSeconds-0.33}:d=0.33:color=0x0b1630`:'';
    run('-i',frame,'-vf',`zoompan=z='1+on*0.00020':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${frames}:s=1280x720:fps=24${fades},format=yuv420p`,'-frames:v',String(frames),'-c:v','libx264','-preset','fast','-crf','20',join(dir,`clip-${i}.mp4`));
  }
}
const list=join(dir,'clips.txt');
writeFileSync(list,scenes.map((_,i)=>`file 'clip-${i}.mp4'`).join('\n')+'\n');
run('-f','concat','-safe','0','-i',list,'-i',music,'-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',out);
run('-ss','1','-i',out,'-frames:v','1','-q:v','3',out.replace(/\.mp4$/,'.jpg'));
