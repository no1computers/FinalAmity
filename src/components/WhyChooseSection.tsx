import React from 'react';
import { whyPursueList } from '../data/amityLandingData';

const FeatureLineIcon: React.FC<{
  iconName: 'career' | 'internship' | 'certification' | 'besocial';
}> = ({ iconName }) => {
  switch (iconName) {
    case 'career':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="w-11 h-11 text-slate-800"
          aria-hidden="true"
        >
          {/* Microchip with pins */}
          <rect
            x="17"
            y="8"
            width="14"
            height="14"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M21 5V8M27 5V8M21 22V25M27 22V25M14 12H17M14 18H17M31 12H34M31 18H34"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x="24"
            y="17.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="7"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            AI
          </text>
          {/* Supporting hand */}
          <path
            d="M11 32 L17 28 L25 28 C27 28 28 29.5 27 31 L22 33"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 32 L16 38 L31 35 C34 34.5 36 32 37 30 L28 31"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'internship':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="w-11 h-11 text-slate-800"
          aria-hidden="true"
        >
          {/* Briefcase */}
          <rect
            x="8"
            y="14"
            width="24"
            height="17"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M15 14V10.5C15 9.67 15.67 9 16.5 9H23.5C24.33 9 25 9.67 25 10.5V14"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M8 21H22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          {/* Overlapping Graduation Cap */}
          <path
            d="M21 29 L31 24 L41 29 L31 34 Z"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M25 31.5V36.5C25 38 28 39.5 31 39.5C34 39.5 37 38 37 36.5V31.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M40 30V36" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'certification':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="w-11 h-11 text-[#1a315b]"
          aria-hidden="true"
        >
          {/* Glowing Lightbulb above book */}
          <path
            d="M19 15C19 11.7 21.3 9.5 24 9.5C26.7 9.5 29 11.7 29 15C29 17 27.9 18.4 27 19.5V21.5H21V19.5C20.1 18.4 19 17 19 15Z"
            fill="#feca21"
            stroke="#1a315b"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M24 5V7M15.5 8.5L17 10M32.5 8.5L31 10M13 15H15M33 15H35"
            stroke="#f59e0b"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          {/* Open Book */}
          <path
            d="M10 23C15 22 20 23.5 24 26C28 23.5 33 22 38 23V37C33 36 28 37.5 24 39.5C20 37.5 15 36 10 37V23Z"
            fill="#ffffff"
            stroke="#1a315b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M24 26V39.5" stroke="#1a315b" strokeWidth="1.6" />
          <path
            d="M14 27.5H20M14 31.5H20M28 27.5H34M28 31.5H34"
            stroke="#1a315b"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'besocial':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="w-11 h-11 text-[#1a315b]"
          aria-hidden="true"
        >
          {/* Connecting Network Lines */}
          <path
            d="M24 16L14 25M24 16L34 25M14 25L24 35M34 25L24 35"
            stroke="#1a315b"
            strokeWidth="1.6"
          />
          {/* Top Highlight Yellow Node */}
          <circle cx="24" cy="13" r="5" fill="#feca21" stroke="#1a315b" strokeWidth="1.6" />
          <circle cx="24" cy="12.2" r="1.4" fill="#1a315b" />
          {/* Left Node */}
          <circle cx="13" cy="25" r="5" fill="#ffffff" stroke="#1a315b" strokeWidth="1.6" />
          <circle cx="13" cy="24" r="1.4" fill="#1a315b" />
          {/* Right Node */}
          <circle cx="35" cy="25" r="5" fill="#ffffff" stroke="#1a315b" strokeWidth="1.6" />
          <circle cx="35" cy="24" r="1.4" fill="#1a315b" />
          {/* Bottom Node */}
          <circle cx="24" cy="36" r="5" fill="#ffffff" stroke="#1a315b" strokeWidth="1.6" />
          <circle cx="24" cy="35" r="1.4" fill="#1a315b" />
        </svg>
      );
  }
};

export const WhyChooseSection: React.FC = () => {
  return (
    <section id="whychooseus" className="py-10 lg:py-16 bg-white">
      <div className="site-container">
        <div className="bg-white">
          {/* Header with clean bottom divider matching screenshot */}
          <div className="mb-8 lg:mb-10 border-b border-gray-200 pb-5">
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-black mb-1.5 tracking-tight">
              Why Choose Online Amity?
            </h2>
            <p className="text-sm md:text-[15px] text-slate-500">
              Be ahead with Industry-first Advantages.
            </p>
          </div>

          {/* 3-Column Desktop Grid (3 items on row 1, 4th item on row 2) matching screenshot */}
          <div className="grid grid-cols-12 gap-x-6 gap-y-10 lg:gap-x-10 lg:gap-y-12 items-start">
            {whyPursueList.map((item) => (
              <div
                key={item.id}
                className="col-span-12 sm:col-span-6 lg:col-span-4 h-full"
              >
                <div className="flex flex-col h-full">
                  <div className="mb-4">
                    <FeatureLineIcon iconName={item.iconName} />
                  </div>
                  <h3 className="text-lg lg:text-[19px] font-semibold text-black mb-2.5 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm lg:text-[15px] text-slate-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
