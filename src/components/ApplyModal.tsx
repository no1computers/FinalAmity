import React from 'react';
import { X, BadgeCheck } from 'lucide-react';
import { GlobalAdmissionForm } from './GlobalAdmissionForm';
import { LeadSourceType } from '../utils/leadApi';

export interface BlogLeadContext {
  title?: string;
  slug?: string;
  formName?: string;
  sourceType?: LeadSourceType;
}

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCourse?: string;
  sourceEvent?: 'apply' | 'whatsappModal';
  blogContext?: BlogLeadContext;
}

export const ApplyModal: React.FC<ApplyModalProps> = ({
  isOpen,
  onClose,
  defaultCourse = '',
  sourceEvent = 'apply',
  blogContext,
}) => {
  if (!isOpen) return null;

  const isBlogSource = Boolean(blogContext?.slug || blogContext?.sourceType === 'blog');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-[1px]"
    >
      <div className="bg-white w-full max-w-md sm:max-w-lg rounded-xl border border-gray-200 p-4 sm:p-5 shadow-xl relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 cursor-pointer p-1 rounded"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Compact Modal Header */}
        <div className="flex flex-col items-center text-center gap-0.5 mb-3">
          <h3
            id="modal-title"
            className="text-base sm:text-lg font-semibold text-[#1a315b] flex items-center gap-2"
          >
            <span>Avail No Cost EMI&apos;s</span>
            <span className="inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#feca21] text-[#1a315b] text-xs font-bold">
              ₹
            </span>
          </h3>
          <p className="text-gray-600 text-xs sm:text-sm">
            {sourceEvent === 'whatsappModal'
              ? 'Chat with admission counsellor'
              : 'Speak to an admission counsellor'}
          </p>
          <div className="flex items-center gap-3 text-[11px] sm:text-xs font-medium mt-1 text-emerald-600">
            <span className="flex items-center gap-1">
              <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Online Exam
            </span>
            <span className="flex items-center gap-1">
              <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
              100% Placement Assistance
            </span>
          </div>
        </div>

        <GlobalAdmissionForm
          mode="modal"
          defaultCourse={defaultCourse}
          submitLabel={sourceEvent === 'whatsappModal' ? 'Chat with us' : 'Submit'}
          source={
            sourceEvent === 'whatsappModal'
              ? 'whatsapp_modal'
              : isBlogSource
              ? 'blog_cta'
              : 'apply_modal'
          }
          sourceType={blogContext?.sourceType || (isBlogSource ? 'blog' : 'website')}
          sourceBlogTitle={blogContext?.title}
          sourceBlogSlug={blogContext?.slug}
          formName={
            blogContext?.formName ||
            (sourceEvent === 'whatsappModal'
              ? 'WhatsApp Counselling Modal'
              : isBlogSource
              ? 'Blog Apply Now Modal'
              : 'Apply Now Modal')
          }
          onSuccessDone={onClose}
        />
      </div>
    </div>
  );
};
