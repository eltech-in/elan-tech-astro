// Run from the project root. Requires macOS say, FFmpeg, and the project dependencies.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const work = mkdtempSync(join(tmpdir(), 'elan-uae-doc-'));
const out = 'public/videos/elan-uae-corporate-documentary.mp4';
const portfolio = 'src/assets/portfolio/';
const product = 'src/assets/uae/';
const scenes = [
  ['INTRODUCTION','Digital upgrades for UAE businesses','A practical approach from eLan Technology',null,'When your website, sales team and back office run on separate tools, customers feel the gaps. At eLan Technology in Nagpur, we help UAE businesses connect those parts. Here is what that can look like.'],
  ['01 / BRAND & WEB','Make the first impression count','Brand identity • Business websites • Web and mobile apps',portfolio+'ken-global.avif','Start with what a customer needs to understand and do. We bring branding, website design and development together, so people can find the right service, trust what they see, and make an enquiry.'],
  ['RECENT WORK / SHOPIFY','Rangresha','Custom Shopify storefront',portfolio+'rangresha.avif','For Rangresha, we built a custom Shopify storefront around the brand and its catalogue. For your store, we can compare Shopify, WooCommerce, Medusa or Zoho Commerce before recommending a platform.'],
  ['RECENT WORK / MEDUSA.JS','Healthy Genie & Puritas','Meal subscriptions • Payments • Shipping',portfolio+'healthy-genie.avif','Healthy Genie brings meal discovery, subscriptions and corporate enquiries together. For Puritas, we built a subscription module and integrated payments and shipping. The storefront is only one part of making an online business work.'],
  ['02 / AUTOMATION','From enquiry to action','Capture → Assign → Follow up → Report',null,'Imagine a new enquiry reaching the right salesperson automatically, with a reminder if nobody follows up. We scope that workflow first, then decide where custom CRM, ERP Next, or an integration with your existing tools fits.'],
  ['03 / LOCALISATION','Design for both reading directions','English and Arabic • Structured content • Editorial approvals',product+'central-cms.png','For a bilingual rollout, plan translation, right to left layouts and editorial approvals upfront. We can scope Contentful, Strapi, Payload or Directus alongside an Astro or Next J S frontend.'],
  ['04 / MARKETING','Make the upgrade measurable','SEO • Campaign landing pages • Enquiry tracking',null,'A redesign is not the finish line. We connect search, campaigns and landing pages to measurable enquiries. We also plan speed, maintenance, accessibility testing and privacy controls around the site people actually use.'],
  ['05 / PRODUCT SPOTLIGHT','Property & hospitality','Real Estate Portal • Resort Management',product+'real-estate.png','A property portal can give teams a starting point for listings, agent workflows and buyer enquiries. Resort management addresses a different need: bookings and day to day operations. Both are configured around the agreed scope.'],
  ['PRODUCT SPOTLIGHT','Events & memberships','Medical Conference Portal • IMA Society Portal',product+'conference.png','Conference teams can start with registration, abstracts and programmes. Medical societies can start with member records, renewals and events. These are configurable software foundations, not a one size fits all subscription.'],
  ['PRODUCT SPOTLIGHT','Give operations a home','Project Management • Insurance Agency • eLan Central CMS',product+'insurance.png','We also offer starting points for project delivery, insurance agency policy and renewal workflows, and content editing for Astro websites. In a walkthrough, we can show what exists and identify what needs custom work.'],
  ['06 / DELIVERY','Start with one priority','Discovery → Scoped proposal → Build → Handover',null,'Bring one problem to the conversation: a store that is hard to run, a brand that needs a refresh, or a workflow still managed by spreadsheet. We will help define a first release and agree delivery, support and ownership in writing.'],
  ['ELAN TECHNOLOGY','Let’s talk about your next upgrade','elan-tech.net  •  Request a consultation or product walkthrough',null,'Meet eLan Technology. Tell us what is slowing your business down, and let us discuss what a practical digital upgrade would look like for your team.'],
];
const xml = (s) => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const ff = (...args) => execFileSync('ffmpeg',['-y','-loglevel','error',...args],{stdio:'inherit'});
const logo=await sharp('public/images/elan-tech-logo.png').resize({width:225,height:72,fit:'inside'}).png().toBuffer();
for (const [i,[k,title,subtitle,photo,narration]] of scenes.entries()){
  const stem=join(work,`shot-${i}`), voice=stem+'.aiff';
  execFileSync('say',['-v','Daniel','-r','175','-o',voice,narration]);
  const duration=Math.ceil(Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',voice]))+1);
  const slide=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
    <rect width="1280" height="720" fill="${i%2?'#fffaf0':'#f1f6fa'}"/>
    <path d="M0 115H1280M0 660H1280" stroke="#b8c8d5"/>
    <rect x="64" y="146" width="48" height="5" fill="#ed732d"/>
    <text x="64" y="188" font-family="Arial" font-size="19" font-weight="bold" fill="#205081" letter-spacing="2">${xml(k)}</text>
    <text x="64" y="${photo?540:340}" font-family="Arial" font-size="${photo?54:59}" font-weight="bold" fill="#142e4d">${xml(title)}</text>
    <text x="66" y="${photo?590:407}" font-family="Arial" font-size="26" fill="#38536a">${xml(subtitle)}</text>
    <text x="64" y="693" font-family="Arial" font-size="16" fill="#38536a">UAE BUSINESS BRIEFING  /  ELAN TECHNOLOGY</text>
    <text x="1208" y="693" text-anchor="end" font-family="Arial" font-size="16" fill="#38536a">${String(i+1).padStart(2,'0')} / ${scenes.length}</text>
    </svg>`);
  await sharp(slide).composite([{input:logo,left:64,top:25}]).png().toFile(stem+'.png');
  const fx=`fade=t=in:d=0.36:color=0xf1f6fa,fade=t=out:st=${duration-.32}:d=0.32:color=0xf1f6fa,format=yuv420p`;
  const args=['-loop','1','-framerate','24','-i',stem+'.png'];
  if(photo){
    await sharp(photo).resize(712,302,{fit:'contain',background:'#ffffff'}).extend({top:7,bottom:7,left:7,right:7,background:'#215586'}).png().toFile(stem+'-screen.png');
    args.push('-loop','1','-framerate','24','-i',stem+'-screen.png');
  }
  args.push('-i',voice);
  if(photo) args.push('-filter_complex',`[1:v]format=rgba,fade=t=in:d=0.65:alpha=1[p];[0:v][p]overlay=x='484+160*pow(max(0,1-t/1.1),3)':y=160:eval=frame,${fx}[v]`,'-map','[v]');
  else args.push('-vf',fx,'-map','0:v');
  ff(...args,'-map',`${photo?2:1}:a`,'-af','adelay=350,apad','-t',String(duration),'-c:v','libx264','-preset','veryfast','-crf','19','-c:a','aac','-ar','48000','-ac','2',stem+'.mp4');
}
const manifest=join(work,'concat.txt');
writeFileSync(manifest,scenes.map((_,i)=>`file 'shot-${i}.mp4'`).join('\n')+'\n');
ff('-f','concat','-safe','0','-i',manifest,'-stream_loop','-1','-i','outputs/dubai-trip/film/music.wav',
  '-filter_complex','[0:a]volume=1.15[n];[1:a]volume=.10[m];[n][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.92[a]',
  '-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',out);
ff('-ss','2','-i',out,'-frames:v','1','-q:v','3',out.replace('.mp4','.jpg'));
