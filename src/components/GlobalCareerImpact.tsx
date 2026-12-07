import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import imgTechIt from '../assets/images/program_tech_it_1795786900543.jpg';
import heroBanner1 from '../assets/images/hero_amity_banner_1_1795786899126.jpg';
import imgMbaMgmt from '../assets/images/program_mba_mgmt_1795786900213.jpg';

interface GlobalCareerImpactProps {
  onOpenModal: () => void;
}

interface CareerSlide {
  id: number;
  title: string;
  image: string;
  bullets: string[];
}

const careerSlides: CareerSlide[] = [
  {
    id: 1,
    title: 'Next-Gen Career Services',
    image: imgTechIt,
    bullets: [
      'Build industry-ready resumes instantly with AI.',
      'Get job matches tailored to your profile using AI insights.',
      'Find roles that match your personality and strength.',
      'Practice mock interviews to boost confidence.',
    ],
  },
  {
    id: 2,
    title: 'Dedicated Placement Assistance',
    image: heroBanner1,
    bullets: [
      'Connect directly with 450+ top corporate hiring partners.',
      'Participate in virtual job fairs and recruitment drives.',
      'Get personalized 1-on-1 career guidance and portfolio feedback.',
      'Explore curated internship and full-time career roles.',
    ],
  },
  {
    id: 3,
    title: 'Industry Mentorship & Readiness',
    image: imgMbaMgmt,
    bullets: [
      'Engage in live masterclasses led by senior industry leaders.',
      'Work on real-world capstone projects and case simulations.',
      'Strengthen your CV with integrated industry skill tracks.',
      'Network globally with an active alumni and peer community.',
    ],
  },
];

const StatLineIcon: React.FC<{ type: 'jobs' | 'partners' | 'placement' | 'ai' }> = ({ type }) => {
  switch (type) {
    case 'jobs':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-slate-300 shrink-0" aria-hidden="true">
          <rect x="7" y="15" width="28" height="20" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16 15V11.5C16 10.67 16.67 10 17.5 10H24.5C25.33 10 26 10.67 26 11.5V15" stroke="currentColor" strokeWidth="1.7" />
          <path d="M7 22H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="31" cy="29" r="6.5" fill="#ffffff" stroke="currentColor" strokeWidth="1.7" />
          <path d="M35.8 33.8L41 39" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'partners':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-slate-300 shrink-0" aria-hidden="true">
          <path d="M8 20L15 15L22 19L29 14L39 20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 25L18 32C19.5 33.5 22 33.5 23.5 32L31 25" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21 21L27 27M24 19L30 25M27 17L33 23" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M6 19L12 27M42 19L36 27" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'placement':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-slate-300 shrink-0" aria-hidden="true">
          <circle cx="24" cy="13" r="3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M19 23V20C19 18.3 20.3 17 22 17H26C27.7 17 29 18.3 29 20V23" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="14" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10.5 24V21.5C10.5 20.1 11.6 19 13 19H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="34" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M37.5 24V21.5C37.5 20.1 36.4 19 35 19H33" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9 31L16 28H27C28.5 28 29.5 29.5 28 31L22 33" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 35L17 38L35 34C37 33.5 39 31.5 39 30L30 31" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ai':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-slate-300 shrink-0" aria-hidden="true">
          <rect x="8" y="18" width="16" height="14" rx="3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16 14V18M12 13H20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="13" cy="24" r="1.4" fill="currentColor" />
          <circle cx="19" cy="24" r="1.4" fill="currentColor" />
          <path d="M13 28H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="25" y="10" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M29 14H37M29 17.5H34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M10 36H22" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
};

export const GlobalCareerImpact: React.FC<GlobalCareerImpactProps> = ({ onOpenModal }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % careerSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const prevSlide = () => {
    setActiveSlide((prev) => (prev === 0 ? careerSlides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % careerSlides.length);
  };

  return (
    <section id="careerimpact" className="py-10 lg:py-14 bg-white">
      <div className="site-container">
        {/* Top Title & Get Career Counselling CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-7 lg:mb-9">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#13294b] tracking-tight">
            Global Career Impact That Speaks For Itself
          </h2>

          <button
            type="button"
            onClick={onOpenModal}
            className="bg-[#13294b] hover:bg-[#1a315b] text-white font-semibold text-sm px-7 py-3 rounded-lg shadow-sm cursor-pointer transition-colors shrink-0 w-fit active:scale-[0.98]"
          >
            Get Career Counselling
          </button>
        </div>

        {/* 2-Column Layout: Left 2x2 Impact Cards + Right Career Services Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left 2x2 Metric Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-gray-100 border-b-[3.5px] border-b-[#13294b] p-5 shadow-[0_4px_20px_rgba(19,41,75,0.06)] flex items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold text-[#13294b] leading-tight tabular-nums">
                  1,00,000+
                </p>
                <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-snug">
                  Job opportunities created
                </p>
              </div>
              <StatLineIcon type="jobs" />
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 border-b-[3.5px] border-b-[#13294b] p-5 shadow-[0_4px_20px_rgba(19,41,75,0.06)] flex items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold text-[#13294b] leading-tight tabular-nums">
                  450+
                </p>
                <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-snug">
                  Top hiring partners
                </p>
              </div>
              <StatLineIcon type="partners" />
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 border-b-[3.5px] border-b-[#13294b] p-5 shadow-[0_4px_20px_rgba(19,41,75,0.06)] flex items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold text-[#13294b] leading-tight tabular-nums">
                  100%
                </p>
                <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-snug">
                  Placement assistance
                </p>
              </div>
              <StatLineIcon type="placement" />
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 border-b-[3.5px] border-b-[#13294b] p-5 shadow-[0_4px_20px_rgba(19,41,75,0.06)] flex items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold text-[#13294b] leading-tight">
                  AI Powered
                </p>
                <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-snug">
                  Career support
                </p>
              </div>
              <StatLineIcon type="ai" />
            </div>
          </div>

          {/* Right Career Services Feature Slider */}
          <div
            className="lg:col-span-7 relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Left Floating Arrow */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous career service"
              className="absolute left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-slate-700 hover:text-[#13294b] hover:border-[#13294b] transition-colors cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Right Floating Arrow */}
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next career service"
              className="absolute right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-slate-700 hover:text-[#13294b] hover:border-[#13294b] transition-colors cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Smooth Auto-Sliding Track */}
            <div className="rounded-2xl overflow-hidden bg-[#eef2fb] border border-[#dce4f5] h-full min-h-[290px]">
              <div
                className="flex h-full transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${activeSlide * 100}%)` }}
              >
                {careerSlides.map((slide) => (
                  <div
                    key={slide.id}
                    className="w-full shrink-0 grid grid-cols-1 sm:grid-cols-12 h-full min-h-[290px]"
                  >
                    {/* Left Image */}
                    <div className="sm:col-span-5 h-52 sm:h-auto relative overflow-hidden bg-slate-200">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    {/* Right Bullets Panel */}
                    <div className="sm:col-span-7 p-6 sm:p-7 lg:p-8 flex flex-col justify-center">
                      <h3 className="text-xl sm:text-[22px] font-bold text-[#13294b] mb-4 leading-snug">
                        {slide.title}
                      </h3>
                      <ul className="space-y-2.5 text-sm text-[#1e293b]">
                        {slide.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#13294b] shrink-0 mt-2"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
