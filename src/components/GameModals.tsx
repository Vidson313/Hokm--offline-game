import React from 'react';
import {
  Award,
  BookOpen,
  Crown,
  History,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  formatTrickSummaryFa,
  PLAYERS,
  RANK_NAMES_FA,
  SUIT_NAMES_FA,
  SUIT_SYMBOLS,
  SUITS,
  toPersianDigits,
} from '../game/rules';
import {
  AIDifficulty,
  Card,
  CompletedTrick,
  HakemDrawCard,
  MatchStats,
  RoundResult,
  Seat,
  Suit,
} from '../game/types';
import { PlayingCard } from './PlayingCard';

/* -------------------------------------------------------------------------- */
/* 1. Start / Menu Overlay                                                    */
/* -------------------------------------------------------------------------- */
interface MenuModalProps {
  difficulty: AIDifficulty;
  onSelectDifficulty: (d: AIDifficulty) => void;
  onStartNew: () => void;
  onResume?: () => void;
  hasSavedMatch: boolean;
  stats: MatchStats;
  muted: boolean;
  onToggleMute: () => void;
}

const DIFFICULTY_INFO: {
  id: AIDifficulty;
  title: string;
  desc: string;
}[] = [
  {
    id: 'normal',
    title: 'عادی',
    desc: 'مناسب بازی آرام و آشنایی با ریتم حکم',
  },
  {
    id: 'pro',
    title: 'حرفه‌ای',
    desc: 'شمارش ورق‌های سر، ردیابی خال خالی و هماهنگی با یار',
  },
  {
    id: 'master',
    title: 'استاد',
    desc: 'شبیه‌سازی احتمالات دست و استراتژی کُت و ضدکُت',
  },
];

export const MenuModal: React.FC<MenuModalProps> = ({
  difficulty,
  onSelectDifficulty,
  onStartNew,
  onResume,
  hasSavedMatch,
  stats,
  muted,
  onToggleMute,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl rounded-2xl bg-gradient-to-b from-[#2b170f] via-[#1f100a] to-[#150a06] border-2 border-[#d4af37]/75 shadow-[0_24px_70px_rgba(0,0,0,0.9)] p-6 sm:p-8 text-[#f7eedd]">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'روشن کردن صدا' : 'قطع صدا'}
          className="absolute top-4 left-4 p-2 rounded-lg border border-[#c8a146]/40 bg-[#2e1a10] text-[#f3d474] hover:bg-[#3f2416] transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="text-center mb-6">
          <div className="font-calligraphy text-5xl sm:text-6xl text-[#f4ce56] drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] leading-tight">
            حکم
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#fff4d6] mt-1">
            بازی حکم اصیل ایرانی
          </h1>
          <p className="text-xs sm:text-sm text-[#decba7]/85 mt-2">
            چهارنفره آفلاین · قوانین استاندارد ۷ دست با کُت (۲ امتیاز) و حاکم‌کُت (۳ امتیاز)
          </p>
        </div>

        {/* Difficulty Segmented Control */}
        <div className="mb-6">
          <div className="text-xs font-semibold text-[#e6c978] mb-2">
            سطح هوش مصنوعی حریفان و یار
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_INFO.map((tier) => {
              const active = difficulty === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onSelectDifficulty(tier.id)}
                  className={`px-3 py-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#6e4a16] to-[#4a300c] border-[#f4ce56] text-[#fff8e1] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                      : 'bg-[#25150e] border-[#c8a146]/25 text-[#d7c4a1] hover:border-[#c8a146]/60'
                  }`}
                >
                  <div className="text-sm font-bold whitespace-nowrap">{tier.title}</div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#d6c29d]/85 mt-2 text-center">
            {DIFFICULTY_INFO.find((t) => t.id === difficulty)?.desc}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {hasSavedMatch && onResume && (
            <button
              type="button"
              onClick={onResume}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#d4af37]/70 bg-[#2f1d12] hover:bg-[#3f2718] text-[#fde492] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>ادامه بازی قبلی</span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartNew}
            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-b from-[#e4be55] via-[#c79a2e] to-[#9c7316] hover:brightness-110 text-[#1e1105] font-extrabold text-sm shadow-[0_8px_20px_rgba(212,175,55,0.35)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>شروع بازی جدید</span>
          </button>
        </div>

        {/* Career Stats (Unboxed clean metadata) */}
        <div className="pt-4 border-t border-[#c8a146]/25 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#decba7]/85 tabular-nums">
          <span>
            مسابقات: <strong className="text-[#f4ce56]">{toPersianDigits(stats.matchesPlayed)}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            برد: <strong className="text-[#86efac]">{toPersianDigits(stats.matchesWon)}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            کُت: <strong className="text-[#f4ce56]">{toPersianDigits(stats.kotsScored)}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            حاکم‌کُت: <strong className="text-[#f4ce56]">{toPersianDigits(stats.hakemKotsScored)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Determining Hakem Overlay (Ace Draw)                                    */
/* -------------------------------------------------------------------------- */
interface HakemDrawOverlayProps {
  draws: HakemDrawCard[];
  winnerHakem: Seat | null;
}

export const HakemDrawOverlay: React.FC<HakemDrawOverlayProps> = ({
  draws,
  winnerHakem,
}) => {
  const recentDraws = draws.slice(-4);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#1e100a]/95 border border-[#d4af37]/75 shadow-2xl p-5 text-center">
        <div className="flex items-center justify-center gap-2 text-[#f4ce56] font-bold text-base mb-1">
          <Crown className="w-5 h-5" />
          <span>قرعه تعیین حاکم (تک‌خاچ)</span>
        </div>
        <p className="text-xs text-[#decba7]/80 mb-4">
          {winnerHakem !== null
            ? `${PLAYERS[winnerHakem].name} اولین آس را کشید و حاکم شد!`
            : 'در حال پخش ورق‌ها تا آمدن اولین آس...'}
        </p>

        <div className="flex items-center justify-center gap-3 min-h-[110px]">
          {recentDraws.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5 animate-card-enter">
              <PlayingCard card={item.card} size="sm" winning={item.card.rank === 14} />
              <span className="text-[11px] font-semibold text-[#f3e4c7]">
                {PLAYERS[item.seat].name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Select Hokm Modal                                                       */
/* -------------------------------------------------------------------------- */
interface SelectHokmModalProps {
  hakem: Seat;
  humanFiveCards: Card[];
  onSelectHokm: (suit: Suit) => void;
}

export const SelectHokmModal: React.FC<SelectHokmModalProps> = ({
  hakem,
  humanFiveCards,
  onSelectHokm,
}) => {
  const isHumanHakem = hakem === 0;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg rounded-2xl bg-gradient-to-b from-[#2b170f] to-[#170b07] border-2 border-[#d4af37]/80 shadow-2xl p-5 sm:p-6 text-center">
        <div className="flex items-center justify-center gap-2 text-[#f4ce56] font-extrabold text-lg mb-1">
          <Crown className="w-5 h-5" />
          <span>{isHumanHakem ? 'شما حاکم هستید' : `${PLAYERS[hakem].name} حاکم است`}</span>
        </div>

        {isHumanHakem ? (
          <>
            <p className="text-xs sm:text-sm text-[#e3d2b1]/85 mb-4">
              با توجه به ۵ ورق اول دست خود، خال «حکم» را انتخاب کنید:
            </p>

            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-5">
              {humanFiveCards.map((card) => (
                <PlayingCard key={card.id} card={card} size="sm" />
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SUITS.map((suit) => {
                const isRed = suit === 'hearts' || suit === 'diamonds';
                return (
                  <button
                    key={suit}
                    type="button"
                    onClick={() => onSelectHokm(suit)}
                    className="flex flex-col items-center justify-center gap-1 py-3 px-3 rounded-xl bg-[#faf4e8] hover:bg-[#fffdf9] border-2 border-[#d4af37] shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <span
                      className={`text-2xl leading-none ${
                        isRed ? 'text-[#b91c1c]' : 'text-[#18181b]'
                      }`}
                    >
                      {SUIT_SYMBOLS[suit]}
                    </span>
                    <span className="text-sm font-extrabold text-[#23140b]">
                      {SUIT_NAMES_FA[suit]}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <p className="text-sm text-[#e3d2b1]/90 py-6">
            {PLAYERS[hakem].name} در حال بررسی ۵ کارت اول و انتخاب خال حکم است...
          </p>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Round Summary & Match Over Modals                                       */
/* -------------------------------------------------------------------------- */
interface RoundSummaryModalProps {
  result: RoundResult;
  matchScore: { us: number; them: number };
  nextHakem: Seat;
  onContinue: () => void;
}

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  result,
  matchScore,
  nextHakem,
  onContinue,
}) => {
  const usWon = result.winnerTeam === 'us';
  const badgeText =
    result.winType === 'hakem_kot'
      ? 'حاکم‌کُت (+۳ امتیاز)'
      : result.winType === 'kot'
        ? 'کُت (+۲ امتیاز)'
        : 'برد عادی (+۱ امتیاز)';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-[#2b170f] to-[#160a06] border-2 border-[#d4af37]/80 shadow-2xl p-6 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#3f2614] border border-[#d4af37] text-[#f4ce56] mb-3">
          <Award className="w-6 h-6" />
        </div>

        <h2 className="text-xl font-extrabold text-[#fff4d6]">
          {usWon ? 'تیم ما برنده این دست شد!' : 'تیم حریف برنده این دست شد'}
        </h2>
        <p className="text-sm font-bold text-[#f4ce56] mt-1">{badgeText}</p>

        <div className="my-5 py-3 px-4 rounded-xl bg-[#1a0d08]/90 border border-[#c8a146]/30 flex items-center justify-around text-sm tabular-nums">
          <div>
            <div className="text-xs text-[#d6c29d]/75">تریک‌های دست</div>
            <div className="text-lg font-extrabold text-[#fff4d6] mt-0.5">
              ما {toPersianDigits(result.usTricks)} — {toPersianDigits(result.themTricks)} آن‌ها
            </div>
          </div>
          <div className="h-8 w-px bg-[#c8a146]/25" />
          <div>
            <div className="text-xs text-[#d6c29d]/75">امتیاز کل مسابقه</div>
            <div className="text-lg font-extrabold text-[#f4ce56] mt-0.5">
              {toPersianDigits(matchScore.us)} - {toPersianDigits(matchScore.them)}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#decba7]/85 mb-5">
          حاکم دست بعدی: <strong className="text-[#f4ce56]">{PLAYERS[nextHakem].name}</strong>
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="w-full py-3 rounded-xl bg-gradient-to-b from-[#e4be55] via-[#c79a2e] to-[#9c7316] hover:brightness-110 text-[#1e1105] font-extrabold text-sm shadow-lg transition-all cursor-pointer"
        >
          شروع دست بعدی
        </button>
      </div>
    </div>
  );
};

interface MatchOverModalProps {
  matchScore: { us: number; them: number };
  roundHistory: RoundResult[];
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export const MatchOverModal: React.FC<MatchOverModalProps> = ({
  matchScore,
  roundHistory,
  onPlayAgain,
  onBackToMenu,
}) => {
  const usWon = matchScore.us >= 7;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-gradient-to-b from-[#2e1910] to-[#150a06] border-2 border-[#d4af37] shadow-2xl p-6 text-center">
        <div className="font-calligraphy text-4xl text-[#f4ce56] mb-1">
          {usWon ? 'پیروزی مبارک!' : 'پایان مسابقه'}
        </div>
        <h2 className="text-xl font-extrabold text-[#fff4d6]">
          {usWon ? 'تیم شما (آریا و رویا) برنده مسابقه شد' : 'تیم حریف (سیاوش و مهرداد) برنده مسابقه شد'}
        </h2>

        <div className="my-4 text-3xl font-black text-[#f4ce56] tabular-nums">
          ما {toPersianDigits(matchScore.us)} — {toPersianDigits(matchScore.them)} آن‌ها
        </div>

        {/* Round-by-round breakdown */}
        <div className="max-h-48 overflow-y-auto persian-scroll rounded-xl border border-[#c8a146]/25 bg-[#190d08]/80 p-3 mb-5 text-xs">
          <div className="grid grid-cols-4 font-bold text-[#e6c978] pb-2 border-b border-[#c8a146]/20">
            <span>دست</span>
            <span>حکم</span>
            <span>تریک‌ها</span>
            <span>نتیجه</span>
          </div>
          {roundHistory.map((r) => (
            <div
              key={r.roundNumber}
              className="grid grid-cols-4 py-1.5 border-b border-[#c8a146]/10 last:border-0 text-[#ecdec2] tabular-nums"
            >
              <span>دست {toPersianDigits(r.roundNumber)}</span>
              <span>{SUIT_NAMES_FA[r.hokmSuit]}</span>
              <span>
                {toPersianDigits(r.usTricks)} - {toPersianDigits(r.themTricks)}
              </span>
              <span className={r.winnerTeam === 'us' ? 'text-[#86efac]' : 'text-[#fca5a5]'}>
                {r.winnerTeam === 'us' ? 'ما' : 'آن‌ها'} (+{toPersianDigits(r.pointsAwarded)})
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onBackToMenu}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#c8a146]/50 bg-[#27160e] hover:bg-[#372014] text-[#f3dfae] font-bold text-sm transition-colors cursor-pointer"
          >
            منوی اصلی
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#e4be55] via-[#c79a2e] to-[#9c7316] hover:brightness-110 text-[#1e1105] font-extrabold text-sm transition-all cursor-pointer"
          >
            بازی مجدد
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Trick & Round History Modal                                             */
/* -------------------------------------------------------------------------- */
interface HistoryModalProps {
  trickHistory: CompletedTrick[];
  roundHistory: RoundResult[];
  hokmSuit: Suit | null;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  trickHistory,
  roundHistory,
  hokmSuit,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-gradient-to-b from-[#2a160e] to-[#160a06] border-2 border-[#d4af37]/75 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#c8a146]/25">
          <div className="flex items-center gap-2 text-[#f4ce56] font-extrabold text-base">
            <History className="w-5 h-5" />
            <span>تاریخچه دست‌ها و تریک‌ها</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-[#decba7] hover:bg-[#3a2014] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto persian-scroll p-5 space-y-5">
          {/* Current Hand Tricks */}
          <div>
            <h3 className="text-sm font-bold text-[#f3d474] mb-3">
              تریک‌های دست فعلی ({toPersianDigits(trickHistory.length)} تریک)
            </h3>
            {trickHistory.length === 0 ? (
              <p className="text-xs text-[#d6c29d]/70 py-4 text-center rounded-xl bg-[#190d08]/70 border border-[#c8a146]/15">
                هنوز تریک کاملی در این دست بازی نشده است.
              </p>
            ) : (
              <div className="space-y-2">
                {[...trickHistory].reverse().map((trick) => (
                  <div
                    key={trick.trickNumber}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#1a0d08]/85 border border-[#c8a146]/20"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#f4ce56] tabular-nums">
                        تریک {toPersianDigits(trick.trickNumber)}:
                      </span>
                      <span className="text-[#f4e6cc]">
                        {hokmSuit ? formatTrickSummaryFa(trick, hokmSuit) : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs" dir="ltr">
                      {trick.plays.map((p) => {
                        const isRed =
                          p.card.suit === 'hearts' || p.card.suit === 'diamonds';
                        const isWinner = p.seat === trick.winner;
                        return (
                          <span
                            key={p.card.id}
                            className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                              isWinner
                                ? 'bg-[#faf4e8] border-[#f4ce56] ring-1 ring-[#f4ce56]'
                                : 'bg-[#f4ecdc]/85 border-[#bfa87e]'
                            } ${isRed ? 'text-[#b91c1c]' : 'text-[#18181b]'}`}
                            title={PLAYERS[p.seat].name}
                          >
                            {RANK_NAMES_FA[p.card.rank] === 'آس'
                              ? 'A'
                              : RANK_NAMES_FA[p.card.rank] === 'شاه'
                                ? 'K'
                                : RANK_NAMES_FA[p.card.rank] === 'بی‌بی'
                                  ? 'Q'
                                  : RANK_NAMES_FA[p.card.rank] === 'سرباز'
                                    ? 'J'
                                    : p.card.rank}
                            {SUIT_SYMBOLS[p.card.suit]}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Previous Hands in This Match */}
          {roundHistory.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-[#f3d474] mb-2.5">
                نتایج دست‌های قبلی این مسابقه
              </h3>
              <div className="space-y-1.5 text-xs">
                {roundHistory.map((r) => (
                  <div
                    key={r.roundNumber}
                    className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#1a0d08]/75 border border-[#c8a146]/15 tabular-nums"
                  >
                    <span>
                      دست {toPersianDigits(r.roundNumber)} · حاکم: {PLAYERS[r.hakem].name} · حکم:{' '}
                      {SUIT_NAMES_FA[r.hokmSuit]}
                    </span>
                    <span className={r.winnerTeam === 'us' ? 'text-[#86efac] font-bold' : 'text-[#fca5a5] font-bold'}>
                      {r.winnerTeam === 'us' ? 'برد ما' : 'برد حریف'} ({toPersianDigits(r.usTricks)}-
                      {toPersianDigits(r.themTricks)}) · +{toPersianDigits(r.pointsAwarded)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Settings & Rules Modal                                                  */
/* -------------------------------------------------------------------------- */
interface SettingsModalProps {
  difficulty: AIDifficulty;
  onChangeDifficulty: (d: AIDifficulty) => void;
  muted: boolean;
  onToggleMute: () => void;
  onRestartMatch: () => void;
  onExitToMenu: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  difficulty,
  onChangeDifficulty,
  muted,
  onToggleMute,
  onRestartMatch,
  onExitToMenu,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-[#2b170f] to-[#160a06] border-2 border-[#d4af37]/75 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#c8a146]/25">
          <div className="flex items-center gap-2 text-[#f4ce56] font-extrabold text-base">
            <Settings className="w-5 h-5" />
            <span>تنظیمات و قوانین حکم</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-[#decba7] hover:bg-[#3a2014] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto persian-scroll">
          {/* Difficulty Switch */}
          <div>
            <div className="text-xs font-semibold text-[#e6c978] mb-2">
              تغییر سطح هوش مصنوعی
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTY_INFO.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onChangeDifficulty(tier.id)}
                  className={`py-2 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                    difficulty === tier.id
                      ? 'bg-[#6e4a16] border-[#f4ce56] text-[#fff8e1]'
                      : 'bg-[#22120b] border-[#c8a146]/25 text-[#d7c4a1]'
                  }`}
                >
                  {tier.title}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1a0d08] border border-[#c8a146]/20">
            <span className="text-sm font-medium text-[#f4e6cc]">افکت‌های صوتی میز</span>
            <button
              type="button"
              onClick={onToggleMute}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c8a146]/45 bg-[#2d1a10] text-xs font-bold text-[#f4ce56] cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{muted ? 'بی‌صدا' : 'روشن'}</span>
            </button>
          </div>

          {/* Quick Rules Summary */}
          <div className="rounded-xl bg-[#1a0d08]/80 border border-[#c8a146]/20 p-3.5 space-y-2 text-xs text-[#dfd0b2]/90 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-[#f4ce56]">
              <BookOpen className="w-4 h-4" />
              <span>خلاصه قوانین حکم استاندارد</span>
            </div>
            <p>• اولین تیمی که ۷ دست (تریک) بگیرد برنده دور می‌شود؛ مسابقه تا ۷ امتیاز ادامه دارد.</p>
            <p>• پیروی از خال زمینه اجباری است؛ در صورت نداشتن، می‌توانید با خال حکم ببرید یا کارت دیگری رد کنید.</p>
            <p>• برد ۷ بر ۰ برابر تیم غیرحاکم «کُت» (۲ امتیاز) و برابر تیم حاکم «حاکم‌کُت» (۳ امتیاز) دارد.</p>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onRestartMatch}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#d4af37]/60 bg-[#321c11] hover:bg-[#422517] text-[#f4ce56] text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>شروع مجدد مسابقه</span>
            </button>
            <button
              type="button"
              onClick={onExitToMenu}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#c8a146]/30 bg-[#1f110b] hover:bg-[#2c1810] text-[#decba7] text-xs font-bold cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>خروج به منو</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
