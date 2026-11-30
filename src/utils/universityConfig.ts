import { formCourses } from '../data/amityLandingData';
import { AMITY_WHATSAPP_NUMBER } from './whatsapp';

export const UNIVERSITY_BRAND = {
  websiteId: 'amity' as const,
  shortName: 'Amity',
  universityName: 'Amity University Online',
  tagline: 'UGC-Entitled Online Degrees & Admissions Portal',
  logoUrl: '/assets/aistudio/image_d37280ba.png',
  primaryColor: '#13294b',
  primaryDark: '#0d1d36',
  secondaryColor: '#1a315b',
  accentColor: '#feca21',
  whatsappNumber: AMITY_WHATSAPP_NUMBER,
  supportPhoneDisplay: '+91 6388603391',
  courses: formCourses,
};
