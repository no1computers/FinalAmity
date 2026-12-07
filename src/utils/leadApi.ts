import { safeParseJsonResponse } from './imageUpload';

export type LeadSourceKey =
  | 'apply_modal'
  | 'whatsapp_modal'
  | 'faq_expert'
  | 'blog_cta'
  | 'blog_inline_form'
  | 'admission_page';

export type LeadSourceType = 'website' | 'blog' | 'landing_page' | 'admission_page';

export interface SubmitLeadInput {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  state?: string;
  course?: string;
  source: LeadSourceKey;
  sourceType?: LeadSourceType;
  sourcePage?: string;
  sourceUrl?: string;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName?: string;
  universityName?: string;
  honeypot?: string;
  consent: boolean;
}

export interface SubmitLeadResponse {
  ok: boolean;
  leadId?: string;
  university?: string;
  receivedAt?: string;
  errors?: Record<string, string>;
  error?: string;
}

const recentSubmissionFingerprints = new Map<string, number>();

export function normalizeIndianPhoneDigits(raw: string): string {
  const digits = (raw || '').replace(/[^0-9]/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export async function submitLead(payload: SubmitLeadInput): Promise<SubmitLeadResponse> {
  const normalizedPhone =
    payload.countryCode === '91'
      ? normalizeIndianPhoneDigits(payload.phone)
      : (payload.phone || '').replace(/[^0-9]/g, '');

  // Prevent accidental double clicks / rapid duplicate submits within 10 seconds
  const fingerprint = `${normalizedPhone}|${payload.email.toLowerCase()}|${payload.source}|${
    payload.sourceBlogSlug || ''
  }`;
  const lastSubmittedAt = recentSubmissionFingerprints.get(fingerprint);
  if (lastSubmittedAt && Date.now() - lastSubmittedAt < 10_000) {
    return {
      ok: false,
      error: 'Your enquiry was just submitted. Please wait a few seconds before submitting again.',
    };
  }

  const enrichedPayload: SubmitLeadInput = {
    ...payload,
    phone: normalizedPhone,
    sourcePage:
      payload.sourcePage || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    sourceUrl:
      payload.sourceUrl || (typeof window !== 'undefined' ? window.location.href : ''),
    sourceType:
      payload.sourceType ||
      (payload.sourceBlogSlug ||
      (typeof window !== 'undefined' && /^\/blogs?\//i.test(window.location.pathname))
        ? 'blog'
        : payload.source === 'admission_page'
        ? 'admission_page'
        : 'website'),
  };

  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(enrichedPayload),
    });

    const data = await safeParseJsonResponse<SubmitLeadResponse>(response);
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        errors: data?.errors,
        error:
          data?.error ||
          (response.status >= 500
            ? 'Server is temporarily busy. Please try again in a few seconds or use WhatsApp.'
            : 'Could not submit your enquiry. Please check the form details.'),
      };
    }

    recentSubmissionFingerprints.set(fingerprint, Date.now());
    return data;
  } catch {
    return {
      ok: false,
      error: 'Unable to reach the server right now. Please try again or use WhatsApp.',
    };
  }
}
