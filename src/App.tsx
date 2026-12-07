import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { HeroBannerSlider } from './components/HeroBannerSlider';
import { RankingAccreditation } from './components/RankingAccreditation';
import { ProgramsSection, ProgramTab } from './components/ProgramsSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { GlobalPresenceSection } from './components/GlobalPresenceSection';
import { CareerServicesSection } from './components/CareerServicesSection';
import { SampleCertificateSection } from './components/SampleCertificateSection';
import { LearnersWorkAt } from './components/LearnersWorkAt';
import { GlobalCareerImpact } from './components/GlobalCareerImpact';
import { AdmissionProcess } from './components/AdmissionProcess';
import { BlogSection } from './components/BlogSection';
import { FAQ } from './components/FAQ';
import { ConnectQueriesCTA } from './components/ConnectQueriesCTA';
import { Footer } from './components/Footer';
import type { BlogLeadContext } from './components/ApplyModal';
import type { OfficialPageKey } from './components/OfficialPages';
import { AdminAuthProvider } from './components/admin/AdminAuthContext';
import { getProgramSeoBySlug } from './utils/programRouteMeta';

const ApplyModal = lazy(() =>
  import('./components/ApplyModal').then((m) => ({ default: m.ApplyModal }))
);
const OfficialPages = lazy(() =>
  import('./components/OfficialPages').then((m) => ({ default: m.OfficialPages }))
);
const ProgramDetailsPage = lazy(() =>
  import('./components/ProgramDetailsPage').then((m) => ({ default: m.ProgramDetailsPage }))
);
const PublicBlogPages = lazy(() =>
  import('./components/PublicBlogPages').then((m) => ({ default: m.PublicBlogPages }))
);
const AdminRouter = lazy(() =>
  import('./components/admin/AdminRouter').then((m) => ({ default: m.AdminRouter }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-white flex items-center justify-center p-6">
    <div className="text-center space-y-2">
      <div className="w-8 h-8 border-2 border-[#13294b] border-t-transparent rounded-full animate-spin mx-auto" />
      <p className="text-xs font-medium text-slate-500">Loading Amity University Online...</p>
    </div>
  </div>
);

function AppShell() {
  const [pathname, setPathname] = useState(() => {
    if (typeof window === 'undefined') return '/';
    if (window.location.hash.includes('type=recovery') && window.location.hash.includes('access_token=')) {
      return '/admin/login';
    }
    return window.location.pathname;
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [sourceEvent, setSourceEvent] = useState<'apply' | 'whatsappModal'>('apply');
  const [blogContext, setBlogContext] = useState<BlogLeadContext | undefined>(undefined);
  const [programTab, setProgramTab] = useState<ProgramTab>('ALL');
  const hasOpenedModalRef = useRef(false);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState(null, '', to);
    }
    setPathname(window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (
      window.location.hash.includes('type=recovery') &&
      window.location.hash.includes('access_token=') &&
      window.location.pathname !== '/admin/login'
    ) {
      window.history.replaceState(null, '', `/admin/login${window.location.hash}`);
      setPathname('/admin/login');
    }
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const isAdminRoute = /^\/admin(?:\/|$)/i.test(pathname);
  const isBlogRoute = /^\/(?:blogs|blog)(?:\/|$)/i.test(pathname);
  const cleanPathname = pathname.replace(/\/+$/, '') || '/';
  const isHomeRoute = cleanPathname === '/';
  const officialSlugMatch = cleanPathname.match(
    /^\/(career-services|scholarships|about-us|contact-us)$/i
  );
  const officialPageKey = officialSlugMatch
    ? (officialSlugMatch[1].toLowerCase() as OfficialPageKey)
    : null;
  const programRouteMatch = cleanPathname.match(/^\/programs(?:\/([a-z0-9.+-]+))?$/i);
  const isProgramsIndexRoute = cleanPathname === '/programs';
  const matchedProgram =
    programRouteMatch && programRouteMatch[1]
      ? getProgramSeoBySlug(programRouteMatch[1])
      : null;
  const isProgramRoute = isProgramsIndexRoute || Boolean(matchedProgram);
  const isNotFoundRoute =
    !isHomeRoute && !isAdminRoute && !isBlogRoute && !isProgramRoute && !officialPageKey;

  useEffect(() => {
    if (isAdminRoute || isBlogRoute) return;

    const origin = window.location.origin;
    const canonicalPath = officialPageKey
      ? `/${officialPageKey}/`
      : isProgramRoute
      ? matchedProgram
        ? `/programs/${matchedProgram.slug}/`
        : '/programs/'
      : '/';
    const canonicalUrl = `${origin}${canonicalPath}`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalUrl;

    const ogImage = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImage && ogImage.getAttribute('content')?.startsWith('/')) {
      ogImage.content = `${origin}/og-cover.jpg`;
    }

    const setMetaContent = (selector: string, val: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = val;
    };

    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (isNotFoundRoute) {
      if (robots) robots.content = 'noindex, nofollow';
      document.title = 'Page Not Found | Amity University Online';
      return;
    }

    if (robots) {
      robots.content = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    }

    let nextTitle = 'Amity University Online | UGC-Entitled Online Degrees';
    let nextDesc =
      'Apply for UGC-entitled Online MBA, BBA, BCA, MCA, B.Com & BA degrees from Amity University Online with No-Cost EMI and career support.';

    if (officialPageKey === 'career-services') {
      nextTitle = 'Career Services & Placements | Amity University Online';
      nextDesc =
        'Explore Amity University Online placement assistance, AI resume builder, virtual job fairs, mock interviews, and 450+ corporate hiring partners.';
    } else if (officialPageKey === 'scholarships') {
      nextTitle = 'Scholarships & Zero-Cost EMI | Amity University Online';
      nextDesc =
        'Discover merit scholarships, defence & alumni concessions, and flexible Zero-Cost EMI plans for Amity University Online UG and PG degree programs.';
    } else if (officialPageKey === 'about-us') {
      nextTitle = 'About Us & Global Accreditations | Amity University Online';
      nextDesc =
        'Learn about Amity University Online — UGC-entitled digital campus with WASC, WES, AICTE, NIRF, and QS global recognitions serving 250,000+ learners.';
    } else if (officialPageKey === 'contact-us') {
      nextTitle = 'Contact Us & Admissions Helpline | Amity University Online';
      nextDesc =
        'Connect with the Amity University Online admissions desk (+91 6388603391) for course fees, eligibility checks, counselling, and application support.';
    } else if (matchedProgram) {
      nextTitle = `${matchedProgram.fullTitle} | Amity University Online`;
      nextDesc = matchedProgram.description;
    } else if (isProgramsIndexRoute) {
      nextTitle = 'Online UG & PG Degree Programs | Amity University Online';
      nextDesc =
        'Compare all 13 UGC-entitled Online UG, PG, and Integrated Dual Degree programs at Amity University Online including MBA, MCA, BBA, BCA, B.Com, and M.Sc.';
    }

    document.title = nextTitle;
    setMetaContent('meta[name="description"]', nextDesc);
    setMetaContent('meta[property="og:title"]', nextTitle);
    setMetaContent('meta[property="og:description"]', nextDesc);
    setMetaContent('meta[name="twitter:title"]', nextTitle);
    setMetaContent('meta[name="twitter:description"]', nextDesc);
  }, [
    isAdminRoute,
    isBlogRoute,
    isNotFoundRoute,
    isProgramRoute,
    isProgramsIndexRoute,
    matchedProgram,
    officialPageKey,
  ]);

  useEffect(() => {
    if (isAdminRoute) return;
    const timer = setTimeout(() => {
      if (!hasOpenedModalRef.current) {
        hasOpenedModalRef.current = true;
        setSelectedCourse('');
        setSourceEvent('apply');
        setBlogContext(undefined);
        setModalOpen(true);
      }
    }, 30000);
    return () => clearTimeout(timer);
  }, [isAdminRoute]);

  const handleOpenModal = (
    courseName?: string,
    eventType: 'apply' | 'whatsappModal' = 'apply',
    blogCtx?: BlogLeadContext
  ) => {
    hasOpenedModalRef.current = true;
    setSelectedCourse(courseName || '');
    setSourceEvent(eventType);
    setBlogContext(blogCtx);
    setModalOpen(true);
  };

  if (isAdminRoute) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <AdminRouter pathname={pathname} onNavigate={navigate} />
      </Suspense>
    );
  }

  if (isBlogRoute) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <PublicBlogPages
          pathname={pathname}
          onNavigate={navigate}
          onOpenApplyModal={handleOpenModal}
        />
        {modalOpen && (
          <Suspense fallback={null}>
            <ApplyModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              defaultCourse={selectedCourse}
              sourceEvent={sourceEvent}
              blogContext={blogContext}
            />
          </Suspense>
        )}
      </Suspense>
    );
  }

  if (officialPageKey) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <OfficialPages
          page={officialPageKey}
          onNavigate={navigate}
          onOpenModal={handleOpenModal}
          onSelectProgramTab={(tab) => setProgramTab(tab)}
        />
        {modalOpen && (
          <Suspense fallback={null}>
            <ApplyModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              defaultCourse={selectedCourse}
              sourceEvent={sourceEvent}
              blogContext={blogContext}
            />
          </Suspense>
        )}
      </Suspense>
    );
  }

  if (isProgramRoute) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <ProgramDetailsPage
          slug={matchedProgram ? matchedProgram.slug : undefined}
          onNavigate={navigate}
          onOpenModal={handleOpenModal}
          onSelectProgramTab={(tab) => setProgramTab(tab)}
        />
        {modalOpen && (
          <Suspense fallback={null}>
            <ApplyModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              defaultCourse={selectedCourse}
              sourceEvent={sourceEvent}
              blogContext={blogContext}
            />
          </Suspense>
        )}
      </Suspense>
    );
  }

  if (isNotFoundRoute) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col">
        <Header
          onOpenModal={handleOpenModal}
          onSelectProgramTab={(tab) => {
            setProgramTab(tab);
            navigate('/');
          }}
          onNavigate={navigate}
        />
        <main className="flex-1 flex items-center justify-center px-4 py-20 bg-slate-50">
          <div className="max-w-lg w-full bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-4 shadow-xs">
            <p className="text-xs font-bold tracking-widest uppercase text-[#1a315b]">
              Error 404
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#13294b]">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              The page you requested does not exist or may have moved. Explore our UGC-entitled
              online degree programs or read our official career guides.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Go to Homepage
              </button>
              <button
                type="button"
                onClick={() => navigate('/blogs/')}
                className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm font-semibold text-[#13294b] hover:bg-gray-50 cursor-pointer"
              >
                Browse All Blogs
              </button>
            </div>
          </div>
        </main>
        <Footer onOpenModal={handleOpenModal} onNavigate={navigate} />
        {modalOpen && (
          <Suspense fallback={null}>
            <ApplyModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              defaultCourse={selectedCourse}
              sourceEvent={sourceEvent}
              blogContext={blogContext}
            />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* 1. Top Navbar */}
      <Header
        onOpenModal={handleOpenModal}
        onSelectProgramTab={(tab) => setProgramTab(tab)}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {/* 2. Hero Banner Slider */}
        <HeroBannerSlider onOpenModal={handleOpenModal} />

        {/* 3. Ranking & Accreditation */}
        <RankingAccreditation />

        {/* 4. Top Online UG & PG Programs */}
        <ProgramsSection
          activeTab={programTab}
          onTabChange={setProgramTab}
          onViewDetails={(programSlug) => navigate(`/programs/${programSlug}`)}
          onApplyCourse={(course) =>
            handleOpenModal(course, 'apply', {
              sourceType: 'landing_page',
              formName: 'Programs Card Apply Now',
            })
          }
        />

        {/* 5. Why Choose Online Amity? */}
        <WhyChooseSection />

        {/* 6. Limitless Learning With Our Global Presence */}
        <GlobalPresenceSection />

        {/* 7. Our Career Services, Designed for Growth */}
        <CareerServicesSection
          onOpenModal={() =>
            handleOpenModal(undefined, 'apply', {
              sourceType: 'landing_page',
              formName: 'Career Services Apply Now',
            })
          }
        />

        {/* 8. Online Amity University Sample Certificate */}
        <SampleCertificateSection
          onApplyNow={() =>
            handleOpenModal(undefined, 'apply', {
              sourceType: 'landing_page',
              formName: 'Sample Certificate Apply Now',
            })
          }
        />

        {/* 7. Our learners work at (Marquee) */}
        <LearnersWorkAt />

        {/* 8. Global Career Impact & Next-Gen Career Services */}
        <GlobalCareerImpact
          onOpenModal={() =>
            handleOpenModal(undefined, 'apply', {
              sourceType: 'landing_page',
              formName: 'Career Services Apply Now',
            })
          }
        />

        {/* 9. Admission Process */}
        <AdmissionProcess />

        {/* 9. Blog & Career Insights */}
        <BlogSection
          onNavigate={navigate}
          onApplyFromBlog={(course) =>
            handleOpenModal(course, 'apply', {
              sourceType: 'blog',
              formName: 'Homepage Blog Section CTA',
            })
          }
        />

        {/* 10. Frequently Asked Questions */}
        <FAQ />

        {/* 11. Connect For Your Queries */}
        <ConnectQueriesCTA
          onEnquireNow={() =>
            handleOpenModal(undefined, 'apply', {
              sourceType: 'landing_page',
              formName: 'Connect Queries CTA',
            })
          }
        />
      </main>

      {/* 11. Footer + Sticky Mobile CTA + Floating WhatsApp */}
      <Footer onOpenModal={handleOpenModal} onNavigate={navigate} />

      {/* 12. Application / Counselling Modal */}
      {modalOpen && (
        <Suspense fallback={null}>
          <ApplyModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            defaultCourse={selectedCourse}
            sourceEvent={sourceEvent}
            blogContext={blogContext}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <AppShell />
    </AdminAuthProvider>
  );
}
