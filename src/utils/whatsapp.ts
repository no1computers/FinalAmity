export const AMITY_WHATSAPP_NUMBER = '916388603391';
export const AMITY_DISPLAY_PHONE = '+91 6388603391';

interface WhatsAppMessageParams {
  name?: string;
  course?: string;
  state?: string;
  phone?: string;
  email?: string;
}

export function buildAmityWhatsAppUrl(params?: WhatsAppMessageParams): string {
  const lines: string[] = [
    '[Website: Amity University Online]',
    'Hello! I am messaging from the *Amity University Online* website.',
  ];

  if (params?.course) {
    lines.push(`Interested Program: ${params.course}`);
  }
  if (params?.name) {
    lines.push(`Name: ${params.name}`);
  }
  if (params?.phone) {
    lines.push(`Phone: ${params.phone}`);
  }
  if (params?.email) {
    lines.push(`Email: ${params.email}`);
  }
  if (params?.state) {
    lines.push(`State: ${params.state}`);
  }

  if (!params?.name && !params?.course) {
    lines.push('Please share admission details, fees, and eligibility.');
  } else {
    lines.push('Please share admission details and fee structure.');
  }

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${AMITY_WHATSAPP_NUMBER}?text=${encodedText}`;
}
