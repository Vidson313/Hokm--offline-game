import React from 'react';
import { Crown } from 'lucide-react';
import { toPersianDigits } from '../game/rules';
import { PlayerProfile, Seat } from '../game/types';
import { PlayingCard } from './PlayingCard';

interface PlayerSeatProps {
  player: PlayerProfile;
  cardCount: number;
  isTurn: boolean;
  isHakem: boolean;
  orientation: 'top' | 'left' | 'right' | 'bottom';
}

const AvatarPortrait: React.FC<{ seat: Seat }> = ({ seat }) => {
  if (seat === 2) {
    // Roya (Top - Partner)
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <defs>
          <radialGradient id="bg-roya" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#352038" />
            <stop offset="100%" stopColor="#190e1c" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" fill="url(#bg-roya)" />
        {/* Hair */}
        <path
          d="M15 44 C14 20, 22 11, 32 11 C42 11, 50 20, 49 44 L45 58 L19 58 Z"
          fill="#1b1416"
        />
        {/* Shoulders / Dress */}
        <path d="M14 64 C16 49, 24 46, 32 46 C40 46, 48 49, 50 64 Z" fill="#5e2a6e" />
        <path d="M24 47 Q32 54 40 47" fill="none" stroke="#d4af37" strokeWidth="1.6" />
        {/* Neck & Face */}
        <rect x="28" y="38" width="8" height="10" rx="3" fill="#f0c7a4" />
        <ellipse cx="32" cy="29" rx="10" ry="12" fill="#f4cfb0" />
        {/* Features */}
        <path d="M25 26 Q28 24 30 26 M34 26 Q36 24 39 26" stroke="#221715" strokeWidth="1.4" fill="none" />
        <circle cx="27.5" cy="28.5" r="1.4" fill="#231614" />
        <circle cx="36.5" cy="28.5" r="1.4" fill="#231614" />
        <path d="M29 35 Q32 37.5 35 35" stroke="#a8434a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (seat === 3) {
    // Siavash (Left)
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <defs>
          <radialGradient id="bg-siavash" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#3c2618" />
            <stop offset="100%" stopColor="#1b110b" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" fill="url(#bg-siavash)" />
        {/* Traditional Persian coat */}
        <path d="M12 64 C14 48, 23 45, 32 45 C41 45, 50 48, 52 64 Z" fill="#5e1b18" />
        <path d="M25 46 L32 62 L39 46" fill="none" stroke="#d4af37" strokeWidth="1.8" />
        {/* Hair */}
        <path d="M20 27 C20 14, 26 11, 33 11 C40 11, 45 15, 44 27 Z" fill="#1b1412" />
        {/* Face */}
        <ellipse cx="32" cy="29" rx="10" ry="12" fill="#e6b892" />
        {/* Full beard */}
        <path d="M22 30 C22 41, 27 44, 32 44 C37 44, 42 41, 42 30 L39 32 C37 36, 27 36, 25 32 Z" fill="#231917" />
        <path d="M25 25 L29 25.5 M35 25.5 L39 25" stroke="#1b1311" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="27.5" cy="28" r="1.4" fill="#1f1512" />
        <circle cx="36.5" cy="28" r="1.4" fill="#1f1512" />
      </svg>
    );
  }

  if (seat === 1) {
    // Mehrdad (Right)
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <defs>
          <radialGradient id="bg-mehrdad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#1b2c40" />
            <stop offset="100%" stopColor="#0f1722" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" fill="url(#bg-mehrdad)" />
        <path d="M13 64 C15 48, 24 45, 32 45 C40 45, 49 48, 51 64 Z" fill="#24303e" />
        <path d="M28 46 L32 58 L36 46 Z" fill="#eae5dc" />
        <path d="M20 26 C20 14, 27 11, 33 11 C40 11, 44 15, 44 26 Z" fill="#1a1718" />
        <ellipse cx="32" cy="29" rx="9.5" ry="11.8" fill="#edc29e" />
        <path d="M24 35 C26 41, 38 41, 40 35" fill="none" stroke="#3a2d28" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M25.5 25 L29.5 25.5 M34.5 25.5 L38.5 25" stroke="#1e1816" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="27.5" cy="28" r="1.35" fill="#1e1816" />
        <circle cx="36.5" cy="28" r="1.35" fill="#1e1816" />
      </svg>
    );
  }

  // Arya (Bottom - You)
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <radialGradient id="bg-arya" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#3c2a1a" />
          <stop offset="100%" stopColor="#1b120b" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bg-arya)" />
      <path d="M13 64 C15 48, 24 45, 32 45 C40 45, 49 48, 51 64 Z" fill="#2c2420" />
      <path d="M26 46 L32 58 L38 46" fill="none" stroke="#d4af37" strokeWidth="1.5" />
      <path d="M20 26 C20 13, 27 10, 33 10 C40 10, 44 15, 44 26 Z" fill="#1a1412" />
      <ellipse cx="32" cy="29" rx="9.8" ry="12" fill="#ecc09c" />
      <path d="M23 31 C23 40, 28 43, 32 43 C36 43, 41 40, 41 31" fill="none" stroke="#2c201b" strokeWidth="2.8" />
      <path d="M25.5 25 L29.5 25.5 M34.5 25.5 L38.5 25" stroke="#1b1311" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="27.5" cy="28" r="1.4" fill="#1f1512" />
      <circle cx="36.5" cy="28" r="1.4" fill="#1f1512" />
      <path d="M29.5 35.5 Q32 37.5 34.5 35.5" stroke="#8c4a3e" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export const PlayerSeat: React.FC<PlayerSeatProps> = ({
  player,
  cardCount,
  isTurn,
  isHakem,
  orientation,
}) => {
  const visibleFanCount = Math.min(cardCount, 6);

  return (
    <div className="flex flex-col items-center gap-1.5 relative">
      {/* Opponent Mini Card Fan */}
      {orientation === 'top' && cardCount > 0 && (
        <div className="flex items-center justify-center -space-x-7 rtl:space-x-reverse mb-1">
          {Array.from({ length: visibleFanCount }).map((_, idx) => (
            <PlayingCard
              key={idx}
              faceDown
              size="xs"
              className={
                idx === 0
                  ? 'rotate-12 translate-y-1'
                  : idx === visibleFanCount - 1
                    ? '-rotate-12 translate-y-1'
                    : 'translate-y-0'
              }
            />
          ))}
        </div>
      )}

      {/* Portrait Medallion */}
      <div className="relative flex items-center gap-2">
        {(orientation === 'left' || orientation === 'right') && cardCount > 0 && (
          <div
            className={`hidden md:flex flex-col -space-y-12 ${
              orientation === 'right' ? 'order-first ml-1' : 'order-last mr-1'
            }`}
          >
            {Array.from({ length: Math.min(cardCount, 5) }).map((_, idx) => (
              <PlayingCard
                key={idx}
                faceDown
                size="xs"
                className={
                  orientation === 'right'
                    ? '-rotate-90 origin-center'
                    : 'rotate-90 origin-center'
                }
              />
            ))}
          </div>
        )}

        <div className="relative flex flex-col items-center">
          {/* Medallion ring with lapis accents */}
          <div
            className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1 bg-gradient-to-b from-[#f3d474] via-[#b88b2e] to-[#7c5812] shadow-[0_6px_16px_rgba(0,0,0,0.75)] transition-transform duration-200 ${
              isTurn ? 'scale-105 animate-turn-glow' : ''
            }`}
          >
            <div className="w-full h-full rounded-full overflow-hidden border border-[#2c190c] bg-[#1a0f0a]">
              <AvatarPortrait seat={player.seat} />
            </div>

            {/* Decorative Lapis Lazuli gems at cardinal points */}
            <span
              aria-hidden="true"
              className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#1e40af] border border-[#f5d57a]"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#1e40af] border border-[#f5d57a]"
            />

            {/* Hakem Crown Ribbon */}
            {isHakem && (
              <div
                title="حاکم دست"
                className="absolute -top-2.5 -right-1.5 w-6 h-6 rounded-full bg-gradient-to-b from-[#fde07a] to-[#b8861d] border border-[#3e2608] shadow-md flex items-center justify-center text-[#2f1a04]"
              >
                <Crown className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          {/* Ornate Nameplate */}
          <div
            className={`-mt-2 relative z-10 px-3 py-0.5 rounded border text-center shadow-[0_4px_10px_rgba(0,0,0,0.7)] ${
              isTurn
                ? 'bg-gradient-to-r from-[#5a3b12] via-[#7c5319] to-[#5a3b12] border-[#f4ce56] text-[#fff8e1]'
                : 'bg-[#21130d]/95 border-[#b88b2e]/75 text-[#f4e6cc]'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold whitespace-nowrap">
              <span>{player.name}</span>
              {isHakem && (
                <span className="text-[11px] font-medium text-[#f4ce56]">
                  · حاکم
                </span>
              )}
              {player.isHuman && (
                <span className="text-[11px] font-medium text-[#f4ce56]">
                  · شما
                </span>
              )}
            </div>
          </div>

          {/* Quiet card count metadata (no pill enclosure) */}
          {!player.isHuman && (
            <span className="mt-0.5 text-[11px] text-[#e5d2b0]/85 tabular-nums">
              {toPersianDigits(cardCount)} ورق
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
