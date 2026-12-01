import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  IndianRupee,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Briefcase,
  Cpu,
  ShoppingBag,
  BrainCircuit,
  Sparkles,
} from 'lucide-react';
import { programsList } from '../data/amityLandingData';

export type ProgramTab = 'ALL' | 'UG' | 'PG';

interface ProgramsSectionProps {
  onApplyCourse: (courseName: string) => void;
  onViewDetails?: (programSlug: string) => void;
  activeTab?: ProgramTab;
  onTabChange?: (tab: ProgramTab) => void;
}

export const ProgramsSection: React.FC<ProgramsSectionProps> = ({
  onApplyCourse,
  onViewDetails,
  activeTab: controlledTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<ProgramTab>('ALL');
  const activeTab = controlledTab ?? internalTab;
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  const filteredPrograms = programsList.filter((prog) => {
    if (activeTab === 'UG') return prog.duration.startsWith('3') || prog.duration.startsWith('4.5');
    if (activeTab === 'PG') return prog.duration.startsWith('2');
    return true;
  });

  useEffect(() => {
    setStartIndex(0);
  }, [activeTab]);

  useEffect(() => {
    const updateCount = () => {
      if (window.innerWidth < 640) setVisibleCount(1);
      else if (window.innerWidth < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const count = Math.max(1, Math.min(visibleCount, filteredPrograms.length));
  const maxIndex = Math.max(0, filteredPrograms.length - count);
  const safeIndex = Math.min(startIndex, maxIndex);

  useEffect(() => {
    if (isPaused || maxIndex === 0) return;
    const timer = setInterval(() => {
      setStartIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, maxIndex]);

  const handleTabChange = (tab: ProgramTab) => {
    if (onTabChange) onTabChange(tab);
    else setInternalTab(tab);
    setStartIndex(0);
  };

  const canPrev = safeIndex > 0;
  const canNext = safeIndex < maxIndex;

  const prevSlide = () => {
    if (canPrev) setStartIndex(safeIndex - 1);
  };

  const nextSlide = () => {
    if (canNext) setStartIndex(safeIndex + 1);
  };

  const sectionHeading =
    activeTab === 'UG'
      ? 'Top Online Bachelors Programs'
      : activeTab === 'PG'
      ? 'Top Online Masters Programs'
      : 'Top Online UG & PG Programs';

  return (
    <section id="programs" className="py-8 lg:py-12 bg-white">
      <div className="site-container">
        {/* Segmented Filter Tabs & Bold Black Heading matching amity.universityadmission.co.in */}
        <div className="flex flex-col gap-4">
          <div className="bg-gray-100 text-slate-600 inline-flex w-fit items-center justify-center rounded-lg p-1">
            {[
              { id: 'ALL' as ProgramTab, label: 'All Programs' },
              { id: 'UG' as ProgramTab, label: 'Bachelors' },
              { id: 'PG' as ProgramTab, label: 'Masters' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`px-3 sm:px-5 py-2 md:py-2.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-black tracking-tight">
            {sectionHeading}
          </h2>
        </div>

        {/* Carousel Wrapper with Side Floating Circular Arrows matching screenshot */}
        <div
          className="relative mt-5"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Floating Left Circular Arrow */}
          <button
            type="button"
            onClick={prevSlide}
            disabled={!canPrev}
            aria-label="Previous programs"
            className={`absolute left-1 sm:-left-3 lg:-left-4 top-[195px] lg:top-[225px] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-xs border shadow-md flex items-center justify-center transition-all duration-200 ${
              canPrev
                ? 'border-gray-200 text-[#2563eb] hover:bg-white hover:border-[#2563eb] cursor-pointer active:scale-95'
                : 'border-gray-200 text-slate-300 opacity-45 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </button>

          {/* Floating Right Circular Arrow */}
          <button
            type="button"
            onClick={nextSlide}
            disabled={!canNext}
            aria-label="Next programs"
            className={`absolute right-1 sm:-right-3 lg:-right-4 top-[195px] lg:top-[225px] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-xs border shadow-md flex items-center justify-center transition-all duration-200 ${
              canNext
                ? 'border-gray-200 text-[#2563eb] hover:bg-white hover:border-[#2563eb] cursor-pointer active:scale-95'
                : 'border-gray-200 text-slate-300 opacity-45 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </button>

          {/* Smooth Sliding Cards Track */}
          <div className="overflow-hidden -mx-2.5 lg:-mx-3.5">
            <div
              className="flex py-1 transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${(safeIndex * 100) / count}%)` }}
            >
              {filteredPrograms.map((prog) => (
                <div
                  key={`${activeTab}-${prog.id}`}
                  className="shrink-0 px-2.5 lg:px-3.5 flex"
                  style={{ flex: `0 0 ${100 / count}%` }}
                >
                  <div className="w-full border border-gray-200 rounded-xl overflow-hidden bg-white shadow-xs hover:shadow-md transition-shadow flex flex-col">
                    {/* Program Photo */}
                    <a
                      href={`/programs/${prog.id}`}
                      onClick={(e) => {
                        if (onViewDetails) {
                          e.preventDefault();
                          onViewDetails(prog.id);
                        }
                      }}
                      className="relative h-[200px] lg:h-[230px] w-full bg-slate-100 overflow-hidden block"
                    >
                      <img
                        src={prog.image}
                        alt={prog.course}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </a>

                    {/* Card Body */}
                    <div className="p-5 xl:p-6 space-y-3.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h3
                          className="text-base lg:text-[18px] font-bold text-slate-900 truncate"
                          title={prog.course}
                        >
                          <a
                            href={`/programs/${prog.id}`}
                            onClick={(e) => {
                              if (onViewDetails) {
                                e.preventDefault();
                                onViewDetails(prog.id);
                              }
                            }}
                            className="hover:text-[#1a315b] transition-colors"
                          >
                            {prog.course}
                          </a>
                        </h3>

                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="text-black font-semibold flex items-center gap-1.5 shrink-0">
                            <CalendarClock className="w-4 h-4 text-slate-700" aria-hidden="true" />
                            Duration:
                          </span>
                          <span className="tabular-nums">{prog.duration}</span>
                        </p>

                        <p className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="text-black font-semibold flex items-center gap-1.5 shrink-0">
                            <IndianRupee className="w-4 h-4 text-slate-700" aria-hidden="true" />
                            Fee:
                          </span>
                          <span className="tabular-nums">{prog.fees}</span>
                        </p>

                        <p className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-black font-semibold flex items-center gap-1.5 shrink-0 mt-0.5">
                            <CheckCircle2 className="w-4 h-4 text-slate-700" aria-hidden="true" />
                            Approved:
                          </span>
                          <span className="text-xs sm:text-sm leading-snug">{prog.approvedBy}</span>
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-2">
                        <a
                          href={`/programs/${prog.id}`}
                          onClick={(e) => {
                            if (onViewDetails) {
                              e.preventDefault();
                              onViewDetails(prog.id);
                            }
                          }}
                          className="h-11 rounded-md border border-[#1a315b] text-[#1a315b] hover:bg-[#1a315b]/5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors active:scale-[0.99]"
                        >
                          View Details
                        </a>

                        <button
                          type="button"
                          onClick={() => onApplyCourse(prog.course)}
                          className="h-11 rounded-md btn-primary text-xs sm:text-sm font-semibold whitespace-nowrap active:scale-[0.99]"
                        >
                          Apply Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Global Education Banner (placed directly after the programs carousel) */}
        <div className="mt-10 lg:mt-12 relative rounded-2xl overflow-hidden bg-[#021433] text-white shadow-xl">
          {/* Glowing Fiber-Optic Sweeps & Golden Map Pins Backdrop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          >
            <div className="absolute -right-24 -top-24 w-[520px] h-[520px] rounded-full bg-[#0b3b8c]/35 blur-3xl" />
            <div className="absolute right-12 bottom-0 w-[380px] h-[240px] rounded-full bg-[#feca21]/10 blur-3xl" />
            <svg
              viewBox="0 0 1200 320"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full opacity-90"
            >
              <defs>
                <linearGradient id="fiberCyan" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
                  <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id="fiberGold" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
                  <stop offset="50%" stopColor="#feca21" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#fde047" stopOpacity="0.1" />
                </linearGradient>
                <radialGradient id="pinGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#feca21" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#feca21" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Sweeping Digital Light Arcs */}
              <path
                d="M 430 330 Q 670 150 1210 35"
                fill="none"
                stroke="url(#fiberCyan)"
                strokeWidth="2.4"
              />
              <path
                d="M 480 340 Q 730 165 1230 75"
                fill="none"
                stroke="url(#fiberCyan)"
                strokeWidth="1.5"
                strokeDasharray="6 8"
              />
              <path
                d="M 520 350 Q 790 185 1240 120"
                fill="none"
                stroke="url(#fiberGold)"
                strokeWidth="2.2"
              />
              <path
                d="M 590 360 Q 860 210 1250 165"
                fill="none"
                stroke="url(#fiberCyan)"
                strokeWidth="1.4"
              />
              <path
                d="M 380 320 Q 620 120 1170 -10"
                fill="none"
                stroke="url(#fiberGold)"
                strokeWidth="1.3"
                strokeDasharray="4 10"
              />

              {/* Golden Map Pin Nodes */}
              {[
                { x: 755, y: 55, s: 0.72 },
                { x: 870, y: 24, s: 0.58 },
                { x: 965, y: 88, s: 1.05 },
                { x: 1095, y: 42, s: 0.65 },
                { x: 1038, y: 196, s: 0.92 },
                { x: 1138, y: 145, s: 0.85 },
              ].map((pin, idx) => (
                <g
                  key={idx}
                  transform={`translate(${pin.x}, ${pin.y}) scale(${pin.s})`}
                >
                  <circle cx="0" cy="0" r="24" fill="url(#pinGlow)" />
                  <path
                    d="M0 -22 C-9 -22 -16 -15 -16 -6 C-16 6 0 22 0 22 C0 22 16 6 16 -6 C16 -15 9 -22 0 -22 Z"
                    fill="#feca21"
                    opacity="0.92"
                  />
                  <circle cx="0" cy="-6" r="5.5" fill="#021433" />
                </g>
              ))}
            </svg>
            {/* Left Scrim for Crisp Headline Contrast */}
            <div className="absolute inset-y-0 left-0 w-full md:w-2/3 bg-gradient-to-r from-[#021433] via-[#021433]/92 to-transparent" />
          </div>

          {/* Upper Headline Area */}
          <div className="relative z-10 px-6 sm:px-9 lg:px-12 pt-8 sm:pt-10 pb-6 sm:pb-7">
            <div className="max-w-xl space-y-2.5">
              <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-white leading-[1.18] tracking-tight">
                Global Education Has a New
                <br />
                Address: <span className="text-[#feca21]">Yours.</span>
              </h3>
              <p className="text-xs sm:text-sm lg:text-[15px] text-slate-200 leading-relaxed max-w-md">
                No matter your career path, we have programs tailored for tomorrow&apos;s global
                opportunities.
              </p>
            </div>
          </div>

          {/* Bottom Strip: CTA Button + 6 Specialization Categories */}
          <div className="relative z-10 bg-[#010e24]/80 border-t border-white/10 px-6 sm:px-9 lg:px-12 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <a
              href="/programs"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState(null, '', '/programs');
                window.dispatchEvent(new PopStateEvent('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center bg-[#feca21] hover:bg-[#eab308] text-[#091c3e] font-bold text-sm sm:text-[15px] px-7 h-11 rounded-lg whitespace-nowrap shrink-0 w-fit transition-colors shadow-sm active:scale-[0.98]"
            >
              Find Your Program
            </a>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {[
                { label: 'Arts & Humanities', slug: 'ba', Icon: GraduationCap },
                { label: 'Management', slug: 'mba', Icon: Briefcase },
                { label: 'IT', slug: 'mca', Icon: Cpu },
                { label: 'Commerce', slug: 'bcom', Icon: ShoppingBag },
                { label: 'Artificial Intelligence', slug: 'msc', Icon: Sparkles },
                { label: 'Machine Learning', slug: 'mca', Icon: BrainCircuit },
              ].map(({ label, slug, Icon }) => (
                <a
                  key={label}
                  href={`/programs/${slug}`}
                  onClick={(e) => {
                    if (onViewDetails) {
                      e.preventDefault();
                      onViewDetails(slug);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-white/95 hover:text-[#feca21] whitespace-nowrap transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#feca21] shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
