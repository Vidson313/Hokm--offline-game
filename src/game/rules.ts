import {
  Card,
  CompletedTrick,
  PlayedCard,
  PlayerProfile,
  Rank,
  RoundResult,
  Seat,
  Suit,
  Team,
} from './types';

export const PLAYERS: Record<Seat, PlayerProfile> = {
  0: { seat: 0, name: 'آریا', team: 'us', isHuman: true, roleLabel: 'شما' },
  1: { seat: 1, name: 'مهرداد', team: 'them', isHuman: false, roleLabel: 'حریف' },
  2: { seat: 2, name: 'رویا', team: 'us', isHuman: false, roleLabel: 'یار شما' },
  3: { seat: 3, name: 'سیاوش', team: 'them', isHuman: false, roleLabel: 'حریف' },
};

export const SUITS: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
export const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const SUIT_NAMES_FA: Record<Suit, string> = {
  spades: 'پیک',
  hearts: 'دل',
  clubs: 'گشنیز',
  diamonds: 'خشت',
};

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  clubs: '♣',
  diamonds: '♦',
};

export const RANK_LABELS_EN: Record<Rank, string> = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
};

export const RANK_NAMES_FA: Record<Rank, string> = {
  2: 'دو',
  3: 'سه',
  4: 'چهار',
  5: 'پنج',
  6: 'شش',
  7: 'هفت',
  8: 'هشت',
  9: 'نه',
  10: 'ده',
  11: 'سرباز',
  12: 'بی‌بی',
  13: 'شاه',
  14: 'آس',
};

export const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function getTeamForSeat(seat: Seat): Team {
  return seat === 0 || seat === 2 ? 'us' : 'them';
}

export function getPartnerSeat(seat: Seat): Seat {
  return ((seat + 2) % 4) as Seat;
}

export function getNextSeat(seat: Seat): Seat {
  return ((seat + 1) % 4) as Seat;
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}

export function createShuffledDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
      });
    }
  }
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function sortHand(cards: Card[], hokmSuit: Suit | null): Card[] {
  const suitOrder: Suit[] = hokmSuit
    ? [
        hokmSuit,
        ...(['spades', 'hearts', 'clubs', 'diamonds'] as Suit[]).filter(
          (s) => s !== hokmSuit
        ),
      ]
    : ['spades', 'hearts', 'clubs', 'diamonds'];

  return [...cards].sort((a, b) => {
    const suitDiff = suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit);
    if (suitDiff !== 0) return suitDiff;
    return b.rank - a.rank;
  });
}

export function getLegalCards(hand: Card[], currentTrick: PlayedCard[]): Card[] {
  if (currentTrick.length === 0) {
    return hand;
  }
  const leadSuit = currentTrick[0].card.suit;
  const matching = hand.filter((c) => c.suit === leadSuit);
  return matching.length > 0 ? matching : hand;
}

export function isCardLegal(card: Card, hand: Card[], currentTrick: PlayedCard[]): boolean {
  if (currentTrick.length === 0) return true;
  const leadSuit = currentTrick[0].card.suit;
  if (card.suit === leadSuit) return true;
  return !hand.some((c) => c.suit === leadSuit);
}

export function evaluateCurrentTrickWinner(
  plays: PlayedCard[],
  hokmSuit: Suit
): PlayedCard | null {
  if (plays.length === 0) return null;
  const leadSuit = plays[0].card.suit;
  let best = plays[0];

  for (let i = 1; i < plays.length; i++) {
    const contender = plays[i];
    const bestIsHokm = best.card.suit === hokmSuit;
    const contenderIsHokm = contender.card.suit === hokmSuit;

    if (contenderIsHokm && !bestIsHokm) {
      best = contender;
    } else if (contenderIsHokm && bestIsHokm) {
      if (contender.card.rank > best.card.rank) {
        best = contender;
      }
    } else if (!bestIsHokm && contender.card.suit === leadSuit) {
      if (contender.card.rank > best.card.rank) {
        best = contender;
      }
    }
  }
  return best;
}

export function didTrickUseCut(plays: PlayedCard[], hokmSuit: Suit): boolean {
  if (plays.length === 0) return false;
  const leadSuit = plays[0].card.suit;
  if (leadSuit === hokmSuit) return false;
  return plays.some((p) => p.card.suit === hokmSuit);
}

export function calculateRoundOutcome(params: {
  roundNumber: number;
  hakem: Seat;
  hokmSuit: Suit;
  usTricks: number;
  themTricks: number;
}): RoundResult {
  const { roundNumber, hakem, hokmSuit, usTricks, themTricks } = params;
  const winnerTeam: Team = usTricks >= 7 ? 'us' : 'them';
  const loserTricks = winnerTeam === 'us' ? themTricks : usTricks;
  const hakemTeam = getTeamForSeat(hakem);

  let pointsAwarded = 1;
  let winType: RoundResult['winType'] = 'normal';

  if (loserTricks === 0) {
    if (hakemTeam !== winnerTeam) {
      pointsAwarded = 3;
      winType = 'hakem_kot';
    } else {
      pointsAwarded = 2;
      winType = 'kot';
    }
  }

  return {
    roundNumber,
    hakem,
    hokmSuit,
    winnerTeam,
    usTricks,
    themTricks,
    pointsAwarded,
    winType,
  };
}

export function getNextHakem(currentHakem: Seat, winnerTeam: Team): Seat {
  const hakemTeam = getTeamForSeat(currentHakem);
  if (hakemTeam === winnerTeam) {
    return currentHakem;
  }
  return getNextSeat(currentHakem);
}

export function formatTrickSummaryFa(trick: CompletedTrick, hokmSuit: Suit): string {
  const winnerName = PLAYERS[trick.winner].name;
  const winningPlay = trick.plays.find((p) => p.seat === trick.winner);
  if (!winningPlay) return `${winnerName} برنده شد`;
  const cardText = `${RANK_NAMES_FA[winningPlay.card.rank]} ${SUIT_NAMES_FA[winningPlay.card.suit]}`;
  if (trick.wasCut && winningPlay.card.suit === hokmSuit) {
    return `${winnerName} با حکم (${cardText}) برید`;
  }
  return `${winnerName} با ${cardText} برد`;
}
