export interface SeoMeta {
  title: string;
  description: string;
  canonical: string;
  ogTitle?: string;
  ogDescription?: string;
  keywords?: string;
  priority: number;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  noindex?: boolean;
}

export const seoRoutes: Record<string, SeoMeta> = {
  "/": {
    title: "Kernovate Inc. | Mattress Recycling in Bloomington, IL | BEDS Program",
    description: "Kernovate is a 501(c)(3) nonprofit mattress recycling center serving Bloomington, Normal, and McLean County, IL. We recycle mattresses and provide free beds to families through our BEDS program.",
    canonical: "https://kernovate.com/",
    keywords: "mattress recycling Bloomington IL, nonprofit mattress recycling McLean County, BEDS program, free beds families",
    priority: 1.0,
    changefreq: "weekly",
  },
  "/bloomington": {
    title: "Mattress Recycling in Bloomington, IL | Kernovate Inc.",
    description: "Kernovate's Bloomington headquarters accepts mattress drop-offs and offers paid pickup across the city. 501(c)(3) nonprofit keeping McLean County mattresses out of landfills since 2025.",
    canonical: "https://kernovate.com/bloomington",
    keywords: "mattress recycling Bloomington IL, mattress drop-off Bloomington, nonprofit recycling Bloomington Illinois",
    priority: 0.9,
    changefreq: "monthly",
    noindex: false,
  },
  "/normal": {
    title: "Mattress Recycling Serving Normal, IL | Kernovate",
    description: "Kernovate serves Normal, IL residents with mattress pickup and drop-off recycling. Schedule a $40 flat-rate pickup and keep your old mattress out of the landfill — proceeds fund free beds for families in need.",
    canonical: "https://kernovate.com/normal",
    keywords: "mattress recycling Normal IL, mattress pickup Normal Illinois, nonprofit mattress Normal",
    priority: 0.9,
    changefreq: "monthly",
    noindex: true,
  },
  "/mclean-county": {
    title: "McLean County Mattress Recycling | Kernovate Nonprofit",
    description: "Kernovate is McLean County's nonprofit mattress recycling center, serving Bloomington, Normal, Colfax, Hudson, Lexington, and surrounding communities. Drop off or schedule a pickup today.",
    canonical: "https://kernovate.com/mclean-county",
    keywords: "McLean County mattress recycling, mattress recycling central Illinois, Colfax Hudson Lexington mattress pickup",
    priority: 0.9,
    changefreq: "monthly",
    noindex: true,
  },
  "/services": {
    title: "Mattress Recycling Services — Residential & Commercial | Kernovate",
    description: "Kernovate offers residential mattress drop-off and pickup, commercial recycling for retailers, hotels, and property managers, and the BEDS program delivering free beds across McLean County, IL.",
    canonical: "https://kernovate.com/services",
    keywords: "mattress recycling services Illinois, residential commercial mattress recycling, BEDS program McLean County",
    priority: 0.8,
    changefreq: "monthly",
    noindex: true,
  },
  "/services/residential": {
    title: "Residential Mattress Recycling & Pickup in Central Illinois | Kernovate",
    description: "Drop off or schedule a $40 flat-rate pickup for your old mattress in Bloomington-Normal, IL. Kernovate recycles mattresses and box springs so nothing goes to the landfill.",
    canonical: "https://kernovate.com/services/residential",
    keywords: "residential mattress recycling Bloomington, mattress pickup Normal IL, mattress drop-off central Illinois",
    priority: 0.8,
    changefreq: "monthly",
    noindex: true,
  },
  "/services/commercial": {
    title: "Commercial Mattress Recycling for Retailers & Hotels | Kernovate",
    description: "Kernovate partners with furniture retailers, hotels, universities, and property managers across McLean County for bulk mattress recycling. Schedule a commercial pickup today.",
    canonical: "https://kernovate.com/services/commercial",
    keywords: "commercial mattress recycling Illinois, bulk mattress disposal McLean County, hotel mattress recycling, furniture retailer recycling",
    priority: 0.8,
    changefreq: "monthly",
    noindex: true,
  },
  "/beds": {
    title: "BEDS Program — Free Emergency Beds for Families in McLean County | Kernovate",
    description: "The Kernovate BEDS Program (Beds Emergency Delivery Service) provides sanitized, refurbished beds to children and families in need across McLean County, IL through Continuum of Care partner agencies.",
    canonical: "https://kernovate.com/beds",
    keywords: "BEDS program McLean County, free beds families Illinois, emergency bed delivery Bloomington Normal, Continuum of Care beds",
    priority: 0.9,
    changefreq: "monthly",
  },
  "/about": {
    title: "About Kernovate | 501(c)(3) Nonprofit in Bloomington, IL",
    description: "Learn about Kernovate's mission to divert mattresses from McLean County landfills and fund free bed delivery through the BEDS program. A 501(c)(3) nonprofit founded in Bloomington, IL in 2025.",
    canonical: "https://kernovate.com/about",
    keywords: "about Kernovate, nonprofit mattress recycling mission, Bloomington Illinois charity, 501c3 recycling",
    priority: 0.6,
    changefreq: "yearly",
  },
  "/contact": {
    title: "Contact Kernovate | Bloomington, IL Mattress Recycling",
    description: "Reach Kernovate Inc. for mattress recycling questions, pickup scheduling, BEDS program referrals, or commercial partnerships in Bloomington, Normal, and McLean County, IL.",
    canonical: "https://kernovate.com/contact",
    keywords: "contact Kernovate, mattress recycling contact Bloomington, BEDS program contact, nonprofit contact McLean County",
    priority: 0.6,
    changefreq: "yearly",
  },
  "/recycling": {
    title: "How Mattress Recycling Works | What We Accept | Kernovate",
    description: "Kernovate deconstructs mattresses and box springs to recover steel, foam, fiber, and wood. Learn what materials we accept, how the process works, and why recycling beats landfilling in McLean County.",
    canonical: "https://kernovate.com/recycling",
    keywords: "how mattress recycling works, mattress materials recycling, foam steel fiber wood recycling, mattress components Illinois",
    priority: 0.8,
    changefreq: "monthly",
  },
  "/schedule-pickup": {
    title: "Schedule a Mattress Pickup in Bloomington-Normal, IL | Kernovate",
    description: "Book a $40 flat-rate mattress or box spring pickup in Bloomington, Normal, and McLean County, IL. Kernovate recycles everything — no landfill. Schedule online in minutes.",
    canonical: "https://kernovate.com/schedule-pickup",
    keywords: "schedule mattress pickup Bloomington, mattress pickup Normal IL, $40 mattress recycling pickup McLean County",
    priority: 0.7,
    changefreq: "monthly",
  },
  "/donate": {
    title: "Donate to Kernovate | Support Mattress Recycling & BEDS Program",
    description: "Your tax-deductible donation to Kernovate Inc. funds mattress recycling operations and the BEDS Program, delivering free beds to families in need across McLean County, IL. 501(c)(3) nonprofit.",
    canonical: "https://kernovate.com/donate",
    keywords: "donate Kernovate, tax deductible mattress recycling donation, support BEDS program, nonprofit donation McLean County",
    priority: 0.7,
    changefreq: "monthly",
  },
  "/news": {
    title: "News & Updates | Kernovate Mattress Recycling Nonprofit",
    description: "Read the latest news, press releases, and community updates from Kernovate Inc. — McLean County's nonprofit mattress recycling center and BEDS program operator.",
    canonical: "https://kernovate.com/news",
    keywords: "Kernovate news, mattress recycling news McLean County, nonprofit updates Bloomington IL",
    priority: 0.6,
    changefreq: "weekly",
  },
  "/privacy": {
    title: "Privacy Policy | Kernovate Inc.",
    description: "Kernovate Inc. privacy policy — how we collect, use, and protect your personal information in compliance with Illinois consumer privacy rights.",
    canonical: "https://kernovate.com/privacy",
    priority: 0.3,
    changefreq: "yearly",
  },
};
