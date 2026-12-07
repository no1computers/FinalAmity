import React, { useState, useRef, useEffect } from 'react';
import {
  Phone,
  ChevronDown,
  Menu,
  X,
  GraduationCap,
  FileCheck,
  BookOpen,
  Briefcase,
  Award,
  Building2,
  PhoneCall,
} from 'lucide-react';
import { ProgramTab } from './ProgramsSection';
import { AMITY_WHATSAPP_NUMBER } from '../utils/whatsapp';

interface HeaderProps {
  onOpenModal: (courseName?: string, sourceEvent?: 'apply' | 'whatsappModal') => void;
  onSelectProgramTab: (tab: ProgramTab) => void;
  onNavigate?: (to: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenModal,
  onSelectProgramTab,
  onNavigate,
}) => {
  const [programsMenuOpen, setProgramsMenuOpen] = useState(false);
  const [admissionsMenuOpen, setAdmissionsMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProgramsMenuOpen(false);
        setAdmissionsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToSection = (id: string) => {
    setProgramsMenuOpen(false);
    setAdmissionsMenuOpen(false);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (onNavigate) {
      if (id === 'blog') {
        onNavigate('/blogs/');
      } else if (id === 'programs') {
        onNavigate('/programs');
      } else {
        onNavigate('/');
      }
    }
  };

  const handleProgramClick = (tab: ProgramTab) => {
    onSelectProgramTab(tab);
    scrollToSection('programs');
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs py-2 sm:py-3 border-b border-gray-100 shadow-2xs">
      <div className="site-container">
        <div className="relative flex items-center" ref={menuRef}>
          <div className="w-full flex items-center justify-between gap-4">
            {/* Amity University Online Brand Logo */}
            <a
              href="/"
              onClick={(e) => {
                if (window.location.pathname !== '/' && onNavigate) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
              className="flex shrink-0 items-center w-[125px] max-h-[58px] sm:w-[160px] sm:max-h-[65px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a315b] rounded-md"
              aria-label="Amity University Online Home"
            >
              <img
                src="/assets/aistudio/image_d37280ba.png"
                alt="Amity University Online"
                width={160}
                height={65}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </a>

            {/* Official-Style Center/Right Navigation Buttons (Programs, Admissions, Blog) */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              {/* Programs Button with Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProgramsMenuOpen((prev) => !prev);
                    setAdmissionsMenuOpen(false);
                  }}
                  aria-expanded={programsMenuOpen}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-[#1a315b]/5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-[#1a315b]" aria-hidden="true" />
                  <span>Programs</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      programsMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {programsMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-lg border border-gray-200 shadow-xl py-2 z-50">
                    <button
                      type="button"
                      onClick={() => handleProgramClick('ALL')}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b] flex items-center justify-between cursor-pointer"
                    >
                      <span>All Online Programs</span>
                      <span className="text-xs text-slate-400">13</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProgramClick('PG')}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b] flex items-center justify-between cursor-pointer"
                    >
                      <span>Post Graduate (MBA, MCA, M.Com)</span>
                      <span className="text-xs text-slate-400">2 Yrs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProgramClick('UG')}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b] flex items-center justify-between cursor-pointer"
                    >
                      <span>Under Graduate (BBA, BCA, BA)</span>
                      <span className="text-xs text-slate-400">3 Yrs</span>
                    </button>
                    <a
                      href="/programs"
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          setProgramsMenuOpen(false);
                          onNavigate('/programs');
                        }
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b] flex items-center justify-between border-t border-gray-100 mt-1"
                    >
                      <span>Compare Program Syllabus &amp; Fees</span>
                      <span className="text-xs text-[#1a315b] font-semibold">View &rarr;</span>
                    </a>
                    <div className="border-t border-gray-100 mt-1 pt-1 px-3">
                      <button
                        type="button"
                        onClick={() => {
                          setProgramsMenuOpen(false);
                          onOpenModal('MBA', 'apply');
                        }}
                        className="w-full py-2 rounded-md btn-secondary text-xs font-semibold text-center cursor-pointer"
                      >
                        Request Program Counselling
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Career Services */}
              <a
                href="/career-services"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    setProgramsMenuOpen(false);
                    setAdmissionsMenuOpen(false);
                    onNavigate('/career-services');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-[#1a315b]/5 transition-colors whitespace-nowrap"
              >
                <Briefcase className="w-4 h-4 text-[#1a315b]" aria-hidden="true" />
                <span>Career Services</span>
              </a>

              {/* Scholarships */}
              <a
                href="/scholarships"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    setProgramsMenuOpen(false);
                    setAdmissionsMenuOpen(false);
                    onNavigate('/scholarships');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-[#1a315b]/5 transition-colors whitespace-nowrap"
              >
                <Award className="w-4 h-4 text-[#1a315b]" aria-hidden="true" />
                <span>Scholarships</span>
              </a>

              {/* Admissions Button with Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAdmissionsMenuOpen((prev) => !prev);
                    setProgramsMenuOpen(false);
                  }}
                  aria-expanded={admissionsMenuOpen}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-[#1a315b]/5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileCheck className="w-4 h-4 text-[#1a315b]" aria-hidden="true" />
                  <span>Admissions</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      admissionsMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {admissionsMenuOpen && (
                  <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-lg border border-gray-200 shadow-xl py-2 z-50">
                    <button
                      type="button"
                      onClick={() => scrollToSection('admissionprocess')}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b] cursor-pointer"
                    >
                      Admission Process (4 Steps)
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('ranking')}
                      className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b] cursor-pointer"
                    >
                      Approvals &amp; Accreditations
                    </button>
                    <a
                      href="/about-us"
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          setAdmissionsMenuOpen(false);
                          onNavigate('/about-us');
                        }
                      }}
                      className="block w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b]"
                    >
                      About Amity Online
                    </a>
                    <a
                      href="/contact-us"
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          setAdmissionsMenuOpen(false);
                          onNavigate('/contact-us');
                        }
                      }}
                      className="block w-full text-left px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-[#1a315b]/5 hover:text-[#1a315b]"
                    >
                      Contact &amp; Helpline
                    </a>
                  </div>
                )}
              </div>

              {/* Blog Button */}
              <button
                type="button"
                onClick={() => scrollToSection('blog')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-[#1a315b]/5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#1a315b]" aria-hidden="true" />
                <span>Blog</span>
              </button>
            </div>

            {/* Primary CTA Buttons & Mobile Toggle */}
            <div className="flex items-center gap-2">
              <button
                id="clickModal"
                type="button"
                onClick={() => onOpenModal()}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap h-10 rounded-md px-4 sm:px-6 btn-primary shadow-xs active:scale-[0.98]"
              >
                Apply Now
              </button>

              <a
                href={`tel:+${AMITY_WHATSAPP_NUMBER}`}
                className="hidden sm:inline-flex items-center justify-center gap-2 whitespace-nowrap h-10 rounded-md px-5 btn-secondary shadow-xs active:scale-[0.98]"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call Now</span>
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-gray-200 text-[#1a315b] hover:bg-gray-50 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 pb-2 border-t border-gray-100 space-y-1">
            <button
              type="button"
              onClick={() => handleProgramClick('ALL')}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Programs (UG, PG &amp; Dual)</span>
            </button>
            <a
              href="/career-services"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (onNavigate) onNavigate('/career-services');
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-gray-50 flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4" />
              <span>Career Services &amp; Placements</span>
            </a>
            <a
              href="/scholarships"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (onNavigate) onNavigate('/scholarships');
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-gray-50 flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Scholarships &amp; EMI</span>
            </a>
            <a
              href="/about-us"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (onNavigate) onNavigate('/about-us');
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-gray-50 flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>About Amity Online</span>
            </a>
            <a
              href="/contact-us"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (onNavigate) onNavigate('/contact-us');
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-gray-50 flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Contact Us</span>
            </a>
            <a
              href="/blogs/"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (onNavigate) {
                  onNavigate('/blogs/');
                } else {
                  window.history.pushState(null, '', '/blogs/');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#1a315b] hover:bg-gray-50 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse All Blogs</span>
            </a>
            <a
              href={`tel:+${AMITY_WHATSAPP_NUMBER}`}
              onClick={() => setMobileMenuOpen(false)}
              className="sm:hidden w-full text-left px-3 py-2.5 rounded-md text-sm font-semibold text-[#13294b] bg-[#feca21]/25 hover:bg-[#feca21]/40 flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Call Admissions Helpline</span>
            </a>
          </div>
        )}
      </div>
    </nav>
  );
};
