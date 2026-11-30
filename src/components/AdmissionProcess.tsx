import React from 'react';
import { Monitor, ScrollText, FileUp, Send } from 'lucide-react';
import { admissionSteps } from '../data/amityLandingData';

export const AdmissionProcess: React.FC = () => {
  const getStepIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <Monitor className="w-8 h-8 mx-auto" aria-hidden="true" />;
      case 1:
        return <ScrollText className="w-8 h-8 mx-auto" aria-hidden="true" />;
      case 2:
        return <FileUp className="w-8 h-8 mx-auto" aria-hidden="true" />;
      default:
        return <Send className="w-8 h-8 mx-auto" aria-hidden="true" />;
    }
  };

  return (
    <section id="admissionprocess" className="py-8 pt-6 lg:py-16 bg-gray-100 text-center">
      <div className="site-container">
        {/* Header */}
        <div className="flex flex-col items-center justify-center mb-6 lg:mb-10">
          <h2 className="mb-1">Admission Process</h2>
          <p className="text-sm sm:text-base text-slate-700 max-w-2xl">
            We are committed to providing a seamless and efficient admission process for our students.
          </p>
        </div>

        {/* White Elevated Card */}
        <div className="bg-white p-4 pt-8 lg:p-8 lg:pt-12 rounded-xl shadow-lg">
          <div className="grid grid-cols-12 gap-6 lg:gap-0">
            {admissionSteps.map((stepItem, idx) => (
              <div
                key={stepItem.id}
                className="mb-4 lg:mb-0 border-t-2 border-[#1a315b]/15 col-span-12 sm:col-span-6 lg:col-span-3"
              >
                <div className="px-3 space-y-2">
                  {/* Step Number Circle sitting on top border */}
                  <span className="flex items-center justify-center border-2 border-[#1a315b] text-[#1a315b] font-semibold rounded-full -mt-4 w-[30px] h-[30px] mx-auto bg-white text-sm tabular-nums">
                    {idx + 1}
                  </span>

                  {/* Step Icon Circle */}
                  <div className="flex items-center justify-center mx-auto my-4 bg-[#1a315b]/10 text-[#1a315b] rounded-full p-2 w-[60px] h-[60px]">
                    {getStepIcon(idx)}
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900">
                    {stepItem.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {stepItem.description}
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
