import React from 'react';
import { hiringPartners } from '../data/amityLandingData';

const PartnerLogoMark: React.FC<{ name: string; accent: string }> = ({ name, accent }) => {
  switch (name) {
    case 'Infosys':
      return (
        <div className="flex items-start justify-center select-none">
          <span className="text-[24px] sm:text-[26px] font-normal tracking-tight text-[#007cc3] leading-none">
            Infosys
          </span>
          <span className="text-[9px] font-semibold text-[#007cc3] ml-0.5 mt-0.5">®</span>
        </div>
      );

    case 'GAIL (India)':
      return (
        <div className="flex flex-col items-center justify-center gap-1 select-none">
          <div className="w-14 h-7 rounded-full bg-[#facc15] border-[1.5px] border-[#dc2626] flex items-center justify-center shadow-2xs">
            <span className="text-[11px] font-black tracking-tight text-[#111827]">GAIL</span>
          </div>
          <span className="text-[10px] font-bold text-[#1f2937] tracking-tight leading-none">
            GAIL (India) Limited
          </span>
        </div>
      );

    case 'Cognizant':
      return (
        <div className="flex items-center justify-center gap-2 select-none">
          <svg viewBox="0 0 28 24" className="w-6 h-5 shrink-0" aria-hidden="true">
            <polygon points="8,2 18,2 13,12 3,12" fill="#2563eb" />
            <polygon points="3,12 13,12 18,22 8,22" fill="#0d9488" />
            <polygon points="13,12 23,6 23,18" fill="#1e3a8a" opacity="0.85" />
          </svg>
          <span className="text-[18px] sm:text-[20px] font-semibold tracking-tight text-[#0033a0] leading-none lowercase">
            cognizant
          </span>
        </div>
      );

    case 'KPMG':
      return (
        <div className="flex flex-col items-center justify-center select-none">
          <svg viewBox="0 0 120 44" className="w-28 h-10" aria-hidden="true">
            <rect x="28" y="3" width="16" height="16" fill="#00338d" />
            <rect x="48" y="3" width="16" height="16" fill="#00338d" />
            <rect x="68" y="3" width="16" height="16" fill="#00338d" />
            <rect x="88" y="3" width="16" height="16" fill="#00338d" />
            <text
              x="56"
              y="38"
              textAnchor="middle"
              fill="#ffffff"
              stroke="#00338d"
              strokeWidth="2.2"
              fontSize="26"
              fontWeight="900"
              fontStyle="italic"
              letterSpacing="2"
              fontFamily="Arial, sans-serif"
            >
              KPMG
            </text>
          </svg>
        </div>
      );

    case 'Delhivery':
      return (
        <div className="flex items-center justify-center gap-1.5 select-none">
          <span className="w-2.5 h-2.5 bg-[#ef4444] inline-block shrink-0 mt-1" />
          <span className="text-[19px] sm:text-[21px] font-black tracking-tight text-[#111827] uppercase leading-none">
            DELHIVERY
          </span>
        </div>
      );

    case 'Flipkart':
      return (
        <div className="flex items-center justify-center gap-2 select-none">
          <span className="w-7 h-7 rounded-md bg-[#2874f0] text-[#ffe500] font-black italic text-sm flex items-center justify-center shadow-2xs">
            f
          </span>
          <span className="text-[19px] font-bold italic tracking-tight text-[#2874f0]">
            Flipkart
          </span>
        </div>
      );

    case 'Mahindra Group':
      return (
        <div className="flex flex-col items-center justify-center select-none">
          <span className="text-[17px] font-extrabold tracking-wide text-[#dc2626] uppercase leading-none">
            Mahindra
          </span>
          <span className="text-[9px] font-semibold tracking-[0.22em] text-slate-600 uppercase mt-0.5">
            RISE
          </span>
        </div>
      );

    case 'IFFCO-TOKIO':
      return (
        <div className="flex items-center justify-center gap-1.5 select-none">
          <span className="w-2.5 h-6 rounded-sm bg-[#15803d] inline-block" />
          <span className="text-[15px] font-extrabold tracking-tight text-[#15803d]">
            IFFCO-TOKIO
          </span>
        </div>
      );

    case 'T-Series':
      return (
        <div className="flex items-center justify-center gap-2 select-none">
          <span className="w-7 h-7 rounded-full bg-[#dc2626] text-white font-black text-sm flex items-center justify-center">
            T
          </span>
          <span className="text-[16px] font-extrabold tracking-wider text-[#111827] uppercase">
            T-Series
          </span>
        </div>
      );

    case 'CarDekho':
      return (
        <div className="flex items-center justify-center select-none">
          <span className="text-[18px] font-extrabold tracking-tight text-[#111827]">
            Car<span className="text-[#ea580c]">Dekho</span>
          </span>
        </div>
      );

    case 'Tata Steel':
      return (
        <div className="flex flex-col items-center justify-center select-none">
          <span className="text-[17px] font-black tracking-wider text-[#1d4ed8] uppercase leading-none">
            TATA STEEL
          </span>
          <span className="w-12 h-[2px] bg-[#1d4ed8] mt-1 rounded-full" />
        </div>
      );

    case 'HCLTech':
      return (
        <div className="flex items-center justify-center select-none">
          <span className="text-[19px] font-black italic tracking-tight text-[#4338ca]">
            HCL<span className="not-italic font-semibold text-slate-800">Tech</span>
          </span>
        </div>
      );

    default:
      return <span className="font-bold text-base tracking-tight text-[#1a315b]">{name}</span>;
  }
};

export const LearnersWorkAt: React.FC = () => {
  const priorityOrder = ['Infosys', 'GAIL (India)', 'Cognizant', 'KPMG', 'Delhivery'];
  const orderedPartners = [
    ...hiringPartners.filter((p) => priorityOrder.includes(p.name)),
    ...hiringPartners.filter((p) => !priorityOrder.includes(p.name)),
  ];
  const repeatedPartners = [...orderedPartners, ...orderedPartners];

  return (
    <section id="ourlearner" className="pt-10 lg:pt-16 pb-10 lg:pb-14 bg-[#f4f5f7] overflow-hidden">
      <div className="site-container">
        <div className="flex flex-col gap-1.5 mb-7 lg:mb-10 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-black tracking-tight">
            Our learners work at
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-700">
            Top hiring partners of Online Amity University
          </p>
        </div>

        {/* Continuous Seamless Horizontal Logo Marquee */}
        <div className="relative overflow-hidden whitespace-nowrap">
          <div className="marquee-track py-2 cursor-pointer">
            {repeatedPartners.map((company, idx) => (
              <div
                key={`${company.id}-${idx}`}
                className="flex items-center justify-center bg-white px-5 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-gray-200/70 overflow-hidden rounded-md h-[84px] sm:h-[92px] w-[190px] sm:w-[230px] mr-4 shrink-0"
              >
                <PartnerLogoMark name={company.name} accent={company.accent} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
