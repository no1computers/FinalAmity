import imgMbaMgmt from '../assets/images/program_mba_mgmt_1795786900213.jpg';
import imgTechIt from '../assets/images/program_tech_it_1795786900543.jpg';
import imgCommerceArts from '../assets/images/program_commerce_arts_1795786901429.jpg';
import imgBcomFinance from '../assets/images/program_bcom_finance_1795793079901.jpg';
import imgArtsBook from '../assets/images/program_arts_book_1795793078451.jpg';
import imgMscDataScience from '../assets/images/program_msc_datascience_1795793079743.jpg';
import heroStudent from '../assets/images/hero_student_woman_1791435138861.jpg';
import amityCampus from '../assets/images/amity_campus_aerial_1791435155722.jpg';

export interface FormCourseOption {
  id: string;
  label: string;
}

export interface FormCountryOption {
  id: string;
  name: string;
  code: string;
  flag: string;
}

export interface AccreditationItem {
  id: string;
  shortCode: 'QS' | 'THE' | 'AICTE' | 'WASC' | 'WES' | 'NIRF' | 'QAA';
  title: string;
}

export interface ProgramItem {
  id: string;
  course: string;
  duration: string;
  fees: string;
  approvedBy: string;
  image: string;
}

export interface WhyPursueItem {
  id: string;
  iconName: 'career' | 'internship' | 'certification' | 'besocial';
  title: string;
  description: string;
}

export interface HiringPartnerItem {
  id: string;
  name: string;
  accent: string;
}

export interface AdmissionStepItem {
  id: string;
  title: string;
  description: string;
}

export const formCourses: FormCourseOption[] = [
  { id: 'mba', label: 'MBA' },
  { id: 'bba', label: 'BBA' },
  { id: 'mca', label: 'MCA' },
  { id: 'bca', label: 'BCA' },
  { id: 'bcom', label: 'B.COM' },
  { id: 'mcom', label: 'M.COM' },
  { id: 'ba', label: 'BA' },
  { id: 'ma', label: 'MA' },
  { id: 'msc', label: 'M.SC' },
  { id: 'mba-exec', label: 'MBA Executive' },
  { id: 'bba-mba', label: 'BBA + MBA' },
  { id: 'bca-mca', label: 'BCA + MCA' },
  { id: 'bcom-mba', label: 'B.Com + MBA' },
];

export const formCountries: FormCountryOption[] = [
  { id: '101', name: 'India', code: '91', flag: '🇮🇳' },
  { id: '231', name: 'United States', code: '1', flag: '🇺🇸' },
  { id: '229', name: 'United Arab Emirates', code: '971', flag: '🇦🇪' },
  { id: '230', name: 'United Kingdom', code: '44', flag: '🇬🇧' },
  { id: '196', name: 'Singapore', code: '65', flag: '🇸🇬' },
  { id: '13', name: 'Australia', code: '61', flag: '🇦🇺' },
  { id: '38', name: 'Canada', code: '1', flag: '🇨🇦' },
  { id: '188', name: 'Saudi Arabia', code: '966', flag: '🇸🇦' },
  { id: '153', name: 'Nepal', code: '977', flag: '🇳🇵' },
  { id: '18', name: 'Bangladesh', code: '880', flag: '🇧🇩' },
];

export const indianStates: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi NCR',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Chandigarh',
  'Puducherry',
];

export const accreditationList: AccreditationItem[] = [
  {
    id: 'qs',
    shortCode: 'QS',
    title: 'Ranked Top 10 in Asia Pacific by QS Online MBA Rankings',
  },
  {
    id: 'the',
    shortCode: 'THE',
    title: 'Ranked Globally by Times Higher Education Online Learning Rankings',
  },
  {
    id: 'aicte',
    shortCode: 'AICTE',
    title: 'UGC-Entitled & AICTE Approved Online Degree Programs',
  },
  {
    id: 'wasc',
    shortCode: 'WASC',
    title: 'Accredited by WASC (Western Association of Schools and Colleges, USA)',
  },
  {
    id: 'wes',
    shortCode: 'WES',
    title: 'Recognized by WES (World Education Services) for Global Mobility',
  },
  {
    id: 'nirf',
    shortCode: 'NIRF',
    title: 'Ranked Among Top Universities in India by NIRF Ministry of Education',
  },
  {
    id: 'qaa',
    shortCode: 'QAA',
    title: 'Accredited by QAA (Quality Assurance Agency for Higher Education, UK)',
  },
];

export const programsList: ProgramItem[] = [
  {
    id: 'mba',
    course: 'MBA',
    duration: '2 Years (4 Semesters)',
    fees: '₹1,99,000 Total · ₹8,292/mo EMI',
    approvedBy: 'UGC-Entitled · WES & AICTE Approved',
    image: imgMbaMgmt,
  },
  {
    id: 'bba',
    course: 'BBA',
    duration: '3 Years (6 Semesters)',
    fees: '₹1,65,000 Total · ₹6,875/mo EMI',
    approvedBy: 'UGC-Entitled · WES Recognized',
    image: heroStudent,
  },
  {
    id: 'mca',
    course: 'MCA',
    duration: '2 Years (4 Semesters)',
    fees: '₹1,70,000 Total · ₹7,083/mo EMI',
    approvedBy: 'UGC-Entitled · AICTE Approved',
    image: imgTechIt,
  },
  {
    id: 'bca',
    course: 'BCA',
    duration: '3 Years (6 Semesters)',
    fees: '₹1,50,000 Total · ₹6,250/mo EMI',
    approvedBy: 'UGC-Entitled · Global Industry Tracks',
    image: imgCommerceArts,
  },
  {
    id: 'bcom',
    course: 'B.COM',
    duration: '3 Years (6 Semesters)',
    fees: '₹99,000 Total · ₹4,125/mo EMI',
    approvedBy: 'UGC-Entitled · ACCA Specialization Option',
    image: imgBcomFinance,
  },
  {
    id: 'mcom',
    course: 'M.COM',
    duration: '2 Years (4 Semesters)',
    fees: '₹1,20,000 Total · ₹5,000/mo EMI',
    approvedBy: 'UGC-Entitled · FinTech & Finance Focus',
    image: amityCampus,
  },
  {
    id: 'ba',
    course: 'BA',
    duration: '3 Years (6 Semesters)',
    fees: '₹99,000 Total · ₹4,125/mo EMI',
    approvedBy: 'UGC-Entitled · Multidisciplinary Choice',
    image: imgArtsBook,
  },
  {
    id: 'msc',
    course: 'M.SC',
    duration: '2 Years (4 Semesters)',
    fees: '₹2,50,000 Total · ₹10,417/mo EMI',
    approvedBy: 'UGC-Entitled · Data Science Specialization',
    image: imgMscDataScience,
  },
  {
    id: 'ma',
    course: 'MA',
    duration: '2 Years (4 Semesters)',
    fees: '₹1,10,000 Total · ₹4,583/mo EMI',
    approvedBy: 'UGC-Entitled · Journalism & Public Policy',
    image: imgArtsBook,
  },
  {
    id: 'mba-exec',
    course: 'MBA Executive',
    duration: '2 Years (4 Semesters)',
    fees: '₹2,25,000 Total · ₹9,375/mo EMI',
    approvedBy: 'UGC-Entitled · Working Professionals Track',
    image: imgMbaMgmt,
  },
  {
    id: 'bba-mba',
    course: 'BBA + MBA',
    duration: '4.5 Years (9 Semesters)',
    fees: '₹2,99,000 Total · ₹8,305/mo EMI',
    approvedBy: 'UGC-Entitled · Integrated Dual Degree',
    image: heroStudent,
  },
  {
    id: 'bca-mca',
    course: 'BCA + MCA',
    duration: '4.5 Years (9 Semesters)',
    fees: '₹2,65,000 Total · ₹7,361/mo EMI',
    approvedBy: 'UGC-Entitled · Integrated Tech Dual Degree',
    image: imgTechIt,
  },
  {
    id: 'bcom-mba',
    course: 'B.Com + MBA',
    duration: '4.5 Years (9 Semesters)',
    fees: '₹2,55,000 Total · ₹7,083/mo EMI',
    approvedBy: 'UGC-Entitled · Integrated Finance Dual Degree',
    image: imgBcomFinance,
  },
];

export const whyPursueList: WhyPursueItem[] = [
  {
    id: 'career',
    iconName: 'career',
    title: 'AI-Powered Career Assistance',
    description:
      'Discover tailored career opportunities, build industry-ready resumes, and practice AI-assisted mock interviews to stand out with top recruiters.',
  },
  {
    id: 'internship',
    iconName: 'internship',
    title: 'Industry Projects & Placements',
    description:
      'Gain hands-on practical exposure with real-world capstone projects, virtual job fairs, and placement support across 450+ corporate hiring partners.',
  },
  {
    id: 'certification',
    iconName: 'certification',
    title: 'Skill-Integrated Certifications',
    description:
      'Learn from global faculty through live weekend lectures, recorded sessions, and industry-recognized certifications embedded into your degree.',
  },
  {
    id: 'besocial',
    iconName: 'besocial',
    title: 'beSocial Student Community',
    description:
      'Connect with peers, mentors, and global alumni across 150+ countries through collaborative campus events, clubs, and peer discussion forums.',
  },
];

export const certificateData = {
  title: 'Online Amity University Sample Certificate',
  subtitle:
    'Earn a UGC-entitled degree carrying the same academic recognition, rigor, and global value as an on-campus Amity University degree.',
};

export const hiringPartners: HiringPartnerItem[] = [
  { id: 'infosys', name: 'Infosys', accent: '#007cc3' },
  { id: 'gail', name: 'GAIL (India)', accent: '#eab308' },
  { id: 'cognizant', name: 'Cognizant', accent: '#0033a0' },
  { id: 'kpmg', name: 'KPMG', accent: '#00338d' },
  { id: 'delhivery', name: 'Delhivery', accent: '#ef4444' },
  { id: 'flipkart', name: 'Flipkart', accent: '#2874f0' },
  { id: 'mahindra', name: 'Mahindra Group', accent: '#dc2626' },
  { id: 'iffco', name: 'IFFCO-TOKIO', accent: '#15803d' },
  { id: 'tseries', name: 'T-Series', accent: '#dc2626' },
  { id: 'cardekho', name: 'CarDekho', accent: '#ea580c' },
  { id: 'tatasteel', name: 'Tata Steel', accent: '#1d4ed8' },
  { id: 'hcltech', name: 'HCLTech', accent: '#4338ca' },
];

export const admissionSteps: AdmissionStepItem[] = [
  {
    id: 'step-1',
    title: 'Select Your Program',
    description: 'Explore UGC-entitled UG & PG online degrees tailored to your career goals.',
  },
  {
    id: 'step-2',
    title: 'Complete Application',
    description: 'Fill out the online admission form with your academic and personal details.',
  },
  {
    id: 'step-3',
    title: 'Upload Documents & Pay Fee',
    description: 'Submit digital documents securely and choose semester fee or Zero-Cost EMI.',
  },
  {
    id: 'step-4',
    title: 'Start Learning Online',
    description: 'Receive your LMS login credentials and join live interactive sessions.',
  },
];
