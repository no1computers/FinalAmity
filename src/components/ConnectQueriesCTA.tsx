import React from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { buildAmityWhatsAppUrl } from '../utils/whatsapp';

interface ConnectQueriesCTAProps {
  onEnquireNow: () => void;
}

export const ConnectQueriesCTA: React.FC<ConnectQueriesCTAProps> = ({ onEnquireNow }) => {
  return (
    <section id="contactus" className="bg-[#1a315b] text-white py-8 lg:py-12 text-center">
      <div className="site-container">
        <div className="flex flex-col items-center justify-center gap-6 lg:gap-8 xl:gap-10">
          <div className="flex flex-col gap-2">
            <h2 className="text-white md:text-xl lg:text-2xl xl:text-3xl font-bold">
              Connect For Your Queries
            </h2>
            <p className="text-sm lg:text-base text-slate-100">
              We are here to help you with your queries. Please feel free to contact us.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onEnquireNow}
              className="bg-white text-[#1a315b] hover:bg-slate-100 px-6 sm:px-8 py-2.5 rounded-md font-semibold text-sm cursor-pointer transition-colors shadow-sm active:scale-[0.98]"
            >
              Enquire Now
            </button>

            <a
              href={buildAmityWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba59] text-white px-6 sm:px-7 py-2.5 rounded-md font-semibold text-sm inline-flex items-center gap-2 transition-colors shadow-sm active:scale-[0.98]"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
