import { projects } from './portfolio';
import { recentLaunches, selectedProjects, internationalProjects, ecommerceProjects, recentRedesigns } from './portfolioShowcase';

export const workId = (image: string) => 'work-' + image.split('/').pop()!.split('.')[0].toLowerCase();
const destinations = new Map<string,string>();
for (const project of [...projects, ...recentRedesigns, ...ecommerceProjects]) {
  if (project.liveUrl) destinations.set(workId(project.image), project.liveUrl);
}
for (const project of [...recentLaunches, ...selectedProjects, ...internationalProjects]) {
  if (project.title !== 'Stems Flower Studio') destinations.set(workId(project.image), '/portfolio/#' + workId(project.image));
}
const aliases: Record<string,string> = {
  'yashoda-maternity':'yashoda', 'astha-hospital':'aastha-hospital', 'aarch-meraki':'aarchmeraki',
  'mahavir-mevawala':'mahavir', 'abc-wiindo':'abcwiindo', 'deetya-allaboutinteriors':'deetya',
  'hotel-manomay-homes':'manomay-home', 'patel-rcm-analytics':'patelrcm', 'msmehub':'stda',
  'new-earth-infra':'nei', 'bakre-associates':'caba', 'gokhale-insurance':'gokhales',
};
export function workLink(image:string) {
  const key = workId(image).slice(5);
  const href = destinations.get('work-' + (aliases[key] ?? key));
  return href?.startsWith('https://') ? {href, target:'_blank', rel:'noopener noreferrer'} : {href};
}
