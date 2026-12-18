export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds';

export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type Seat = 0 | 1 | 2 | 3;

export type Team = 'us' | 'them';

export type AIDifficulty = 'normal' | 'pro' | 'master';

export type GamePhase =
  | 'MENU'
  | 'DETERMINING_HAKEM'
  | 'SELECTING_HOKM'
  | 'DEALING_REST'
  | 'PLAYING_TRICK'
  | 'TRICK_COMPLETE'
  | 'ROUND_SUMMARY'
  | 'MATCH_OVER';

export interface PlayerProfile {
  seat: Seat;
  name: string;
  team: Team;
  isHuman: boolean;
  roleLabel: string;
}

export interface PlayedCard {
  seat: Seat;
  card: Card;
}

export interface CompletedTrick {
  trickNumber: number;
  leader: Seat;
  plays: PlayedCard[];
  winner: Seat;
  winningTeam: Team;
  wasCut: boolean;
}

export interface RoundResult {
  roundNumber: number;
  hakem: Seat;
  hokmSuit: Suit;
  winnerTeam: Team;
  usTricks: number;
  themTricks: number;
  pointsAwarded: number;
  winType: 'normal' | 'kot' | 'hakem_kot';
}

export interface MatchStats {
  matchesPlayed: number;
  matchesWon: number;
  handsWon: number;
  handsLost: number;
  kotsScored: number;
  hakemKotsScored: number;
  kotsSuffered: number;
}

export interface HakemDrawCard {
  seat: Seat;
  card: Card;
}

export interface PersistedGameState {
  difficulty: AIDifficulty;
  muted: boolean;
  autoPlay: boolean;
  roundNumber: number;
  hakem: Seat;
  hokmSuit: Suit | null;
  matchScore: { us: number; them: number };
  roundTricks: { us: number; them: number };
  hands: Record<Seat, Card[]>;
  remainingDeck: Card[];
  currentTrick: PlayedCard[];
  currentTurn: Seat;
  trickLeader: Seat;
  trickHistory: CompletedTrick[];
  roundHistory: RoundResult[];
  lastRoundResult: RoundResult | null;
  phase: GamePhase;
}
