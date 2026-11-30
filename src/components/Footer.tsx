import React, { useState, useEffect } from 'react';
import { Phone } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { AMITY_WHATSAPP_NUMBER, buildAmityWhatsAppUrl } from '../utils/whatsapp';

interface FooterProps {
  onOpenModal: (courseName?: string, sourceEvent?: 'apply' | 'whatsappModal') => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenModal }) => {
  const [showStickyMobile, setShowStickyMobile] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyMobile(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappHref = buildAmityWhatsAppUrl();

  return (
    <>
      <footer className="bg-gray-900 text-white pt-6 pb-16 sm:pb-6">
        <div className="site-container text-center">
          <p className="text-xs sm:text-sm mb-2 text-slate-300">
            I authorize a representative to contact me via phone and/or email. This will override registry on DND/NDNC.
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            © {new Date().getFullYear()} Amity University Online Admissions. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar (appears on scroll > 100px) */}
      <div
        className={`${
          showStickyMobile ? 'flex' : 'hidden'
        } sm:hidden fixed bottom-0 right-0 w-full bg-white z-40 border-t border-gray-200 shadow-lg`}
      >
        <button
          type="button"
          onClick={() => onOpenModal()}
          className="btn-primary py-3 uppercase w-1/2 rounded-none text-xs font-semibold"
        >
          Apply Now
        </button>
        <a
          href={`tel:+${AMITY_WHATSAPP_NUMBER}`}
          className="btn-secondary py-3 uppercase w-1/2 rounded-none text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Call Now</span>
        </a>
      </div>

      {/* Floating Pulsing WhatsApp Action Button */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp (+91 6388603391)"
        title="WhatsApp Amity University Online (+91 6388603391)"
        className="group fixed z-40 bottom-16 sm:bottom-8 right-3 sm:right-6 flex items-center gap-2 cursor-pointer"
      >
        <span className="hidden md:inline-flex items-center bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-md border border-emerald-100 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all pointer-events-none">
          WhatsApp Us
        </span>
        <span className="relative h-14 w-14 p-1.5 rounded-full flex items-center justify-center shadow-lg">
          <span className="absolute inset-0 animate-pulse bg-green-400/50 rounded-full" />
          <span className="relative z-10 w-12 h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md group-hover:bg-[#20ba59] transition-colors">
            <WhatsAppIcon className="w-7 h-7" />
          </span>
        </span>
      </a>
    </>
  );
};
