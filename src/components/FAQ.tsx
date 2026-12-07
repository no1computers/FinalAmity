import React, { useState } from 'react';
import { ChevronDown, CheckCircle2, Loader2 } from 'lucide-react';
import { formCountries } from '../data/amityLandingData';
import { WhatsAppIcon } from './WhatsAppIcon';
import { buildAmityWhatsAppUrl } from '../utils/whatsapp';
import { normalizeIndianPhoneDigits, submitLead } from '../utils/leadApi';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';

type FaqCategory = 'General' | 'Academics' | 'Admission';

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

const faqByCategory: Record<FaqCategory, FaqItem[]> = {
  General: [
    {
      id: 1,
      question: 'What is Amity University Online?',
      answer:
        'Amity University Online is a UGC-entitled digital learning university offering globally recognized undergraduate, postgraduate, and dual-degree programs. Designed for working professionals and students, the platform provides the flexibility to advance education and careers without compromising existing commitments.',
    },
    {
      id: 2,
      question: 'Is Amity University Online Accredited ?',
      answer:
        'Yes. Amity University Online programs are UGC-entitled and hold prestigious recognitions including WASC, WES, NIRF, AICTE, and QS rankings, ensuring strong acceptance across employers and global universities.',
    },
    {
      id: 3,
      question: 'What sets Amity University Online apart?',
      answer:
        'Learners receive live and recorded lectures from global faculty, AI-powered career discovery tools, industry-aligned certifications, virtual job fairs, and access to the beSocial student community platform.',
    },
    {
      id: 4,
      question: 'What support services are available for students?',
      answer:
        'Students get dedicated academic advisors, 24/7 LMS support, resume building workshops, mock interview preparation, and placement assistance with 450+ hiring partners.',
    },
    {
      id: 5,
      question: 'How does online learning at Amity University Online work?',
      answer:
        'You learn through an interactive digital campus featuring live weekend sessions, recorded video lectures, digital study guides, continuous assessments, and remotely proctored online exams.',
    },
  ],
  Academics: [
    {
      id: 101,
      question: 'Are the classes live or pre-recorded?',
      answer:
        'All online degree programs include live interactive faculty sessions alongside 24/7 access to recorded lectures and structured e-learning resources.',
    },
    {
      id: 102,
      question: 'How are semester examinations conducted?',
      answer:
        'Semester examinations are conducted 100% online via secure AI-assisted remote proctoring, allowing you to take exams comfortably from anywhere.',
    },
    {
      id: 103,
      question: 'Do online learners receive study materials?',
      answer:
        'Yes, comprehensive digital textbooks, video modules, and reference materials are accessible anytime on the student portal, along with doorstep study kit delivery where applicable.',
    },
    {
      id: 104,
      question: 'Are practical projects and electives part of the curriculum?',
      answer:
        'Yes, programs integrate real-world case studies, industry electives, and capstone projects so learners build job-ready practical skills.',
    },
  ],
  Admission: [
    {
      id: 201,
      question: 'What is the eligibility for Online MBA & PG programs?',
      answer:
        'Applicants should hold a recognized bachelor’s degree in any discipline. Both fresh graduates and working professionals are eligible to apply.',
    },
    {
      id: 202,
      question: 'What documents are required for admission?',
      answer:
        'You need scanned copies of your qualifying academic marksheets, a valid government photo ID, and a passport-size photograph for online verification.',
    },
    {
      id: 203,
      question: 'Are Zero-Cost EMI options available for fee payment?',
      answer:
        'Yes, learners can choose flexible semester-wise fee plans or Zero-Cost monthly EMI options during the admission process.',
    },
    {
      id: 204,
      question: 'How soon is admission confirmed after applying?',
      answer:
        'Once your application, documents, and fee payment are submitted, verification is completed promptly and enrolment confirmation is shared via email.',
    },
  ],
};

export const FAQ: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('General');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Right-side "Talk to an expert" form state
  const [fullName, setFullName] = useState('');
  const [selectedCountryId, setSelectedCountryId] = useState('101');
  const [mobileNo, setMobileNo] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const activeCountry =
    formCountries.find((c) => c.id === selectedCountryId) || formCountries[0];

  const handleCategoryChange = (cat: FaqCategory) => {
    setActiveCategory(cat);
    setOpenIndex(0);
  };

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const cleanPhone =
      selectedCountryId === '101'
        ? normalizeIndianPhoneDigits(mobileNo)
        : mobileNo.replace(/[^0-9]/g, '');

    if (!fullName.trim()) errs.fullName = 'Please enter your full name';
    if (!cleanPhone) {
      errs.mobileNo = 'Please enter mobile number';
    } else if (selectedCountryId === '101' && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errs.mobileNo = 'Enter valid 10-digit mobile number';
    } else if (cleanPhone.length < 5 || cleanPhone.length > 15) {
      errs.mobileNo = 'Enter valid phone number';
    }
    if (!emailAddress.trim() || !/^\S+@\S+\.\S+$/.test(emailAddress)) {
      errs.emailAddress = 'Please enter a valid email';
    }
    if (!consentChecked) {
      errs.consent = 'Please accept the consent to proceed';
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    const res = await submitLead({
      name: fullName.trim(),
      email: emailAddress.trim(),
      countryCode: activeCountry.code,
      phone: cleanPhone,
      source: 'faq_expert',
      sourceType: 'website',
      formName: 'FAQ Talk to an Expert Form',
      universityName: UNIVERSITY_BRAND.universityName,
      honeypot,
      consent: consentChecked,
    });
    setIsSubmitting(false);
    if (!res.ok) {
      setErrors({
        ...(res.errors || {}),
        form: res.error || 'Submission failed. Please try again.',
      });
      return;
    }
    setIsSubmitted(true);
  };

  const currentFaqs = faqByCategory[activeCategory];

  return (
    <section id="faq" className="py-10 lg:py-16 bg-[#f8fafc]">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Card: Frequently Asked Questions with 3 Tabs */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200/80 shadow-[0_6px_28px_rgba(19,41,75,0.06)] p-6 sm:p-8 h-full">
            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-[#13294b] mb-5 tracking-tight">
              Frequently Asked Questions
            </h2>

            {/* Category Pill Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 mb-6">
              {(['General', 'Academics', 'Admission'] as FaqCategory[]).map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
                    className={`px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#13294b] text-white border-[#13294b]'
                        : 'bg-white text-[#13294b] border-[#13294b]/60 hover:bg-[#13294b]/5'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Accordion Items */}
            <div className="divide-y divide-gray-100">
              {currentFaqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm sm:text-base font-medium text-[#13294b] hover:text-[#1a315b] transition-colors outline-none cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#13294b] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="pb-4 pt-0 text-slate-600 text-xs sm:text-sm leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Card: Still have questions? Talk to an expert */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200/80 shadow-[0_6px_28px_rgba(19,41,75,0.06)] p-6 sm:p-8 flex flex-col justify-between h-full">
            <div>
              <h3 className="text-2xl sm:text-[26px] font-bold text-[#13294b] leading-snug mb-6">
                Still have questions? Talk to an expert
              </h3>

            {isSubmitted ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-bold text-[#13294b]">
                  Counselling Request Received!
                </h4>
                <p className="text-sm text-slate-600">
                  Thank you, <strong>{fullName}</strong>. Our expert will reach out on{' '}
                  <strong>
                    +{activeCountry.code} {mobileNo}
                  </strong>{' '}
                  shortly.
                </p>
                <a
                  href={buildAmityWhatsAppUrl({
                    name: fullName,
                    phone: `+${activeCountry.code} ${mobileNo}`,
                    email: emailAddress,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Connect on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFullName('');
                    setMobileNo('');
                    setEmailAddress('');
                  }}
                  className="text-xs font-semibold text-[#13294b] hover:underline cursor-pointer"
                >
                  Submit another query
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                  name="website_hp"
                />
                {/* Full Name */}
                <div>
                  <input
                    type="text"
                    aria-label="Full Name"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#f3f5f8] border border-gray-200/80 rounded-lg px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#13294b]"
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
                  )}
                </div>

                {/* Country Code + Mobile No. */}
                <div>
                  <div className="flex items-center gap-2.5">
                    <select
                      aria-label="Country code"
                      value={selectedCountryId}
                      onChange={(e) => setSelectedCountryId(e.target.value)}
                      className="bg-[#f3f5f8] border border-gray-200/80 rounded-lg px-3 py-3 text-sm text-slate-700 focus:outline-none focus:border-[#13294b] shrink-0"
                    >
                      {formCountries.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name === 'India' ? 'IN' : c.name.slice(0, 2).toUpperCase()} +{c.code}
                        </option>
                      ))}
                    </select>

                    <input
                      type="tel"
                      inputMode="numeric"
                      aria-label="Mobile No."
                      placeholder="Mobile No."
                      value={mobileNo}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setMobileNo(
                          selectedCountryId === '101'
                            ? normalizeIndianPhoneDigits(raw).slice(0, 12)
                            : raw.replace(/[^0-9]/g, '').slice(0, 15)
                        );
                      }}
                      className="w-full bg-[#f3f5f8] border border-gray-200/80 rounded-lg px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#13294b]"
                    />
                  </div>
                  {errors.mobileNo && (
                    <p className="text-red-500 text-xs mt-1">{errors.mobileNo}</p>
                  )}
                </div>

                {/* Email Address */}
                <div>
                  <input
                    type="email"
                    aria-label="Email Address"
                    placeholder="Email Address"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="w-full bg-[#f3f5f8] border border-gray-200/80 rounded-lg px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#13294b]"
                  />
                  {errors.emailAddress && (
                    <p className="text-red-500 text-xs mt-1">{errors.emailAddress}</p>
                  )}
                </div>

                {/* Consent Checkbox */}
                <div>
                  <button
                    type="button"
                    onClick={() => setConsentChecked((prev) => !prev)}
                    className="flex items-start gap-3 text-left cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full border-2 border-[#13294b] flex items-center justify-center shrink-0 transition-colors ${
                        consentChecked ? 'bg-white' : 'bg-transparent'
                      }`}
                    >
                      {consentChecked && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#13294b]" />
                      )}
                    </span>
                    <span className="text-[11px] text-slate-500 leading-relaxed">
                      By entering these details I agree that Amity University Online and its
                      associates can contact me with updates &amp; notifications via Email, SMS,
                      WhatsApp, and Voice call. This consent will override any registration for
                      DNC / NDNC.
                    </span>
                  </button>
                  {errors.consent && (
                    <p className="text-red-500 text-xs mt-1">{errors.consent}</p>
                  )}
                </div>

                {errors.form && (
                  <p className="text-red-600 text-xs text-center font-medium">{errors.form}</p>
                )}

                {/* Bright Gold CTA Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#feca21] hover:bg-[#eab308] border border-[#13294b] text-[#13294b] font-bold text-sm sm:text-base shadow-sm cursor-pointer transition-colors flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    'Get Free Counselling'
                  )}
                </button>
              </form>
            )}
            </div>

            {/* 3-Column Trust Stats Footer matching amityonline.com */}
            <div className="grid grid-cols-3 divide-x divide-gray-300/80 pt-5 mt-5 text-center">
              <div className="px-1.5">
                <p className="text-sm sm:text-base font-bold text-[#13294b] tabular-nums">
                  250,000+
                </p>
                <p className="text-[11px] sm:text-xs text-[#13294b]/85 mt-0.5 leading-snug">
                  Learner Community
                </p>
              </div>
              <div className="px-1.5">
                <p className="text-sm sm:text-base font-bold text-[#13294b] tabular-nums">
                  100%
                </p>
                <p className="text-[11px] sm:text-xs text-[#13294b]/85 mt-0.5 leading-snug">
                  Placement Assistance
                </p>
              </div>
              <div className="px-1.5">
                <p className="text-sm sm:text-base font-bold text-[#13294b] tabular-nums">
                  450+
                </p>
                <p className="text-[11px] sm:text-xs text-[#13294b]/85 mt-0.5 leading-snug">
                  Hiring Partners
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
