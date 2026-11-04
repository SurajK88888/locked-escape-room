import React from 'react';

export const BrassGearEmblem: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Outer Brass Cog Teeth */}
    <g stroke="#D4AF37" strokeWidth="2" fill="#8B6914">
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <rect
          key={deg}
          x="28"
          y="3"
          width="8"
          height="9"
          rx="1.5"
          transform={`rotate(${deg} 32 32)`}
        />
      ))}
    </g>
    {/* Main Gear Rim */}
    <circle
      cx="32"
      cy="32"
      r="22"
      fill="#26170E"
      stroke="#E5C158"
      strokeWidth="3"
    />
    <circle
      cx="32"
      cy="32"
      r="17"
      fill="#382214"
      stroke="#C9A23F"
      strokeWidth="1.5"
      strokeDasharray="4 3"
    />
    {/* Gear Spokes */}
    {[0, 60, 120].map((deg) => (
      <line
        key={deg}
        x1="32"
        y1="12"
        x2="32"
        y2="52"
        stroke="#D4AF37"
        strokeWidth="3"
        transform={`rotate(${deg} 32 32)`}
      />
    ))}
    {/* Center Hub */}
    <circle
      cx="32"
      cy="32"
      r="7"
      fill="#D4AF37"
      stroke="#1A0F0A"
      strokeWidth="2"
    />
    <circle cx="32" cy="32" r="2.5" fill="#1A0F0A" />
  </svg>
);

export const ParchmentScrollCap: React.FC<{ className?: string }> = ({
  className = 'w-6 h-7',
}) => (
  <svg
    viewBox="0 0 44 56"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Rolled Parchment Cylinder */}
    <path
      d="M14 6 C22 4, 34 8, 36 14 L24 50 C18 52, 8 48, 6 42 Z"
      fill="#DEC9A2"
      stroke="#6E4F28"
      strokeWidth="2"
    />
    {/* Top Spiral Curl */}
    <ellipse
      cx="25"
      cy="10"
      rx="10"
      ry="5"
      transform="rotate(16 25 10)"
      fill="#B89968"
      stroke="#5C3E1C"
      strokeWidth="2"
    />
    <ellipse
      cx="25"
      cy="10"
      rx="4.5"
      ry="2.2"
      transform="rotate(16 25 10)"
      fill="#382310"
    />
    {/* Wax / Brass Ribbon Band */}
    <path
      d="M11 26 C18 29, 25 30, 31 28"
      stroke="#8B6914"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Bottom Curl */}
    <ellipse
      cx="15"
      cy="46"
      rx="9"
      ry="4.5"
      transform="rotate(16 15 46)"
      fill="#C5AC7D"
      stroke="#5C3E1C"
      strokeWidth="2"
    />
  </svg>
);

export const CornerRivets: React.FC = () => (
  <>
    <span
      className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-gradient-to-br from-[#FFE89E] via-[#C9A23F] to-[#5E4310] border border-[#1A0F0A] shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
      aria-hidden="true"
    />
    <span
      className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gradient-to-br from-[#FFE89E] via-[#C9A23F] to-[#5E4310] border border-[#1A0F0A] shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
      aria-hidden="true"
    />
    <span
      className="pointer-events-none absolute bottom-1.5 left-1.5 w-2 h-2 rounded-full bg-gradient-to-br from-[#FFE89E] via-[#C9A23F] to-[#5E4310] border border-[#1A0F0A] shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
      aria-hidden="true"
    />
    <span
      className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full bg-gradient-to-br from-[#FFE89E] via-[#C9A23F] to-[#5E4310] border border-[#1A0F0A] shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
      aria-hidden="true"
    />
  </>
);

interface ArtifactBannerHeaderProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  compact?: boolean;
}

export const ArtifactBannerHeader: React.FC<ArtifactBannerHeaderProps> = ({
  title,
  subtitle,
  badgeText,
  compact = false,
}) => (
  <div
    className={`relative flex items-center justify-between gap-2.5 rounded-md bg-gradient-to-b from-[#3A2315] via-[#28170D] to-[#1C1009] border-2 border-[#C9A23F]/75 shadow-[0_4px_14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,232,158,0.28)] ${
      compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
    }`}
  >
    <div className="flex items-center gap-2 min-w-0">
      <BrassGearEmblem
        className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]`}
      />
      <div className="min-w-0 text-left">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            } font-bold tracking-[0.1em] text-[#FCEBBE] uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </span>
          {badgeText && (
            <span className="px-2 py-0.5 rounded bg-[#160D07] border border-[#D4AF37]/60 text-[11px] font-mono font-bold tabular-nums text-[#E5C158]">
              {badgeText}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[11px] text-[#D7C39D] truncate mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    <ParchmentScrollCap
      className={`${compact ? 'w-5 h-6' : 'w-6 h-7'} shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]`}
    />
  </div>
);
