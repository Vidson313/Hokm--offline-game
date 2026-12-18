import React from 'react';
import {
  HakemDrawOverlay,
  HistoryModal,
  MatchOverModal,
  MenuModal,
  RoundSummaryModal,
  SelectHokmModal,
  SettingsModal,
} from './GameModals';
import {
  AIDifficulty,
  Card,
  CompletedTrick,
  GamePhase,
  HakemDrawCard,
  MatchStats,
  RoundResult,
  Seat,
  Suit,
} from '../game/types';

interface GameModalsWrapperProps {
  phase: GamePhase;
  difficulty: AIDifficulty;
  onSelectDifficulty: (d: AIDifficulty) => void;
  onStartNew: () => void;
  onResume: () => void;
  hasSavedMatch: boolean;
  stats: MatchStats;
  muted: boolean;
  onToggleMute: () => void;
  hakemDraws: HakemDrawCard[];
  determinedHakem: Seat | null;
  hakem: Seat;
  humanFiveCards: Card[];
  onSelectHokm: (suit: Suit) => void;
  lastRoundResult: RoundResult | null;
  matchScore: { us: number; them: number };
  onContinueNextRound: () => void;
  roundHistory: RoundResult[];
  onBackToMenu: () => void;
  showHistory: boolean;
  trickHistory: CompletedTrick[];
  hokmSuit: Suit | null;
  onCloseHistory: () => void;
  showSettings: boolean;
  onCloseSettings: () => void;
}

export const GameModalsWrapper: React.FC<GameModalsWrapperProps> = ({
  phase,
  difficulty,
  onSelectDifficulty,
  onStartNew,
  onResume,
  hasSavedMatch,
  stats,
  muted,
  onToggleMute,
  hakemDraws,
  determinedHakem,
  hakem,
  humanFiveCards,
  onSelectHokm,
  lastRoundResult,
  matchScore,
  onContinueNextRound,
  roundHistory,
  onBackToMenu,
  showHistory,
  trickHistory,
  hokmSuit,
  onCloseHistory,
  showSettings,
  onCloseSettings,
}) => {
  return (
    <>
      {phase === 'MENU' && (
        <MenuModal
          difficulty={difficulty}
          onSelectDifficulty={onSelectDifficulty}
          onStartNew={onStartNew}
          onResume={onResume}
          hasSavedMatch={hasSavedMatch}
          stats={stats}
          muted={muted}
          onToggleMute={onToggleMute}
        />
      )}

      {phase === 'DETERMINING_HAKEM' && (
        <HakemDrawOverlay draws={hakemDraws} winnerHakem={determinedHakem} />
      )}

      {phase === 'SELECTING_HOKM' && (
        <SelectHokmModal
          hakem={hakem}
          humanFiveCards={humanFiveCards}
          onSelectHokm={onSelectHokm}
        />
      )}

      {phase === 'ROUND_SUMMARY' && lastRoundResult && (
        <RoundSummaryModal
          result={lastRoundResult}
          matchScore={matchScore}
          nextHakem={hakem}
          onContinue={onContinueNextRound}
        />
      )}

      {phase === 'MATCH_OVER' && (
        <MatchOverModal
          matchScore={matchScore}
          roundHistory={roundHistory}
          onPlayAgain={onStartNew}
          onBackToMenu={onBackToMenu}
        />
      )}

      {showHistory && (
        <HistoryModal
          trickHistory={trickHistory}
          roundHistory={roundHistory}
          hokmSuit={hokmSuit}
          onClose={onCloseHistory}
        />
      )}

      {showSettings && (
        <SettingsModal
          difficulty={difficulty}
          onChangeDifficulty={onSelectDifficulty}
          muted={muted}
          onToggleMute={onToggleMute}
          onRestartMatch={onStartNew}
          onExitToMenu={() => {
            onCloseSettings();
            onBackToMenu();
          }}
          onClose={onCloseSettings}
        />
      )}
    </>
  );
};
