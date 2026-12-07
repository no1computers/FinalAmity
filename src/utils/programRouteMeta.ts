export interface ProgramSeoMeta {
  slug: string;
  fullTitle: string;
  description: string;
}

const PROGRAM_SEO_MAP: Record<string, ProgramSeoMeta> = {
  mba: {
    slug: 'mba',
    fullTitle: 'Master of Business Administration (Online MBA)',
    description:
      'Apply for UGC-entitled 2-year Online MBA at Amity University Online with 12+ specializations, Zero-Cost EMI, live classes, and placement assistance.',
  },
  bba: {
    slug: 'bba',
    fullTitle: 'Bachelor of Business Administration (Online BBA)',
    description:
      'Pursue a 3-year UGC-entitled Online BBA from Amity University Online with career-focused electives, No-Cost EMI, and global recognition.',
  },
  mca: {
    slug: 'mca',
    fullTitle: 'Master of Computer Applications (Online MCA)',
    description:
      'Advance your tech career with the 2-year UGC-entitled Online MCA at Amity University Online featuring Cloud, AI/ML, and Cybersecurity specializations.',
  },
  bca: {
    slug: 'bca',
    fullTitle: 'Bachelor of Computer Applications (Online BCA)',
    description:
      'Build strong software engineering foundations with Amity University Online 3-year UGC-entitled Online BCA with AI, Cloud, and Data Analytics tracks.',
  },
  bcom: {
    slug: 'bcom',
    fullTitle: 'Bachelor of Commerce (Online B.Com)',
    description:
      'Enroll in the 3-year UGC-entitled Online B.Com at Amity University Online covering Accounting, Taxation, Financial Markets, and ACCA-aligned electives.',
  },
  mcom: {
    slug: 'mcom',
    fullTitle: 'Master of Commerce (Online M.Com)',
    description:
      'Specialize in Fintech & Financial Management with Amity University Online 2-year UGC-entitled Online M.Com with flexible weekend classes.',
  },
  ba: {
    slug: 'ba',
    fullTitle: 'Bachelor of Arts (Online BA)',
    description:
      'Explore Humanities, Economics, Sociology, and Journalism with Amity University Online 3-year UGC-entitled Online BA degree and No-Cost EMI.',
  },
  msc: {
    slug: 'msc',
    fullTitle: 'Master of Science in Data Science (Online M.Sc)',
    description:
      'Master Python, Machine Learning, and Big Data with Amity University Online 2-year UGC-entitled Online M.Sc in Data Science.',
  },
  ma: {
    slug: 'ma',
    fullTitle: 'Master of Arts (Online MA)',
    description:
      'Advance in Journalism, Mass Communication, or Public Policy with Amity University Online 2-year UGC-entitled Online MA degree.',
  },
  'mba-exec': {
    slug: 'mba-exec',
    fullTitle: 'Executive MBA (Online MBA Executive)',
    description:
      'Accelerate into senior leadership with the Online Executive MBA from Amity University Online built for working managers and entrepreneurs.',
  },
  'bba-mba': {
    slug: 'bba-mba',
    fullTitle: 'Integrated Online BBA + MBA Dual Degree',
    description:
      'Earn both Bachelor and Master of Business Administration degrees in 4.5 years with Amity University Online Integrated BBA + MBA program.',
  },
  'bca-mca': {
    slug: 'bca-mca',
    fullTitle: 'Integrated Online BCA + MCA Dual Degree',
    description:
      'Fast-track your IT career in 4.5 years with Amity University Online UGC-entitled Integrated BCA + MCA dual degree program.',
  },
  'bcom-mba': {
    slug: 'bcom-mba',
    fullTitle: 'Integrated Online B.Com + MBA Dual Degree',
    description:
      'Combine commerce expertise with MBA management skills in 4.5 years through Amity University Online Integrated B.Com + MBA degree.',
  },
};

const SLUG_ALIASES: Record<string, string> = {
  mba: 'mba',
  'master-of-business-administration-online': 'mba',
  'master-of-business-administration-online-me': 'mba',
  bba: 'bba',
  'bachelor-of-business-administration-online': 'bba',
  'bachelor-of-business-administration-online-me': 'bba',
  mca: 'mca',
  'master-of-computer-applications-online': 'mca',
  'master-of-computer-applications-online-me': 'mca',
  bca: 'bca',
  'bachelor-of-computer-applications-online': 'bca',
  'bachelor-of-computer-applications-online-me': 'bca',
  bcom: 'bcom',
  'b.com': 'bcom',
  'bachelor-of-commerce-online': 'bcom',
  mcom: 'mcom',
  'm.com': 'mcom',
  'master-of-commerce-online': 'mcom',
  ba: 'ba',
  'bachelor-of-arts-online': 'ba',
  msc: 'msc',
  'm.sc': 'msc',
  'master-of-science-data-science-online': 'msc',
  ma: 'ma',
  'master-of-arts-online': 'ma',
  'mba-exec': 'mba-exec',
  'mba-executive': 'mba-exec',
  'executive-mba': 'mba-exec',
  'bba-mba': 'bba-mba',
  'bba+mba': 'bba-mba',
  'bca-mca': 'bca-mca',
  'bca+mca': 'bca-mca',
  'bcom-mba': 'bcom-mba',
  'b.com+mba': 'bcom-mba',
};

export function getProgramSeoBySlug(slug?: string | null): ProgramSeoMeta | null {
  if (!slug) return null;
  const normalized = slug.toLowerCase().trim().replace(/\/+$/, '');
  const canonicalKey = SLUG_ALIASES[normalized] || normalized;
  return PROGRAM_SEO_MAP[canonicalKey] || null;
}
