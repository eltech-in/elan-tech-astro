from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from reportlab.lib.utils import simpleSplit

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
URL = 'https://elan-tech.net/about/nishant-barde/'
W,H = 1000,650
navy, ivory, orange, ink, muted = '#142D4C','#F8F4EB','#C24B17','#192E43','#435A69'
portfolio = 'src/assets/portfolio/'
products = 'src/assets/uae/'

def render(name, quality, scale):
    c=canvas.Canvas(str(OUT/name), pagesize=(W,H), pageCompression=1)
    c.setTitle('eLan Technology | UAE Company Profile')
    c.setAuthor('eLan Technology')
    def rect(x,y,w,h,color,r=0):
        c.setFillColor(HexColor(color))
        c.roundRect(x,H-y-h,w,h,r,stroke=0,fill=1) if r else c.rect(x,H-y-h,w,h,stroke=0,fill=1)
    def txt(x,y,s,size=18,color=ink,bold=False):
        c.setFont('Helvetica-Bold' if bold else 'Helvetica',size); c.setFillColor(HexColor(color)); c.drawString(x,H-y-size,s)
    def para(x,y,s,w,size=17,color=muted):
        for j,l in enumerate(simpleSplit(s,'Helvetica',size,w)): txt(x,y+j*(size+7),l,size,color)
    def pic(file,x,y,w,h,contain=False):
        im=Image.open(ROOT/file).convert('RGB')
        dims=(int(w*scale),int(h*scale))
        im=ImageOps.pad(im,dims,color='white') if contain else ImageOps.fit(im,dims,centering=(.5,.28))
        b=BytesIO(); im.save(b,'JPEG',quality=quality,optimize=True); b.seek(0)
        c.drawImage(ImageReader(b),x,H-y-h,w,h)
    def page(n,tag,title,sub=''):
        rect(0,0,W,H,ivory); rect(52,52,34,4,orange)
        txt(96,42,tag,13,orange,True); txt(52,75,title,40,navy,True)
        if sub: para(54,132,sub,860,17)
        rect(52,601,896,1,'#D0CEC7')
        txt(52,613,'ELAN TECHNOLOGY  /  UAE COMPANY PROFILE',11,muted,True)
        txt(916,610,f'{n:02d}',14,orange,True)
    def tile(x,y,w,h,heading,body,tag=''):
        rect(x,y,w,h,'#FFFFFF',13)
        if tag: txt(x+20,y+17,tag,12,orange,True)
        txt(x+20,y+(42 if tag else 20),heading,22,navy,True)
        para(x+20,y+(78 if tag else 56),body,w-40,16)

    rect(0,0,W,H,navy); rect(510,0,490,H,ivory)
    pic(portfolio+'ken-global.avif',530,171,422,307,True)
    pic('public/images/elan-tech-logo.png',52,52,218,69,True)
    txt(54,177,'UAE COMPANY PROFILE',14,'#FFAD80',True)
    for i,l in enumerate(['Digital upgrades','for UAE','businesses']): txt(50,213+i*63,l,55,'#FFFFFF',True)
    para(54,425,'Upgrade the customer experience. Connect the systems behind it.',370,23,'#D8E4F0')
    txt(54,578,'NAGPUR, INDIA  /  ELAN-TECH.NET',13,'#FFAD80',True)
    txt(532,495,'FEATURED WORK  /  KEN GLOBAL DESIGNS',11,orange,True)
    c.showPage()

    page(2,'THE STUDIO','Who we are','An India-based technology studio serving UAE businesses remotely from Nagpur.')
    rect(54,203,394,306,navy,14)
    txt(77,226,'2002',65,'#FFFFFF',True); txt(81,304,'Operations began',17,'#D8E4F0')
    txt(79,368,'15 August 2005',33,'#FFAD80',True); txt(81,414,'Official launch',17,'#D8E4F0')
    tile(472,203,476,139,'One team across disciplines','Brand, design, commerce and software engineering brought together around your brief.')
    tile(472,365,476,144,'Remote delivery, clear handover','Agree meeting windows, review milestones, decision owners and support before the work starts.')
    c.showPage()

    page(3,'CAPABILITIES','Where we can help','Choose the business problem first. We scope the tools and platforms around it.')
    for i,(h,b) in enumerate([
        ('Brand & website','Refresh your identity, redesign your site, or build a web or mobile application with a clear customer journey.'),
        ('eCommerce','Build or upgrade a store on Shopify, Medusa.js, WooCommerce or Zoho Commerce. Scope checkout and fulfilment together.'),
        ('Business automation','Connect leads, orders and operational records with CRM, ERPNext or scoped custom integrations.'),
        ('Visibility & usability','Improve discoverability, campaign landing pages, site performance, accessibility and ongoing maintenance.')]):
        tile(54+(i%2)*455,189+(i//2)*183,438,164,h,b,f'0{i+1}')
    c.showPage()

    page(4,'ILLUSTRATIVE WORKFLOW','Make every enquiry actionable','An example of how a website and existing business systems can work together.')
    for i,(h,b) in enumerate([('Capture','A website form receives a sales enquiry.'),('Assign','The CRM routes it to the right owner.'),('Follow up','An open enquiry triggers a reminder.'),('Report','Managers see outstanding enquiries and response times.')]):
        x=54+i*226
        if i: rect(x-10,285,10,2,orange)
        tile(x,215,216,181,h,b,f'0{i+1}')
    rect(54,428,895,101,navy,13)
    txt(76,448,'Start with one workflow',22,'#FFFFFF',True)
    para(76,482,'Check what your current tools can do before paying for a custom build.',820,17,'#D8E4F0')
    c.showPage()

    page(5,'SELECTED PROJECTS','Recent websites & commerce','Delivered work shown as examples of capability, not as UAE client projects.')
    for i,(f,h,b) in enumerate([
        ('ken-global.avif','KEN Global Designs','Business website showcasing apparel manufacturing capabilities.'),
        ('rangresha.avif','Rangresha','Custom Shopify storefront built around the brand and catalogue.'),
        ('healthy-genie.avif','Healthy Genie','Medusa.js meal discovery, subscription plans and corporate enquiries.')]):
        x=54+i*305
        rect(x,202,284,310,'#FFFFFF',12); pic(portfolio+f,x+11,213,262,156,True)
        txt(x+14,389,h,22,navy,True); para(x+14,425,b,255,16)
    c.showPage()

    page(6,'UAE DELIVERY','Digital upgrades for UAE teams','Identify the customer journey and the business rules before choosing a platform.')
    for i,(h,b) in enumerate([
        ('Bilingual publishing','Plan English and Arabic content, right-to-left layouts and editorial approvals. Translation and review are scoped separately.'),
        ('Storefront & checkout','Improve catalogue structure and checkout, then validate payment and shipping providers for the agreed market.'),
        ('Connected operations','Map inventory, accounts and customer data. Confirm API access and who owns each record before committing to integrations.')]):
        tile(54+i*305,202,284,233,h,b,f'0{i+1}')
    para(54,470,'Delivered remotely from Nagpur. Timelines, providers and support responsibilities are confirmed after discovery.',870,20)
    c.showPage()

    def product_tile(x,y,w,h,f,title,body):
        rect(x,y,w,h,'#FFFFFF',12)
        pic(products+f,x+12,y+15,142,h-30,True)
        txt(x+166,y+23,title,17,navy,True)
        para(x+166,y+52,body,w-182,14)
    page(7,'CONFIGURABLE SOFTWARE / 01','Property, hospitality & events','Sample interfaces shown. Available modules and branding are agreed in the proposal.')
    for i,(f,h,b) in enumerate([
        ('real-estate.png','Real Estate Portal','Listings, agent workflows and buyer enquiries.'),
        ('resort.png','Resort Management','Bookings and day-to-day resort operations.'),
        ('conference.png','Medical Conference Portal','Delegate registration, abstracts, programmes and certificates.'),
        ('society.png','IMA Society Portal','Memberships, renewals, events and documents.')]):
        product_tile(54+(i%2)*455,190+(i//2)*178,438,158,f,h,b)
    c.showPage()
    page(8,'CONFIGURABLE SOFTWARE / 02','Operations & publishing','Start with a working software foundation and scope the changes your team needs.')
    for i,(f,h,b) in enumerate([
        ('pms.png','Project Management System','Clients, project tasks, billing and renewal reminders.'),
        ('insurance.png','Insurance Agency Management','Policy records, renewals, commissions and sub-agent workflows.'),
        ('central-cms.png','eLan Central CMS','A Payload-based editorial dashboard with publishing workflows for Astro websites.')]):
        product_tile(135,184+i*126,730,113,f,h,b)
    c.showPage()

    page(9,'DELIVERY','How we work','A practical path from the first discussion to launch and handover.')
    for i,(h,b) in enumerate([
        ('Discover','Understand your users, current tools and the first workflow to fix.'),
        ('Agree the scope','Confirm deliverables, assumptions, pricing and acceptance criteria.'),
        ('Build & test','Review key journeys, test integrations and resolve launch blockers.'),
        ('Handover','Agree account access, training, documentation and ongoing responsibilities.')]):
        tile(54+i*226,201,216,213,h,b,f'0{i+1}')
    para(54,465,'Hosting, maintenance, licences and source-code rights depend on the signed proposal and payment terms.',865,20)
    c.showPage()

    rect(0,0,W,H,navy)
    pic('public/images/elan-tech-logo.png',54,52,218,69,True)
    txt(54,175,'START A CONVERSATION',14,'#FFAD80',True)
    for i,l in enumerate(['What’s one workflow','you’d like to improve?']): txt(53,216+i*61,l,51,'#FFFFFF',True)
    para(56,374,'Tell us what is slowing your team down. We can discuss a first release, a scoped digital upgrade or a product walkthrough.',490,20,'#D8E4F0')
    txt(57,517,'NISHANT BARDE  /  DIGITAL GROWTH CONSULTANT',13,'#FFAD80',True)
    txt(57,551,'elan-tech.net/about/nishant-barde/',17,'#FFFFFF')
    c.linkURL(URL,(56,H-580,480,H-544),relative=0)
    rect(664,179,260,315,'#FFFFFF',14)
    qr=QrCodeWidget(URL); x0,y0,x1,y1=qr.getBounds(); s=218/(x1-x0)
    d=Drawing(218,218,transform=[s,0,0,s,-x0*s,-y0*s]); d.add(qr)
    renderPDF.draw(d,c,685,H-205-218)
    txt(691,437,'Scan or tap to open the card',15,navy,True)
    c.linkURL(URL,(664,H-494,924,H-179),relative=0)
    c.showPage()
    c.save()

render('elan-technology-uae-profile.pdf',92,2.4)
render('elan-technology-uae-profile-share.pdf',76,1.3)
