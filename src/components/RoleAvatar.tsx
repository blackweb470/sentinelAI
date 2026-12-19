import React from 'react';
import { UserRole } from '../types';

interface RoleAvatarProps {
  role: UserRole;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Clean, minimal geometric role emblem for Administrator vs. Security Analyst.
 */
export const RoleAvatar: React.FC<RoleAvatarProps> = ({ role, size = 'md' }) => {
  const box =
    size === 'lg'
      ? 'h-12 w-12 rounded-xl'
      : size === 'sm'
      ? 'h-7 w-7 rounded-md'
      : 'h-8 w-8 rounded-lg';

  const iconSize = size === 'lg' ? 22 : size === 'sm' ? 14 : 16;
  const isAdmin = role === 'administrator';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border ${box} ${
        isAdmin
          ? 'border-zinc-700 bg-zinc-100 text-zinc-900'
          : 'border-zinc-800 bg-zinc-900 text-zinc-200'
      }`}
      aria-hidden="true"
    >
      {isAdmin ? (
        /* Crisp user + verified badge silhouette for Administrator */
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="9.5" cy="7.5" r="3.5" stroke="currentColor" strokeWidth="1.9" />
          <path
            d="M3.5 19.25C3.5 15.9 6.2 13.75 9.5 13.75C10.9 13.75 12.15 14.15 13.15 14.85"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M17.5 11.75L21 13.25V16.25C21 18.45 19.55 20.15 17.5 21C15.45 20.15 14 18.45 14 16.25V13.25L17.5 11.75Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M16.25 16.35L17.15 17.25L18.9 15.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        /* Crisp user icon for Security Analyst */
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="8" r="3.75" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M4.75 19.5C4.75 16 8 13.75 12 13.75C16 13.75 19.25 16 19.25 19.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};
