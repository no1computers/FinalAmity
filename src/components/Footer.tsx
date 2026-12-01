import React, { useState, useEffect } from 'react';
import { Phone } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { AMITY_WHATSAPP_NUMBER, buildAmityWhatsAppUrl } from '../utils/whatsapp';

interface FooterProps {
  onOpenModal: (courseName?: string, sourceEvent?: 'apply' | 'whatsappModal') => void;
  onNavigate?: (to: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenModal, onNavigate }) => {
  const [showStickyMobile, setShowStickyMobile] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyMobile(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappHref = buildAmityWhatsAppUrl();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(to);
    }
  };

  return (
    <>
      <footer className="bg-gray-900 text-white pt-10 pb-16 sm:pb-8 border-t border-gray-800">
        <div className="site-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-gray-800 text-left">
            <div className="space-y-3">
              <p className="text-base font-bold text-white">Amity University Online</p>
              <p className="text-xs text-slate-400 leading-relaxed">
                UGC-entitled digital campus offering accredited UG, PG, and Dual online degrees
                backed by global rankings, Zero-Cost EMI, and dedicated career assistance.
              </p>
              <p className="text-xs text-slate-400">
                Campus: Sector-125, Noida, Uttar Pradesh — 201313
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#feca21] mb-3">
                Online Programs
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                {[
                  { label: 'Online MBA', href: '/programs/mba' },
                  { label: 'Online BBA', href: '/programs/bba' },
                  { label: 'Online MCA', href: '/programs/mca' },
                  { label: 'Online BCA', href: '/programs/bca' },
                  { label: 'Online B.Com & M.Com', href: '/programs/bcom' },
                  { label: 'View All 13 Programs', href: '/programs' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className="hover:text-[#feca21] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#feca21] mb-3">
                Explore Amity Online
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                {[
                  { label: 'About Us', href: '/about-us' },
                  { label: 'Career Services & Placements', href: '/career-services' },
                  { label: 'Scholarships & Financial Aid', href: '/scholarships' },
                  { label: 'Knowledge Hub & Blogs', href: '/blogs/' },
                  { label: 'Contact Us & Support', href: '/contact-us' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className="hover:text-[#feca21] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#feca21]">
                Admissions Helpline
              </p>
              <p className="text-sm font-bold text-white tabular-nums">+91 6388603391</p>
              <p className="text-xs text-slate-400">
                Speak directly with our admission desk for fee breakdown, scholarships &amp; EMI.
              </p>
              <button
                type="button"
                onClick={() => onOpenModal()}
                className="btn-secondary px-4 py-2 rounded-md text-xs font-bold"
              >
                Request Free Callback
              </button>
            </div>
          </div>

          <div className="pt-6 text-center space-y-1.5">
            <p className="text-xs text-slate-400">
              I authorize a representative to contact me via phone and/or email. This will override
              registry on DND/NDNC.
            </p>
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} Amity University Online Admissions. All rights reserved.
            </p>
          </div>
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
