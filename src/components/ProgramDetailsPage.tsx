import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Download,
  FileCheck2,
  Globe2,
  GraduationCap,
  IndianRupee,
  Laptop,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import learnersCampusImg from '../assets/images/hero_learners_clean_1795790493424.jpg';
import { accreditationList } from '../data/amityLandingData';
import {
  getProgramDetailBySlug,
  LearningHighlightItem,
  programDetailsList,
  sharedLearningHighlights,
} from '../data/programDetailsData';
import { buildAmityWhatsAppUrl } from '../utils/whatsapp';
import { AdmissionProcess } from './AdmissionProcess';
import { BlogLeadContext } from './ApplyModal';
import { Footer } from './Footer';
import { GlobalAdmissionForm } from './GlobalAdmissionForm';
import { Header } from './Header';
import { LearnersWorkAt } from './LearnersWorkAt';
import { ProgramTab } from './ProgramsSection';
import { SampleCertificateSection } from './SampleCertificateSection';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProgramDetailsPageProps {
  slug?: string;
  onNavigate: (to: string) => void;
  onOpenModal: (
    courseName?: string,
    eventType?: 'apply' | 'whatsappModal',
    ctx?: BlogLeadContext
  ) => void;
  onSelectProgramTab: (tab: ProgramTab) => void;
}

const HighlightIcon: React.FC<{ icon: LearningHighlightItem['icon'] }> = ({ icon }) => {
  switch (icon) {
    case 'flexible':
      return <Laptop className="w-6 h-6 text-[#1a315b]" aria-hidden="true" />;
    case 'immersive':
      return <Layers className="w-6 h-6 text-[#1a315b]" aria-hidden="true" />;
    case 'besocial':
      return <Users className="w-6 h-6 text-[#1a315b]" aria-hidden="true" />;
    case 'certifications':
      return <Award className="w-6 h-6 text-[#1a315b]" aria-hidden="true" />;
    case 'career':
      return <Briefcase className="w-6 h-6 text-[#1a315b]" aria-hidden="true" />;
    case 'profami':
      return <Cpu className="w-6 h-6 text-[#1a315b]" aria-hidden="true" />;
  }
};

export const ProgramDetailsPage: React.FC<ProgramDetailsPageProps> = ({
  slug,
  onNavigate,
  onOpenModal,
  onSelectProgramTab,
}) => {
  const program = slug ? getProgramDetailBySlug(slug) : null;
  const [directoryTab, setDirectoryTab] = useState<'ALL' | 'UG' | 'PG'>('ALL');
  const [activeSemester, setActiveSemester] = useState<number>(1);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    setActiveSemester(1);
    setOpenFaqIndex(0);
  }, [slug]);

  const handleHeaderProgramTab = (tab: ProgramTab) => {
    onSelectProgramTab(tab);
    onNavigate('/');
  };

  // Directory view when visiting /programs without a specific slug
  if (!slug) {
    const visiblePrograms = programDetailsList.filter((item) => {
      if (directoryTab === 'UG') return item.duration.startsWith('3') || item.duration.startsWith('4.5');
      if (directoryTab === 'PG') return item.duration.startsWith('2');
      return true;
    });

    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col">
        <Header
          onOpenModal={(course, ev) =>
            onOpenModal(course, ev, {
              sourceType: 'admission_page',
              formName: 'Programs Directory Header CTA',
            })
          }
          onSelectProgramTab={handleHeaderProgramTab}
          onNavigate={onNavigate}
        />

        <main className="flex-1">
          <section className="bg-[#13294b] text-white py-10 lg:py-14">
            <div className="site-container">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mb-3">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="text-[#feca21] font-medium">All Programs</span>
              </div>
              <div className="max-w-3xl space-y-3">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15]">
                  Explore UGC-Entitled Online Degree Programs
                </h1>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  Compare curriculum, semester-wise syllabus, specializations, Zero-Cost EMI plans,
                  and career outcomes across Amity University Online UG &amp; PG programs.
                </p>
              </div>
            </div>
          </section>

          <section className="py-10 lg:py-14 bg-slate-50">
            <div className="site-container">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="bg-white border border-gray-200 inline-flex items-center rounded-lg p-1 shadow-2xs">
                  {(['ALL', 'UG', 'PG'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setDirectoryTab(tab)}
                      className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        directoryTab === tab
                          ? 'bg-[#13294b] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab === 'ALL' ? 'All Programs' : tab === 'UG' ? 'Bachelors (UG)' : 'Masters (PG)'}
                    </button>
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
                  Showing {visiblePrograms.length} accredited degree programs
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visiblePrograms.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    <a
                      href={`/programs/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/programs/${item.slug}`);
                      }}
                      className="block h-48 bg-slate-100 overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.fullTitle}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </a>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1a315b]">
                          {item.levelLabel} · {item.duration}
                        </p>
                        <h2 className="text-lg font-bold text-slate-900 leading-snug">
                          <a
                            href={`/programs/${item.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(`/programs/${item.slug}`);
                            }}
                            className="hover:text-[#1a315b] transition-colors"
                          >
                            {item.fullTitle}
                          </a>
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                          {item.tagline}
                        </p>
                        <p className="text-sm font-semibold text-[#13294b] tabular-nums pt-1">
                          {item.feeDetails.totalFee} Total · {item.feeDetails.monthlyEmi} EMI
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-gray-100">
                        <a
                          href={`/programs/${item.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/programs/${item.slug}`);
                          }}
                          className="h-10 rounded-md border border-[#1a315b] text-[#1a315b] hover:bg-[#1a315b]/5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors"
                        >
                          View Details
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenModal(item.courseLabel, 'apply', {
                              sourceType: 'admission_page',
                              formName: `${item.courseLabel} Directory Apply Now`,
                            })
                          }
                          className="h-10 rounded-md btn-primary text-xs sm:text-sm font-semibold whitespace-nowrap"
                        >
                          Apply Now
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>

        <Footer
          onNavigate={onNavigate}
          onOpenModal={(course, ev) =>
            onOpenModal(course, ev, {
              sourceType: 'admission_page',
              formName: 'Programs Directory Footer CTA',
            })
          }
        />
      </div>
    );
  }

  if (!program) {
    return null;
  }

  const currentSemester =
    program.semesters.find((s) => s.semester === activeSemester) || program.semesters[0];
  const otherPrograms = programDetailsList.filter((item) => item.id !== program.id);

  const openProgramModal = (formLabel: string) => {
    onOpenModal(program.courseLabel, 'apply', {
      sourceType: 'admission_page',
      formName: formLabel,
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* 1. Shared Global Navbar */}
      <Header
        onOpenModal={(course, ev) =>
          onOpenModal(course || program.courseLabel, ev, {
            sourceType: 'admission_page',
            formName: `${program.courseLabel} Page Header CTA`,
          })
        }
        onSelectProgramTab={handleHeaderProgramTab}
        onNavigate={onNavigate}
      />

      <main className="flex-1">
        {/* 2. Hero Split Section with Embedded Lead Form (matches amityonline.me) */}
        <section
          aria-label={program.fullTitle}
          className="relative bg-gradient-to-br from-[#0f2240] via-[#13294b] to-[#1a3663] text-white py-8 lg:py-14 overflow-hidden"
        >
          <div className="site-container relative z-10">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300 mb-5"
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
              <a
                href="/programs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/programs');
                }}
                className="hover:text-white transition-colors"
              >
                Programs
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span className="text-[#feca21] font-semibold">{program.courseLabel}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Hero Information Column */}
              <div className="lg:col-span-7 space-y-5 pt-1">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#feca21]">
                  {program.levelLabel} · {program.duration} · {program.credits}
                </p>

                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.16] text-white">
                  {program.fullTitle}
                </h1>

                <p className="text-sm sm:text-base lg:text-[17px] text-slate-200 leading-relaxed max-w-2xl">
                  {program.tagline}
                </p>

                {/* Key Program Metrics Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2 border-t border-white/15">
                  <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                      <CalendarClock className="w-3.5 h-3.5 text-[#feca21]" aria-hidden="true" />
                      <span>Duration &amp; Mode</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-white tabular-nums">
                      {program.duration}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{program.weeklyCommitment}</p>
                  </div>

                  <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                      <IndianRupee className="w-3.5 h-3.5 text-[#feca21]" aria-hidden="true" />
                      <span>Program Fee</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-white tabular-nums">
                      {program.feeDetails.totalFee} Total
                    </p>
                    <p className="text-[11px] text-[#feca21] font-medium mt-0.5 tabular-nums">
                      EMI from {program.feeDetails.monthlyEmi}
                    </p>
                  </div>

                  <div className="bg-white/8 border border-white/15 rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#feca21]" aria-hidden="true" />
                      <span>Recognition</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-white">UGC-Entitled</p>
                    <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                      {program.approvedBy}
                    </p>
                  </div>
                </div>

                {/* Primary & Secondary Hero Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openProgramModal(`${program.courseLabel} Hero Apply Now`)}
                    className="btn-secondary h-11 px-6 rounded-lg font-bold inline-flex items-center gap-2 whitespace-nowrap shadow-sm active:scale-[0.98]"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openProgramModal(`${program.courseLabel} Brochure Download`)
                    }
                    className="h-11 px-5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Brochure</span>
                  </button>

                  <a
                    href={buildAmityWhatsAppUrl({ course: program.courseLabel })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-5 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>WhatsApp Counsellor</span>
                  </a>
                </div>
              </div>

              {/* Right Embedded Official Lead Capture Form Card (Routes directly to /api/leads -> Supabase) */}
              <div className="lg:col-span-5">
                <div className="bg-white text-slate-900 rounded-2xl border border-slate-200/80 shadow-2xl p-5 sm:p-6">
                  <div className="mb-3.5 pb-3 border-b border-gray-100">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1a315b]">
                      Admissions Open · Limited Seats
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-[#13294b] mt-0.5">
                      Enquire for Online {program.courseLabel}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Get official fee structure, scholarship eligibility &amp; free counselling.
                    </p>
                  </div>

                  <GlobalAdmissionForm
                    mode="modal"
                    defaultCourse={program.courseLabel}
                    submitLabel="Request Counselling & Brochure"
                    source="admission_page"
                    sourceType="admission_page"
                    formName={`${program.courseLabel} Program Hero Form`}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Section Quick-Jump Bar */}
        <div className="sticky top-[58px] sm:top-[73px] z-30 bg-white/95 backdrop-blur-xs border-b border-gray-200 shadow-2xs">
          <div className="site-container">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2.5 no-scrollbar">
              {[
                { id: 'program-overview', label: 'Overview' },
                { id: 'program-curriculum', label: 'Curriculum' },
                { id: 'program-specializations', label: 'Specializations' },
                { id: 'program-fees', label: 'Fees & EMI' },
                { id: 'program-eligibility', label: 'Eligibility' },
                { id: 'admissionprocess', label: 'Admission Process' },
                { id: 'program-faq', label: 'FAQs' },
              ].map((navItem) => (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => scrollToSection(navItem.id)}
                  className="px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#13294b] hover:bg-slate-100 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {navItem.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Global Accreditations Compact Strip */}
        <section className="py-5 bg-slate-50 border-b border-gray-200/80">
          <div className="site-container">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 shrink-0">
                Global Rankings &amp; Accreditations
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {accreditationList.slice(0, 6).map((acc) => (
                  <div key={acc.id} className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#13294b] bg-[#feca21]/30 px-2 py-0.5 rounded">
                      {acc.shortCode}
                    </span>
                    <span className="text-xs text-slate-700 hidden sm:inline">
                      {acc.title.split(' by ')[0].split(' (')[0]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Program Overview & Learning Experience Grid */}
        <section id="program-overview" className="py-10 lg:py-16 bg-white">
          <div className="site-container space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b]">
                  Program Overview
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b] tracking-tight">
                  About Amity Online {program.courseLabel}
                </h2>
                {program.overview.map((paragraph, index) => (
                  <p key={index} className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {paragraph}
                  </p>
                ))}

                {/* 3 Outcome Stats */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#13294b] tabular-nums">
                      250,000+
                    </p>
                    <p className="text-xs text-slate-600">Learners Globally</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#13294b] tabular-nums">
                      30+ Years
                    </p>
                    <p className="text-xs text-slate-600">Academic Excellence</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#13294b] tabular-nums">
                      450+
                    </p>
                    <p className="text-xs text-slate-600">Corporate Partners</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-slate-100 aspect-[4/3]">
                  <img
                    src={program.image}
                    alt={program.fullTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 6 Learning Highlights matching amityonline.me */}
            <div className="pt-4">
              <h3 className="text-xl sm:text-2xl font-bold text-[#13294b] mb-6">
                What Makes Online {program.courseLabel} Stand Out
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {sharedLearningHighlights.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-200 bg-slate-50/70 p-5 space-y-2.5 hover:border-[#1a315b]/30 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-2xs">
                      <HighlightIcon icon={item.icon} />
                    </div>
                    <h4 className="text-base font-bold text-slate-900">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Interactive Program Curriculum & Syllabus Tabs */}
        <section id="program-curriculum" className="py-10 lg:py-16 bg-slate-50 border-y border-gray-200/80">
          <div className="site-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b] mb-1">
                  Semester-Wise Structure
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b] tracking-tight">
                  Program Curriculum
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Explore core subjects, electives, and industry project milestones across{' '}
                  {program.semesters.length} semesters ({program.credits}).
                </p>
              </div>

              <button
                type="button"
                onClick={() => openProgramModal(`${program.courseLabel} Brochure Download`)}
                className="btn-primary h-11 px-5 rounded-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Brochure</span>
              </button>
            </div>

            {/* Semester Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5">
              {program.semesters.map((sem) => {
                const isActive = sem.semester === currentSemester.semester;
                return (
                  <button
                    key={sem.semester}
                    type="button"
                    onClick={() => setActiveSemester(sem.semester)}
                    className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#13294b] text-white border-[#13294b] shadow-xs'
                        : 'bg-white text-slate-700 border-gray-200 hover:border-[#13294b]/40'
                    }`}
                  >
                    Semester {sem.semester}
                  </button>
                );
              })}
            </div>

            {/* Active Semester Panel */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-[#1a315b]" aria-hidden="true" />
                  <h3 className="text-lg sm:text-xl font-bold text-[#13294b]">
                    Semester {currentSemester.semester}: {currentSemester.title}
                  </h3>
                </div>
                {currentSemester.credits && (
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {currentSemester.credits} · Proctored Online Assessment
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {currentSemester.subjects.map((subject, idx) => (
                  <div
                    key={subject}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-gray-200/80"
                  >
                    <span className="w-7 h-7 rounded-md bg-[#13294b] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm font-medium text-slate-800 pt-0.5">{subject}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-[#1a315b]" aria-hidden="true" />
                  UGC-entitled degree &amp; transcripts awarded upon successful completion.
                </p>
                <button
                  type="button"
                  onClick={() => openProgramModal(`${program.courseLabel} Full Syllabus Request`)}
                  className="text-xs sm:text-sm font-semibold text-[#1a315b] hover:underline cursor-pointer"
                >
                  Request complete syllabus PDF &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Key Specializations & Target Career Roles */}
        <section id="program-specializations" className="py-10 lg:py-16 bg-white">
          <div className="site-container space-y-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b] mb-1">
                Career Tracks
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b] tracking-tight">
                Key Specializations in Online {program.courseLabel}
              </h2>
              <p className="text-sm text-slate-600 mt-1 mb-6">
                Select any specialization below to speak with an academic advisor about electives
                and career placement support.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {program.specializations.map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() =>
                      openProgramModal(`${program.courseLabel} - ${spec} Enquiry`)
                    }
                    className="group text-left p-4 rounded-xl border border-gray-200 hover:border-[#1a315b] bg-white hover:bg-slate-50 transition-all flex items-center justify-between gap-3 cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles
                        className="w-4 h-4 text-[#f59e0b] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-slate-800 group-hover:text-[#13294b]">
                        {spec}
                      </span>
                    </div>
                    <ChevronRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[#13294b] shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Target Job Roles */}
            <div className="rounded-2xl bg-slate-50 border border-gray-200 p-6">
              <h3 className="text-base sm:text-lg font-bold text-[#13294b] mb-3">
                Popular Career Roles After Online {program.courseLabel}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {program.careerRoles.map((role) => (
                  <div key={role} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. "The World's Digital Campus" Full-Width Navy Banner (matching amityonline.me) */}
        <section className="py-6 lg:py-10 bg-white">
          <div className="site-container">
            <div className="relative rounded-2xl overflow-hidden bg-[#13294b] text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 space-y-4 relative z-10">
                <p className="inline-block px-3 py-1 rounded bg-white/10 text-xs font-semibold tracking-widest uppercase text-slate-100">
                  LEARNERS ACROSS 150+ COUNTRIES
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight uppercase">
                  THE WORLD&apos;S DIGITAL CAMPUS
                </h2>
                <p className="text-base sm:text-lg font-semibold text-[#feca21] tracking-wide uppercase">
                  FOR EVERYONE, EVERYWHERE.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openProgramModal(`${program.courseLabel} Digital Campus Join Now`)}
                    className="btn-secondary h-11 px-7 rounded-lg font-bold inline-flex items-center gap-2 shadow-md active:scale-[0.98]"
                  >
                    <span>Join Now</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 h-56 sm:h-64 lg:h-full relative overflow-hidden">
                <img
                  src={learnersCampusImg}
                  alt="Amity University Online Global Digital Campus Learners"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#13294b] to-transparent"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 9. Fee Structure & Zero-Cost EMI Plans */}
        <section id="program-fees" className="py-10 lg:py-16 bg-slate-50 border-y border-gray-200/80">
          <div className="site-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1a315b] mb-1">
                  Transparent Fee Structure
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#13294b] tracking-tight">
                  Online {program.courseLabel} Program Fees &amp; EMI
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Flexible semester-wise payments and Zero-Cost EMI support with zero hidden charges.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Full Program Fee
                </p>
                <p className="text-2xl font-bold text-[#13294b] mt-2 tabular-nums">
                  {program.feeDetails.totalFee}
                </p>
                <p className="text-xs text-slate-500 mt-1">Complete {program.duration}</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Per Semester Fee
                </p>
                <p className="text-2xl font-bold text-[#13294b] mt-2 tabular-nums">
                  {program.feeDetails.perSemesterFee}
                </p>
                <p className="text-xs text-slate-500 mt-1">Payable before each semester</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Annual Fee Option
                </p>
                <p className="text-2xl font-bold text-[#13294b] mt-2 tabular-nums">
                  {program.feeDetails.annualFee}
                </p>
                <p className="text-xs text-slate-500 mt-1">Per academic year</p>
              </div>

              <div className="bg-[#13294b] text-white rounded-xl p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#feca21]">
                  Zero-Cost Monthly EMI
                </p>
                <p className="text-2xl font-bold text-white mt-2 tabular-nums">
                  {program.feeDetails.monthlyEmi}
                </p>
                <p className="text-xs text-slate-200 mt-1">{program.feeDetails.emiNote}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#13294b]">
                  Scholarships &amp; Education Financing Support
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {program.feeDetails.scholarshipNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openProgramModal(`${program.courseLabel} Scholarship & EMI Enquiry`)}
                className="btn-primary h-11 px-6 rounded-lg font-semibold whitespace-nowrap shrink-0"
              >
                Explore Scholarships &amp; EMI
              </button>
            </div>
          </div>
        </section>

        {/* 10. Who Should Enroll & Eligibility Criteria */}
        <section id="program-eligibility" className="py-10 lg:py-16 bg-white">
          <div className="site-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Who Should Enroll */}
              <div className="lg:col-span-6 rounded-2xl border border-gray-200 bg-slate-50/70 p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-5 h-5 text-[#1a315b]" aria-hidden="true" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#13294b]">
                    Who Should Enroll
                  </h2>
                </div>
                <ul className="space-y-3">
                  {program.whoShouldEnroll.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2
                        className="w-4 h-4 text-[#1a315b] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Eligibility & Documents */}
              <div className="lg:col-span-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 space-y-4 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <FileCheck2 className="w-5 h-5 text-[#1a315b]" aria-hidden="true" />
                  <h2 className="text-xl sm:text-2xl font-bold text-[#13294b]">
                    Eligibility Criteria
                  </h2>
                </div>

                <div className="space-y-3 text-sm text-slate-700">
                  <div>
                    <p className="font-bold text-slate-900">Indian Applicants</p>
                    <p className="text-slate-600 mt-0.5 leading-relaxed">
                      {program.eligibility.domestic}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">International / NRI Applicants</p>
                    <p className="text-slate-600 mt-0.5 leading-relaxed">
                      {program.eligibility.international}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="font-bold text-slate-900 mb-1.5">Documents Required</p>
                    <ul className="space-y-1.5">
                      {program.eligibility.documents.map((doc) => (
                        <li key={doc} className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openProgramModal(`${program.courseLabel} Eligibility Check`)}
                    className="btn-secondary h-10 px-5 rounded-lg font-bold text-xs sm:text-sm"
                  >
                    Verify My Eligibility
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Sample Degree Certificate, 4-Step Admission Process & Hiring Partners */}
        <SampleCertificateSection
          onApplyNow={() => openProgramModal(`${program.courseLabel} Sample Certificate Apply Now`)}
        />
        <AdmissionProcess />
        <LearnersWorkAt />

        {/* 12. Program-Specific FAQ Accordion + Inline Expert Lead Form (Routes to Supabase) */}
        <section id="program-faq" className="py-10 lg:py-16 bg-slate-50">
          <div className="site-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Program FAQs */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
                <h2 className="text-xl sm:text-2xl font-bold text-[#13294b] mb-5">
                  Online {program.courseLabel} — Frequently Asked Questions
                </h2>
                <div className="divide-y divide-gray-100">
                  {program.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={faq.question}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm sm:text-base font-semibold text-[#13294b] cursor-pointer"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <p className="pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Embedded Talk to Expert Form */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-xs">
                <div className="mb-3 pb-3 border-b border-gray-100">
                  <h3 className="text-lg sm:text-xl font-bold text-[#13294b]">
                    Still have questions? Talk to an expert
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Get 1-on-1 guidance for Online {program.courseLabel} admissions &amp; EMI.
                  </p>
                </div>

                <GlobalAdmissionForm
                  mode="modal"
                  defaultCourse={program.courseLabel}
                  submitLabel="Get Free Counselling"
                  source="faq_expert"
                  sourceType="admission_page"
                  formName={`${program.courseLabel} Program FAQ Expert Form`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 13. Explore Other Amity Online Programs */}
        <section className="py-10 bg-white border-t border-gray-200">
          <div className="site-container">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#13294b]">
                Explore Other Online Programs
              </h2>
              <a
                href="/programs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/programs');
                }}
                className="text-xs sm:text-sm font-semibold text-[#1a315b] hover:underline whitespace-nowrap"
              >
                View All Programs &rarr;
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {otherPrograms.slice(0, 4).map((item) => (
                <a
                  key={item.id}
                  href={`/programs/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/programs/${item.slug}`);
                  }}
                  className="p-4 rounded-xl border border-gray-200 hover:border-[#1a315b] bg-slate-50/60 hover:bg-white transition-all flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[#1a315b]">{item.courseLabel}</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {item.fullTitle}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 tabular-nums">
                    {item.duration} · {item.feeDetails.totalFee}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer
        onNavigate={onNavigate}
        onOpenModal={(course, ev) =>
          onOpenModal(course || program.courseLabel, ev, {
            sourceType: 'admission_page',
            formName: `${program.courseLabel} Page Footer CTA`,
          })
        }
      />
    </div>
  );
};
