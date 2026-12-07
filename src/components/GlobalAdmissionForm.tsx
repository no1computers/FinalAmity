import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';
import { formCountries, indianStates } from '../data/amityLandingData';
import { UNIVERSITY_BRAND } from '../utils/universityConfig';
import { WhatsAppIcon } from './WhatsAppIcon';
import { buildAmityWhatsAppUrl } from '../utils/whatsapp';
import { LeadSourceKey, LeadSourceType, normalizeIndianPhoneDigits, submitLead } from '../utils/leadApi';

export function matchCourseLabel(input?: string): string {
  if (!input) return '';
  const normalized = input.toLowerCase().trim();
  const compact = normalized.replace(/\s+/g, '');

  const exact = UNIVERSITY_BRAND.courses.find(
    (c) =>
      c.label.toLowerCase() === normalized ||
      c.label.toLowerCase().replace(/\s+/g, '') === compact
  );
  if (exact) return exact.label;

  if (compact.includes('b.com+mba') || (normalized.includes('b.com') && normalized.includes('mba'))) {
    return 'B.Com + MBA';
  }
  if (compact.includes('bba+mba') || (normalized.includes('bba') && normalized.includes('mba'))) {
    return 'BBA + MBA';
  }
  if (compact.includes('bca+mca') || (normalized.includes('bca') && normalized.includes('mca'))) {
    return 'BCA + MCA';
  }
  if (normalized.includes('executive') && normalized.includes('mba')) {
    return 'MBA Executive';
  }
  if (normalized.includes('master of business')) return 'MBA';
  if (normalized.includes('bachelor of business')) return 'BBA';
  if (normalized.includes('master of computer')) return 'MCA';
  if (normalized.includes('bachelor of computer')) return 'BCA';
  if (normalized.includes('bachelor of commerce')) return 'B.COM';
  if (normalized.includes('master of commerce')) return 'M.COM';
  if (normalized.includes('bachelor of arts')) return 'BA';
  if (normalized.includes('master of arts')) return 'MA';
  if (normalized.includes('master of science')) return 'M.SC';

  const sortedByLength = [...UNIVERSITY_BRAND.courses].sort(
    (a, b) => b.label.length - a.label.length
  );
  const wordMatched = sortedByLength.find((c) => {
    const escaped = c.label.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(normalized);
  });
  return wordMatched ? wordMatched.label : '';
}

export interface GlobalAdmissionFormProps {
  mode?: 'modal' | 'inline';
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  defaultCourse?: string;
  source?: LeadSourceKey;
  sourceType?: LeadSourceType;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName?: string;
  onSuccessDone?: () => void;
}

export const GlobalAdmissionForm: React.FC<GlobalAdmissionFormProps> = ({
  mode = 'inline',
  title = `Enquire for ${UNIVERSITY_BRAND.universityName}`,
  subtitle = 'Get official fee details, Zero-Cost EMI options, and free admission counselling.',
  submitLabel = 'Submit Enquiry',
  defaultCourse = '',
  source = 'apply_modal',
  sourceType = 'website',
  sourceBlogTitle = '',
  sourceBlogSlug = '',
  formName = 'Global Admission Enquiry Form',
  onSuccessDone,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCountryId, setSelectedCountryId] = useState('101');
  const [phone, setPhone] = useState('');
  const [stateValue, setStateValue] = useState('');
  const [courseValue, setCourseValue] = useState(() => matchCourseLabel(defaultCourse));
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const matched = matchCourseLabel(defaultCourse);
    if (matched) setCourseValue(matched);
  }, [defaultCourse]);

  const activeCountry =
    formCountries.find((c) => c.id === selectedCountryId) || formCountries[0];

  const validate = () => {
    const errs: Record<string, string> = {};
    const cleanPhone =
      selectedCountryId === '101'
        ? normalizeIndianPhoneDigits(phone)
        : phone.replace(/[^0-9]/g, '');
    if (!name.trim() || name.trim().length < 2) errs.name = 'Name is required';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) errs.email = 'Invalid email';
    if (!cleanPhone) {
      errs.phone = 'Number is required';
    } else if (selectedCountryId === '101' && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errs.phone = 'Enter valid 10-digit mobile number';
    } else if (cleanPhone.length < 5 || cleanPhone.length > 15) {
      errs.phone = 'Invalid number';
    }
    if (!stateValue) errs.state = 'State is required';
    if (!courseValue) errs.course = 'Course is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const cleanPhone =
      selectedCountryId === '101'
        ? normalizeIndianPhoneDigits(phone)
        : phone.replace(/[^0-9]/g, '');
    setIsSubmitting(true);
    const res = await submitLead({
      name: name.trim(),
      email: email.trim(),
      countryCode: activeCountry.code,
      phone: cleanPhone,
      state: stateValue,
      course: courseValue,
      source,
      sourceType,
      sourceBlogTitle: sourceBlogTitle || undefined,
      sourceBlogSlug: sourceBlogSlug || undefined,
      formName,
      universityName: UNIVERSITY_BRAND.universityName,
      honeypot,
      consent: true,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrors((prev) => ({
        ...prev,
        ...(res.errors || {}),
        form: res.error || 'Submission failed. Please try again.',
      }));
      return;
    }

    setIsSubmitted(true);
  };

  const wrapperClass =
    mode === 'inline'
      ? 'bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 my-5'
      : '';

  return (
    <div className={wrapperClass}>
      {mode === 'inline' && (
        <div className="mb-4 space-y-1">
          <h4 className="text-base sm:text-lg font-bold text-[#13294b]">{title}</h4>
          <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
        </div>
      )}

      {isSubmitted ? (
        <div className="py-4 text-center space-y-3.5">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="text-base sm:text-lg font-semibold text-[#1a315b]">
            Form submitted successfully!
          </h4>
          <p className="text-xs sm:text-sm text-slate-600">
            Thank you, <strong>{name}</strong>. An admission counsellor for{' '}
            <strong>{courseValue}</strong> at <strong>{UNIVERSITY_BRAND.universityName}</strong>{' '}
            will reach out on{' '}
            <strong>
              +{activeCountry.code}-{phone}
            </strong>{' '}
            shortly.
          </p>
          <div className="space-y-2">
            <a
              href={buildAmityWhatsAppUrl({
                name,
                course: courseValue,
                state: stateValue,
                phone: `+${activeCountry.code} ${phone}`,
                email,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-5 py-2.5 rounded-md bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Send Enquiry on WhatsApp</span>
            </a>
            {onSuccessDone ? (
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setErrors({});
                  onSuccessDone();
                }}
                className="btn-primary px-5 py-2.5 rounded-md w-full"
              >
                Done
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setName('');
                  setEmail('');
                  setPhone('');
                }}
                className="text-xs font-semibold text-[#13294b] hover:underline cursor-pointer"
              >
                Submit another enquiry
              </button>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full space-y-2.5" noValidate>
          {/* Invisible honeypot trap against automated bot submissions */}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-gray-600 text-[11px] font-medium mb-0.5">
                Student Name *
              </label>
              <input
                type="text"
                placeholder="ex: Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#1a315b]"
              />
              {errors.name && <p className="text-red-500 text-[11px] mt-0.5">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-gray-600 text-[11px] font-medium mb-0.5">
                Email Address *
              </label>
              <input
                type="email"
                placeholder="ex: aarav@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#1a315b]"
              />
              {errors.email && <p className="text-red-500 text-[11px] mt-0.5">{errors.email}</p>}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-0.5">
              <label className="block text-gray-600 text-[11px] font-medium">
                Mobile Number *
              </label>
              <span className="text-emerald-700 flex items-center gap-0.5 text-[10px]">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                We don&apos;t spam
              </span>
            </div>
            <div className="flex items-center">
              <select
                aria-label="Country code"
                value={selectedCountryId}
                onChange={(e) => setSelectedCountryId(e.target.value)}
                className="border border-gray-300 rounded-l-md px-2 py-1.5 text-sm bg-gray-50 focus:outline-none"
              >
                {formCountries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.flag} +{c.code}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => {
                  const raw = e.target.value;
                  setPhone(
                    selectedCountryId === '101'
                      ? normalizeIndianPhoneDigits(raw).slice(0, 12)
                      : raw.replace(/[^0-9]/g, '').slice(0, 15)
                  );
                }}
                className="w-full bg-white border border-l-0 border-gray-300 rounded-r-md px-2.5 py-1.5 text-sm focus:outline-none focus:border-[#1a315b]"
              />
            </div>
            {errors.phone && <p className="text-red-500 text-[11px] mt-0.5">{errors.phone}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-gray-600 text-[11px] font-medium mb-0.5">
                State *
              </label>
              <select
                value={stateValue}
                onChange={(e) => setStateValue(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:border-[#1a315b]"
              >
                <option value="">Choose</option>
                {selectedCountryId === '101' ? (
                  indianStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))
                ) : (
                  <option value="International">International / Overseas</option>
                )}
              </select>
              {errors.state && <p className="text-red-500 text-[11px] mt-0.5">{errors.state}</p>}
            </div>

            <div>
              <label className="block text-gray-600 text-[11px] font-medium mb-0.5">
                Course *
              </label>
              <select
                value={courseValue}
                onChange={(e) => setCourseValue(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:border-[#1a315b]"
              >
                <option value="">Choose</option>
                {UNIVERSITY_BRAND.courses.map((c) => (
                  <option key={c.id} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
              {errors.course && (
                <p className="text-red-500 text-[11px] mt-0.5">{errors.course}</p>
              )}
            </div>
          </div>

          <p className="text-[11px] flex items-center justify-center gap-1 pt-0.5 text-[#1a315b]">
            <Lock className="w-3 h-3" aria-hidden="true" />
            Your personal information is secure with {UNIVERSITY_BRAND.universityName}
          </p>

          {errors.form && (
            <p className="text-red-600 text-xs text-center font-medium">{errors.form}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 rounded-md btn-primary flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              submitLabel
            )}
          </button>

          <div className="pt-0.5 text-center">
            <a
              href={buildAmityWhatsAppUrl({
                course: courseValue || defaultCourse || undefined,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#15803d] hover:underline"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>Instant WhatsApp Chat</span>
            </a>
          </div>
        </form>
      )}
    </div>
  );
};
