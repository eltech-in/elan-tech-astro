export type TestimonialSource = 'Direct client feedback' | 'LinkedIn recommendation' | 'Google review';

export interface Testimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
  company: string;
  rating?: number;
  industry: string;
  source: TestimonialSource;
  datePublished?: string;
  isFeatured: boolean;
}

/**
 * Names are intentionally abbreviated for client privacy.
 * LinkedIn wording is taken from recommendations supplied by the profile owner.
 * Google wording is taken from the public eLan Technology Business Profile.
 */
export const testimonials: Testimonial[] = [
  {
    // Google review on the eLan Technology Business Profile, added 26 Nov 2026 (wording verbatim).
    id: 16,
    quote:
      'Thanks to team elantech for developing such a beautiful site for Healthy Genie. Keep it up. Wish you all the very best.',
    author: 'Kedar A.',
    role: 'Healthy Genie client',
    company: 'HealthyGenie.in',
    industry: 'Meal Commerce',
    source: 'Google review',
    datePublished: '2026-11-26',
    isFeatured: true,
  },
  // Google reviews on the eLan Technology Business Profile, added 27 Dec 2026, newest first (wording as written;
  // line breaks joined). Dates are set only where Google shows the exact day.
  {
    id: 17,
    quote:
      'We were looking for a website that could represent our apparel manufacturing business to domestic & international brands. eLan Technology has created a modern corporate website highlighting our manufacturing capabilities, responsible practices and sampling technology. The visual presentation and content structure give prospective business partners a clear understanding of who we are and what we offer. A very professional approach to corporate website development.',
    author: 'Yash T.',
    role: 'Corporate Website Client',
    company: 'Apparel Manufacturing',
    rating: 5,
    industry: 'Apparel Manufacturing',
    source: 'Google review',
    datePublished: '2026-12-26',
    isFeatured: false,
  },
  {
    id: 18,
    quote:
      'Being a digital marketing agency ourselves, we understand the importance of website performance, technical SEO and user experience. We chose eLan Technology again for our website redesign. The new website brings together our services, campaign results and growth audit offering beautifully. What we particularly appreciate about Nishant is his technical knowledge and his ability to look at website development from a business perspective.',
    author: 'Parag C.',
    role: 'Website Redesign Client',
    company: 'Digital Marketing Agency',
    rating: 5,
    industry: 'Digital Marketing',
    source: 'Google review',
    datePublished: '2026-12-26',
    isFeatured: false,
  },
  {
    id: 19,
    quote:
      'Excellent work by eLan Technology! We deal in wide range of home and office furniture raw materials with multiple brands and finishing options. They organised our complete catalogue on the website in a very clear and professional way. Now customers can easily explore products and send enquiries. Highly recommended for catalogue-based business.',
    author: 'K. K. W.',
    role: 'Catalogue Website Client',
    company: 'Furniture Raw Materials',
    rating: 5,
    industry: 'Furniture & Interiors',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 20,
    quote:
      'As an industrial spring manufacturer, we wanted a website that would effectively showcase our engineering capabilities, specialised products and diverse industrial applications to domestic and international customers. The team at eLan Technology have done an excellent job translating our technical requirements into a professional, visually appealing and easy-to-navigate website. What we particularly appreciate is their understanding of our manufacturing business and the way they have structured our product categories, case studies and quotation enquiries. We highly recommend eLan Technology to manufacturing and engineering companies looking for a knowledgeable and dependable website development partner.',
    author: 'Karansagar G.',
    role: 'Manufacturing Website Client',
    company: 'Industrial Spring Manufacturer',
    rating: 5,
    industry: 'Manufacturing',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 21,
    quote:
      'Very happy with the website developed for Parekh Opticals. The design is clean, attractive and easy to browse. Our customers can conveniently find information about our business and connect with us. Thank you, Nishant, for giving our business a professional online presence. Would definitely recommend eLan Technology.',
    author: 'Nirmit P.',
    role: 'Website Client',
    company: 'Parekh Opticals',
    rating: 5,
    industry: 'Retail',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 22,
    quote:
      'We had a great experience working with eLan Technology for the development of our real estate portal, PropertyCab. Their team understood our business requirements and successfully developed a well-structured platform with features like property search, property listings, rental requirements, and property submissions. We appreciate their technical expertise, professional approach, and commitment to delivering customised solutions for our business. Highly recommended for anyone looking for professional website development and customised real estate portal solutions!',
    author: 'Rohit T.',
    role: 'Real Estate Portal Client',
    company: 'PropertyCab',
    rating: 5,
    industry: 'Real Estate',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 23,
    quote:
      'In the insurance business, trust and transparency are extremely important, and we wanted our website to reflect these values. eLan Technology has created a professional and user-friendly website that presents our various insurance solutions in a simple and organised manner. Customers can easily explore our services and connect with us for personalised consultations. We appreciate the team\'s attention to detail and understanding of our business requirements. Would highly recommend eLan Technology for professional website design and development in Nagpur.',
    author: 'Sagar G.',
    role: 'Website Client',
    company: 'Insurance Services',
    rating: 5,
    industry: 'Insurance',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 24,
    quote:
      'As a manufacturing company, we needed a website that could effectively communicate our technical capabilities and product range to engineering buyers. eLan Technology has developed a professional website that presents our products, material specifications and manufacturing expertise in a very organised manner. The quotation enquiry facility is particularly useful for our business. We would recommend Nishant and his team to manufacturing companies looking for professional website development in Nagpur.',
    author: 'Manan M.',
    role: 'Manufacturing Website Client',
    company: 'Manufacturing Company',
    rating: 5,
    industry: 'Manufacturing',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 25,
    quote:
      'Got my company website developed .... The work is transparent and cost effective... The site was ready within a week and in the format i wanted',
    author: 'Khushboo M.',
    role: 'Company Website Client',
    company: 'Nagpur',
    rating: 5,
    industry: 'Local Business',
    source: 'Google review',
    datePublished: '2026-12-25',
    isFeatured: false,
  },
  {
    id: 26,
    quote:
      'Best Website Builder in Nagpur. Most importantly after sales service is excellent.',
    author: 'Ashish P.',
    role: 'Website Client',
    company: 'Nagpur',
    rating: 5,
    industry: 'Local Business',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 27,
    quote:
      'Had an excellent experience with eLan Technology. Their team is highly professional, knowledgeable, and genuinely understands the business requirements before suggesting the right digital solution. The quality of their website design, development, and overall digital services is impressive. What stood out most was their attention to detail, responsiveness, and willingness to go the extra mile to ensure everything was delivered smoothly. A very reliable and experienced technology partner in Nagpur. Highly recommended for website development, e-commerce, digital marketing, and other digital solutions!',
    author: 'Shreyas P.',
    role: 'Website & Digital Client',
    company: 'Nagpur',
    rating: 5,
    industry: 'Local Business',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 28,
    quote:
      'Excellent work…Thier websites open like a breeze, designed with latest technology and optimized for multiple screens for a seamless experience. Keep up the good work.',
    author: 'Nitin P.',
    role: 'Website Client',
    company: 'Nagpur',
    rating: 5,
    industry: 'Local Business',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 1,
    quote:
      'Our patient inquiry form submissions went up 200% after eLan redesigned our hospital website. The new site is clean, professional, and ranks on page one for local searches. The team was thorough, responsive, and genuinely understood what a healthcare audience needs.',
    author: 'Dr. Pawan A.',
    role: 'Managing Director',
    company: 'Aastha Hospital',
    industry: 'Healthcare',
    source: 'Direct client feedback',
    isFeatured: true,
  },
  {
    id: 2,
    quote:
      'Nishant designed our website for us. When I told him what I was looking for, he came up with our current design and it looked better than I had hoped. We still use him and I would recommend him to others.',
    author: 'Bob G.',
    role: 'CEO',
    company: 'Rib-O-Lator',
    industry: 'International Manufacturing',
    source: 'LinkedIn recommendation',
    datePublished: '2011-08-19',
    isFeatured: true,
  },
  {
    id: 3,
    quote:
      'I have worked with Nishant on several projects spanning about two years. He is quick, responsive, solution-oriented, dedicated and trustworthy, and produces great results. I will use him again and continue recommending him to colleagues.',
    author: 'Wayne D.',
    role: 'Founder & President',
    company: 'CSRI-BSB',
    industry: 'International Research',
    source: 'LinkedIn recommendation',
    datePublished: '2012-11-14',
    isFeatured: true,
  },
  {
    id: 4,
    quote:
      'Understanding the requirement is the first challenge in quality work, and Nishant does this very well. He knows his subject, delivers with care, and remains helpful across requirements both small and large. I recommend him for his expertise, timely delivery, loyalty and passion for his customers.',
    author: 'Rohit C.',
    role: 'Director',
    company: 'CIPL',
    industry: 'Industrial Manufacturing',
    source: 'LinkedIn recommendation',
    datePublished: '2011-08-19',
    isFeatured: false,
  },
  {
    id: 5,
    quote:
      'Mr. Nishant Barde is an exceptional digital marketing and web development consultant, skilled in building high-performing websites that support business growth. His strategic approach, attention to detail and commitment to client success make him a valuable asset.',
    author: 'Priti D.',
    role: 'Corporate English Trainer',
    company: 'Business Communication',
    industry: 'Professional Services',
    source: 'LinkedIn recommendation',
    datePublished: '2025-02-14',
    isFeatured: false,
  },
  {
    id: 6,
    quote:
      'Nishant brought my photography website to life with creativity and precision. He understood my needs and turned them into a visually strong, functional website. He was responsive and collaborative throughout, and I would recommend him without hesitation.',
    author: 'Alessanddra N.',
    role: 'Expert Portrait Photographer',
    company: 'Photography & Mentoring',
    industry: 'Photography',
    source: 'LinkedIn recommendation',
    datePublished: '2024-07-24',
    isFeatured: false,
  },
  {
    id: 7,
    quote:
      'Nishant has worked on several of our projects over the past couple of years. He is extremely customer-focused, takes pride in his work and is an excellent communicator. We look forward to continuing to use his services.',
    author: 'Eva J.',
    role: 'Business Leader',
    company: 'VIP Innovations',
    industry: 'Consulting',
    source: 'LinkedIn recommendation',
    datePublished: '2011-08-19',
    isFeatured: false,
  },
  {
    id: 8,
    quote:
      'Nishant was recommended by a friend when I needed to update my website. He did a great job and went the extra mile when needed. I would not hesitate to use his services again.',
    author: 'Andrew G.',
    role: 'Family Nurse Practitioner',
    company: 'Connecticut Back Center',
    industry: 'Healthcare',
    source: 'LinkedIn recommendation',
    datePublished: '2011-08-18',
    isFeatured: false,
  },
  {
    id: 9,
    quote:
      'Nishant has been a wonderful IT service provider for our company. We completed multiple projects and it was always a pleasure working with him. He is flexible and accommodating, and discovering him and his company has been a great asset.',
    author: 'Jacob L.',
    role: 'Business Client',
    company: 'WTS',
    industry: 'Business Services',
    source: 'LinkedIn recommendation',
    datePublished: '2009-10-27',
    isFeatured: false,
  },
  {
    id: 10,
    quote:
      'eLan Technology has been handling our digital marketing, and the results speak for themselves. We have seen a significant jump in organic traffic and improved local SEO visibility in Central India. The team is data-driven and keeps us informed with transparent reports.',
    author: 'Parag D.',
    role: 'Digital Marketing Client',
    company: 'Central India',
    rating: 5,
    industry: 'Digital Marketing',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 11,
    quote:
      'I highly recommend eLan Technology to anyone looking for complete website solutions. They understand business needs and deliver websites that are modern, user-friendly and performance-focused. Every detail was handled professionally from design to development.',
    author: 'Sunanda M.',
    role: 'Website Client',
    company: 'Nagpur',
    rating: 5,
    industry: 'Local Business',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 12,
    quote:
      'Fast and secure ecommerce website delivered along with digital marketing solutions.',
    author: 'Vicky C.',
    role: 'eCommerce Client',
    company: 'Nagpur',
    rating: 5,
    industry: 'eCommerce',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 13,
    quote:
      'The team is professional, responsive and knowledgeable. They provided excellent service and a smooth, hassle-free experience. Their commitment to quality and customer satisfaction is really appreciated.',
    author: 'Dr. Chaitanya B.',
    role: 'Healthcare Professional',
    company: 'Nagpur',
    rating: 5,
    industry: 'Healthcare',
    source: 'Google review',
    isFeatured: false,
  },
  {
    id: 14,
    quote:
      'We were very pleased with the concise and detailed work. We look forward to doing business with Nishant again.',
    author: 'Tobie P.',
    role: 'Marketing Coordinator',
    company: 'Inner Healing Music',
    industry: 'Music & Wellness',
    source: 'LinkedIn recommendation',
    datePublished: '2013-04-17',
    isFeatured: false,
  },
  {
    id: 15,
    quote:
      'Nishant has been my webmaster for 17 years at very competitive pricing. He has always been responsive and timely in all his work with me here in Canada. I have no hesitations at all in recommending his services.',
    author: 'Eric Hatashita',
    role: 'Medical Director',
    company: 'Regal Health Services, Toronto, Ontario, Canada',
    industry: 'Healthcare',
    source: 'Direct client feedback',
    isFeatured: false,
  },
];
