import { programsList } from './amityLandingData';

export interface ProgramSemester {
  semester: number;
  title: string;
  credits?: string;
  subjects: string[];
}

export interface ProgramFeeBreakdown {
  totalFee: string;
  perSemesterFee: string;
  annualFee: string;
  monthlyEmi: string;
  emiNote: string;
  scholarshipNote: string;
}

export interface ProgramFaqItem {
  question: string;
  answer: string;
}

export interface ProgramDetailRecord {
  id: string;
  slug: string;
  courseLabel: string;
  levelLabel: 'Post Graduate Degree' | 'Under Graduate Degree' | 'Integrated Dual Degree';
  fullTitle: string;
  tagline: string;
  overview: string[];
  duration: string;
  credits: string;
  weeklyCommitment: string;
  learningMode: string;
  approvedBy: string;
  image: string;
  specializations: string[];
  semesters: ProgramSemester[];
  feeDetails: ProgramFeeBreakdown;
  whoShouldEnroll: string[];
  eligibility: {
    domestic: string;
    international: string;
    documents: string[];
  };
  careerRoles: string[];
  faqs: ProgramFaqItem[];
}

export interface LearningHighlightItem {
  id: string;
  title: string;
  description: string;
  icon: 'flexible' | 'immersive' | 'besocial' | 'certifications' | 'career' | 'profami';
}

export const sharedLearningHighlights: LearningHighlightItem[] = [
  {
    id: 'flexible',
    icon: 'flexible',
    title: 'Inclusive & Flexible Learning',
    description:
      'Study anytime across desktop and mobile with live weekend faculty sessions, 24/7 recorded lectures, and digital e-books.',
  },
  {
    id: 'immersive',
    icon: 'immersive',
    title: 'Immersive Industry Experiences',
    description:
      'Work on real corporate case studies, simulation assignments, and capstone projects guided by industry practitioners.',
  },
  {
    id: 'besocial',
    icon: 'besocial',
    title: 'beSocial: Virtual Student Hub',
    description:
      'Collaborate with learners across 150+ countries through student clubs, discussion boards, hackathons, and alumni meetups.',
  },
  {
    id: 'certifications',
    icon: 'certifications',
    title: 'Embedded Skill Certifications',
    description:
      'Strengthen your resume with domain certifications and practical tools integrated alongside your UGC-entitled university degree.',
  },
  {
    id: 'career',
    icon: 'career',
    title: 'AI-Powered Career Discovery',
    description:
      'Access resume builders, AI mock interview drills, personalized job matching, and virtual placement drives with 450+ hiring partners.',
  },
  {
    id: 'profami',
    icon: 'profami',
    title: '24/7 AI Academic Support (Prof. AMI)',
    description:
      'Get instant concept explanations, study guidance, and assessment support anytime alongside dedicated academic mentors.',
  },
];

const imageMap = Object.fromEntries(programsList.map((p) => [p.id, p.image]));

export const programDetailsList: ProgramDetailRecord[] = [
  {
    id: 'mba',
    slug: 'mba',
    courseLabel: 'MBA',
    levelLabel: 'Post Graduate Degree',
    fullTitle: 'Master of Business Administration (Online MBA)',
    tagline:
      'Asia Pacific’s QS-Ranked 2-Year Online MBA built for working professionals and future business leaders with 12+ industry specializations.',
    overview: [
      'The Amity University Online MBA is a UGC-entitled, AICTE-approved, and WES-recognized postgraduate degree designed to accelerate leadership readiness without stepping away from your career.',
      'Combining global business strategy, Harvard-style case discussions, live weekend lectures, and a guided industry capstone project, the program prepares learners for senior management roles across Finance, Marketing, Analytics, Operations, Healthcare, and HR.',
    ],
    duration: '2 Years (4 Semesters)',
    credits: '99 Credits',
    weeklyCommitment: '12–15 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · WES & AICTE Approved · QS Ranked',
    image: imageMap.mba,
    specializations: [
      'Marketing & Sales Management',
      'Finance & Accounting Management',
      'Human Resource Management',
      'Business Analytics',
      'Data Science',
      'Digital Entrepreneurship',
      'Production & Operations Management',
      'Information Technology Management',
      'Hospital & Healthcare Management',
      'International Finance (ACCA)',
      'Logistics & Supply Chain Management',
      'Global Finance Market',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Management Foundations & Core Business',
        credits: '24 Credits',
        subjects: [
          'Accounting for Managers',
          'Marketing Management',
          'Managerial Economics',
          'Statistics for Management',
          'Organizational Behavior & Professional Ethics',
        ],
      },
      {
        semester: 2,
        title: 'Strategy, Finance & Enterprise Operations',
        credits: '25 Credits',
        subjects: [
          'Business Research Methods',
          'Financial Management & Corporate Valuation',
          'Human Resource Management',
          'Production & Operations Management',
          'Information Systems & Digital Transformation',
        ],
      },
      {
        semester: 3,
        title: 'Domain Specialization & Leadership',
        credits: '26 Credits',
        subjects: [
          'Strategic Management & Global Competitiveness',
          'Specialization Core Paper I',
          'Specialization Core Paper II',
          'Specialization Elective I',
          'Specialization Elective II',
        ],
      },
      {
        semester: 4,
        title: 'Advanced Electives & Industry Capstone',
        credits: '24 Credits',
        subjects: [
          'Management in Action: Social, Economic & Ethical Issues',
          'Digital Marketing & Growth Strategy',
          'Advanced Specialization Seminar',
          'Corporate Capstone Dissertation / Applied Project',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹1,99,000',
      perSemesterFee: '₹49,750',
      annualFee: '₹99,500',
      monthlyEmi: '₹8,292 / month',
      emiNote: 'Zero-Cost EMI available up to 24 months with instant approval',
      scholarshipNote: 'Up to 20% merit, defense & alumni fee concessions available.',
    },
    whoShouldEnroll: [
      'Working professionals targeting managerial, leadership, or CXO-track roles.',
      'Fresh graduates planning an affordable, globally recognized MBA without leaving home.',
      'Entrepreneurs and family business owners looking to scale finance, sales, and operations.',
      'Technologists and engineers transitioning into Product Management or Strategy.',
    ],
    eligibility: {
      domestic:
        'Graduation in any discipline from a recognized university (40% aggregate or higher; applicants with <40% may qualify via Amity eligibility test).',
      international:
        'Bachelor’s degree with minimum equivalent standing and English proficiency.',
      documents: [
        '10th, 12th & Graduation Marksheets / Provisional Degree',
        'Valid Government Photo ID (Aadhaar / Passport / PAN)',
        'Recent Passport-Size Digital Photograph',
      ],
    },
    careerRoles: [
      'Management Consultant',
      'Product Manager',
      'Senior Financial Analyst',
      'Marketing & Brand Lead',
      'HR Business Partner',
      'Operations & Supply Chain Manager',
    ],
    faqs: [
      {
        question: 'Is the Amity Online MBA equivalent to an on-campus MBA?',
        answer:
          'Yes. Under UGC (Open and Distance Learning & Online Programmes) Regulations, a UGC-entitled online degree from Amity University carries the same academic and employment recognition as a regular campus degree.',
      },
      {
        question: 'Can I choose my MBA specialization after taking admission?',
        answer:
          'Yes. Core management fundamentals are covered in Semesters 1 and 2, and your specialization electives begin in Semester 3 with academic advisor support.',
      },
      {
        question: 'Are exams conducted completely online?',
        answer:
          'Yes, all semester assessments and final examinations are conducted 100% online through secure AI-assisted remote proctoring from anywhere.',
      },
      {
        question: 'Is Zero-Cost EMI available without a credit card?',
        answer:
          'Yes, both credit card and flexible education financing Zero-Cost EMI options are available through our admissions desk.',
      },
    ],
  },
  {
    id: 'bba',
    slug: 'bba',
    courseLabel: 'BBA',
    levelLabel: 'Under Graduate Degree',
    fullTitle: 'Bachelor of Business Administration (Online BBA)',
    tagline:
      'A career-first 3-year UGC-entitled undergraduate business degree designed to launch management, marketing, and finance careers.',
    overview: [
      'The Amity University Online BBA builds strong analytical, leadership, communication, and commercial decision-making foundations right after 10+2.',
      'With live masterclasses, practical spreadsheet & analytics labs, and industry-aligned electives, students graduate job-ready or prepared for top MBA programs globally.',
    ],
    duration: '3 Years (6 Semesters)',
    credits: '127 Credits',
    weeklyCommitment: '10–12 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · WES Recognized',
    image: imageMap.bba,
    specializations: [
      'General Management',
      'Digital Marketing & E-Commerce',
      'Financial Markets & Banking',
      'Human Resource & Talent Analytics',
      'International Business',
      'Data Analytics for Business',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Foundations of Business & Economics',
        credits: '21 Credits',
        subjects: [
          'Accounting Fundamentals',
          'Principles of Management',
          'Principles of Marketing',
          'Business Communication',
          'Environmental Studies',
        ],
      },
      {
        semester: 2,
        title: 'Quantitative Methods & Business Law',
        credits: '21 Credits',
        subjects: [
          'Business Statistics & Quantitative Techniques',
          'Cost & Management Accounting',
          'Business Laws & Corporate Governance',
          'Macroeconomics & Policy',
          'Individual Excellence & Social Dynamics',
        ],
      },
      {
        semester: 3,
        title: 'Finance, People & Research Methods',
        credits: '21 Credits',
        subjects: [
          'Financial Management',
          'Human Resource Management',
          'Business Research Methodology',
          'Consumer Behavior & Market Insights',
          'Fundamentals of Entrepreneurship',
        ],
      },
      {
        semester: 4,
        title: 'Global Commerce & Operations',
        credits: '21 Credits',
        subjects: [
          'Production & Operations Management',
          'International Trade & Business',
          'Management Information Systems',
          'Corporate Tax Planning',
          'Digital Marketing Essentials',
        ],
      },
      {
        semester: 5,
        title: 'Electives & Industry Case Immersion',
        credits: '22 Credits',
        subjects: [
          'Strategic Management',
          'Specialization Track Paper I',
          'Specialization Track Paper II',
          'Summer Internship Evaluation / Industry Report',
        ],
      },
      {
        semester: 6,
        title: 'Capstone Strategy & Career Readiness',
        credits: '21 Credits',
        subjects: [
          'Business Analytics & Visualization',
          'Retail & Sales Management',
          'Ethics, CSR & Sustainability',
          'Final Year Business Capstone Project',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹1,65,000',
      perSemesterFee: '₹27,500',
      annualFee: '₹55,000',
      monthlyEmi: '₹6,875 / month',
      emiNote: 'Flexible Zero-Cost EMI & semester-wise payment plans available',
      scholarshipNote: 'Merit scholarships available for 12th board toppers & early applicants.',
    },
    whoShouldEnroll: [
      '10+2 / High School pass-outs aiming for corporate careers or an MBA pathway.',
      'Young entrepreneurs managing startups or family businesses.',
      'Working learners seeking a formal UGC-entitled business degree alongside employment.',
    ],
    eligibility: {
      domestic:
        '10+2 (Senior Secondary) pass from a recognized central or state board (CBSE, ISC, State Boards, or NIOS).',
      international:
        'Completion of Grade 12 / High School Certificate equivalent with English medium proficiency.',
      documents: [
        '10th & 12th Board Marksheets and Passing Certificates',
        'Valid Government Photo ID (Aadhaar / Passport)',
        'Recent Digital Passport-Size Photo',
      ],
    },
    careerRoles: [
      'Business Analyst',
      'Digital Marketing Associate',
      'Financial Operations Executive',
      'Sales & Account Specialist',
      'HR Coordinator',
      'Management Trainee',
    ],
    faqs: [
      {
        question: 'Can 12th pass students from Arts or Science apply for Online BBA?',
        answer:
          'Yes! Students from any stream (Commerce, Science, or Arts/Humanities) with a recognized 10+2 certificate are eligible to enroll in Online BBA.',
      },
      {
        question: 'Does Online BBA prepare me for an MBA later?',
        answer:
          'Yes, Online BBA is WES-recognized and UGC-entitled, making graduates eligible for MBA programs across India (CAT, XAT, GMAT) and abroad.',
      },
      {
        question: 'Can I switch to the Dual BBA + MBA track?',
        answer:
          'Yes, speak with our admission counsellor while applying to explore integrated BBA + MBA fee savings.',
      },
    ],
  },
  {
    id: 'mca',
    slug: 'mca',
    courseLabel: 'MCA',
    levelLabel: 'Post Graduate Degree',
    fullTitle: 'Master of Computer Applications (Online MCA)',
    tagline:
      'AICTE-approved & UGC-entitled 2-year postgraduate degree engineered for Cloud Computing, AI, ML, Cybersecurity, and Full-Stack leaders.',
    overview: [
      'The Amity University Online MCA delivers deep engineering rigor in distributed systems, software architecture, artificial intelligence, cloud infrastructure, and enterprise databases.',
      'Learners practice in virtual coding labs and complete live software engineering projects designed with industry architects.',
    ],
    duration: '2 Years (4 Semesters)',
    credits: '96 Credits',
    weeklyCommitment: '12–15 Hours / Week',
    learningMode: '100% Online · Virtual Coding Labs + Live Classes',
    approvedBy: 'UGC-Entitled · AICTE Approved · WES Recognized',
    image: imageMap.mca,
    specializations: [
      'Artificial Intelligence & Machine Learning',
      'Cloud Computing & DevOps',
      'Cyber Security & Ethical Hacking',
      'Blockchain Technology & Web3',
      'AR / VR & Interactive Systems',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Core Computing & Data Structures',
        credits: '24 Credits',
        subjects: [
          'Core Java & Object-Oriented Systems',
          'Advanced Data Structures & Algorithms',
          'Advanced Database Management Systems (SQL & NoSQL)',
          'Discrete Mathematics & Graph Theory',
          'Software Engineering & Agile Practices',
        ],
      },
      {
        semester: 2,
        title: 'Cloud Systems, Python & Architecture',
        credits: '24 Credits',
        subjects: [
          'Python Programming for Data & Automation',
          'Unix / Linux Internals & Shell Programming',
          'Network Security & Cryptography',
          'Modern Operating Systems & Virtualization',
          'Web Technologies & Full-Stack APIs',
        ],
      },
      {
        semester: 3,
        title: 'AI, Cloud Infrastructure & Specialization',
        credits: '24 Credits',
        subjects: [
          'Cloud Infrastructure & Microservices',
          'Machine Learning & Predictive Modeling',
          'Specialization Track Elective I',
          'Specialization Track Elective II',
          'Minor Software Engineering Project',
        ],
      },
      {
        semester: 4,
        title: 'Enterprise Deployment & Major Capstone',
        credits: '24 Credits',
        subjects: [
          'Big Data Engineering & Distributed Systems',
          'IT Governance, Compliance & DevSecOps',
          'Major Industry Capstone Project & Viva Voce',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹1,70,000',
      perSemesterFee: '₹42,500',
      annualFee: '₹85,000',
      monthlyEmi: '₹7,083 / month',
      emiNote: 'Zero-Cost EMI plans up to 24 months available',
      scholarshipNote: 'Tech merit concessions & corporate learner fee benefits applicable.',
    },
    whoShouldEnroll: [
      'BCA, B.Sc (IT/CS), or B.Tech graduates seeking rapid career growth in tech leadership.',
      'Software developers upskilling in AI/ML, Cloud DevOps, or Cybersecurity.',
      'Non-CS graduates with Mathematics at 10+2 or graduation level completing bridge modules.',
    ],
    eligibility: {
      domestic:
        'BCA / Bachelor’s in CS / IT or any Bachelor’s degree with Mathematics at 10+2 or graduation level (bridge course supported where applicable).',
      international:
        'Equivalent 3-year or 4-year computing or STEM bachelor’s degree from an accredited institution.',
      documents: [
        '10th, 12th & Bachelor’s Degree Marksheets',
        'Government Photo ID (Aadhaar / Passport)',
        'Digital Photograph',
      ],
    },
    careerRoles: [
      'Senior Software Engineer',
      'Cloud Solutions Architect',
      'Machine Learning Engineer',
      'Cybersecurity Analyst',
      'DevOps & Site Reliability Engineer',
      'Full-Stack Tech Lead',
    ],
    faqs: [
      {
        question: 'Can B.Com or BA graduates with Maths apply for Online MCA?',
        answer:
          'Yes! Graduates from any stream who studied Mathematics at the 10+2 level or during graduation can apply (with foundational bridge support if needed).',
      },
      {
        question: 'Do Online MCA students get practical coding exposure?',
        answer:
          'Yes, Amity Online provides browser-based coding sandboxes, GitHub capstone projects, and graded lab assignments throughout all 4 semesters.',
      },
      {
        question: 'Is the Amity Online MCA AICTE approved?',
        answer:
          'Yes, it holds both UGC-Entitled status and AICTE recognition for technical postgraduate programs.',
      },
    ],
  },
  {
    id: 'bca',
    slug: 'bca',
    courseLabel: 'BCA',
    levelLabel: 'Under Graduate Degree',
    fullTitle: 'Bachelor of Computer Applications (Online BCA)',
    tagline:
      'Build job-ready mastery in Python, Java, Cloud Computing, Data Engineering, and Full-Stack Web Development with a 3-year UGC-entitled degree.',
    overview: [
      'Amity University Online BCA equips aspiring software developers and tech innovators with hands-on fluency in programming languages, databases, web architectures, and cloud platforms.',
      'Designed around practical labs and industry tracks, learners graduate with verified project portfolios ready for IT recruiters.',
    ],
    duration: '3 Years (6 Semesters)',
    credits: '125 Credits',
    weeklyCommitment: '10–14 Hours / Week',
    learningMode: '100% Online · Virtual Labs + Live Coding Sessions',
    approvedBy: 'UGC-Entitled · Global Industry Tracks',
    image: imageMap.bca,
    specializations: [
      'Cloud & Security',
      'Data Analytics',
      'Data Engineering',
      'Software Engineering & Full-Stack Web',
      'General Computer Applications',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Computing Foundations & C Programming',
        credits: '20 Credits',
        subjects: [
          'Basic Mathematics & Logic',
          'Computer Architecture & Digital Logic',
          'Programming in C & Problem Solving',
          'Business & Technical Communication',
          'Operating System Concepts',
        ],
      },
      {
        semester: 2,
        title: 'Data Structures & Web Basics',
        credits: '21 Credits',
        subjects: [
          'Data Structures Using C / C++',
          'Software Engineering Fundamentals',
          'Environmental & Digital Ethics',
          'Human Computer Interaction',
          'Web Design (HTML5, CSS3, JavaScript)',
        ],
      },
      {
        semester: 3,
        title: 'Java, Databases & Networking',
        credits: '21 Credits',
        subjects: [
          'Object-Oriented Programming with Java',
          'Database Management Systems (SQL)',
          'Computer Networks & TCP/IP',
          'Python Programming Fundamentals',
          'Statistical Methods for Computing',
        ],
      },
      {
        semester: 4,
        title: 'Cloud, Python & Cyber Hygiene',
        credits: '21 Credits',
        subjects: [
          'Unix / Linux Administration',
          'Introduction to Cloud Computing',
          'Web Application Frameworks & APIs',
          'IT Project Management',
          'Minor Software Project I',
        ],
      },
      {
        semester: 5,
        title: 'Specialization Modules & Security',
        credits: '21 Credits',
        subjects: [
          'Network Security & Cryptography',
          'Specialization Track Module I',
          'Specialization Track Module II',
          'Mobile Application Development',
          'Data Warehousing & Analytics',
        ],
      },
      {
        semester: 6,
        title: 'Emerging Tech & Final Capstone',
        credits: '21 Credits',
        subjects: [
          'Introduction to AI & Machine Learning',
          'E-Commerce & Digital Platforms',
          'Software Testing & QA Automation',
          'Major Industry Capstone Project',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹1,50,000',
      perSemesterFee: '₹25,000',
      annualFee: '₹50,000',
      monthlyEmi: '₹6,250 / month',
      emiNote: 'Zero-Cost EMI plans and semester-wise fees available',
      scholarshipNote: 'Early admission and merit fee waivers available.',
    },
    whoShouldEnroll: [
      '10+2 students passionate about coding, software development, and cloud tech.',
      'Working IT support professionals upgrading to software engineering roles.',
      'Aspirants planning an MCA or MS in Computer Science in India or overseas.',
    ],
    eligibility: {
      domestic:
        '10+2 pass from any recognized central/state board (Mathematics or Computer Science preferred; non-maths students supported per guidelines).',
      international: 'High school completion equivalent to Grade 12 with English proficiency.',
      documents: [
        '10th & 12th Marksheets',
        'Valid Government Photo ID',
        'Passport-Size Digital Photograph',
      ],
    },
    careerRoles: [
      'Full-Stack Web Developer',
      'Python / Java Developer',
      'Cloud Support Engineer',
      'Junior Data Analyst',
      'QA Automation Engineer',
      'Database Administrator',
    ],
    faqs: [
      {
        question: 'Do I need coding experience before joining Online BCA?',
        answer:
          'No prior coding experience is needed. Semester 1 starts from fundamentals in C, computing logic, and structured programming.',
      },
      {
        question: 'Can I pursue Online MCA after Online BCA?',
        answer:
          'Yes! Online BCA is fully UGC-entitled and qualifies graduates for MCA, MBA, M.Sc, and global master’s degrees.',
      },
      {
        question: 'Are virtual programming labs included in the tuition fee?',
        answer:
          'Yes, all LMS modules, recorded lectures, online labs, and examination fees are structured transparently without hidden lab surcharges.',
      },
    ],
  },
  {
    id: 'bcom',
    slug: 'bcom',
    courseLabel: 'B.COM',
    levelLabel: 'Under Graduate Degree',
    fullTitle: 'Bachelor of Commerce (Online B.Com)',
    tagline:
      'UGC-entitled 3-year Commerce degree with Honours & ACCA-aligned Finance, Accounting, Taxation, and Auditing pathways.',
    overview: [
      'Amity University Online B.Com combines classical corporate accounting, taxation, and auditing rigor with modern FinTech, financial modeling, and international accounting standards (IFRS/ACCA).',
      'Ideal for CA/CS/CMA/ACCA aspirants as well as commerce students seeking flexible, career-oriented graduation.',
    ],
    duration: '3 Years (6 Semesters)',
    credits: '126 Credits',
    weeklyCommitment: '10–12 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · ACCA Specialization Option',
    image: imageMap.bcom,
    specializations: [
      'Commerce & Corporate Accounting',
      'International Finance & Accounting (ACCA Track)',
      'FinTech & Digital Banking',
      'Corporate Taxation & GST Compliance',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Financial Accounting & Business Core',
        credits: '21 Credits',
        subjects: [
          'Financial Accounting I',
          'Business Organization & Management',
          'Microeconomics for Commerce',
          'Business Communication',
          'Environmental Studies',
        ],
      },
      {
        semester: 2,
        title: 'Corporate Accounting & Commercial Law',
        credits: '21 Credits',
        subjects: [
          'Financial Accounting II',
          'Mercantile & Business Laws',
          'Macroeconomics & Indian Economy',
          'Business Mathematics & Statistics',
          'Computer Applications in Business',
        ],
      },
      {
        semester: 3,
        title: 'Cost Accounting & Corporate Governance',
        credits: '21 Credits',
        subjects: [
          'Cost Accounting',
          'Company Law & Secretarial Practice',
          'Financial Markets & Institutions',
          'Income Tax Law & Practice',
          'Entrepreneurship Development',
        ],
      },
      {
        semester: 4,
        title: 'Auditing, GST & Management Accounting',
        credits: '21 Credits',
        subjects: [
          'Management Accounting',
          'Principles & Practice of Auditing',
          'Indirect Taxes & GST Framework',
          'Corporate Finance Fundamentals',
          'E-Commerce & Digital Payments',
        ],
      },
      {
        semester: 5,
        title: 'International Finance & Elective Focus',
        credits: '21 Credits',
        subjects: [
          'Financial Statement Analysis',
          'International Financial Reporting Standards (IFRS)',
          'Banking & Insurance Operations',
          'Elective / ACCA Paper Module I',
        ],
      },
      {
        semester: 6,
        title: 'Investment Strategy & Capstone',
        credits: '21 Credits',
        subjects: [
          'Investment Management & Equity Markets',
          'Strategic Financial Management',
          'FinTech & Risk Analytics',
          'Commerce Research & Capstone Project',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹99,000',
      perSemesterFee: '₹16,500',
      annualFee: '₹33,000',
      monthlyEmi: '₹4,125 / month',
      emiNote: 'Highly affordable Zero-Cost EMI plans available',
      scholarshipNote: 'Fee waivers for CA/CS/CMA/ACCA dual learners & meritorious students.',
    },
    whoShouldEnroll: [
      'CA, CS, CMA, or ACCA aspirants needing a parallel flexible UGC degree.',
      '10+2 Commerce students aiming for banking, audit, tax, and Big-4 roles.',
      'Working finance assistants formalizing their academic credentials.',
    ],
    eligibility: {
      domestic: '10+2 pass in any stream from a recognized board.',
      international: 'Equivalent Grade 12 secondary completion certificate.',
      documents: ['10th & 12th Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Audit & Assurance Associate',
      'Tax & GST Consultant',
      'Corporate Accountant',
      'Financial Reporting Analyst',
      'Banking Relationship Officer',
      'Equity Research Associate',
    ],
    faqs: [
      {
        question: 'Can I pursue CA or ACCA alongside Amity Online B.Com?',
        answer:
          'Yes! Flexible weekend classes and online exams make Online B.Com ideal for students preparing for CA, CS, CMA, or ACCA certifications.',
      },
      {
        question: 'Are Big-4 firms accepting Online B.Com graduates?',
        answer:
          'Yes, Amity University Online is UGC-entitled and ranked globally, and graduates qualify for corporate roles, government exams, and postgraduate admissions.',
      },
    ],
  },
  {
    id: 'mcom',
    slug: 'mcom',
    courseLabel: 'M.COM',
    levelLabel: 'Post Graduate Degree',
    fullTitle: 'Master of Commerce (Online M.Com)',
    tagline:
      'A 2-year postgraduate degree tailored for Financial Management, FinTech, Corporate Taxation, and Global Accounting leadership.',
    overview: [
      'Amity University Online M.Com deepens mastery across Financial Reporting, Quantitative Finance, Corporate Tax Planning, Portfolio Management, and FinTech ecosystems.',
      'Designed for B.Com graduates, finance executives, and educators seeking advanced credentials and analytical financial fluency.',
    ],
    duration: '2 Years (4 Semesters)',
    credits: '88 Credits',
    weeklyCommitment: '10–14 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · FinTech & Finance Focus',
    image: imageMap.mcom,
    specializations: [
      'Financial Management & Capital Markets',
      'FinTech & Financial Analytics',
      'International Accounting & Auditing',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Advanced Economics & Quantitative Finance',
        credits: '22 Credits',
        subjects: [
          'Advanced Financial Accounting',
          'Managerial Economics & Policy',
          'Statistical Analysis for Finance',
          'Organizational Theory & Governance',
          'Financial Institutions & Markets',
        ],
      },
      {
        semester: 2,
        title: 'Corporate Tax, Costing & Research',
        credits: '22 Credits',
        subjects: [
          'Corporate Financial Management',
          'Direct & Indirect Tax Planning',
          'Research Methodology in Commerce',
          'Advanced Cost & Management Accounting',
          'International Business Environment',
        ],
      },
      {
        semester: 3,
        title: 'FinTech, Derivatives & Analytics',
        credits: '22 Credits',
        subjects: [
          'Security Analysis & Portfolio Management',
          'FinTech & Digital Financial Ecosystems',
          'Financial Derivatives & Risk Management',
          'Specialization Paper I',
        ],
      },
      {
        semester: 4,
        title: 'Global Accounting & Dissertation',
        credits: '22 Credits',
        subjects: [
          'Strategic Cost & Value Management',
          'International Accounting (IFRS) & Forensic Audit',
          'Master’s Dissertation & Research Viva',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹1,20,000',
      perSemesterFee: '₹30,000',
      annualFee: '₹60,000',
      monthlyEmi: '₹5,000 / month',
      emiNote: 'Zero-Cost EMI plans up to 24 months available',
      scholarshipNote: 'Alumni and merit-based fee concessions available.',
    },
    whoShouldEnroll: [
      'B.Com and BBA graduates advancing into senior finance, tax, or advisory positions.',
      'Aspiring finance lecturers, UGC-NET candidates, and research scholars.',
      'Banking, insurance, and accounting professionals seeking career progression.',
    ],
    eligibility: {
      domestic: 'Bachelor’s degree in Commerce, Management, or Economics from a recognized university.',
      international: 'Equivalent accredited undergraduate degree in Commerce/Business.',
      documents: ['10th, 12th & Graduation Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Senior Financial Analyst',
      'Corporate Tax Manager',
      'Investment & Wealth Advisor',
      'Forensic Audit Specialist',
      'Finance Controller',
      'Academic Lecturer / Researcher',
    ],
    faqs: [
      {
        question: 'Does Online M.Com qualify me for UGC-NET or PhD?',
        answer:
          'Yes! Because Amity University Online M.Com is UGC-entitled, graduates meet the Master’s degree criteria for UGC-NET, government roles, and doctoral applications.',
      },
      {
        question: 'Is FinTech covered in the M.Com syllabus?',
        answer:
          'Yes, modern modules cover FinTech platforms, financial analytics, and digital risk management.',
      },
    ],
  },
  {
    id: 'ba',
    slug: 'ba',
    courseLabel: 'BA',
    levelLabel: 'Under Graduate Degree',
    fullTitle: 'Bachelor of Arts (Online BA)',
    tagline:
      'Multidisciplinary 3-year UGC-entitled Humanities & Social Sciences degree tailored for Civil Services, Media, Policy, and Creative Careers.',
    overview: [
      'Amity University Online BA gives students broad intellectual depth across Economics, Political Science, Sociology, History, English Literature, and Journalism.',
      'With structured self-paced LMS resources and weekend mentorship, it is widely chosen by UPSC/State PCS aspirants, content strategists, and working professionals.',
    ],
    duration: '3 Years (6 Semesters)',
    credits: '124 Credits',
    weeklyCommitment: '10–12 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · Multidisciplinary Choice',
    image: imageMap.ba,
    specializations: [
      'General Humanities & Social Sciences',
      'Journalism & Mass Communication Track',
      'Economics & Public Policy',
      'English Literature & Communication',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Foundations of Humanities & Society',
        credits: '20 Credits',
        subjects: [
          'Foundations of Political Science',
          'Modern Indian History',
          'Microeconomics Principles',
          'English Communication & Composition',
          'Environmental Studies',
        ],
      },
      {
        semester: 2,
        title: 'Sociology, World History & Writing',
        credits: '21 Credits',
        subjects: [
          'Introduction to Sociology',
          'World History & Civilizations',
          'Macroeconomics & Public Finance',
          'Academic Writing & Critical Thinking',
          'Digital Literacy',
        ],
      },
      {
        semester: 3,
        title: 'Public Administration & Media Basics',
        credits: '21 Credits',
        subjects: [
          'Indian Constitution & Polity',
          'Public Administration Theories',
          'Introduction to Journalism & Media',
          'Elective Paper I',
        ],
      },
      {
        semester: 4,
        title: 'International Relations & Culture',
        credits: '21 Credits',
        subjects: [
          'International Relations & Diplomacy',
          'Social Psychology & Behavior',
          'Indian Economic Development',
          'Elective Paper II',
        ],
      },
      {
        semester: 5,
        title: 'Policy Analysis & Specialization',
        credits: '21 Credits',
        subjects: [
          'Research Methodology in Social Sciences',
          'Public Policy & Governance',
          'Specialization Track Paper I',
          'Specialization Track Paper II',
        ],
      },
      {
        semester: 6,
        title: 'Contemporary Studies & Capstone',
        credits: '20 Credits',
        subjects: [
          'Digital Media & Content Strategy',
          'Human Rights & Global Ethics',
          'Final Year Research Term Paper / Project',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹99,000',
      perSemesterFee: '₹16,500',
      annualFee: '₹33,000',
      monthlyEmi: '₹4,125 / month',
      emiNote: 'Zero-Cost EMI & semester-wise installments available',
      scholarshipNote: 'Merit & defense scholarships available upon verification.',
    },
    whoShouldEnroll: [
      'UPSC, State PCS, SSC & Banking aspirants needing flexible graduation alongside prep.',
      'Aspiring writers, journalists, educators, and policy researchers.',
      '10+2 students seeking an accredited liberal arts degree from a top university.',
    ],
    eligibility: {
      domestic: '10+2 pass from any recognized central or state board.',
      international: 'Equivalent Grade 12 secondary completion with English proficiency.',
      documents: ['10th & 12th Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Civil Services & Public Policy Aspirant',
      'Content & Editorial Strategist',
      'Media & PR Executive',
      'Social Research Associate',
      'Corporate Communications Lead',
      'Educator / Academic Counselor',
    ],
    faqs: [
      {
        question: 'Is Online BA valid for UPSC and Government competitive exams?',
        answer:
          'Yes! Amity University Online BA is UGC-entitled and recognized by UPSC, SSC, State PSCs, and public sector employers across India.',
      },
      {
        question: 'How flexible is the weekly schedule for exam aspirants?',
        answer:
          'Live lectures take place over weekends and every session is recorded for 24/7 on-demand viewing so your competitive prep stays uninterrupted.',
      },
    ],
  },
  {
    id: 'msc',
    slug: 'msc',
    courseLabel: 'M.SC',
    levelLabel: 'Post Graduate Degree',
    fullTitle: 'Master of Science in Data Science (Online M.Sc)',
    tagline:
      'Industry-focused 2-year postgraduate Data Science degree mastering Statistical Modeling, Python, Deep Learning, and Big Data Analytics.',
    overview: [
      'Amity University Online M.Sc in Data Science bridges applied statistics, machine learning engineering, generative AI concepts, and scalable data pipelines.',
      'Built for working analysts, engineers, and quantitative graduates who want to lead data-driven strategy across fintech, healthcare, e-commerce, and enterprise tech.',
    ],
    duration: '2 Years (4 Semesters)',
    credits: '90 Credits',
    weeklyCommitment: '12–15 Hours / Week',
    learningMode: '100% Online · Cloud Labs + Live Faculty Sessions',
    approvedBy: 'UGC-Entitled · Data Science Specialization',
    image: imageMap.msc,
    specializations: [
      'Applied Data Science & Machine Learning',
      'Deep Learning & NLP Analytics',
      'Big Data Engineering & Cloud BI',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Statistics, Python & Linear Algebra',
        credits: '22 Credits',
        subjects: [
          'Applied Statistics & Probability Theory',
          'Python & R Programming for Data Science',
          'Linear Algebra & Optimization Methods',
          'Data Wrangling & Exploratory Analysis',
        ],
      },
      {
        semester: 2,
        title: 'Machine Learning & SQL Data Systems',
        credits: '23 Credits',
        subjects: [
          'Supervised & Unsupervised Machine Learning',
          'Database Management, SQL & NoSQL Pipelines',
          'Data Visualization (Tableau / Power BI)',
          'Time Series Forecasting & Econometrics',
        ],
      },
      {
        semester: 3,
        title: 'Deep Learning, NLP & Big Data',
        credits: '23 Credits',
        subjects: [
          'Deep Neural Networks & Computer Vision',
          'Natural Language Processing (NLP)',
          'Big Data Architecture (Spark & Cloud ML)',
          'Research Methodology & Ethics in AI',
        ],
      },
      {
        semester: 4,
        title: 'MLOps & Industry Data Capstone',
        credits: '22 Credits',
        subjects: [
          'Model Deployment, MLOps & Production Pipelines',
          'Domain Elective: Financial / Marketing Analytics',
          'Major Industry Data Science Capstone Dissertation',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹2,50,000',
      perSemesterFee: '₹62,500',
      annualFee: '₹1,25,000',
      monthlyEmi: '₹10,417 / month',
      emiNote: 'Zero-Cost EMI plans up to 24 months available',
      scholarshipNote: 'Tech merit & corporate sponsorship concessions applicable.',
    },
    whoShouldEnroll: [
      'STEM, Commerce, or IT graduates moving into high-paying Data Science roles.',
      'Software engineers and BI analysts upgrading to Machine Learning & AI.',
      'Quantitative researchers building production ML & predictive analytics expertise.',
    ],
    eligibility: {
      domestic:
        'Bachelor’s degree (B.Sc, BCA, B.Tech, B.E., or BA/B.Com with Mathematics/Statistics) from a recognized university.',
      international:
        'Accredited undergraduate degree with quantitative or computing coursework.',
      documents: [
        '10th, 12th & Bachelor’s Degree Marksheets',
        'Valid Government Photo ID',
        'Digital Photograph',
      ],
    },
    careerRoles: [
      'Data Scientist',
      'Machine Learning Engineer',
      'Business Intelligence Lead',
      'NLP / AI Specialist',
      'Quantitative Risk Analyst',
      'Data Engineering Manager',
    ],
    faqs: [
      {
        question: 'Does Online M.Sc Data Science include hands-on Python and ML labs?',
        answer:
          'Yes, students build real end-to-end models in Python, SQL, TensorFlow, and BI dashboards with mentor code reviews.',
      },
      {
        question: 'Is this degree recognized globally for Data Science roles?',
        answer:
          'Yes, Amity University Online degrees are UGC-entitled and globally respected by technology enterprises and academic institutions.',
      },
    ],
  },
  {
    id: 'ma',
    slug: 'ma',
    courseLabel: 'MA',
    levelLabel: 'Post Graduate Degree',
    fullTitle: 'Master of Arts (Online MA)',
    tagline:
      'A 2-year postgraduate Humanities degree in Journalism & Mass Communication and Public Policy designed for modern media, editorial & civil careers.',
    overview: [
      'Amity University Online MA empowers storytellers, journalists, policy analysts, and educators with deep critical perspectives in media law, digital journalism, public policy, and development studies.',
      'Flexible live weekend faculty mentoring lets working media professionals and UPSC aspirants excel without career breaks.',
    ],
    duration: '2 Years (4 Semesters)',
    credits: '86 Credits',
    weeklyCommitment: '10–12 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · Journalism & Public Policy',
    image: imageMap.ma,
    specializations: [
      'Journalism & Mass Communication (MAJMC)',
      'Public Policy & Governance',
      'Digital Media & Content Leadership',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Communication Theory & Media Foundations',
        credits: '21 Credits',
        subjects: [
          'Mass Communication Theories & Models',
          'Reporting, Editing & Print Journalism',
          'Development Communication',
          'Public Policy & Constitutional Context',
        ],
      },
      {
        semester: 2,
        title: 'Digital Media, Audio-Visual & Research',
        credits: '22 Credits',
        subjects: [
          'Digital Media & Online Journalism',
          'Broadcast Production & Script Writing',
          'Communication Research Methodology',
          'Media Laws & Press Ethics',
        ],
      },
      {
        semester: 3,
        title: 'Strategic PR, Advertising & Governance',
        credits: '22 Credits',
        subjects: [
          'Public Relations & Corporate Communication',
          'Advertising Strategy & Brand Storytelling',
          'International Communication & Diplomacy',
          'Elective Specialization Seminar',
        ],
      },
      {
        semester: 4,
        title: 'Media Entrepreneurship & Dissertation',
        credits: '21 Credits',
        subjects: [
          'Media Management & Digital Monetization',
          'Data Journalism & Fact Verification',
          'Master’s Dissertation / Documentary Portfolio',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹1,10,000',
      perSemesterFee: '₹27,500',
      annualFee: '₹55,000',
      monthlyEmi: '₹4,583 / month',
      emiNote: 'Zero-Cost EMI plans up to 24 months available',
      scholarshipNote: 'Merit & creative media scholarships available upon review.',
    },
    whoShouldEnroll: [
      'Aspiring journalists, PR specialists, digital content heads, and filmmakers.',
      'UPSC, State PCS, and academic research candidates in Humanities.',
      'Working communication executives formalizing postgraduate credentials.',
    ],
    eligibility: {
      domestic: 'Bachelor’s degree in any discipline from a recognized university.',
      international: 'Equivalent accredited undergraduate degree with English proficiency.',
      documents: ['10th, 12th & Graduation Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Senior Journalist & Editor',
      'Public Policy Analyst',
      'Corporate Communications Lead',
      'Digital Content Strategist',
      'Public Relations Manager',
      'Media Researcher',
    ],
    faqs: [
      {
        question: 'Can non-journalism graduates enroll in Online MA?',
        answer:
          'Yes! Graduates from any stream (Arts, Commerce, Science, or Engineering) are eligible for Amity Online MA.',
      },
      {
        question: 'Does the MA program include practical portfolio projects?',
        answer:
          'Yes, learners complete editorial reporting assignments, PR campaigns, and a capstone media dissertation.',
      },
    ],
  },
  {
    id: 'mba-exec',
    slug: 'mba-exec',
    courseLabel: 'MBA Executive',
    levelLabel: 'Post Graduate Degree',
    fullTitle: 'Executive Master of Business Administration (Online Executive MBA)',
    tagline:
      'Accelerated strategic MBA tailored exclusively for mid-to-senior working professionals, managers, and business owners.',
    overview: [
      'Amity University Online Executive MBA delivers C-suite frameworks in corporate turnarounds, boardroom finance, digital business transformation, and global leadership.',
      'Peer learning cohorts bring together experienced executives across technology, manufacturing, healthcare, and consulting industries.',
    ],
    duration: '2 Years (4 Semesters)',
    credits: '96 Credits',
    weeklyCommitment: '10–14 Hours / Week',
    learningMode: '100% Online · Executive Weekend Cohorts',
    approvedBy: 'UGC-Entitled · Working Professionals Track',
    image: imageMap['mba-exec'],
    specializations: [
      'Strategic Leadership & General Management',
      'Digital Transformation & Analytics',
      'Corporate Finance & M&A',
      'Global Operations & Supply Chain',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Executive Economics & Financial Decision-Making',
        credits: '24 Credits',
        subjects: [
          'Executive Accounting & Financial Reporting',
          'Managerial Economics & Macro Strategy',
          'Organizational Leadership & Change Management',
          'Marketing Strategy & Customer Value',
        ],
      },
      {
        semester: 2,
        title: 'Enterprise Operations & Corporate Finance',
        credits: '24 Credits',
        subjects: [
          'Corporate Valuation & Capital Allocation',
          'Business Analytics for Decision Makers',
          'Strategic Human Capital Management',
          'Global Supply Chain Optimization',
        ],
      },
      {
        semester: 3,
        title: 'Digital Strategy & Boardroom Electives',
        credits: '24 Credits',
        subjects: [
          'Strategic Management & Competitive Advantage',
          'Executive Specialization Core I',
          'Executive Specialization Core II',
          'Mergers, Acquisitions & Restructuring',
        ],
      },
      {
        semester: 4,
        title: 'Leadership Capstone & Global Immersion',
        credits: '24 Credits',
        subjects: [
          'Corporate Governance, ESG & Ethics',
          'Entrepreneurial Growth & Innovation',
          'Applied Executive Consulting Capstone',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹2,25,000',
      perSemesterFee: '₹56,250',
      annualFee: '₹1,12,500',
      monthlyEmi: '₹9,375 / month',
      emiNote: 'Zero-Cost EMI & employer sponsorship invoicing supported',
      scholarshipNote: 'Corporate group concessions & alumni benefits available.',
    },
    whoShouldEnroll: [
      'Team leads, managers, and senior engineers preparing for VP / Director roles.',
      'Entrepreneurs scaling multi-team companies without pausing business operations.',
      'Professionals seeking peer networking with experienced cohorts.',
    ],
    eligibility: {
      domestic: 'Recognized Bachelor’s degree with preferred work experience in corporate or entrepreneurial roles.',
      international: 'Accredited undergraduate degree plus professional track record.',
      documents: ['Graduation Marksheets & Degree', 'Experience Proof / CV', 'Government Photo ID'],
    },
    careerRoles: [
      'Vice President / Director',
      'General Manager',
      'Management Consultant',
      'Head of Operations',
      'Chief Strategy Officer',
      'Enterprise Program Director',
    ],
    faqs: [
      {
        question: 'How does Executive MBA differ from the standard Online MBA?',
        answer:
          'Executive MBA emphasizes senior strategic decision-making, boardroom case studies, M&A finance, and experienced cohort discussions.',
      },
      {
        question: 'Can my employer sponsor the Executive MBA fee?',
        answer:
          'Yes! Amity Online provides GST/corporate sponsorship fee receipts and flexible EMI options.',
      },
    ],
  },
  {
    id: 'bba-mba',
    slug: 'bba-mba',
    courseLabel: 'BBA + MBA',
    levelLabel: 'Integrated Dual Degree',
    fullTitle: 'Integrated Dual Degree (Online BBA + MBA)',
    tagline:
      'Fast-track your undergraduate and postgraduate management journey in 4.5 years—saving 6 months of study time and significant tuition fees.',
    overview: [
      'Amity University Online BBA + MBA integrated pathway takes 10+2 graduates seamlessly from foundational business education straight through strategic MBA mastery.',
      'Eliminating duplicate entrance cycles and overlapping core coursework lets ambitious learners enter corporate leadership roles faster.',
    ],
    duration: '4.5 Years (9 Semesters)',
    credits: '210 Credits',
    weeklyCommitment: '12–15 Hours / Week',
    learningMode: '100% Online · Integrated Fast-Track',
    approvedBy: 'UGC-Entitled · Integrated Dual Degree',
    image: imageMap['bba-mba'],
    specializations: [
      'Marketing & Sales Strategy',
      'Finance & Global Accounting',
      'Human Resource Management',
      'Business Analytics & Digital Entrepreneurship',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Semesters 1–3: UG Management Core',
        credits: '63 Credits',
        subjects: [
          'Principles of Management & Economics',
          'Financial & Management Accounting',
          'Marketing Fundamentals & Business Laws',
          'Quantitative Techniques & Communication',
        ],
      },
      {
        semester: 2,
        title: 'Semesters 4–6: Corporate Functions & Internship',
        credits: '63 Credits',
        subjects: [
          'Corporate Finance & Taxation',
          'Operations, HR & Consumer Behavior',
          'Digital Marketing & E-Commerce',
          'Undergraduate Applied Project',
        ],
      },
      {
        semester: 3,
        title: 'Semesters 7–9: PG MBA Specialization & Capstone',
        credits: '84 Credits',
        subjects: [
          'Strategic Management & Global Trade',
          'MBA Specialization Core & Electives',
          'Business Research & Leadership Ethics',
          'Integrated Executive Capstone Dissertation',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹2,99,000',
      perSemesterFee: '₹33,222',
      annualFee: '₹66,444',
      monthlyEmi: '₹8,305 / month',
      emiNote: 'Save over ₹65,000 compared to enrolling separately in BBA + MBA',
      scholarshipNote: 'Early admission & 12th board merit waivers applicable.',
    },
    whoShouldEnroll: [
      '10+2 students committed to completing both BBA and MBA with a single admission.',
      'Young entrepreneurs gaining holistic commercial + executive leadership mastery.',
      'Families looking for substantial tuition savings and Zero-Cost EMI.',
    ],
    eligibility: {
      domestic: '10+2 pass from a recognized central or state board in any stream.',
      international: 'Equivalent Grade 12 secondary completion certificate.',
      documents: ['10th & 12th Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Management Trainee',
      'Product & Strategy Manager',
      'Corporate Finance Associate',
      'Brand & Growth Lead',
      'Operations Manager',
      'Business Founder',
    ],
    faqs: [
      {
        question: 'Do I earn both BBA and MBA degrees upon completion?',
        answer:
          'Yes! Graduates earn UGC-entitled BBA and MBA qualifications along this integrated fast-track pathway.',
      },
      {
        question: 'How much time and fee does the dual BBA + MBA save?',
        answer:
          'You save 6 full months compared to separate 3-yr + 2-yr degrees, along with ₹65,000+ in bundled tuition savings.',
      },
    ],
  },
  {
    id: 'bca-mca',
    slug: 'bca-mca',
    courseLabel: 'BCA + MCA',
    levelLabel: 'Integrated Dual Degree',
    fullTitle: 'Integrated Dual Degree (Online BCA + MCA)',
    tagline:
      'Accelerated 4.5-year full-stack software, AI, and cloud computing pathway from 10+2 to a Master’s in Computer Applications.',
    overview: [
      'Amity University Online BCA + MCA takes tech-passionate 10+2 students from foundational programming in C/Java/Python all the way through Cloud DevOps, Machine Learning, and Enterprise Systems Architecture.',
      'Seamless progression ensures continuous virtual lab immersion without break-year entrance hurdles.',
    ],
    duration: '4.5 Years (9 Semesters)',
    credits: '205 Credits',
    weeklyCommitment: '12–15 Hours / Week',
    learningMode: '100% Online · Virtual Coding Labs + Live Mentorship',
    approvedBy: 'UGC-Entitled · Integrated Tech Dual Degree',
    image: imageMap['bca-mca'],
    specializations: [
      'Artificial Intelligence & Machine Learning',
      'Cloud Computing & Cybersecurity',
      'Full-Stack Software Engineering',
      'Data Engineering & Analytics',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Semesters 1–3: Programming & CS Core',
        credits: '62 Credits',
        subjects: [
          'C, C++, Java & Python Programming',
          'Data Structures & Algorithms',
          'Relational Databases (SQL) & Computer Networks',
          'Web Technologies (HTML, CSS, JavaScript)',
        ],
      },
      {
        semester: 2,
        title: 'Semesters 4–6: Full-Stack & Cloud Foundations',
        credits: '62 Credits',
        subjects: [
          'Linux Systems & Software Engineering',
          'Cloud Computing & API Architecture',
          'Cybersecurity & Applied Data Analytics',
          'UG Software Portfolio Project',
        ],
      },
      {
        semester: 3,
        title: 'Semesters 7–9: PG MCA AI/Cloud & Major Capstone',
        credits: '81 Credits',
        subjects: [
          'Distributed Systems & Microservices',
          'Machine Learning, Deep Learning & Big Data',
          'DevSecOps & Enterprise Software Architecture',
          'Major Industry Engineering Capstone',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹2,65,000',
      perSemesterFee: '₹29,444',
      annualFee: '₹58,889',
      monthlyEmi: '₹7,361 / month',
      emiNote: 'Save over ₹55,000 compared to separate BCA + MCA admissions',
      scholarshipNote: 'Merit & STEM scholarships applicable.',
    },
    whoShouldEnroll: [
      '10+2 learners aiming for a seamless Master’s-level software engineering career.',
      'Aspiring AI engineers, cloud architects, and full-stack developers.',
      'Students seeking continuous project portfolios across 4.5 years.',
    ],
    eligibility: {
      domestic: '10+2 pass from any recognized central or state board.',
      international: 'Equivalent Grade 12 secondary completion certificate.',
      documents: ['10th & 12th Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Full-Stack Software Engineer',
      'Machine Learning Engineer',
      'Cloud Architect',
      'Cybersecurity Specialist',
      'Backend Tech Lead',
      'DevOps Engineer',
    ],
    faqs: [
      {
        question: 'Is this dual degree accepted by IT MNCs and global employers?',
        answer:
          'Yes! Both degrees are UGC-entitled and recognized across leading IT companies, startups, and government roles.',
      },
      {
        question: 'Do students work on real coding projects before graduating?',
        answer:
          'Yes, virtual sandboxes and GitHub-ready projects are graded across undergraduate and postgraduate terms.',
      },
    ],
  },
  {
    id: 'bcom-mba',
    slug: 'bcom-mba',
    courseLabel: 'B.Com + MBA',
    levelLabel: 'Integrated Dual Degree',
    fullTitle: 'Integrated Dual Degree (Online B.Com + MBA)',
    tagline:
      'Power-packed 4.5-year Commerce + Management dual degree uniting Financial Accounting, Taxation, FinTech, and MBA Strategy.',
    overview: [
      'Amity University Online B.Com + MBA equips Commerce-oriented 10+2 students with deep financial, audit, and tax mastery followed immediately by executive MBA leadership.',
      'Ideal for future CFOs, investment analysts, FinTech founders, and CA/ACCA learners looking for maximum long-term ROI.',
    ],
    duration: '4.5 Years (9 Semesters)',
    credits: '208 Credits',
    weeklyCommitment: '12–14 Hours / Week',
    learningMode: '100% Online · Live + Recorded',
    approvedBy: 'UGC-Entitled · Integrated Finance Dual Degree',
    image: imageMap['bcom-mba'],
    specializations: [
      'Corporate Finance & Investment Banking',
      'International Finance (ACCA Track)',
      'FinTech, Taxation & Auditing',
      'Business Analytics & Strategy',
    ],
    semesters: [
      {
        semester: 1,
        title: 'Semesters 1–3: Accounting, Tax & Economics',
        credits: '63 Credits',
        subjects: [
          'Financial & Corporate Accounting',
          'Mercantile Laws & Corporate Governance',
          'Cost Accounting & Direct Tax Framework',
          'Micro & Macroeconomics',
        ],
      },
      {
        semester: 2,
        title: 'Semesters 4–6: Auditing, IFRS & FinTech',
        credits: '63 Credits',
        subjects: [
          'Auditing, GST & Indirect Taxation',
          'International Financial Reporting (IFRS)',
          'Banking, Risk & Investment Management',
          'Commerce Research Term Project',
        ],
      },
      {
        semester: 3,
        title: 'Semesters 7–9: PG MBA Strategy & Finance Capstone',
        credits: '82 Credits',
        subjects: [
          'Strategic Management & Corporate Valuation',
          'MBA Finance / Analytics Specialization Electives',
          'Financial Modeling & Capital Markets',
          'Major Corporate Finance Dissertation',
        ],
      },
    ],
    feeDetails: {
      totalFee: '₹2,55,000',
      perSemesterFee: '₹28,333',
      annualFee: '₹56,667',
      monthlyEmi: '₹7,083 / month',
      emiNote: 'Save over ₹43,000 compared to enrolling separately in B.Com + MBA',
      scholarshipNote: 'Merit & CA/ACCA student concessions applicable.',
    },
    whoShouldEnroll: [
      '10+2 students targeting Big-4 advisory, banking, corporate finance, and CFO paths.',
      'CA/CS/ACCA aspirants combining professional credentials with a dual B.Com + MBA.',
      'Entrepreneurs scaling financial & strategic business acumen.',
    ],
    eligibility: {
      domestic: '10+2 pass in any stream from a recognized central or state board.',
      international: 'Equivalent Grade 12 secondary qualification.',
      documents: ['10th & 12th Marksheets', 'Government Photo ID', 'Digital Photo'],
    },
    careerRoles: [
      'Financial Controller',
      'Investment Banking Analyst',
      'Management Consultant',
      'Tax & Audit Manager',
      'FinTech Product Lead',
      'Corporate Strategy Manager',
    ],
    faqs: [
      {
        question: 'Can I pursue CA or ACCA alongside Online B.Com + MBA?',
        answer:
          'Yes! Weekend live classes and flexible online exams align smoothly with CA, CS, CMA, and ACCA study schedules.',
      },
    ],
  },
];

export const programDetailsBySlug: Record<string, ProgramDetailRecord> = Object.fromEntries(
  programDetailsList.map((item) => [item.slug, item])
);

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

export function getProgramDetailBySlug(slug?: string | null): ProgramDetailRecord | null {
  if (!slug) return null;
  const normalized = slug.toLowerCase().trim().replace(/\/+$/, '');
  const canonicalKey = SLUG_ALIASES[normalized] || normalized;
  return programDetailsBySlug[canonicalKey] || null;
}

export const VALID_PROGRAM_SLUGS = programDetailsList.map((p) => p.slug);
