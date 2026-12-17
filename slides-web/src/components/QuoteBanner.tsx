import React from 'react';

interface QuoteBannerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Corner-safe unified core quote banner without border-l-4 curved hook artifacts.
 */
export const QuoteBanner: React.FC<QuoteBannerProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`flex items-center gap-5 rounded-2xl border border-link/25 bg-linkSoft px-8 py-5 shadow-sm ${className}`}
    >
      <span className="h-9 w-1.5 shrink-0 rounded-full bg-link" aria-hidden="true" />
      <p className="text-[30px] font-bold leading-snug text-link">{children}</p>
    </div>
  );
};

