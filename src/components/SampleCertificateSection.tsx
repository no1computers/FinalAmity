import React from 'react';
import { certificateData } from '../data/amityLandingData';

interface SampleCertificateSectionProps {
  onApplyNow: () => void;
}

export const SampleCertificateSection: React.FC<SampleCertificateSectionProps> = ({
  onApplyNow,
}) => {
  return (
    <section id="samplecertificate" className="py-10 lg:py-16 bg-[#1a315b]">
      <div className="site-container">
        <div className="grid grid-cols-12 gap-8 lg:gap-12 items-center text-white">
          {/* Left Column: Portrait Mitered-Black Framed Certificate */}
          <div className="col-span-12 lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[360px] sm:max-w-[390px] bg-gradient-to-br from-[#2b2b2b] via-[#141414] to-[#0a0a0a] p-[14px] sm:p-[18px] shadow-[0_20px_50px_rgba(0,0,0,0.45)] border border-white/10">
              {/* White Mat Board */}
              <div className="bg-white p-3.5 sm:p-5 shadow-inner">
                {/* Warm Parchment Certificate Sheet */}
                <div className="bg-[#fdf6e7] text-slate-900 px-5 sm:px-7 py-5 sm:py-6 border border-amber-900/15 text-center relative overflow-hidden aspect-[3/4.05] flex flex-col justify-between">
                  {/* Diagonal SAMPLE Watermark */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
                    <span className="text-slate-400/25 font-sans font-bold text-5xl sm:text-[56px] -rotate-45 tracking-[0.18em] uppercase">
                      SAMPLE
                    </span>
                  </div>

                  {/* Top Registration Numbers */}
                  <div className="flex items-center justify-between text-[7px] sm:text-[7.5px] font-serif text-slate-600 relative z-10">
                    <span>Enrol No.: XXXX0000</span>
                    <span>DC: XXXXXXXXXX</span>
                  </div>

                  {/* Crest & University Header */}
                  <div className="relative z-10 flex flex-col items-center mt-1">
                    {/* Amity Shield Emblem */}
                    <svg
                      viewBox="0 0 48 56"
                      className="w-8 h-9 sm:w-9 sm:h-10 mb-1.5 drop-shadow-2xs"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 6 C14 2, 34 2, 44 6 L44 28 C44 41, 24 52, 24 52 C24 52, 4 41, 4 28 Z"
                        fill="#feca21"
                        stroke="#1a315b"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M5 6 C14 2.5, 34 2.5, 43 6 L43 19 L5 19 Z"
                        fill="#1a315b"
                      />
                      <text
                        x="24"
                        y="14.5"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="6.5"
                        fontWeight="700"
                        fontFamily="Georgia, serif"
                      >
                        AMITY
                      </text>
                      <path
                        d="M24 23 C27 28, 28 33, 24 41 C20 35, 21 29, 24 23 Z"
                        fill="#ffffff"
                      />
                    </svg>

                    <h3 className="font-serif text-[16px] sm:text-[18px] font-semibold tracking-wide text-[#1a315b] uppercase leading-tight">
                      AMITY UNIVERSITY
                    </h3>
                    <div className="flex items-center justify-center gap-1.5 w-full max-w-[210px] mt-0.5">
                      <span className="h-[0.75px] flex-1 bg-[#1a315b]/60" />
                      <span className="text-[7px] sm:text-[7.5px] font-semibold tracking-[0.26em] text-[#1a315b] uppercase">
                        UTTAR PRADESH
                      </span>
                      <span className="h-[0.75px] flex-1 bg-[#1a315b]/60" />
                    </div>
                  </div>

                  {/* Conferral Citation */}
                  <div className="relative z-10 font-serif space-y-1 my-1">
                    <p className="italic text-[8px] sm:text-[8.5px] text-slate-700 leading-snug">
                      on recommendation of the Academic Council
                      <br />
                      has conferred upon
                    </p>
                    <p className="text-[14px] sm:text-[16px] font-bold text-slate-900 py-0.5">
                      Student Name
                    </p>
                    <p className="italic text-[8px] sm:text-[8.5px] text-slate-700">
                      the degree of
                    </p>
                    <p className="text-[12px] sm:text-[13.5px] font-bold text-[#1a315b] leading-snug">
                      Master of Business Administration
                    </p>
                    <p className="italic text-[7.5px] sm:text-[8px] text-slate-700 leading-relaxed pt-1">
                      having passed the examination of 2025 under online mode
                      <br />
                      in First Division with Distinction with all its rights and privileges
                      <br />
                      in witness whereof the Seal of the University is hereunto affixed.
                      <br />
                      Given on this 10th day of November, 2025.
                    </p>
                  </div>

                  {/* Red Scalloped University Seal */}
                  <div className="relative z-10 flex justify-center my-1">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#dc2626] via-[#b91c1c] to-[#7f1d1d] border-2 border-dashed border-[#fecaca]/60 shadow-sm flex items-center justify-center">
                      <div className="w-7 h-7 rounded-full border border-amber-200/50 flex items-center justify-center">
                        <span className="text-[6px] font-serif font-bold text-amber-100 tracking-wider">
                          SEAL
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Signatures */}
                  <div className="relative z-10 grid grid-cols-3 gap-2 pt-1 text-[7.5px] font-serif text-slate-700">
                    <div className="flex flex-col items-center">
                      <span className="h-3 w-12 border-b border-slate-400/70 mb-0.5 italic text-[8px] text-slate-400/80 select-none">
                        ~~~~
                      </span>
                      <span>Registrar</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="h-3 w-12 border-b border-slate-400/70 mb-0.5 italic text-[8px] text-slate-400/80 select-none">
                        ~~~~
                      </span>
                      <span>Vice Chancellor</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="h-3 w-12 border-b border-slate-400/70 mb-0.5 italic text-[8px] text-slate-400/80 select-none">
                        ~~~~
                      </span>
                      <span>Chancellor</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Title, Subtitle & White Apply Now CTA matching screenshot */}
          <div className="col-span-12 lg:col-span-7 text-center lg:text-left">
            <div className="max-w-xl mx-auto lg:mx-0">
              <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-white leading-[1.2] tracking-tight">
                {certificateData.title}
              </h2>
              <p className="text-base lg:text-[17px] text-white/95 font-normal mt-3">
                {certificateData.subtitle}
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onApplyNow}
                  className="bg-white hover:bg-slate-100 text-[#1a315b] px-11 h-11 rounded-lg font-semibold text-sm cursor-pointer transition-colors shadow-sm active:scale-[0.98]"
                >
                  Apply Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
