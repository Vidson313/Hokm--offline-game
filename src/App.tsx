import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, Play, Settings, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  GameModalsWrapper,
} from './components/GameModalsWrapper';
import { PersianCarpetTable } from './components/PersianCarpetTable';
import { PlayerSeat } from './components/PlayerSeat';
import { PlayingCard } from './components/PlayingCard';
import { TopCrownBanner } from './components/TopCrownBanner';
import { chooseAICard, chooseHokmSuit } from './game/ai';
import {
  calculateRoundOutcome,
  createShuffledDeck,
  didTrickUseCut,
  evaluateCurrentTrickWinner,
  getLegalCards,
  getNextHakem,
  getNextSeat,
  getTeamForSeat,
  PLAYERS,
  sortHand,
  SUIT_NAMES_FA,
  toPersianDigits,
} from './game/rules';
import { soundEngine } from './game/sound';
import {
  loadActiveMatch,
  loadSettings,
  loadStats,
  saveActiveMatch,
  saveSettings,
  saveStats,
} from './game/storage';
import {
  AIDifficulty,
  Card,
  CompletedTrick,
  GamePhase,
  HakemDrawCard,
  MatchStats,
  PersistedGameState,
  PlayedCard,
  RoundResult,
  Seat,
  Suit,
} from './game/types';

const EMPTY_HANDS: Record<Seat, Card[]> = {
  0: [],
  1: [],
  2: [],
  3: [],
};

export default function App() {
  const initialSettings = useMemo(() => loadSettings(), []);
  const initialSaved = useMemo(() => loadActiveMatch(), []);

  const [difficulty, setDifficulty] = useState<AIDifficulty>(initialSettings.difficulty);
  const [muted, setMuted] = useState<boolean>(initialSettings.muted);
  const [stats, setStats] = useState<MatchStats>(() => loadStats());
  const [hasSavedMatch, setHasSavedMatch] = useState<boolean>(() => Boolean(initialSaved));

  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [hakem, setHakem] = useState<Seat>(0);
  const [hokmSuit, setHokmSuit] = useState<Suit | null>(null);
  const [matchScore, setMatchScore] = useState<{ us: number; them: number }>({
    us: 0,
    them: 0,
  });
  const [roundTricks, setRoundTricks] = useState<{ us: number; them: number }>({
    us: 0,
    them: 0,
  });

  const [hands, setHands] = useState<Record<Seat, Card[]>>(EMPTY_HANDS);
  const [remainingDeck, setRemainingDeck] = useState<Card[]>([]);
  const [currentTrick, setCurrentTrick] = useState<PlayedCard[]>([]);
  const [currentTurn, setCurrentTurn] = useState<Seat>(0);
  const [trickLeader, setTrickLeader] = useState<Seat>(0);
  const [trickHistory, setTrickHistory] = useState<CompletedTrick[]>([]);
  const [roundHistory, setRoundHistory] = useState<RoundResult[]>([]);
  const [lastRoundResult, setLastRoundResult] = useState<RoundResult | null>(null);

  // Hakem draw animation state
  const [hakemDrawDeck, setHakemDrawDeck] = useState<Card[]>([]);
  const [hakemDrawIdx, setHakemDrawIdx] = useState<number>(0);
  const [hakemDraws, setHakemDraws] = useState<HakemDrawCard[]>([]);
  const [determinedHakem, setDeterminedHakem] = useState<Seat | null>(null);

  // UI helper states
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [trickBannerText, setTrickBannerText] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    soundEngine.setMuted(muted);
    saveSettings({ difficulty, muted });
  }, [difficulty, muted]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Persist active match snapshot whenever in playable phases
  useEffect(() => {
    if (
      phase === 'PLAYING_TRICK' ||
      phase === 'SELECTING_HOKM' ||
      phase === 'ROUND_SUMMARY'
    ) {
      const snapshot: PersistedGameState = {
        difficulty,
        muted,
        autoPlay,
        roundNumber,
        hakem,
        hokmSuit,
        matchScore,
        roundTricks,
        hands,
        remainingDeck,
        currentTrick,
        currentTurn,
        trickLeader,
        trickHistory,
        roundHistory,
        lastRoundResult,
        phase,
      };
      saveActiveMatch(snapshot);
      setHasSavedMatch(true);
    } else if (phase === 'MATCH_OVER') {
      saveActiveMatch(null);
      setHasSavedMatch(false);
    }
  }, [
    phase,
    difficulty,
    muted,
    autoPlay,
    roundNumber,
    hakem,
    hokmSuit,
    matchScore,
    roundTricks,
    hands,
    remainingDeck,
    currentTrick,
    currentTurn,
    trickLeader,
    trickHistory,
    roundHistory,
    lastRoundResult,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Start & Deal Helpers                                                     */
  /* ------------------------------------------------------------------------ */
  const startDealingFirstFive = useCallback(
    (roundHakem: Seat) => {
      clearTimers();
      const deck = createShuffledDeck();
      const firstHands: Record<Seat, Card[]> = {
        0: [],
        1: [],
        2: [],
        3: [],
      };
      let cursor = 0;
      let seatIter: Seat = roundHakem;
      for (let i = 0; i < 4; i++) {
        firstHands[seatIter] = deck.slice(cursor, cursor + 5);
        cursor += 5;
        seatIter = getNextSeat(seatIter);
      }
      firstHands[0] = sortHand(firstHands[0], null);

      soundEngine.playDealTick();
      setHakem(roundHakem);
      setHokmSuit(null);
      setHands(firstHands);
      setRemainingDeck(deck.slice(cursor));
      setCurrentTrick([]);
      setTrickHistory([]);
      setRoundTricks({ us: 0, them: 0 });
      setSelectedCardId(null);
      setTrickBannerText(null);
      setPhase('SELECTING_HOKM');
    },
    [clearTimers]
  );

  const startNewMatch = useCallback(() => {
    clearTimers();
    const deck = createShuffledDeck();
    setRoundNumber(1);
    setMatchScore({ us: 0, them: 0 });
    setRoundTricks({ us: 0, them: 0 });
    setRoundHistory([]);
    setLastRoundResult(null);
    setTrickHistory([]);
    setCurrentTrick([]);
    setHands(EMPTY_HANDS);
    setHokmSuit(null);
    setAutoPlay(false);
    setSelectedCardId(null);
    setTrickBannerText(null);

    // Begin Ace draw (تک‌خاچ)
    setHakemDrawDeck(deck);
    setHakemDrawIdx(0);
    setHakemDraws([]);
    setDeterminedHakem(null);
    setShowSettings(false);
    setShowHistory(false);
    setPhase('DETERMINING_HAKEM');
  }, [clearTimers]);

  const resumeSavedMatch = useCallback(() => {
    const saved = loadActiveMatch();
    if (!saved) return;
    clearTimers();
    setDifficulty(saved.difficulty);
    setAutoPlay(saved.autoPlay);
    setRoundNumber(saved.roundNumber);
    setHakem(saved.hakem);
    setHokmSuit(saved.hokmSuit);
    setMatchScore(saved.matchScore);
    setRoundTricks(saved.roundTricks);
    setHands(saved.hands);
    setRemainingDeck(saved.remainingDeck);
    setCurrentTrick(saved.currentTrick);
    setCurrentTurn(saved.currentTurn);
    setTrickLeader(saved.trickLeader);
    setTrickHistory(saved.trickHistory);
    setRoundHistory(saved.roundHistory);
    setLastRoundResult(saved.lastRoundResult);
    setPhase(saved.phase);
  }, [clearTimers]);

  /* ------------------------------------------------------------------------ */
  /* Phase: DETERMINING_HAKEM (Ace Draw Sequence)                             */
  /* ------------------------------------------------------------------------ */
  useEffect(() => {
    if (phase !== 'DETERMINING_HAKEM') return;
    if (determinedHakem !== null) {
      const id = schedule(() => {
        startDealingFirstFive(determinedHakem);
      }, 1100);
      return () => window.clearTimeout(id);
    }

    if (hakemDrawIdx >= hakemDrawDeck.length) return;

    const id = schedule(() => {
      const card = hakemDrawDeck[hakemDrawIdx];
      const seat = (hakemDrawIdx % 4) as Seat;
      soundEngine.playDealTick();
      setHakemDraws((prev) => [...prev, { seat, card }]);
      if (card.rank === 14) {
        soundEngine.playHokmSelect();
        setDeterminedHakem(seat);
      } else {
        setHakemDrawIdx((prev) => prev + 1);
      }
    }, 210);

    return () => window.clearTimeout(id);
  }, [phase, hakemDrawIdx, hakemDrawDeck, determinedHakem, schedule, startDealingFirstFive]);

  /* ------------------------------------------------------------------------ */
  /* Phase: SELECTING_HOKM & Dealing Remaining 8 Cards                        */
  /* ------------------------------------------------------------------------ */
  const handleHokmSelected = useCallback(
    (chosenSuit: Suit) => {
      if (phase !== 'SELECTING_HOKM') return;
      soundEngine.playHokmSelect();
      setHokmSuit(chosenSuit);
      setPhase('DEALING_REST');

      schedule(() => {
        setHands((prev) => {
          const next: Record<Seat, Card[]> = {
            0: [...prev[0]],
            1: [...prev[1]],
            2: [...prev[2]],
            3: [...prev[3]],
          };
          let cursor = 0;
          let seatIter = hakem;
          for (let i = 0; i < 4; i++) {
            next[seatIter] = [
              ...next[seatIter],
              ...remainingDeck.slice(cursor, cursor + 8),
            ];
            cursor += 8;
            seatIter = getNextSeat(seatIter);
          }
          next[0] = sortHand(next[0], chosenSuit);
          next[1] = sortHand(next[1], chosenSuit);
          next[2] = sortHand(next[2], chosenSuit);
          next[3] = sortHand(next[3], chosenSuit);
          return next;
        });
        soundEngine.playDealTick();
        setRemainingDeck([]);
        setCurrentTurn(hakem);
        setTrickLeader(hakem);
        setPhase('PLAYING_TRICK');
      }, 420);
    },
    [phase, hakem, remainingDeck, schedule]
  );

  // If AI is Hakem, let it choose Hokm after short realistic pause
  useEffect(() => {
    if (phase !== 'SELECTING_HOKM' || hakem === 0) return;
    const id = schedule(() => {
      const suit = chooseHokmSuit(hands[hakem], difficulty);
      handleHokmSelected(suit);
    }, 950);
    return () => window.clearTimeout(id);
  }, [phase, hakem, hands, difficulty, schedule, handleHokmSelected]);

  /* ------------------------------------------------------------------------ */
  /* Phase: PLAYING_TRICK & TRICK_COMPLETE                                    */
  /* ------------------------------------------------------------------------ */
  const playCardForSeat = useCallback(
    (seat: Seat, card: Card) => {
      if (phase !== 'PLAYING_TRICK' || !hokmSuit || currentTurn !== seat) return;

      const updatedTrick: PlayedCard[] = [...currentTrick, { seat, card }];
      const leadSuit = updatedTrick[0].card.suit;
      const isCut = card.suit === hokmSuit && leadSuit !== hokmSuit;

      if (isCut) {
        soundEngine.playTrumpCut();
      } else {
        soundEngine.playCardSnap();
      }

      setHands((prev) => ({
        ...prev,
        [seat]: prev[seat].filter((c) => c.id !== card.id),
      }));
      setCurrentTrick(updatedTrick);
      setSelectedCardId(null);

      if (updatedTrick.length < 4) {
        setCurrentTurn(getNextSeat(seat));
        return;
      }

      // 4 cards played -> complete trick
      const winnerPlay = evaluateCurrentTrickWinner(updatedTrick, hokmSuit)!;
      const winnerSeat = winnerPlay.seat;
      const winningTeam = getTeamForSeat(winnerSeat);
      const wasCut = didTrickUseCut(updatedTrick, hokmSuit);

      const newUsTricks = roundTricks.us + (winningTeam === 'us' ? 1 : 0);
      const newThemTricks = roundTricks.them + (winningTeam === 'them' ? 1 : 0);

      const completed: CompletedTrick = {
        trickNumber: trickHistory.length + 1,
        leader: trickLeader,
        plays: updatedTrick,
        winner: winnerSeat,
        winningTeam,
        wasCut,
      };

      setRoundTricks({ us: newUsTricks, them: newThemTricks });
      setTrickHistory((prev) => [...prev, completed]);
      setTrickBannerText(
        wasCut
          ? `${PLAYERS[winnerSeat].name} با حکم برید و تریک را برد`
          : `${PLAYERS[winnerSeat].name} برنده این تریک شد`
      );
      setPhase('TRICK_COMPLETE');

      schedule(() => {
        soundEngine.playTrickWin(winningTeam === 'us');
      }, 150);

      schedule(() => {
        setCurrentTrick([]);
        setTrickBannerText(null);

        if (newUsTricks >= 7 || newThemTricks >= 7) {
          // Hand is over!
          const outcome = calculateRoundOutcome({
            roundNumber,
            hakem,
            hokmSuit,
            usTricks: newUsTricks,
            themTricks: newThemTricks,
          });
          const nextMatchScore = {
            us: matchScore.us + (outcome.winnerTeam === 'us' ? outcome.pointsAwarded : 0),
            them: matchScore.them + (outcome.winnerTeam === 'them' ? outcome.pointsAwarded : 0),
          };
          const nextHakemSeat = getNextHakem(hakem, outcome.winnerTeam);

          setMatchScore(nextMatchScore);
          setLastRoundResult(outcome);
          setRoundHistory((prev) => [...prev, outcome]);
          setHakem(nextHakemSeat);

          const isMatchFinished = nextMatchScore.us >= 7 || nextMatchScore.them >= 7;
          soundEngine.playRoundEnd(
            outcome.winnerTeam === 'us',
            outcome.winType !== 'normal'
          );

          // Update career stats in localStorage
          setStats((prevStats) => {
            const updated: MatchStats = {
              ...prevStats,
              handsWon: prevStats.handsWon + (outcome.winnerTeam === 'us' ? 1 : 0),
              handsLost: prevStats.handsLost + (outcome.winnerTeam === 'them' ? 1 : 0),
              kotsScored:
                prevStats.kotsScored +
                (outcome.winnerTeam === 'us' && outcome.winType === 'kot' ? 1 : 0),
              hakemKotsScored:
                prevStats.hakemKotsScored +
                (outcome.winnerTeam === 'us' && outcome.winType === 'hakem_kot' ? 1 : 0),
              kotsSuffered:
                prevStats.kotsSuffered +
                (outcome.winnerTeam === 'them' && outcome.winType !== 'normal' ? 1 : 0),
              matchesPlayed: prevStats.matchesPlayed + (isMatchFinished ? 1 : 0),
              matchesWon:
                prevStats.matchesWon +
                (isMatchFinished && nextMatchScore.us >= 7 ? 1 : 0),
            };
            saveStats(updated);
            return updated;
          });

          setPhase(isMatchFinished ? 'MATCH_OVER' : 'ROUND_SUMMARY');
        } else {
          setCurrentTurn(winnerSeat);
          setTrickLeader(winnerSeat);
          setPhase('PLAYING_TRICK');
        }
      }, 950);
    },
    [
      phase,
      hokmSuit,
      currentTurn,
      currentTrick,
      roundTricks,
      trickHistory.length,
      trickLeader,
      roundNumber,
      hakem,
      matchScore,
      schedule,
    ]
  );

  // Trigger AI play or Auto-Play for human turn
  useEffect(() => {
    if (phase !== 'PLAYING_TRICK' || !hokmSuit) return;
    const isBotTurn = currentTurn !== 0;
    const shouldAutoHuman = currentTurn === 0 && autoPlay;
    if (!isBotTurn && !shouldAutoHuman) return;

    const delay = isBotTurn ? 620 : 420;
    const id = schedule(() => {
      const seatHand = hands[currentTurn];
      if (!seatHand || seatHand.length === 0) return;
      const aiDifficulty = isBotTurn ? difficulty : 'master';
      const chosen = chooseAICard({
        seat: currentTurn,
        hand: seatHand,
        currentTrick,
        trickHistory,
        hokmSuit,
        difficulty: aiDifficulty,
        usTricks: roundTricks.us,
        themTricks: roundTricks.them,
      });
      playCardForSeat(currentTurn, chosen);
    }, delay);

    return () => window.clearTimeout(id);
  }, [
    phase,
    hokmSuit,
    currentTurn,
    autoPlay,
    hands,
    difficulty,
    currentTrick,
    trickHistory,
    roundTricks,
    schedule,
    playCardForSeat,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Human Card Interaction                                                   */
  /* ------------------------------------------------------------------------ */
  const humanHand = hands[0];
  const isHumanTurn = phase === 'PLAYING_TRICK' && currentTurn === 0 && !autoPlay;

  const legalCardIds = useMemo(() => {
    if (!isHumanTurn) return new Set<string>();
    return new Set(getLegalCards(humanHand, currentTrick).map((c) => c.id));
  }, [isHumanTurn, humanHand, currentTrick]);

  const selectedCard = useMemo(
    () => humanHand.find((c) => c.id === selectedCardId) ?? null,
    [humanHand, selectedCardId]
  );

  const handleHumanCardClick = (card: Card) => {
    if (!isHumanTurn || !legalCardIds.has(card.id)) return;
    if (selectedCardId === card.id) {
      playCardForSeat(0, card);
    } else {
      setSelectedCardId(card.id);
    }
  };

  const handlePlaySelectedClick = () => {
    if (!isHumanTurn || !selectedCard || !legalCardIds.has(selectedCard.id)) return;
    playCardForSeat(0, selectedCard);
  };

  const handleContinueNextRound = () => {
    setRoundNumber((prev) => prev + 1);
    startDealingFirstFive(hakem);
  };

  /* ------------------------------------------------------------------------ */
  /* Current Trick Winner Highlight & Turn Status Message                     */
  /* ------------------------------------------------------------------------ */
  const winningPlayInCenter = useMemo(() => {
    if (!hokmSuit || currentTrick.length === 0) return null;
    return evaluateCurrentTrickWinner(currentTrick, hokmSuit);
  }, [currentTrick, hokmSuit]);

  const playBySeat = useMemo(() => {
    const map: Partial<Record<Seat, PlayedCard>> = {};
    for (const p of currentTrick) {
      map[p.seat] = p;
    }
    return map;
  }, [currentTrick]);

  const statusGuidanceText = useMemo(() => {
    if (trickBannerText) return trickBannerText;
    if (phase === 'DEALING_REST') {
      return `خال حکم ${hokmSuit ? SUIT_NAMES_FA[hokmSuit] : ''} انتخاب شد · در حال پخش بقیه ورق‌ها`;
    }
    if (phase === 'PLAYING_TRICK') {
      if (currentTurn === 0) {
        if (autoPlay) return 'حالت بازی خودکار فعال است...';
        if (currentTrick.length === 0) return 'نوبت شماست — یک ورق برای شروع تریک بیندازید';
        const lead = currentTrick[0].card.suit;
        const hasLead = humanHand.some((c) => c.suit === lead);
        return hasLead
          ? `نوبت شماست — باید خال ${SUIT_NAMES_FA[lead]} بازی کنید`
          : `نوبت شماست — خال ${SUIT_NAMES_FA[lead]} ندارید (امکان بریدن با حکم یا رد کردن)`;
      }
      return `نوبت ${PLAYERS[currentTurn].name}...`;
    }
    return '';
  }, [trickBannerText, phase, hokmSuit, currentTurn, autoPlay, currentTrick, humanHand]);

  const canPlayButton = Boolean(isHumanTurn && selectedCard && legalCardIds.has(selectedCard.id));

  return (
    <PersianCarpetTable>
      {/* Top Ornate Banner + Partner (Roya) */}
      <TopCrownBanner
        hokmSuit={hokmSuit}
        usTricks={roundTricks.us}
        themTricks={roundTricks.them}
        matchScore={matchScore}
        roundNumber={roundNumber}
        hakem={hakem}
        currentTurn={currentTurn}
        partnerCardCount={hands[2].length}
        difficulty={difficulty}
        isPlaying={phase === 'PLAYING_TRICK'}
      />

      {/* Middle Arena: Mehrdad (Right) | Central Trick Toranj | Siavash (Left) */}
      <div className="flex-1 flex items-center justify-between gap-2 sm:gap-4 my-1 sm:my-2 min-h-[260px]">
        {/* Right side in RTL = Mehrdad (Seat 1) */}
        <div className="shrink-0">
          <PlayerSeat
            player={PLAYERS[1]}
            cardCount={hands[1].length}
            isTurn={phase === 'PLAYING_TRICK' && currentTurn === 1}
            isHakem={hakem === 1}
            orientation="right"
          />
        </div>

        {/* Center Trick Diamond (Forced LTR so Left=Siavash & Right=Mehrdad) */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <div
            dir="ltr"
            className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-1.5 sm:gap-2.5 w-[220px] h-[220px] sm:w-[290px] sm:h-[265px]"
          >
            {/* Top: Partner Roya (Seat 2) */}
            <div className="col-start-2 row-start-1 flex items-center justify-center">
              {playBySeat[2] && (
                <div className="animate-card-enter">
                  <PlayingCard
                    card={playBySeat[2].card}
                    size="sm"
                    winning={winningPlayInCenter?.seat === 2}
                    isHokm={playBySeat[2].card.suit === hokmSuit}
                  />
                </div>
              )}
            </div>

            {/* Left: Opponent Siavash (Seat 3) */}
            <div className="col-start-1 row-start-2 flex items-center justify-center">
              {playBySeat[3] && (
                <div className="animate-card-enter">
                  <PlayingCard
                    card={playBySeat[3].card}
                    size="sm"
                    winning={winningPlayInCenter?.seat === 3}
                    isHokm={playBySeat[3].card.suit === hokmSuit}
                  />
                </div>
              )}
            </div>

            {/* Center emblem dot */}
            <div className="col-start-2 row-start-2 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-[#e8c766]/50 ring-2 ring-[#d4af37]/30" />
            </div>

            {/* Right: Opponent Mehrdad (Seat 1) */}
            <div className="col-start-3 row-start-2 flex items-center justify-center">
              {playBySeat[1] && (
                <div className="animate-card-enter">
                  <PlayingCard
                    card={playBySeat[1].card}
                    size="sm"
                    winning={winningPlayInCenter?.seat === 1}
                    isHokm={playBySeat[1].card.suit === hokmSuit}
                  />
                </div>
              )}
            </div>

            {/* Bottom: Player Arya (Seat 0) */}
            <div className="col-start-2 row-start-3 flex items-center justify-center">
              {playBySeat[0] && (
                <div className="animate-card-enter">
                  <PlayingCard
                    card={playBySeat[0].card}
                    size="sm"
                    winning={winningPlayInCenter?.seat === 0}
                    isHokm={playBySeat[0].card.suit === hokmSuit}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Live Status Line (clean unboxed text) */}
          {statusGuidanceText && (
            <div className="mt-1 px-3 py-1 rounded-md bg-[#160a06]/65 text-xs sm:text-sm font-medium text-[#f8e7bf] text-center shadow-sm whitespace-nowrap max-w-full truncate">
              {statusGuidanceText}
            </div>
          )}
        </div>

        {/* Left side in RTL = Siavash (Seat 3) */}
        <div className="shrink-0">
          <PlayerSeat
            player={PLAYERS[3]}
            cardCount={hands[3].length}
            isTurn={phase === 'PLAYING_TRICK' && currentTurn === 3}
            isHakem={hakem === 3}
            orientation="left"
          />
        </div>
      </div>

      {/* Bottom Row: Human Avatar | Human Hand Fan | Action Dock */}
      <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-3 pt-1 pb-0.5">
        {/* Human Seat (Right side in RTL) */}
        <div className="hidden sm:flex shrink-0">
          <PlayerSeat
            player={PLAYERS[0]}
            cardCount={humanHand.length}
            isTurn={phase === 'PLAYING_TRICK' && currentTurn === 0}
            isHakem={hakem === 0}
            orientation="bottom"
          />
        </div>

        {/* Player Card Fan */}
        <div className="flex-1 flex items-end justify-center min-h-[118px] sm:min-h-[136px] px-2 overflow-visible">
          {humanHand.length > 0 && (
            <div
              dir="ltr"
              className="flex items-end justify-center -space-x-7 sm:-space-x-6 md:-space-x-5"
            >
              {humanHand.map((card) => {
                const playable = isHumanTurn && legalCardIds.has(card.id);
                const disabled = isHumanTurn && !legalCardIds.has(card.id);
                const selected = selectedCardId === card.id;
                return (
                  <div
                    key={card.id}
                    className={`transition-transform duration-150 ${
                      selected ? 'z-30' : 'hover:z-20'
                    }`}
                  >
                    <PlayingCard
                      card={card}
                      size="md"
                      playable={playable}
                      disabled={disabled}
                      selected={selected}
                      isHokm={card.suit === hokmSuit}
                      onClick={() => handleHumanCardClick(card)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom-Left in RTL (Visual Left/Bottom Dock): Action Buttons matching reference */}
        <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-stretch gap-2 shrink-0 min-w-[164px]">
          <button
            type="button"
            disabled={!canPlayButton}
            onClick={handlePlaySelectedClick}
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg border text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap ${
              canPlayButton
                ? 'bg-gradient-to-b from-[#e4be55] to-[#b58924] border-[#fde392] text-[#1d1004] shadow-[0_4px_14px_rgba(212,175,55,0.4)] hover:brightness-110 cursor-pointer'
                : 'bg-[#2a1d17]/85 border-[#7a685b]/40 text-[#9c8c7e] cursor-not-allowed'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>پخش کارت</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg border text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              autoPlay
                ? 'bg-gradient-to-b from-[#6e4a16] to-[#472e0b] border-[#f4ce56] text-[#fff6da] shadow-[0_0_14px_rgba(212,175,55,0.3)]'
                : 'bg-[#26150d]/95 border-[#c8a146]/65 text-[#f3dfb3] hover:bg-[#382014]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{autoPlay ? 'توقف خودکار' : 'بازی خودکار'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#c8a146]/65 bg-[#26150d]/95 hover:bg-[#382014] text-[#f3dfb3] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <History className="w-3.5 h-3.5" />
              <span>تاریخچه ({toPersianDigits(trickHistory.length)})</span>
            </button>

            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'روشن کردن صدا' : 'قطع صدا'}
              title={muted ? 'روشن کردن صدا' : 'قطع صدا'}
              className="p-2 rounded-lg border border-[#c8a146]/65 bg-[#26150d]/95 hover:bg-[#382014] text-[#f3d474] transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="تنظیمات"
              title="تنظیمات و قوانین"
              className="p-2 rounded-lg border border-[#c8a146]/65 bg-[#26150d]/95 hover:bg-[#382014] text-[#f3d474] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* All Modals & Phase Overlays */}
      <GameModalsWrapper
        phase={phase}
        difficulty={difficulty}
        onSelectDifficulty={setDifficulty}
        onStartNew={startNewMatch}
        onResume={resumeSavedMatch}
        hasSavedMatch={hasSavedMatch}
        stats={stats}
        muted={muted}
        onToggleMute={() => setMuted((prev) => !prev)}
        hakemDraws={hakemDraws}
        determinedHakem={determinedHakem}
        hakem={hakem}
        humanFiveCards={hands[0]}
        onSelectHokm={handleHokmSelected}
        lastRoundResult={lastRoundResult}
        matchScore={matchScore}
        onContinueNextRound={handleContinueNextRound}
        roundHistory={roundHistory}
        onBackToMenu={() => {
          clearTimers();
          setPhase('MENU');
        }}
        showHistory={showHistory}
        trickHistory={trickHistory}
        hokmSuit={hokmSuit}
        onCloseHistory={() => setShowHistory(false)}
        showSettings={showSettings}
        onCloseSettings={() => setShowSettings(false)}
      />
    </PersianCarpetTable>
  );
}
