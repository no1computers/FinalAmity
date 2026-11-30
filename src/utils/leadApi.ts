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

export async function submitLead(payload: SubmitLeadInput): Promise<SubmitLeadResponse> {
  // Prevent accidental double clicks / rapid duplicate submits within 10 seconds
  const fingerprint = `${payload.phone}|${payload.email.toLowerCase()}|${payload.source}|${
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

    const data = (await response.json()) as SubmitLeadResponse;
    if (!response.ok) {
      return {
        ok: false,
        errors: data.errors,
        error: data.error || 'Could not submit your enquiry. Please check the form details.',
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
