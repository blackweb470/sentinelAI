import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
}

/**
 * Minimal geometric Sentinel emblem — clean monochrome mark with no gradients or glow.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, subtitle }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 text-zinc-100"
      aria-hidden="true"
    >
      {/* Outer architectural hexagon */}
      <path
        d="M12 2.25L20.25 7V17L12 21.75L3.75 17V7L12 2.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Inner faceted chevron / S-node */}
      <path
        d="M8.25 9.5L12 7.25L15.75 9.5M8.25 14.5L12 16.75L15.75 14.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>

    {!compact && (
      <div className="min-w-0 leading-none">
        <span className="block text-[14px] font-semibold tracking-[-0.02em] text-zinc-100">
          Sentinel
        </span>
        {subtitle && (
          <span className="mt-0.5 block truncate text-[10px] font-normal tracking-wide text-zinc-500">
            {subtitle}
          </span>
        )}
      </div>
    )}
  </div>
);
