import React from 'react';
import { isRedSuit, RANK_LABELS_EN, SUIT_SYMBOLS } from '../game/rules';
import { Card, Rank, Suit } from '../game/types';

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  playable?: boolean;
  disabled?: boolean;
  selected?: boolean;
  winning?: boolean;
  isHokm?: boolean;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps['size']>, string> = {
  xs: 'w-11 h-16 rounded-md',
  sm: 'w-14 h-20 sm:w-16 sm:h-24 rounded-lg',
  md: 'w-[68px] h-[98px] sm:w-[82px] sm:h-[118px] rounded-lg',
  lg: 'w-[74px] h-[108px] sm:w-[88px] sm:h-[128px] rounded-xl',
};

const SuitIcon: React.FC<{ suit: Suit; className?: string }> = ({
  suit,
  className = 'w-5 h-5',
}) => {
  if (suit === 'spades') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2C9 6.5 4 9.5 4 14a4.5 4.5 0 0 0 7.1 3.6c-.2 1.7-.9 3.1-2.1 4.4h6c-1.2-1.3-1.9-2.7-2.1-4.4A4.5 4.5 0 0 0 20 14c0-4.5-5-7.5-8-12Z" />
      </svg>
    );
  }
  if (suit === 'hearts') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (suit === 'diamonds') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 2L20.5 12L12 22L3.5 12L12 2Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 3a4 4 0 0 0-3.4 6.1A4.2 4.2 0 0 0 3.5 13a4.2 4.2 0 0 0 6.8 3.3c-.2 1.8-.9 3.2-2.1 4.7h7.6c-1.2-1.5-1.9-2.9-2.1-4.7A4.2 4.2 0 0 0 20.5 13a4.2 4.2 0 0 0-5.1-3.9A4 4 0 0 0 12 3Z" />
    </svg>
  );
};

const CourtArtwork: React.FC<{ rank: Rank; suit: Suit; red: boolean }> = ({
  rank,
  suit,
  red,
}) => {
  const primary = red ? '#9f1d24' : '#1b2b48';
  const secondary = '#c79b35';

  return (
    <div className="relative w-full h-full rounded border border-[#c79b35]/60 bg-gradient-to-b from-[#f6eedb] via-[#efe3c6] to-[#e6d4ad] flex flex-col items-center justify-center overflow-hidden">
      <svg viewBox="0 0 64 80" className="w-full h-full p-0.5">
        {/* Royal inner arch */}
        <path
          d="M8 72 L8 22 Q32 6 56 22 L56 72 Z"
          fill="none"
          stroke={secondary}
          strokeWidth="1.5"
        />
        {/* Crown / Headpiece */}
        {rank === 13 && (
          <path
            d="M18 26 L22 15 L28 21 L32 12 L36 21 L42 15 L46 26 Z"
            fill={secondary}
            stroke={primary}
            strokeWidth="1"
          />
        )}
        {rank === 12 && (
          <path
            d="M20 26 C22 17, 27 14, 32 13 C37 14, 42 17, 44 26 Z"
            fill={secondary}
            stroke={primary}
            strokeWidth="1"
          />
        )}
        {rank === 11 && (
          <path
            d="M22 26 L32 14 L42 26 Z"
            fill={primary}
            stroke={secondary}
            strokeWidth="1"
          />
        )}
        {/* Bust / Coat */}
        <circle
          cx="32"
          cy="34"
          r="7"
          fill="#f4d7b7"
          stroke={primary}
          strokeWidth="1.1"
        />
        <path
          d="M17 68 C17 50, 23 44, 32 44 C41 44, 47 50, 47 68 Z"
          fill={primary}
          stroke={secondary}
          strokeWidth="1.4"
        />
        {/* Royal Sash */}
        <path
          d="M25 46 L39 68"
          stroke={secondary}
          strokeWidth="2.4"
        />
        {/* Suit insignia in center of robe */}
        <text
          x="32"
          y="61"
          textAnchor="middle"
          fontSize="12"
          fill="#faf6ee"
        >
          {SUIT_SYMBOLS[suit]}
        </text>
      </svg>
    </div>
  );
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  faceDown = false,
  size = 'lg',
  playable = false,
  disabled = false,
  selected = false,
  winning = false,
  isHokm = false,
  onClick,
  className = '',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (faceDown || !card) {
    return (
      <div
        className={`${sizeClass} bg-[#faf4e8] p-1 shadow-[0_6px_14px_rgba(0,0,0,0.55)] border border-[#d6c299] ${className}`}
      >
        <div className="w-full h-full rounded-[inherit] bg-[#132544] border border-[#d4af37]/75 relative overflow-hidden flex items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 40 60"
            className="w-full h-full opacity-85"
          >
            <defs>
              <pattern
                id="card-back-lattice"
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M5 0 L10 5 L5 10 L0 5 Z"
                  fill="none"
                  stroke="#d4af37"
                  strokeWidth="0.65"
                />
              </pattern>
            </defs>
            <rect width="40" height="60" fill="url(#card-back-lattice)" />
            <circle
              cx="20"
              cy="30"
              r="7"
              fill="#7b141d"
              stroke="#e5c158"
              strokeWidth="1"
            />
            <circle cx="20" cy="30" r="2.6" fill="#e5c158" />
          </svg>
        </div>
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  const colorClass = red ? 'text-[#b91c1c]' : 'text-[#18181b]';
  const rankLabel = RANK_LABELS_EN[card.rank];
  const isCourt = card.rank >= 11 && card.rank <= 13;
  const isAceOfSpades = card.suit === 'spades' && card.rank === 14;
  const isAce = card.rank === 14;

  const interactiveClasses = onClick
    ? playable
      ? 'cursor-pointer hover:-translate-y-3 hover:shadow-[0_14px_26px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4ce56]'
      : disabled
        ? 'cursor-not-allowed opacity-45 saturate-75'
        : 'cursor-default'
    : '';

  const selectedClasses = selected
    ? '-translate-y-4 ring-2 ring-[#f4ce56] shadow-[0_16px_28px_rgba(212,175,55,0.45)]'
    : '';

  const winningClasses = winning
    ? 'ring-2 ring-[#f4ce56] shadow-[0_0_24px_rgba(244,206,86,0.7)]'
    : '';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      disabled={onClick ? disabled : undefined}
      dir="ltr"
      aria-label={`${rankLabel} ${card.suit}`}
      className={`relative ${sizeClass} bg-gradient-to-br from-[#fffdf8] via-[#faf4e8] to-[#efe3cb] border ${
        isHokm ? 'border-[#d4af37]' : 'border-[#d8c7a3]'
      } shadow-[0_8px_18px_rgba(0,0,0,0.52)] transition-transform duration-150 ease-out flex flex-col justify-between p-1 sm:p-1.5 select-none ${colorClass} ${interactiveClasses} ${selectedClasses} ${winningClasses} ${className}`}
    >
      {/* Subtle gold inner border */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] rounded-[inherit] border border-[#c8a146]/30"
      />

      {/* Top-left rank & suit */}
      <div className="relative z-10 flex flex-col items-center leading-none w-fit">
        <span
          className={`font-bold tracking-tighter tabular-nums ${
            size === 'xs'
              ? 'text-[11px]'
              : size === 'sm'
                ? 'text-xs sm:text-sm'
                : 'text-sm sm:text-base'
          }`}
        >
          {rankLabel}
        </span>
        <SuitIcon
          suit={card.suit}
          className={
            size === 'xs'
              ? 'w-2.5 h-2.5'
              : size === 'sm'
                ? 'w-3 h-3'
                : 'w-3.5 h-3.5'
          }
        />
      </div>

      {/* Center Artwork */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-1 py-0.5 min-h-0">
        {isAceOfSpades ? (
          <div className="relative flex items-center justify-center">
            <SuitIcon
              suit="spades"
              className={
                size === 'xs'
                  ? 'w-6 h-6'
                  : size === 'sm'
                    ? 'w-9 h-9'
                    : 'w-11 h-11 sm:w-12 sm:h-12'
              }
            />
            {/* Persian Golden Sun & Crown emblem inside Ace of Spades */}
            <svg
              viewBox="0 0 24 24"
              className={`absolute text-[#e5be53] ${
                size === 'xs' ? 'w-3 h-3 mt-1' : 'w-5 h-5 mt-1.5'
              }`}
              fill="currentColor"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        ) : isCourt && size !== 'xs' ? (
          <CourtArtwork rank={card.rank} suit={card.suit} red={red} />
        ) : isAce ? (
          <SuitIcon
            suit={card.suit}
            className={
              size === 'xs'
                ? 'w-5 h-5'
                : size === 'sm'
                  ? 'w-8 h-8'
                  : 'w-10 h-10 sm:w-11 sm:h-11'
            }
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-0.5">
            <SuitIcon
              suit={card.suit}
              className={
                size === 'xs'
                  ? 'w-4 h-4'
                  : size === 'sm'
                    ? 'w-6 h-6'
                    : 'w-7 h-7 sm:w-8 sm:h-8'
              }
            />
          </div>
        )}
      </div>

      {/* Bottom-right mirrored rank & suit */}
      {size !== 'xs' && (
        <div className="relative z-10 flex flex-col items-center leading-none w-fit self-end rotate-180">
          <span
            className={`font-bold tracking-tighter tabular-nums ${
              size === 'sm' ? 'text-xs' : 'text-sm sm:text-base'
            }`}
          >
            {rankLabel}
          </span>
          <SuitIcon
            suit={card.suit}
            className={size === 'sm' ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'}
          />
        </div>
      )}

      {/* Subtle Hokm corner indicator dot (functional trump marker) */}
      {isHokm && size !== 'xs' && (
        <span
          title="ورق حکم"
          className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#d4af37] ring-1 ring-[#7b5812]"
        />
      )}
    </Tag>
  );
};
