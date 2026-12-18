import React from 'react';

interface PersianCarpetTableProps {
  children: React.ReactNode;
}

export const PersianCarpetTable: React.FC<PersianCarpetTableProps> = ({
  children,
}) => {
  return (
    <div className="relative min-h-screen w-full bg-[#160b07] flex items-center justify-center p-2 sm:p-4 lg:p-5 select-none overflow-hidden">
      {/* Ambient dark room vignette around the walnut table */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(120,24,30,0.18)_0%,rgba(16,8,5,0.95)_80%)]"
      />

      {/* Outer Khatam-inlaid walnut wood frame */}
      <div className="relative w-full max-w-[1380px] min-h-[680px] lg:h-[calc(100vh-2.5rem)] lg:max-h-[880px] rounded-2xl p-2.5 sm:p-3.5 bg-gradient-to-b from-[#4c2b1a] via-[#341c11] to-[#24120a] shadow-[0_28px_70px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,220,160,0.22)] border border-[#6e452b]/60 flex flex-col">
        {/* Inner Khatam gold bevel trim */}
        <div className="relative flex-1 rounded-xl p-2 sm:p-3 bg-[#11223d] border-2 border-[#c8a146]/70 shadow-[inset_0_0_24px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col">
          {/* Indigo carpet outer hashieh (border motif) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern
                id="hashieh-motif"
                width="48"
                height="48"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M24 4 L29 14 L40 16 L31 24 L33 35 L24 29 L15 35 L17 24 L8 16 L19 14 Z"
                  fill="none"
                  stroke="#d4af37"
                  strokeWidth="0.9"
                />
                <circle cx="24" cy="24" r="3" fill="#9c2229" />
                <circle cx="6" cy="6" r="1.5" fill="#d4af37" />
                <circle cx="42" cy="42" r="1.5" fill="#d4af37" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hashieh-motif)" />
          </svg>

          {/* Main crimson Persian carpet field */}
          <div className="relative flex-1 rounded-lg border-[3px] border-[#d4af37]/80 bg-[radial-gradient(ellipse_at_center,#7d141d_0%,#5c0c14_58%,#3b060b_100%)] shadow-[inset_0_0_60px_rgba(0,0,0,0.65)] overflow-hidden flex flex-col justify-between">
            {/* Subtle woven Eslemi floral field pattern */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            >
              <defs>
                <pattern
                  id="eslemi-field"
                  width="96"
                  height="96"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M48 8 C58 24, 72 24, 88 48 C72 72, 58 72, 48 88 C38 72, 24 72, 8 48 C24 24, 38 24, 48 8 Z"
                    fill="none"
                    stroke="#e8c766"
                    strokeWidth="1"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="11"
                    fill="none"
                    stroke="#1c3b64"
                    strokeWidth="2"
                  />
                  <circle cx="48" cy="48" r="4.5" fill="#d4af37" />
                  <circle cx="0" cy="0" r="6" fill="none" stroke="#d4af37" strokeWidth="0.8" />
                  <circle cx="96" cy="0" r="6" fill="none" stroke="#d4af37" strokeWidth="0.8" />
                  <circle cx="0" cy="96" r="6" fill="none" stroke="#d4af37" strokeWidth="0.8" />
                  <circle cx="96" cy="96" r="6" fill="none" stroke="#d4af37" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#eslemi-field)" />
            </svg>

            {/* Four ornate Lachak corner medallions */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 opacity-75"
            >
              <path
                d="M120 0 L20 0 C55 15, 105 65, 120 100 Z"
                fill="#11223d"
                stroke="#d4af37"
                strokeWidth="2"
              />
              <path
                d="M120 0 L48 0 C74 14, 106 46, 120 72 Z"
                fill="#8e1b24"
                stroke="#d4af37"
                strokeWidth="1.2"
              />
              <circle cx="98" cy="22" r="5" fill="#d4af37" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute top-0 left-0 w-24 h-24 sm:w-32 sm:h-32 opacity-75 -scale-x-100"
            >
              <path
                d="M120 0 L20 0 C55 15, 105 65, 120 100 Z"
                fill="#11223d"
                stroke="#d4af37"
                strokeWidth="2"
              />
              <path
                d="M120 0 L48 0 C74 14, 106 46, 120 72 Z"
                fill="#8e1b24"
                stroke="#d4af37"
                strokeWidth="1.2"
              />
              <circle cx="98" cy="22" r="5" fill="#d4af37" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute bottom-0 right-0 w-24 h-24 sm:w-32 sm:h-32 opacity-75 -scale-y-100"
            >
              <path
                d="M120 0 L20 0 C55 15, 105 65, 120 100 Z"
                fill="#11223d"
                stroke="#d4af37"
                strokeWidth="2"
              />
              <path
                d="M120 0 L48 0 C74 14, 106 46, 120 72 Z"
                fill="#8e1b24"
                stroke="#d4af37"
                strokeWidth="1.2"
              />
              <circle cx="98" cy="22" r="5" fill="#d4af37" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 opacity-75 scale-x-[-1] scale-y-[-1]"
            >
              <path
                d="M120 0 L20 0 C55 15, 105 65, 120 100 Z"
                fill="#11223d"
                stroke="#d4af37"
                strokeWidth="2"
              />
              <path
                d="M120 0 L48 0 C74 14, 106 46, 120 72 Z"
                fill="#8e1b24"
                stroke="#d4af37"
                strokeWidth="1.2"
              />
              <circle cx="98" cy="22" r="5" fill="#d4af37" />
            </svg>

            {/* Central Toranj Medallion */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 360 360"
                className="w-[270px] h-[270px] sm:w-[340px] sm:h-[340px] opacity-85"
              >
                <circle
                  cx="180"
                  cy="180"
                  r="158"
                  fill="rgba(17, 34, 61, 0.42)"
                  stroke="#d4af37"
                  strokeWidth="2.5"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="142"
                  fill="none"
                  stroke="#d4af37"
                  strokeDasharray="6 4"
                  strokeWidth="1.2"
                />
                {/* 16-pointed Persian Shamseh star */}
                {Array.from({ length: 16 }).map((_, idx) => (
                  <g
                    key={idx}
                    transform={`rotate(${idx * 22.5} 180 180)`}
                  >
                    <path
                      d="M180 28 L190 54 L180 68 L170 54 Z"
                      fill="#c89e3c"
                      fillOpacity="0.65"
                    />
                    <circle cx="180" cy="78" r="2.2" fill="#f3d678" />
                  </g>
                ))}
                <circle
                  cx="180"
                  cy="180"
                  r="86"
                  fill="rgba(104, 15, 22, 0.65)"
                  stroke="#d4af37"
                  strokeWidth="1.6"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="24"
                  fill="rgba(232, 199, 102, 0.25)"
                  stroke="#e8c766"
                  strokeWidth="1.8"
                />
                <circle cx="180" cy="180" r="9" fill="#e8c766" fillOpacity="0.7" />
              </svg>
            </div>

            {/* Interactive Game Layer */}
            <div className="relative z-10 flex-1 flex flex-col justify-between p-2 sm:p-4">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
