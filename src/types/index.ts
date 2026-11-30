export interface ProgramData {
  id: string;
  name: string;
  degreeName: string;
  tagline: string;
  duration: string;
  semestersCount: number;
  learningMode: string;
  overviewDescription: string;
  eligibility: string[];
  semesters: {
    number: number;
    title: string;
    description: string;
    subjects: string[];
    credits: number;
  }[];
  specializations: string[];
  fees: {
    total: string;
    semester: string;
    emi: string;
  };
}

export interface LeadFormData {
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  city: string;
  program: string;
  agreedToTerms: boolean;
}

export interface FacultyMember {
  id: string;
  name: string;
  title: string;
  experience: string;
  education: string;
  imageUrl?: string;
  avatarColor: string;
  bio: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  program: string;
  batch: string;
  quote: string;
  fullReview: string;
  rating: number;
  avatarUrl?: string;
}

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
}
