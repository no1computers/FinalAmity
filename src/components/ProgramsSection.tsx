import React, { useState, useEffect } from 'react';
import { CalendarClock, IndianRupee, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { programsList } from '../data/amityLandingData';

export type ProgramTab = 'ALL' | 'UG' | 'PG';

interface ProgramsSectionProps {
  onApplyCourse: (courseName: string) => void;
  activeTab?: ProgramTab;
  onTabChange?: (tab: ProgramTab) => void;
}

export const ProgramsSection: React.FC<ProgramsSectionProps> = ({
  onApplyCourse,
  activeTab: controlledTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<ProgramTab>('ALL');
  const activeTab = controlledTab ?? internalTab;
  const [startIndex, setStartIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isPaused, setIsPaused] = useState(false);

  const filteredPrograms = programsList.filter((prog) => {
    if (activeTab === 'UG') return prog.duration.startsWith('3');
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
                    <div className="relative h-[200px] lg:h-[230px] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={prog.image}
                        alt={prog.course}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Card Body */}
                    <div className="p-5 xl:p-6 space-y-3.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <h3
                          className="text-base lg:text-[18px] font-bold text-slate-900 truncate"
                          title={prog.course}
                        >
                          {prog.course}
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

                      <button
                        type="button"
                        onClick={() => onApplyCourse(prog.course)}
                        className="w-full h-11 rounded-md btn-primary font-semibold mt-2 active:scale-[0.99]"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
