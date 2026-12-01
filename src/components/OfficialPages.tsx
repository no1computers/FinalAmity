import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Cpu,
  FileCheck2,
  Globe2,
  GraduationCap,
  HeartHandshake,
  IndianRupee,
  Mail,
  MapPin,
  Medal,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import amityCampusImg from '../assets/images/amity_campus_aerial_1791435155722.jpg';
import heroBannerImg from '../assets/images/hero_amity_banner_1_1795786899126.jpg';
import imgNextGen from '../assets/images/career_next_gen.jpg';
import imgCoaching from '../assets/images/career_coaching.jpg';
import { accreditationList } from '../data/amityLandingData';
import { programDetailsList } from '../data/programDetailsData';
import { AMITY_WHATSAPP_NUMBER, buildAmityWhatsAppUrl } from '../utils/whatsapp';
import { BlogLeadContext } from './ApplyModal';
import { Footer } from './Footer';
import { GlobalAdmissionForm } from './GlobalAdmissionForm';
import { GlobalCareerImpact } from './GlobalCareerImpact';
import { GlobalPresenceSection } from './GlobalPresenceSection';
import { Header } from './Header';
import { LearnersWorkAt } from './LearnersWorkAt';
import { ProgramTab } from './ProgramsSection';
import { SampleCertificateSection } from './SampleCertificateSection';
import { WhatsAppIcon } from './WhatsAppIcon';

export type OfficialPageKey =
  | 'career-services'
  | 'scholarships'
  | 'about-us'
  | 'contact-us';

interface OfficialPagesProps {
  page: OfficialPageKey;
  onNavigate: (to: string) => void;
  onOpenModal: (
    courseName?: string,
    eventType?: 'apply' | 'whatsappModal',
    ctx?: BlogLeadContext
  ) => void;
  onSelectProgramTab: (tab: ProgramTab) => void;
}

const PageBreadcrumb: React.FC<{
  currentLabel: string;
  onNavigate: (to: string) => void;
}> = ({ currentLabel, onNavigate }) => (
  <nav
    aria-label="Breadcrumb"
    className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300 mb-4"
  >
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault();
        onNavigate('/');
      }}
      className="hover:text-white transition-colors inline-flex items-center gap-1"
    >
      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Home</span>
    </a>
    <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
    <span className="text-[#feca21] font-semibold">{currentLabel}</span>
  </nav>
);

const CareerServicesPage: React.FC<Omit<OfficialPagesProps, 'page'>> = ({
  onNavigate,
  onOpenModal,
}) => {
  const careerTools = [
    {
      icon: Sparkles,
      title: 'AI Resume & CV Builder',
      desc: 'Create ATS-ready resumes calibrated for hiring manager screening across management, tech, and finance roles.',
    },
    {
      icon: Cpu,
      title: 'AI Mock Interview Drills',
      desc: 'Practice behavioral and technical interview rounds with instant structured feedback on clarity, tone, and structure.',
    },
    {
      icon: Compass,
      title: 'Personalized Job Mapping',
      desc: 'Match your academic electives and strengths directly to relevant openings from 1,00,000+ curated vacancies.',
    },
    {
      icon: Users,
      title: '1-on-1 Certified Career Coaching',
      desc: 'Work directly with seasoned industry mentors on LinkedIn optimization, transition planning, and salary negotiation.',
    },
    {
      icon: Building2,
      title: 'Virtual Placement Drives & Job Fairs',
      desc: 'Participate in online hiring fairs connecting Amity Online learners directly with recruiters from 600+ hiring partners.',
    },
    {
      icon: TrendingUp,
      title: 'Coding & Aptitude Assessments',
      desc: 'Benchmark quantitative, analytical, and programming readiness through timed mock tests and skill badges.',
    },
  ];

  const milestones = [
    {
      step: 'Phase 01',
      title: 'Profile Assessment & Skill Mapping',
      detail:
        'Map current experience against target roles during your initial semesters with career coach diagnostics.',
    },
    {
      step: 'Phase 02',
      title: 'Portfolio, Projects & Mock Interviews',
      detail:
        'Build verified industry capstone projects, refine your LinkedIn profile, and clear AI mock interviews.',
    },
    {
      step: 'Phase 03',
      title: 'Recruiter Connects & Placement Drives',
      detail:
        'Apply to curated openings and virtual job fairs across 600+ hiring partners in India and overseas.',
    },
  ];

  return (
    <>
      {/* Hero Split */}
      <section className="bg-gradient-to-br from-[#0e213f] via-[#13294b] to-[#1b3a6d] text-white py-10 lg:py-14">
        <div className="site-container">
          <PageBreadcrumb currentLabel="Career Services" onNavigate={onNavigate} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#feca21]">
                Placement &amp; Career Acceleration Ecosystem
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15]">
                Next-Gen Career Services &amp; Placement Assistance
              </h1>
              <p className="text-sm sm:text-base lg:text-[17px] text-slate-200 leading-relaxed max-w-2xl">
                Every Amity University Online degree comes backed with dedicated placement support,
                AI-powered career discovery tools, 1-on-1 coaching, and virtual recruitment drives.
              </p>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-3 border-t border-white/15">
                <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                  <p className="text-lg sm:text-2xl font-bold text-[#feca21] tabular-nums">600+</p>
                  <p className="text-xs text-slate-200 mt-0.5">Hiring Partners</p>
                </div>
                <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                  <p className="text-lg sm:text-2xl font-bold text-[#feca21] tabular-nums">
                    1,00,000+
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5">Job Opportunities</p>
                </div>
                <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                  <p className="text-lg sm:text-2xl font-bold text-[#feca21] tabular-nums">100%</p>
                  <p className="text-xs text-slate-200 mt-0.5">Placement Support</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenModal('MBA', 'apply', {
                      sourceType: 'admission_page',
                      formName: 'Career Services Apply Now',
                    })
                  }
                  className="btn-secondary h-11 px-6 rounded-lg font-bold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="/programs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/programs');
                  }}
                  className="h-11 px-5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>Explore Degree Programs</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl p-5 sm:p-6">
                <div className="mb-3.5 pb-3 border-b border-gray-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1a315b]">
                    Free Career Roadmap Session
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-[#13294b] mt-0.5">
                    Talk to a Career Counsellor
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pick the right degree &amp; specialization aligned with your placement goals.
                  </p>
                </div>
                <GlobalAdmissionForm
                  mode="modal"
                  defaultCourse="MBA"
                  submitLabel="Get Career Counselling"
                  source="admission_page"
                  sourceType="admission_page"
                  formName="Career Services Hero Counselling Form"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Career Tools Grid */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="site-container">
          <div className="max-w-2xl mb-9">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b] mb-1">
              Career Readiness Suite
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b] tracking-tight">
              Tools &amp; Services That Prepare You For Top Recruiters
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {careerTools.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-xl border border-gray-200 bg-slate-50/60 p-6 space-y-2.5 hover:border-[#1a315b]/35 transition-colors"
              >
                <div className="w-11 h-11 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-2xs">
                  <Icon className="w-5 h-5 text-[#1a315b]" aria-hidden="true" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">{title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Coaching & 3-Phase Placement Roadmap */}
      <section className="py-12 lg:py-16 bg-slate-50 border-y border-gray-200">
        <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl overflow-hidden border border-gray-200 aspect-[4/5] shadow-xs">
              <img
                src={imgNextGen}
                alt="Amity Online AI career preparation portal"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl overflow-hidden border border-gray-200 aspect-[4/5] mt-6 shadow-xs">
              <img
                src={imgCoaching}
                alt="1-on-1 career coaching session"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b] mb-1">
                How Placement Support Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b]">
                From Classroom Learning to Offer Letter
              </h2>
            </div>

            <div className="space-y-4">
              {milestones.map((m) => (
                <div
                  key={m.step}
                  className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4"
                >
                  <span className="px-2.5 py-1 rounded bg-[#13294b] text-[#feca21] text-xs font-bold shrink-0">
                    {m.step}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {m.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LearnersWorkAt />
      <GlobalCareerImpact
        onOpenModal={() =>
          onOpenModal('MBA', 'apply', {
            sourceType: 'admission_page',
            formName: 'Career Services Page Bottom CTA',
          })
        }
      />
    </>
  );
};

const ScholarshipsPage: React.FC<Omit<OfficialPagesProps, 'page'>> = ({
  onNavigate,
  onOpenModal,
}) => {
  const [selectedSlug, setSelectedSlug] = useState('mba');
  const [selectedWaiverPct, setSelectedWaiverPct] = useState(20);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const selectedProgram =
    programDetailsList.find((p) => p.slug === selectedSlug) || programDetailsList[0];

  const parseFeeNumber = (feeStr: string) =>
    Number(feeStr.replace(/[^0-9]/g, '')) || 199000;

  const baseFee = parseFeeNumber(selectedProgram.feeDetails.totalFee);
  const discountedFee = Math.round(baseFee * (1 - selectedWaiverPct / 100));
  const savings = baseFee - discountedFee;
  const estEmi = Math.round(discountedFee / 24);

  const scholarshipCategories = [
    {
      icon: Award,
      badge: 'Up to 20% Fee Waiver',
      title: 'Merit-Based Academic Scholarship',
      eligibility:
        'Awarded to high-achieving applicants with 85%+ aggregate marks in qualifying 10+2 or Bachelor’s examinations.',
    },
    {
      icon: ShieldCheck,
      badge: 'Up to 20% Concession',
      title: 'Defense & Armed Forces Scholarship',
      eligibility:
        'Dedicated tuition support for serving/retired Army, Navy, Air Force, Paramilitary personnel, and their dependents.',
    },
    {
      icon: Medal,
      badge: 'CHAMPS Sports Aid',
      title: 'Sports Excellence Scholarship',
      eligibility:
        'Supports recognized State, National, and International sportspersons balancing competitive sports with higher education.',
    },
    {
      icon: HeartHandshake,
      badge: 'Special Accessibility Aid',
      title: 'Divyaang Learner Scholarship',
      eligibility:
        'Financial tuition concessions for differently-abled students pursuing UGC-entitled undergraduate or postgraduate degrees.',
    },
    {
      icon: Users,
      badge: 'Alumni & Sibling Benefit',
      title: 'Amity Alumni & Family Fee Waiver',
      eligibility:
        'Special fee benefits for existing Amity University alumni, siblings, or immediate family members enrolling online.',
    },
  ];

  const scholarshipFaqs = [
    {
      q: 'How do I apply for an Amity Online scholarship?',
      a: 'Submit the enquiry form on this page or speak with an admission advisor. After submitting qualifying marksheets or service certificates, verified scholarship approval is applied to your fee invoice.',
    },
    {
      q: 'Can I combine scholarships with Zero-Cost EMI?',
      a: 'Yes! Once your eligible scholarship concession is applied to the program fee, the remaining net payable tuition can be split into Zero-Cost monthly EMI installments.',
    },
    {
      q: 'Is there any extra fee to check scholarship eligibility?',
      a: 'No, scholarship verification and eligibility evaluation through our official admissions desk is completely free.',
    },
  ];

  return (
    <>
      {/* Hero Split */}
      <section className="bg-gradient-to-br from-[#0e213f] via-[#13294b] to-[#1a3663] text-white py-10 lg:py-14">
        <div className="site-container">
          <PageBreadcrumb currentLabel="Scholarships & Financial Aid" onNavigate={onNavigate} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#feca21]">
                Accessible Global Education
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15]">
                Amity Online Scholarships &amp; Zero-Cost EMI Support
              </h1>
              <p className="text-sm sm:text-base lg:text-[17px] text-slate-200 leading-relaxed max-w-2xl">
                Quality higher education shouldn’t pause for financial barriers. Explore merit,
                defense, sports, alumni, and Divyaang tuition waivers alongside flexible Zero-Cost
                EMI plans.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/15">
                <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                  <p className="text-lg sm:text-2xl font-bold text-[#feca21] tabular-nums">
                    Up to 20%
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5">Merit &amp; Defense Waivers</p>
                </div>
                <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                  <p className="text-lg sm:text-2xl font-bold text-[#feca21] tabular-nums">0%</p>
                  <p className="text-xs text-slate-200 mt-0.5">Interest on Monthly EMI</p>
                </div>
                <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                  <p className="text-lg sm:text-2xl font-bold text-[#feca21]">Fast Track</p>
                  <p className="text-xs text-slate-200 mt-0.5">Digital Document Review</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl p-5 sm:p-6">
                <div className="mb-3.5 pb-3 border-b border-gray-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1a315b]">
                    Free Eligibility Assessment
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-[#13294b] mt-0.5">
                    Check Your Scholarship Waiver
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Get exact post-scholarship fee &amp; EMI quote for your chosen degree.
                  </p>
                </div>
                <GlobalAdmissionForm
                  mode="modal"
                  defaultCourse={selectedProgram.courseLabel}
                  submitLabel="Check Scholarship Eligibility"
                  source="admission_page"
                  sourceType="admission_page"
                  formName="Scholarships Hero Eligibility Form"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Fee & Scholarship Calculator */}
      <section className="py-12 lg:py-16 bg-slate-50 border-b border-gray-200">
        <div className="site-container">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b]">
                  Interactive Estimator
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#13294b] mt-0.5">
                  Calculate Post-Scholarship Program Fee &amp; Monthly EMI
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Select Degree Program
                  </label>
                  <select
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="w-full h-11 rounded-lg border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:border-[#13294b]"
                  >
                    {programDetailsList.map((prog) => (
                      <option key={prog.slug} value={prog.slug}>
                        {prog.courseLabel} ({prog.feeDetails.totalFee})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Scholarship Category
                  </label>
                  <select
                    value={selectedWaiverPct}
                    onChange={(e) => setSelectedWaiverPct(Number(e.target.value))}
                    className="w-full h-11 rounded-lg border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:border-[#13294b]"
                  >
                    <option value={20}>Merit / Defense Scholarship (20% Off)</option>
                    <option value={15}>Alumni / Family Concession (15% Off)</option>
                    <option value={10}>Early Admission Concession (10% Off)</option>
                    <option value={0}>Standard Fee (0% Off · Zero-Cost EMI)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#13294b] text-white rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-300 border-b border-white/15 pb-3">
                <span>Standard Total Fee</span>
                <span className="line-through tabular-nums">
                  ₹{baseFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-200">Estimated Net Fee</span>
                <span className="text-2xl sm:text-3xl font-bold text-[#feca21] tabular-nums">
                  ₹{discountedFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-emerald-300">
                <span>Estimated Savings</span>
                <span className="font-semibold tabular-nums">
                  ₹{savings.toLocaleString('en-IN')} saved
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-200 pt-2 border-t border-white/15">
                <span>Est. 24-Month Zero-Cost EMI</span>
                <span className="font-bold text-white tabular-nums">
                  ₹{estEmi.toLocaleString('en-IN')} / mo
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenModal(selectedProgram.courseLabel, 'apply', {
                    sourceType: 'admission_page',
                    formName: `Scholarship Calculator (${selectedWaiverPct}% Waiver)`,
                  })
                }
                className="w-full h-11 rounded-lg btn-secondary font-bold text-sm"
              >
                Apply With Scholarship
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Scholarship Cards */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="site-container">
          <div className="max-w-2xl mb-9">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b] mb-1">
              Scholarship Categories
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b]">
              Financial Aid Programs Offered
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {scholarshipCategories.map(({ icon: Icon, badge, title, eligibility }) => (
              <div
                key={title}
                className="rounded-xl border border-gray-200 p-6 flex flex-col justify-between gap-4 bg-white shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[#13294b]/10 text-[#13294b] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold text-[#13294b] bg-[#feca21]/30 px-2.5 py-1 rounded">
                      {badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{eligibility}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenModal('MBA', 'apply', {
                      sourceType: 'admission_page',
                      formName: `${title} Enquiry`,
                    })
                  }
                  className="text-left text-xs sm:text-sm font-semibold text-[#1a315b] hover:underline cursor-pointer"
                >
                  Apply for {title} &rarr;
                </button>
              </div>
            ))}
          </div>

          {/* Scholarship FAQs */}
          <div className="mt-12 bg-slate-50 rounded-2xl border border-gray-200 p-6 sm:p-8">
            <h3 className="text-xl font-bold text-[#13294b] mb-4">
              Scholarship &amp; EMI Frequently Asked Questions
            </h3>
            <div className="divide-y divide-gray-200">
              {scholarshipFaqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-3.5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-[#13294b] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

const AboutUsPage: React.FC<Omit<OfficialPagesProps, 'page'>> = ({
  onNavigate,
  onOpenModal,
}) => {
  const pillars = [
    {
      icon: GraduationCap,
      title: 'UGC-Entitled & Globally Ranked',
      desc: 'First university in India to receive UGC approval for full online degree programs alongside QS Asia-Pacific Top 10 & WASC accreditations.',
    },
    {
      icon: Globe2,
      title: '250,000+ Learners in 150+ Countries',
      desc: 'Connect with diverse working professionals, entrepreneurs, and international peers across Amity’s global learning community.',
    },
    {
      icon: Cpu,
      title: 'AI-Powered Learning (Prof. AMI & LMS)',
      desc: '24/7 AI academic assistant, live weekend masterclasses, downloadable e-books, and remotely proctored online exams.',
    },
    {
      icon: Briefcase,
      title: 'Built for Working Professionals & Students',
      desc: 'Zero career interruption with flexible digital delivery, dedicated academic advisors, and transparent Zero-Cost EMI fees.',
    },
  ];

  return (
    <>
      <section className="bg-gradient-to-br from-[#0e213f] via-[#13294b] to-[#1a3663] text-white py-10 lg:py-14">
        <div className="site-container">
          <PageBreadcrumb currentLabel="About Amity University Online" onNavigate={onNavigate} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#feca21]">
                30+ Years of Academic Excellence
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15]">
                India&apos;s Leading Digital Campus for Global Learners
              </h1>
              <p className="text-sm sm:text-base lg:text-[17px] text-slate-200 leading-relaxed max-w-2xl">
                Backed by the Amity Education Group legacy across London, New York, Singapore,
                Dubai, Mauritius, and Noida, Amity University Online brings world-class degree
                education straight to your screen.
              </p>

              <div className="rounded-xl overflow-hidden border border-white/15 aspect-[16/8] bg-slate-900">
                <img
                  src={amityCampusImg}
                  alt="Amity University Aerial Campus View"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl p-5 sm:p-6">
                <div className="mb-3.5 pb-3 border-b border-gray-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1a315b]">
                    Official Admissions Desk
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-[#13294b] mt-0.5">
                    Request University Prospectus
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Get program brochure, accreditation guide &amp; admission support.
                  </p>
                </div>
                <GlobalAdmissionForm
                  mode="modal"
                  defaultCourse="MBA"
                  submitLabel="Request Prospectus & Callback"
                  source="admission_page"
                  sourceType="admission_page"
                  formName="About Us Hero Enquiry Form"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-white">
        <div className="site-container space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pillars.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-xl border border-gray-200 bg-slate-50/70 p-6 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-lg bg-[#13294b] text-[#feca21] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-gray-200 p-6 sm:p-8 bg-white shadow-xs">
            <h2 className="text-xl sm:text-2xl font-bold text-[#13294b] mb-5">
              National &amp; International Accreditations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {accreditationList.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-slate-50 border border-gray-200 flex items-start gap-3"
                >
                  <span className="px-2.5 py-1 rounded bg-[#13294b] text-[#feca21] text-xs font-extrabold shrink-0">
                    {item.shortCode}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-snug">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <GlobalPresenceSection />
      <SampleCertificateSection
        onApplyNow={() =>
          onOpenModal('MBA', 'apply', {
            sourceType: 'admission_page',
            formName: 'About Us Certificate Apply Now',
          })
        }
      />
    </>
  );
};

const ContactUsPage: React.FC<Omit<OfficialPagesProps, 'page'>> = ({
  onNavigate,
}) => {
  return (
    <>
      <section className="bg-gradient-to-br from-[#0e213f] via-[#13294b] to-[#1a3663] text-white py-10 lg:py-14">
        <div className="site-container">
          <PageBreadcrumb currentLabel="Contact Us" onNavigate={onNavigate} />
          <div className="max-w-3xl space-y-3">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#feca21]">
              Admissions &amp; Learner Support
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15]">
              Connect With Amity University Online
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Have questions about program eligibility, Zero-Cost EMI, scholarship concessions, or
              the admission timeline? Reach our advisors by phone, WhatsApp, or callback form.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-slate-50">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Contact Details */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs space-y-4">
                <h2 className="text-xl font-bold text-[#13294b]">Direct Helpline &amp; Campus</h2>

                <div className="flex items-start gap-3.5 pt-2">
                  <div className="w-10 h-10 rounded-lg bg-[#13294b]/10 text-[#13294b] flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Admissions Helpline
                    </p>
                    <a
                      href={`tel:+${AMITY_WHATSAPP_NUMBER}`}
                      className="text-base font-bold text-[#13294b] hover:underline tabular-nums"
                    >
                      +91 6388603391
                    </a>
                    <p className="text-xs text-slate-500 mt-0.5">Mon–Sun · 9:00 AM to 8:00 PM IST</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-3 border-t border-gray-100">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <WhatsAppIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Instant WhatsApp Counselling
                    </p>
                    <a
                      href={buildAmityWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Start WhatsApp Chat &rarr;</span>
                    </a>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Receive fee sheets &amp; brochures directly on WhatsApp
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-3 border-t border-gray-100">
                  <div className="w-10 h-10 rounded-lg bg-[#13294b]/10 text-[#13294b] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Student &amp; Admission Support
                    </p>
                    <p className="text-sm font-semibold text-slate-800">
                      admissions@amityonlineadmission.com
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-3 border-t border-gray-100">
                  <div className="w-10 h-10 rounded-lg bg-[#13294b]/10 text-[#13294b] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      University Campus
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Amity University Campus, Sector-125, Noida, Uttar Pradesh — 201313, India
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-2xs aspect-[16/9] bg-slate-200">
                <img
                  src={heroBannerImg}
                  alt="Amity University Online Academic Support"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Callback Form saving straight to Supabase leads */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 shadow-md p-6 sm:p-8">
              <div className="mb-4 pb-3 border-b border-gray-100">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b]">
                  Official Enquiry &amp; Callback Form
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#13294b] mt-0.5">
                  Send Us Your Admission Query
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Fill out your details below and an academic advisor will contact you with fee,
                  EMI, and document checklist details.
                </p>
              </div>

              <GlobalAdmissionForm
                mode="modal"
                defaultCourse="MBA"
                submitLabel="Submit Enquiry & Request Callback"
                source="admission_page"
                sourceType="admission_page"
                formName="Contact Us Enquiry Form"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const OfficialPages: React.FC<OfficialPagesProps> = ({
  page,
  onNavigate,
  onOpenModal,
  onSelectProgramTab,
}) => {
  const handleHeaderProgramTab = (tab: ProgramTab) => {
    onSelectProgramTab(tab);
    onNavigate('/');
  };

  const modalCourseContext: BlogLeadContext = {
    sourceType: 'admission_page',
    formName: `${page} Modal Apply Now`,
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Header
        onOpenModal={(course, ev) => onOpenModal(course, ev, modalCourseContext)}
        onSelectProgramTab={handleHeaderProgramTab}
        onNavigate={onNavigate}
      />

      <main className="flex-1">
        {page === 'career-services' && (
          <CareerServicesPage
            onNavigate={onNavigate}
            onOpenModal={onOpenModal}
            onSelectProgramTab={onSelectProgramTab}
          />
        )}
        {page === 'scholarships' && (
          <ScholarshipsPage
            onNavigate={onNavigate}
            onOpenModal={onOpenModal}
            onSelectProgramTab={onSelectProgramTab}
          />
        )}
        {page === 'about-us' && (
          <AboutUsPage
            onNavigate={onNavigate}
            onOpenModal={onOpenModal}
            onSelectProgramTab={onSelectProgramTab}
          />
        )}
        {page === 'contact-us' && (
          <ContactUsPage
            onNavigate={onNavigate}
            onOpenModal={onOpenModal}
            onSelectProgramTab={onSelectProgramTab}
          />
        )}

        {/* Quick Links Footer CTA Strip */}
        <section className="py-8 bg-[#13294b] text-white">
          <div className="site-container flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <IndianRupee className="w-6 h-6 text-[#feca21] shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-base sm:text-lg">
                  Ready to Enroll in a UGC-Entitled Online Degree?
                </p>
                <p className="text-xs sm:text-sm text-slate-200">
                  Complete your application in minutes with Zero-Cost EMI &amp; free counselling.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenModal('MBA', 'apply', modalCourseContext)}
                className="btn-secondary h-11 px-6 rounded-lg font-bold whitespace-nowrap"
              >
                Apply Now
              </button>
              <a
                href="/programs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/programs');
                }}
                className="h-11 px-5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold inline-flex items-center whitespace-nowrap transition-colors"
              >
                All Programs
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer
        onOpenModal={(course, ev) => onOpenModal(course, ev, modalCourseContext)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
