import React from 'react';

interface BrandLogoProps {
  theme?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

const BRAND_WHITE = '#FFFFFF';
const BRAND_OLIVE_FOUR = '#727F3F';

/**
 * Shared stylized geometric "4" matching the L4S emblem:
 * open-top diagonal arm, bold crossbar, and chamfered bottom stem.
 */
function StylizedFour({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="4"
      className={className}
    >
      <path
        d="M21 2H29V33H35V42H29V49L20 55V42H2V34L21 2ZM20 17L11 33H20V17Z"
        fill={BRAND_OLIVE_FOUR}
      />
    </svg>
  );
}

/**
 * White-square L4S monogram emblem matching the brand mark.
 */
function L4SEmblem({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* White Square Frame */}
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        stroke={BRAND_WHITE}
        strokeWidth="6"
      />
      {/* Bold White L */}
      <path d="M14 30H26V59H40V70H14V30Z" fill={BRAND_WHITE} />

      {/* Stylized Olive 4 (center) */}
      <path
        d="M49 21H57V53H63V61H57V69L48 76V61H32V53L49 21ZM48 37L40 53H48V37Z"
        fill={BRAND_OLIVE_FOUR}
      />

      {/* Bold White S */}
      <text
        x="61"
        y="70"
        fill={BRAND_WHITE}
        fontSize="54"
        fontWeight="800"
        fontFamily="var(--font-montserrat), Montserrat, sans-serif"
      >
        S
      </text>
    </svg>
  );
}

/**
 * Reusable Label4Street brand lockup:
 * White-square L4S emblem on the left + corner-bracketed LABEL[4]STREET
 * with matching stylized olive "4" and tagline underneath.
 */
export function BrandLogo({
  theme = 'dark',
  compact = false,
  className = '',
}: BrandLogoProps) {
  const primaryColor = theme === 'dark' ? BRAND_WHITE : '#0B0B0B';
  const subColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.78)' : '#6B6A66';

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* L4S Emblem on the Left */}
      <L4SEmblem
        className={
          compact
            ? 'w-9 h-9 shrink-0'
            : 'w-10 h-10 sm:w-11 sm:h-11 shrink-0'
        }
      />

      {/* Corner-Bracketed Wordmark + Tagline */}
      <span className="relative inline-flex flex-col items-center px-3 py-1">
        {/* Top-Left Corner Bracket */}
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 w-6 h-3 border-t-[2px] border-l-[2px]"
          style={{ borderColor: primaryColor }}
        />
        {/* Bottom-Right Corner Bracket */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-6 h-3 border-b-[2px] border-r-[2px]"
          style={{ borderColor: primaryColor }}
        />

        {/* LABEL + Stylized Olive 4 + STREET */}
        <span
          className={`inline-flex items-center font-bold tracking-[0.06em] uppercase leading-none ${
            compact ? 'text-sm sm:text-base' : 'text-base sm:text-[21px]'
          }`}
          style={{ color: primaryColor }}
        >
          <span>LABEL</span>
          <StylizedFour
            className={
              compact
                ? 'h-[1em] w-auto mx-[1px] translate-y-[0.04em]'
                : 'h-[1.08em] w-auto mx-[1px] translate-y-[0.04em]'
            }
          />
          <span>STREET</span>
        </span>

        {/* Tagline */}
        <span
          className="text-[6.5px] sm:text-[8px] font-medium tracking-[0.2em] uppercase mt-1 leading-none whitespace-nowrap"
          style={{ color: subColor }}
        >
          STREETWEAR. BRANDED. BETTER PRICED.
        </span>
      </span>
    </span>
  );
}
