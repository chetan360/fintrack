import React from 'react';

/**
 * Custom editorial FinTrack geometric ledger-compass mark + wordmark.
 */
export const BrandLogo = ({ collapsed = false, size = 'md', subtitle = null }) => {
  const boxSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-10 h-10 rounded-xl',
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${boxSizes[size] || boxSizes.md} bg-[#14191F] dark:bg-[#F3F0EA] text-[#FFFDF9] dark:text-[#0E1116] flex items-center justify-center shrink-0 border border-black/10 dark:border-white/10`}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 17.5L9.2 12.2L12.8 15.2L20 7.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 7.5H20V12"
            stroke="#D96B27"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4" cy="17.5" r="1.6" fill="#D96B27" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold tracking-tight text-[#14191F] dark:text-[#F3F0EA] font-editorial leading-none">
              FinTrack
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D96B27] inline-block" aria-hidden="true" />
          </div>
          {subtitle && (
            <p className="text-[10px] font-medium text-[#6B6458] dark:text-[#A0998C] tracking-wide uppercase mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default BrandLogo;
