import React, { useState, useEffect } from 'react';
import { accreditationList } from '../data/amityLandingData';

const AccreditationBadgeVisual: React.FC<{ shortCode: string }> = ({ shortCode }) => {
  switch (shortCode) {
    case 'QS':
      return (
        <div className="flex flex-col items-center justify-center px-1.5 leading-none select-none">
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center justify-center bg-[#f59e0b] text-white font-extrabold text-[10px] px-1 py-0.5 rounded-[2px]">
              QS
            </span>
            <div className="flex flex-col text-[5.5px] font-bold text-slate-800 leading-[1.15] text-left uppercase">
              <span>World</span>
              <span>University</span>
              <span>Rankings</span>
            </div>
          </div>
          <div className="flex items-center gap-1 mt-0.5 w-full justify-end">
            <span className="h-[2px] w-4 bg-[#f59e0b] rounded-full" />
            <span className="text-[6px] font-bold text-slate-700">2025</span>
          </div>
        </div>
      );

    case 'THE':
      return (
        <div className="flex items-center justify-center gap-1 px-1.5 select-none">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] bg-gradient-to-br from-[#ec4899] via-[#9333ea] to-[#2563eb] text-white font-extrabold text-[8.5px] tracking-tight shrink-0">
            THE
          </span>
          <div className="flex flex-col text-[5.5px] font-bold text-slate-800 leading-[1.15] text-left">
            <span>Times</span>
            <span>Higher</span>
            <span>Education</span>
          </div>
        </div>
      );

    case 'AICTE':
      return (
        <div className="flex flex-col items-center justify-center select-none">
          <div className="w-10 h-10 rounded-full border-[3px] border-[#eab308] bg-[#fef9c3] flex flex-col items-center justify-center shadow-inner">
            <span className="text-[7.5px] font-extrabold text-[#1e293b] tracking-tight leading-none">
              AICTE
            </span>
            <span className="w-4 h-[1.5px] bg-[#b45309] my-0.5" />
            <span className="text-[5px] font-bold text-[#854d0e] uppercase leading-none">
              India
            </span>
          </div>
        </div>
      );

    case 'WASC':
      return (
        <div className="flex flex-col items-center justify-center px-1.5 text-center select-none">
          <span className="text-[13px] font-extrabold tracking-tight text-[#475569] leading-none">
            WASC
          </span>
          <span className="w-9 h-[2px] bg-[#eab308] my-0.5 rounded-full" />
          <span className="text-[5px] font-semibold text-[#1e3a8a] leading-[1.1]">
            Senior College &amp; University
          </span>
        </div>
      );

    case 'WES':
      return (
        <div className="flex flex-col items-center justify-center px-1.5 text-center select-none">
          <span className="text-[13px] font-extrabold tracking-wide text-[#15803d] leading-none">
            WES
          </span>
          <span className="w-7 h-[2px] bg-[#16a34a] my-0.5 rounded-full" />
          <span className="text-[5.5px] font-semibold text-slate-600 leading-[1.1]">
            World Education
          </span>
        </div>
      );

    case 'NIRF':
      return (
        <div className="flex flex-col items-center justify-center px-1.5 text-center select-none">
          <span className="text-[13px] font-black tracking-tight text-[#1a315b] leading-none lowercase">
            nirf
          </span>
          <span className="w-8 h-[2px] bg-[#f97316] my-0.5 rounded-full" />
          <span className="text-[5px] font-bold text-slate-600 uppercase leading-none">
            India Rankings
          </span>
        </div>
      );

    case 'QAA':
    default:
      return (
        <div className="flex flex-col items-center justify-center px-1.5 text-center select-none">
          <span className="text-[12px] font-extrabold tracking-tight text-[#9f1239] leading-none">
            {shortCode}
          </span>
          <span className="w-7 h-[2px] bg-[#1a315b] my-0.5 rounded-full" />
          <span className="text-[5px] font-semibold text-slate-600 uppercase leading-none">
            UK Quality
          </span>
        </div>
      );
  }
};

export const RankingAccreditation: React.FC = () => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [enableTransition, setEnableTransition] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    const updateCount = () => {
      if (window.innerWidth < 576) setVisibleCount(1);
      else if (window.innerWidth < 768) setVisibleCount(2);
      else if (window.innerWidth < 1024) setVisibleCount(3);
      else setVisibleCount(4);
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setEnableTransition(true);
      setSlideIndex((prev) => prev + 1);
    }, 3200);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleTransitionEnd = () => {
    if (slideIndex >= accreditationList.length) {
      setEnableTransition(false);
      setSlideIndex(slideIndex % accreditationList.length);
    }
  };

  const handleDotClick = (idx: number) => {
    setEnableTransition(true);
    setSlideIndex(idx);
  };

  const activeDot = slideIndex % accreditationList.length;
  const extendedList = [...accreditationList, ...accreditationList];

  return (
    <section id="ranking" className="pt-8 lg:pt-14 pb-6 bg-white">
      <div className="site-container">
        {/* Centered Header matching amity.universityadmission.co.in */}
        <div className="flex flex-col items-center justify-center mb-6 lg:mb-10 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-black mb-1.5 tracking-tight">
            Ranking &amp; Accreditation
          </h2>
          <p className="text-sm md:text-[15px] text-slate-700">
            How about getting a degree from the top ranked university?
          </p>
        </div>

        {/* Smooth Sliding Carousel */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="overflow-hidden">
            <div
              className={`flex ${enableTransition ? 'transition-transform duration-500 ease-in-out' : ''}`}
              style={{ transform: `translateX(-${(slideIndex * 100) / visibleCount}%)` }}
              onTransitionEnd={handleTransitionEnd}
            >
              {extendedList.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="shrink-0 px-2.5 lg:px-3 py-2"
                  style={{ flex: `0 0 ${100 / visibleCount}%` }}
                >
                  <div className="relative flex items-center pl-12 pr-3.5 bg-[#fafafa] py-4 min-h-[116px] lg:min-h-[122px] rounded-lg w-[90%] ml-auto border border-gray-200/80">
                    {/* Left Overlapping Pure White Circular Emblem */}
                    <div className="w-[68px] h-[68px] lg:w-[72px] lg:h-[72px] absolute top-1/2 -translate-y-1/2 -left-8 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] border border-gray-100">
                      <AccreditationBadgeVisual shortCode={item.shortCode} />
                    </div>

                    {/* Accreditation Title */}
                    <p className="text-sm lg:text-[15px] font-medium text-gray-900 line-clamp-3 mb-0 leading-snug">
                      {item.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7 Circular Pagination Dots (matching screenshot) */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {accreditationList.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleDotClick(idx)}
                aria-label={`Show accreditation ${idx + 1}`}
                className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                  idx === activeDot ? 'bg-[#007aff]' : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
