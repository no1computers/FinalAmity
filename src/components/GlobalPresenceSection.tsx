import React, { useState } from 'react';
import campusLondon from '../assets/images/campus_london.jpg';
import campusIndia from '../assets/images/amity_campus_aerial_1791435155722.jpg';
import campusMauritius from '../assets/images/hero_amity_banner_2_1795786899368.jpg';
import campusSingapore from '../assets/images/hero_amity_banner_1_1795786899126.jpg';
import campusNewYork from '../assets/images/program_mba_mgmt_1795786900213.jpg';
import campusTashkent from '../assets/images/program_commerce_arts_1795786901429.jpg';

interface GlobalCampusItem {
  id: string;
  name: string;
  image: string;
  alt: string;
}

const globalCampuses: GlobalCampusItem[] = [
  {
    id: 'mauritius',
    name: 'Mauritius',
    image: campusMauritius,
    alt: 'Amity Global Campus Mauritius',
  },
  {
    id: 'london',
    name: 'London',
    image: campusLondon,
    alt: 'Amity University Global Campus London',
  },
  {
    id: 'new-york',
    name: 'New York',
    image: campusNewYork,
    alt: 'Amity Global Campus New York',
  },
  {
    id: 'singapore',
    name: 'Singapore',
    image: campusSingapore,
    alt: 'Amity Global Campus Singapore',
  },
  {
    id: 'india',
    name: 'India',
    image: campusIndia,
    alt: 'Amity University Campus India',
  },
  {
    id: 'tashkent',
    name: 'Tashkent',
    image: campusTashkent,
    alt: 'Amity University Campus Tashkent',
  },
];

export const GlobalPresenceSection: React.FC = () => {
  const [activeCampusId, setActiveCampusId] = useState<string>('london');

  return (
    <section
      id="global-presence"
      aria-label="Limitless Learning With Our Global Presence"
      className="bg-[#1a325d] py-10 sm:py-12 lg:py-16"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Headline */}
          <div className="lg:col-span-5">
            <h2 className="text-[28px] sm:text-[34px] lg:text-[38px] xl:text-[42px] font-bold leading-[1.16] tracking-tight text-white">
              <span className="block">Limitless Learning</span>
              <span className="block">With Our</span>
              <span className="block text-[#feca21]">Global Presence.</span>
            </h2>
          </div>

          {/* Right Expandable Campus Gallery */}
          <div className="lg:col-span-7">
            <div className="rounded-xl overflow-hidden flex h-[280px] sm:h-[360px] lg:h-[395px] w-full shadow-xl bg-[#102140]">
              {globalCampuses.map((campus) => {
                const isActive = campus.id === activeCampusId;

                return (
                  <button
                    key={campus.id}
                    type="button"
                    onClick={() => setActiveCampusId(campus.id)}
                    onMouseEnter={() => setActiveCampusId(campus.id)}
                    aria-expanded={isActive}
                    aria-label={`${campus.name} campus`}
                    className={`relative h-full overflow-hidden text-left transition-all duration-500 ease-out cursor-pointer focus:outline-none ${
                      isActive
                        ? 'flex-[5.2] sm:flex-[5.6] min-w-0'
                        : 'flex-1 min-w-[34px] sm:min-w-[52px] lg:min-w-[58px]'
                    }`}
                  >
                    <img
                      src={campus.image}
                      alt={campus.alt}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700"
                    />

                    {/* Scrim overlay: lighter top gradient when expanded, darker vertical overlay when collapsed */}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        isActive
                          ? 'bg-gradient-to-b from-black/45 via-transparent to-black/10'
                          : 'bg-black/45 hover:bg-black/30'
                      }`}
                    />

                    {isActive ? (
                      <span className="relative z-10 block pt-4 pl-4 sm:pt-5 sm:pl-6 text-white font-bold text-base sm:text-xl tracking-tight drop-shadow-sm">
                        {campus.name}
                      </span>
                    ) : (
                      <span className="relative z-10 flex items-center justify-center w-full h-full">
                        <span className="[writing-mode:vertical-rl] rotate-180 text-white font-bold text-xs sm:text-base tracking-wide whitespace-nowrap drop-shadow-sm">
                          {campus.name}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
