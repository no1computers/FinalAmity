import React from 'react';
import imgJobReadiness from '../assets/images/career_job_readiness.jpg';
import imgNextGen from '../assets/images/career_next_gen.jpg';
import imgCoaching from '../assets/images/career_coaching.jpg';

interface CareerServicesSectionProps {
  onOpenModal: () => void;
}

interface CareerServiceCard {
  id: string;
  title: string;
  image: string;
  alt: string;
  bullets: string[];
}

const careerServiceCards: CareerServiceCard[] = [
  {
    id: 'job-readiness',
    title: 'Job Readiness Initiatives for Our Students',
    image: imgJobReadiness,
    alt: 'Student building job-ready skills with online career certifications',
    bullets: [
      'Build job-ready skills with industry-recognized certifications and degrees.',
      'Real-world learning via industry visits.',
      'Hands-on skill building through workshops.',
    ],
  },
  {
    id: 'next-gen-career',
    title: 'Next-Gen Career Services',
    image: imgNextGen,
    alt: 'Next-Gen Career Services Platform with AI resume builder and mock interviews',
    bullets: [
      'Build industry ready resumes instantly with AI.',
      'Get job matches tailored to your profile.',
      'Practice mock interviews to boost confidence.',
      'Find roles that matches your personality and strength.',
    ],
  },
  {
    id: 'career-coaching',
    title: 'Career Coaching & Counselling',
    image: imgCoaching,
    alt: 'One-on-one career coaching and mentoring session',
    bullets: [
      '1-on-1 sessions with certified career coaches.',
      'In-depth assessments to map your strengths and traits.',
      'Guidance on goals, strengths, and next steps.',
      'Customised career roadmap and action plan.',
    ],
  },
];

export const CareerServicesSection: React.FC<CareerServicesSectionProps> = ({
  onOpenModal,
}) => {
  return (
    <section
      id="career-services"
      aria-label="Our Career Services, Designed for Growth"
      className="py-10 sm:py-12 lg:py-16 bg-white"
    >
      <div className="site-container">
        {/* Top Heading + CTA Button matching reference */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 lg:mb-9">
          <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#13294b] tracking-tight">
            Our Career Services, Designed for Growth
          </h2>

          <button
            type="button"
            onClick={onOpenModal}
            className="bg-[#13294b] hover:bg-[#1a315b] text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-[0_6px_18px_rgba(19,41,75,0.22)] cursor-pointer transition-colors shrink-0 w-fit active:scale-[0.98]"
          >
            Get Free Career Counselling
          </button>
        </div>

        {/* 3-Column Career Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {careerServiceCards.map((card) => (
            <article
              key={card.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-[0_6px_26px_rgba(15,23,42,0.07)] p-5 sm:p-6 flex flex-col"
            >
              <div className="rounded-xl overflow-hidden mb-5 aspect-[524/340] bg-slate-100">
                <img
                  src={card.image}
                  alt={card.alt}
                  width={524}
                  height={340}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <h3 className="text-lg sm:text-[19px] font-bold text-[#13294b] leading-snug mb-3.5">
                {card.title}
              </h3>

              <ul className="space-y-2.5 text-sm text-[#1e293b]">
                {card.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#13294b] shrink-0 mt-2"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
