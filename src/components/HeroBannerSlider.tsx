import React from 'react';
import { ArrowRight, Globe, Award } from 'lucide-react';
import imgMbaMgmt from '../assets/images/program_mba_mgmt_1795786900213.jpg';
import imgTechIt from '../assets/images/program_tech_it_1795786900543.jpg';
import imgCommerceArts from '../assets/images/program_commerce_arts_1795786901429.jpg';
import heroStudent from '../assets/images/hero_student_woman_1791435138861.jpg';
import heroLearnersClean from '../assets/images/hero_learners_clean_1795790493424.jpg';

interface HeroBannerSliderProps {
  onOpenModal: (courseName?: string) => void;
}

interface HeroCardItem {
  degree: string;
  subtitle: string;
  badgeText?: string;
  badgeVariant?: 'women' | 'rics';
  courseTarget: string;
  image: string;
}

const featuredHeroCards: HeroCardItem[] = [
  {
    degree: 'MCA',
    subtitle: '6 Specializations',
    courseTarget: 'MCA',
    image: imgTechIt,
  },
  {
    degree: 'MBA',
    subtitle: 'Career Restart Pathway',
    badgeText: 'FOR WOMEN',
    badgeVariant: 'women',
    courseTarget: 'MBA',
    image: heroStudent,
  },
  {
    degree: 'MBA',
    subtitle: 'Construction Project Mgmt.',
    badgeText: 'RICS · AMITY',
    badgeVariant: 'rics',
    courseTarget: 'MBA',
    image: imgMbaMgmt,
  },
  {
    degree: 'BCA',
    subtitle: '6 Specializations',
    courseTarget: 'BCA',
    image: imgCommerceArts,
  },
  {
    degree: 'BCA',
    subtitle: 'Fintech & AI Track',
    badgeText: 'Industry Track',
    badgeVariant: 'rics',
    courseTarget: 'BCA',
    image: imgTechIt,
  },
  {
    degree: 'MBA',
    subtitle: 'Healthcare Management',
    courseTarget: 'MBA',
    image: imgMbaMgmt,
  },
  {
    degree: 'BBA',
    subtitle: 'Business Analytics',
    courseTarget: 'BBA',
    image: imgCommerceArts,
  },
  {
    degree: 'M.COM',
    subtitle: 'Financial Management',
    courseTarget: 'M.COM',
    image: heroStudent,
  },
];

export const HeroBannerSlider: React.FC<HeroBannerSliderProps> = ({ onOpenModal }) => {
  return (
    <section
      id="home"
      className="relative w-full overflow-hidden bg-[#13294b] min-h-[420px] md:min-h-[445px] lg:min-h-[465px] xl:min-h-[490px] flex flex-col md:flex-row md:items-center"
    >
      {/* Desktop/Tablet Right-Side Curved Visual matching amityonline.com */}
      <div className="hidden md:block absolute inset-y-0 right-0 w-[49%] lg:w-[51%] pointer-events-none select-none overflow-hidden">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="amityHeroCurveClip" clipPathUnits="objectBoundingBox">
              <path d="M 0.015 0 C 0.005 0.36, 0.045 0.72, 0.21 1 L 1 1 L 1 0 Z" />
            </clipPath>
          </defs>
        </svg>

        {/* Clipped Right Image Layer from Uploaded Reference */}
        <div
          className="absolute inset-0 w-full h-full bg-[#d3d7de]"
          style={{ clipPath: 'url(#amityHeroCurveClip)' }}
        >
          <img
            src={heroLearnersClean}
            alt="Amity University Online Learners"
            width={1200}
            height={896}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Crisp Gold Curved Border Line along the Arc */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M 1.5 0 C 0.5 36, 4.5 72, 21 100"
            fill="none"
            stroke="#feca21"
            strokeWidth="0.45"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: '2.5px' }}
          />
        </svg>
      </div>

      {/* Left Main Content Container */}
      <div className="site-container relative z-20 py-5 sm:py-6 lg:py-7">
        <div className="max-w-[560px] md:max-w-[48%] lg:max-w-[47%] xl:max-w-[540px] 2xl:max-w-[590px] text-white">
          {/* Top Recognition Row */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-medium text-white/95 mb-2.5 sm:mb-3">
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-white/90" aria-hidden="true" />
              <span>UGC Entitled</span>
            </span>
            <span className="text-white/50 font-light" aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-white/90" aria-hidden="true" />
              <span>Globally Recognized</span>
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-[28px] sm:text-[34px] lg:text-[40px] xl:text-[44px] font-bold uppercase tracking-tight leading-[1.06] text-white">
            THE WORLD&apos;S <br />
            DIGITAL CAMPUS
          </h1>

          {/* Yellow Sub-headline */}
          <p className="text-[#feca21] text-sm sm:text-base lg:text-[18px] font-medium uppercase tracking-[0.03em] mt-1.5 mb-4 sm:mb-5">
            FOR EVERYONE, EVERYWHERE.
          </p>

          {/* Continuously Running Program Cards Strip matching amityonline.com */}
          <div className="relative overflow-hidden mb-4 sm:mb-5 rounded-xl">
            <div className="marquee-track py-0.5">
              {[...featuredHeroCards, ...featuredHeroCards].map((card, cIdx) => (
                <button
                  key={`${card.degree}-${cIdx}`}
                  type="button"
                  onClick={() => onOpenModal(card.courseTarget)}
                  className="group w-[132px] sm:w-[140px] xl:w-[144px] mr-2.5 sm:mr-3 shrink-0 rounded-xl border-[1.5px] border-white/85 bg-[#152d56] overflow-hidden text-center shadow-md hover:border-[#feca21] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative h-[62px] sm:h-[68px] xl:h-[72px] w-full bg-slate-200 overflow-visible shrink-0">
                    <img
                      src={card.image}
                      alt={`${card.degree} ${card.subtitle}`}
                      width={144}
                      height={72}
                      decoding="async"
                      className="w-full h-full object-cover object-top rounded-t-[10px] group-hover:scale-105 transition-transform duration-300"
                    />
                    {card.badgeText && card.badgeVariant === 'women' && (
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-10 w-[86%] bg-white text-[#b8326a] text-[8.5px] sm:text-[9px] font-bold tracking-wider uppercase px-1 py-0.5 rounded-sm shadow-sm whitespace-nowrap">
                        {card.badgeText}
                      </span>
                    )}
                    {card.badgeText && card.badgeVariant === 'rics' && (
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-10 bg-[#2b1b4d] text-white text-[8px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full border border-white/90 shadow-sm whitespace-nowrap">
                        {card.badgeText}
                      </span>
                    )}
                  </div>

                  <div className="px-1.5 pt-2.5 pb-2 flex-1 flex flex-col justify-center bg-[#16315e]">
                    <span className="text-[14px] sm:text-[16px] font-bold text-white leading-tight">
                      {card.degree}
                    </span>
                    <span className="text-[9.5px] sm:text-[10.5px] text-slate-100 leading-tight mt-0.5 line-clamp-2">
                      {card.subtitle}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Dual Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={() => onOpenModal()}
              className="bg-[#feca21] hover:bg-[#eab308] text-[#13294b] font-semibold text-xs sm:text-sm px-5 sm:px-6 py-2.5 sm:py-3 rounded-lg inline-flex items-center gap-2 shadow-lg transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Get Free Counselling</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href="#programs"
              className="bg-white hover:bg-slate-100 text-[#13294b] font-semibold text-xs sm:text-sm px-5 sm:px-6 py-2.5 sm:py-3 rounded-lg inline-flex items-center gap-2 shadow-md transition-all"
            >
              <span>Explore All Programs</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Student Showcase */}
      <div className="md:hidden relative w-full h-48 sm:h-56 border-t-[3px] border-[#feca21] overflow-hidden bg-[#d3d7de]">
        <img
          src={heroLearnersClean}
          alt="Amity University Online Learners"
          width={1200}
          height={896}
          decoding="async"
          className="w-full h-full object-cover object-[50%_18%]"
        />
      </div>
    </section>
  );
};
