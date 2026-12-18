import React from 'react';
import { PLAYERS, SUIT_NAMES_FA, toPersianDigits } from '../game/rules';
import { AIDifficulty, Seat, Suit } from '../game/types';
import { PlayerSeat } from './PlayerSeat';
import { PlayingCard } from './PlayingCard';

interface TopCrownBannerProps {
  hokmSuit: Suit | null;
  usTricks: number;
  themTricks: number;
  matchScore: { us: number; them: number };
  roundNumber: number;
  hakem: Seat;
  currentTurn: Seat;
  partnerCardCount: number;
  difficulty: AIDifficulty;
  isPlaying: boolean;
}

const DIFFICULTY_LABELS: Record<AIDifficulty, string> = {
  normal: 'عادی',
  pro: 'حرفه‌ای',
  master: 'استاد',
};

export const TopCrownBanner: React.FC<TopCrownBannerProps> = ({
  hokmSuit,
  usTricks,
  themTricks,
  matchScore,
  roundNumber,
  hakem,
  currentTurn,
  partnerCardCount,
  difficulty,
  isPlaying,
}) => {
  return (
    <div className="w-full flex items-start justify-center pt-0.5 sm:pt-1">
      <div className="relative flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-4 px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-gradient-to-b from-[#2f1a10]/95 via-[#21120a]/95 to-[#160b06]/95 border border-[#c8a146]/75 shadow-[0_10px_28px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,225,160,0.2)]">
        {/* Right Wing (RTL Start): Hokm Calligraphy + Trump Ace */}
        <div className="flex items-center gap-2.5 sm:gap-3 border-l border-[#c8a146]/25 pl-2.5 sm:pl-4">
          <div className="flex flex-col items-center leading-tight">
            <span className="font-calligraphy text-2xl sm:text-3xl text-[#f3d474] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] leading-none">
              حکم
            </span>
            <span className="text-[11px] text-[#e7d6b5]/80 mt-0.5 whitespace-nowrap">
              {hokmSuit ? SUIT_NAMES_FA[hokmSuit] : 'تعیین‌نشده'}
            </span>
          </div>

          <div className="shrink-0">
            {hokmSuit ? (
              <PlayingCard
                card={{ id: `${hokmSuit}-14`, suit: hokmSuit, rank: 14 }}
                size="xs"
                isHokm
              />
            ) : (
              <PlayingCard faceDown size="xs" />
            )}
          </div>
        </div>

        {/* Center: Partner Avatar (Roya) */}
        <div className="shrink-0">
          <PlayerSeat
            player={PLAYERS[2]}
            cardCount={partnerCardCount}
            isTurn={isPlaying && currentTurn === 2}
            isHakem={hakem === 2}
            orientation="top"
          />
        </div>

        {/* Left Wing (RTL End): Match Score & Round Tricks */}
        <div className="flex flex-col items-center justify-center border-r border-[#c8a146]/25 pr-2.5 sm:pr-4 min-w-[140px] sm:min-w-[168px]">
          <div className="flex items-center gap-2 text-xs text-[#e7d6b5]/90 whitespace-nowrap">
            <span>ما: <strong className="text-[#f4ce56] tabular-nums">{toPersianDigits(usTricks)}</strong></span>
            <span aria-hidden="true" className="text-[#c8a146]/50">|</span>
            <span>آن‌ها: <strong className="text-[#f4ce56] tabular-nums">{toPersianDigits(themTricks)}</strong></span>
          </div>

          <div className="my-0.5 flex items-center gap-2 text-xl sm:text-2xl font-extrabold text-[#fff4d6] tabular-nums tracking-wide">
            <span>{toPersianDigits(matchScore.us)}</span>
            <span className="text-[#c8a146] text-base">-</span>
            <span>{toPersianDigits(matchScore.them)}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#d5c19b]/75 whitespace-nowrap">
            <span>دست {toPersianDigits(roundNumber)}</span>
            <span aria-hidden="true">·</span>
            <span>سطح {DIFFICULTY_LABELS[difficulty]}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
