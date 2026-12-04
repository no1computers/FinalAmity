import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';
import { LeadSourceKey, LeadSourceType, submitLead } from '../utils/leadApi';
import { matchCourseLabel } from './GlobalAdmissionForm';
import { buildAmityWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

export interface BlogLeadFormCardProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  defaultCourse?: string;
  source?: LeadSourceKey;
  sourceType?: LeadSourceType;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName?: string;
}

export const BlogLeadFormCard: React.FC<BlogLeadFormCardProps> = ({
  title = 'Apply Now',
  subtitle = `Get official ${UNIVERSITY_BRAND.universityName} fee structure, Zero-Cost EMI & free admission counselling`,
  buttonText = 'Apply Now',
  defaultCourse = '',
  source = 'blog_inline_form',
  sourceType = 'blog',
  sourceBlogTitle = '',
  sourceBlogSlug = '',
  formName = 'Blog Inline Apply Now Form',
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(() => matchCourseLabel(defaultCourse));
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const matched = matchCourseLabel(defaultCourse);
    if (matched) setCourse(matched);
  }, [defaultCourse]);

  const normalizeIndianPhone = (raw: string): string => {
    const digits = raw.replace(/[^0-9]/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      return digits.slice(1);
    }
    return digits;
  };

  const handlePhoneChange = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      setPhone(digits.slice(2));
      return;
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      setPhone(digits.slice(1));
      return;
    }
    setPhone(digits.slice(0, 12));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = normalizeIndianPhone(phone);

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!course) {
      setError('Please select your preferred course.');
      return;
    }

    setSubmitting(true);
    const res = await submitLead({
      name: cleanName,
      email: cleanEmail,
      countryCode: '91',
      phone: cleanPhone,
      course,
      source,
      sourceType,
      sourceBlogTitle: sourceBlogTitle || undefined,
      sourceBlogSlug: sourceBlogSlug || undefined,
      formName,
      universityName: UNIVERSITY_BRAND.universityName,
      honeypot,
      consent: true,
    });
    setSubmitting(false);

    if (!res.ok) {
      const firstFieldErr = res.errors ? Object.values(res.errors)[0] : '';
      setError(firstFieldErr || res.error || 'Could not submit your enquiry. Please try again.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <section
      aria-label={title || 'Apply Now'}
      className="my-6 rounded-2xl bg-[#0d1f3c] px-5 py-7 sm:px-8 sm:py-9 relative overflow-hidden shadow-md"
    >
      {/* Subtle ambient top-right circular glow matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-8 w-44 h-44 rounded-full bg-[#4c1d95]/30"
      />

      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="text-center space-y-2 mb-6">
          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {title || 'Apply Now'}
          </h3>
          {subtitle && subtitle.trim().length > 0 && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {submitted ? (
          <div className="bg-white/10 border border-white/15 rounded-xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-white">Application Received</h4>
              <p className="text-xs sm:text-sm text-slate-200">
                Thank you, <strong>{name}</strong>. Your enquiry for <strong>{course}</strong> at{' '}
                <strong>{UNIVERSITY_BRAND.universityName}</strong> has been saved. Our counsellor
                will call <strong>+91-{phone}</strong> shortly.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={buildAmityWhatsAppUrl({
                  name,
                  course,
                  phone: `+91 ${phone}`,
                  email,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setPhone('');
                  setEmail('');
                }}
                className="text-xs font-semibold text-slate-200 hover:text-white underline cursor-pointer"
              >
                Submit another enquiry
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            {/* Hidden honeypot input for anti-spam protection */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              name="website_hp"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                placeholder="Your Name *"
                aria-label="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-white text-slate-900 placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
              />

              <input
                type="tel"
                inputMode="numeric"
                placeholder="Phone Number *"
                aria-label="Phone Number"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                required
                className="w-full bg-white text-slate-900 placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
              />

              <input
                type="email"
                placeholder="Email Address *"
                aria-label="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white text-slate-900 placeholder:text-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
              />

              <select
                aria-label="Select Course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                required
                className={`w-full bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#dc2626] ${
                  course ? 'text-slate-900' : 'text-slate-600'
                }`}
              >
                <option value="">Select Course *</option>
                {UNIVERSITY_BRAND.courses.map((c) => (
                  <option key={c.id} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p role="alert" className="text-xs sm:text-sm text-rose-300 text-center font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                buttonText || 'Apply Now'
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
