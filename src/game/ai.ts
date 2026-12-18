import {
  evaluateCurrentTrickWinner,
  getLegalCards,
  getNextSeat,
  getPartnerSeat,
  getTeamForSeat,
  RANKS,
  SUITS,
} from './rules';
import { AIDifficulty, Card, CompletedTrick, PlayedCard, Seat, Suit } from './types';

interface AIKnowledge {
  playedIds: Set<string>;
  remainingBySuit: Record<Suit, Card[]>;
  voidSuits: Record<Seat, Set<Suit>>;
  cardsLeftCount: Record<Seat, number>;
}

function buildKnowledge(
  mySeat: Seat,
  myHand: Card[],
  currentTrick: PlayedCard[],
  trickHistory: CompletedTrick[]
): AIKnowledge {
  const playedIds = new Set<string>();
  const voidSuits: Record<Seat, Set<Suit>> = {
    0: new Set(),
    1: new Set(),
    2: new Set(),
    3: new Set(),
  };
  const cardsLeftCount: Record<Seat, number> = {
    0: 13 - trickHistory.length,
    1: 13 - trickHistory.length,
    2: 13 - trickHistory.length,
    3: 13 - trickHistory.length,
  };

  for (const trick of trickHistory) {
    const leadSuit = trick.plays[0]?.card.suit;
    for (const p of trick.plays) {
      playedIds.add(p.card.id);
      if (leadSuit && p.card.suit !== leadSuit) {
        voidSuits[p.seat].add(leadSuit);
      }
    }
  }

  const currentLead = currentTrick[0]?.card.suit;
  for (const p of currentTrick) {
    playedIds.add(p.card.id);
    cardsLeftCount[p.seat] -= 1;
    if (currentLead && p.card.suit !== currentLead) {
      voidSuits[p.seat].add(currentLead);
    }
  }

  const myHandIds = new Set(myHand.map((c) => c.id));
  const remainingBySuit: Record<Suit, Card[]> = {
    spades: [],
    hearts: [],
    clubs: [],
    diamonds: [],
  };

  for (const suit of SUITS) {
    for (const rank of RANKS) {
      const id = `${suit}-${rank}`;
      if (!playedIds.has(id) && !myHandIds.has(id)) {
        remainingBySuit[suit].push({ id, suit, rank });
      }
    }
  }

  return {
    playedIds,
    remainingBySuit,
    voidSuits,
    cardsLeftCount,
  };
}

function isBossCard(card: Card, knowledge: AIKnowledge): boolean {
  const unseenInSuit = knowledge.remainingBySuit[card.suit];
  return !unseenInSuit.some((c) => c.rank > card.rank);
}

function compareStrength(a: Card, b: Card, leadSuit: Suit, hokmSuit: Suit): number {
  const score = (c: Card) => {
    if (c.suit === hokmSuit) return 200 + c.rank;
    if (c.suit === leadSuit) return 100 + c.rank;
    return c.rank;
  };
  return score(a) - score(b);
}

/**
 * Selects the strongest trump suit from the initial 5 cards dealt to Hakem.
 */
export function chooseHokmSuit(fiveCards: Card[], difficulty: AIDifficulty): Suit {
  let bestSuit: Suit = 'spades';
  let bestScore = -Infinity;

  for (const candidate of SUITS) {
    const suitCards = fiveCards.filter((c) => c.suit === candidate);
    const otherCards = fiveCards.filter((c) => c.suit !== candidate);

    let score = 0;
    // Count & high honors in candidate suit
    score += suitCards.length * suitCards.length * 6.5;
    for (const c of suitCards) {
      if (c.rank === 14) score += 16;
      else if (c.rank === 13) score += 12;
      else if (c.rank === 12) score += 8.5;
      else if (c.rank === 11) score += 6;
      else if (c.rank === 10) score += 4;
      else score += 1.5;
    }

    // Side-suit Aces and Kings provide guaranteed tricks when holding trump control
    if (difficulty !== 'normal') {
      for (const c of otherCards) {
        if (c.rank === 14) score += 7;
        else if (c.rank === 13) score += 3.5;
      }
      // Bonus for having a void or singleton side suit if we have 2+ trumps
      if (suitCards.length >= 2) {
        const otherSuitsCount = new Set(otherCards.map((c) => c.suit)).size;
        if (otherSuitsCount <= 2) score += 4;
      }
    }

    // Slight tie-breaker for spades/hearts
    if (candidate === 'spades') score += 0.2;
    if (candidate === 'hearts') score += 0.1;

    if (score > bestScore) {
      bestScore = score;
      bestSuit = candidate;
    }
  }

  return bestSuit;
}

function chooseLeadCard(params: {
  seat: Seat;
  hand: Card[];
  hokmSuit: Suit;
  knowledge: AIKnowledge;
  difficulty: AIDifficulty;
}): Card {
  const { seat, hand, hokmSuit, knowledge, difficulty } = params;
  const partner = getPartnerSeat(seat);
  const leftOpp = getNextSeat(seat);
  const rightOpp = getNextSeat(partner);

  const nonTrumps = hand.filter((c) => c.suit !== hokmSuit);
  const trumps = hand.filter((c) => c.suit === hokmSuit);
  const opponentsHaveTrump =
    knowledge.remainingBySuit[hokmSuit].length > 0 &&
    (!knowledge.voidSuits[leftOpp].has(hokmSuit) ||
      !knowledge.voidSuits[rightOpp].has(hokmSuit));

  if (difficulty === 'normal') {
    // Simple: play Ace if any, else medium card
    const aces = nonTrumps.filter((c) => c.rank === 14);
    if (aces.length > 0) return aces[0];
    if (nonTrumps.length > 0) {
      const sorted = [...nonTrumps].sort((a, b) => b.rank - a.rank);
      return sorted[Math.floor(sorted.length / 2)];
    }
    return [...trumps].sort((a, b) => a.rank - b.rank)[0];
  }

  // PRO / MASTER heuristic lead selection
  let bestCard = hand[0];
  let bestValue = -Infinity;

  // Group non-trumps by suit
  const suitCounts: Record<Suit, number> = {
    spades: 0,
    hearts: 0,
    clubs: 0,
    diamonds: 0,
  };
  for (const c of hand) suitCounts[c.suit]++;

  for (const card of hand) {
    let value = 0;
    const isHokm = card.suit === hokmSuit;
    const boss = isBossCard(card, knowledge);
    const oppVoidInSuit =
      knowledge.voidSuits[leftOpp].has(card.suit) ||
      knowledge.voidSuits[rightOpp].has(card.suit);
    const partnerVoidInSuit = knowledge.voidSuits[partner].has(card.suit);

    if (isHokm) {
      // Should we draw enemy trumps?
      if (opponentsHaveTrump) {
        if (boss && trumps.length >= 3) {
          value += 55;
        } else if (trumps.length >= 5 && card.rank >= 12) {
          value += 42;
        } else if (nonTrumps.length === 0) {
          value += boss ? 30 : 10;
        } else {
          value -= 25; // Don't needlessly burn small trumps on lead
        }
      } else {
        // Opponents are out of trumps! Save trumps to cut or cash boss trumps if needed
        value += boss && nonTrumps.length === 0 ? 35 : -20;
      }
    } else {
      // Side suit lead
      if (boss) {
        if (!oppVoidInSuit) {
          value += 60 + (suitCounts[card.suit] === 1 ? 8 : 0);
        } else if (opponentsHaveTrump) {
          // Dangerous! Opponent might cut our boss
          value -= 12;
        } else {
          value += 58;
        }
      } else {
        // Non-boss side suit
        if (
          partnerVoidInSuit &&
          !knowledge.voidSuits[partner].has(hokmSuit) &&
          !oppVoidInSuit
        ) {
          // Feed partner a suit they can cut!
          value += 46 - card.rank * 0.5;
        } else if (suitCounts[card.suit] === 1 && trumps.length >= 2 && card.rank <= 10) {
          // Create a void in our own hand to cut later!
          value += 28 - card.rank;
        } else if (!oppVoidInSuit) {
          // Lead low from weak suit to preserve K/Q tenaces
          const hasHigherInSuit = hand.some(
            (c) => c.suit === card.suit && c.rank > card.rank
          );
          if (hasHigherInSuit && card.rank <= 9) {
            value += 16 - card.rank * 0.4;
          } else {
            value += 10 - card.rank * 0.7;
          }
        } else {
          value -= 18;
        }
      }
    }

    if (value > bestValue) {
      bestValue = value;
      bestCard = card;
    }
  }

  return bestCard;
}

function chooseFollowCard(params: {
  seat: Seat;
  hand: Card[];
  legal: Card[];
  currentTrick: PlayedCard[];
  hokmSuit: Suit;
  knowledge: AIKnowledge;
  difficulty: AIDifficulty;
}): Card {
  const { seat, legal, currentTrick, hokmSuit, knowledge, difficulty } = params;
  const leadSuit = currentTrick[0].card.suit;
  const currentBest = evaluateCurrentTrickWinner(currentTrick, hokmSuit)!;
  const myTeam = getTeamForSeat(seat);
  const partnerIsWinning = getTeamForSeat(currentBest.seat) === myTeam;
  const isLastSeat = currentTrick.length === 3;

  const sortedAsc = [...legal].sort((a, b) =>
    compareStrength(a, b, leadSuit, hokmSuit)
  );
  const sortedDesc = [...sortedAsc].reverse();

  // Which legal cards actually beat the current best card on table?
  const winningCards = sortedAsc.filter(
    (c) => compareStrength(c, currentBest.card, leadSuit, hokmSuit) > 0
  );

  // If partner is currently winning
  if (partnerIsWinning) {
    if (isLastSeat) {
      // Partner already won the trick! Throw cheapest discard
      return selectBestDiscard(sortedAsc, hokmSuit, legal, difficulty);
    }
    // 3rd seat (one opponent still left to play after me)
    const partnerWinningWithBoss = isBossCard(currentBest.card, knowledge);
    const partnerWinningWithTrump = currentBest.card.suit === hokmSuit;
    const nextSeat = getNextSeat(seat);
    const lastOppVoidInLead = knowledge.voidSuits[nextSeat].has(leadSuit);

    if (difficulty === 'normal') {
      return sortedAsc[0];
    }

    if (
      partnerWinningWithBoss ||
      (partnerWinningWithTrump && currentBest.card.rank >= 11) ||
      (currentBest.card.rank >= 13 && !lastOppVoidInLead)
    ) {
      // Partner is very safe — don't overtake!
      return selectBestDiscard(sortedAsc, hokmSuit, legal, difficulty);
    }

    // Partner won with a medium card (e.g. 9 or 10) and we have a clean boss in lead suit (not trump)
    const cheapNonTrumpBoss = winningCards.find(
      (c) => c.suit === leadSuit && isBossCard(c, knowledge)
    );
    if (cheapNonTrumpBoss && currentBest.card.rank <= 11) {
      return cheapNonTrumpBoss;
    }

    return selectBestDiscard(sortedAsc, hokmSuit, legal, difficulty);
  }

  // Opponent is currently winning
  if (winningCards.length === 0) {
    // Cannot win this trick -> discard cheapest card (prefer creating void if pro/master)
    return selectBestDiscard(sortedAsc, hokmSuit, legal, difficulty);
  }

  if (difficulty === 'normal') {
    // Normal AI: win with lowest winning card if last seat, else highest
    return isLastSeat ? winningCards[0] : winningCards[winningCards.length - 1];
  }

  // PRO / MASTER follow logic
  if (isLastSeat) {
    // Last to play: always win with the absolute cheapest winning card
    return winningCards[0];
  }

  // Must follow suit?
  const followingSuit = legal[0].suit === leadSuit;
  if (followingSuit) {
    // 2nd seat: if boss is available and 3rd/4th seat might cut or beat, consider winning with boss or lowest winning
    const bossWinner = winningCards.find((c) => isBossCard(c, knowledge));
    if (bossWinner) {
      return bossWinner;
    }
    // In 3rd seat (currentTrick.length === 2), play highest of lead suit to force out 4th seat's Ace
    if (currentTrick.length === 2) {
      return sortedDesc[0];
    }
    // 2nd seat: play lowest winning if it's reasonably strong, else cheapest card
    return winningCards[0].rank >= 12 ? winningCards[0] : sortedAsc[0];
  }

  // We are void in leadSuit and have trumps in winningCards!
  // Should we cut?
  const nonTrumpDiscard = legal.filter((c) => c.suit !== hokmSuit);
  const lowestTrumpWin = winningCards.find((c) => c.suit === hokmSuit);

  if (lowestTrumpWin) {
    // If trick is 2nd seat and partner might still have Ace of leadSuit, avoid wasting a very high trump unless necessary
    if (
      currentTrick.length === 1 &&
      lowestTrumpWin.rank >= 13 &&
      nonTrumpDiscard.length > 0 &&
      currentBest.card.rank < 13
    ) {
      return selectBestDiscard(nonTrumpDiscard, hokmSuit, legal, difficulty);
    }
    return lowestTrumpWin;
  }

  return selectBestDiscard(sortedAsc, hokmSuit, legal, difficulty);
}

function selectBestDiscard(
  candidates: Card[],
  hokmSuit: Suit,
  allLegal: Card[],
  difficulty: AIDifficulty
): Card {
  const nonTrumps = candidates.filter((c) => c.suit !== hokmSuit);
  const pool = nonTrumps.length > 0 ? nonTrumps : candidates;

  if (difficulty === 'normal') {
    return [...pool].sort((a, b) => a.rank - b.rank)[0];
  }

  // Pro/Master: prefer discarding low cards from short suits (to create a void for cutting!)
  const suitCounts: Record<Suit, number> = {
    spades: 0,
    hearts: 0,
    clubs: 0,
    diamonds: 0,
  };
  for (const c of allLegal) suitCounts[c.suit]++;

  let best = pool[0];
  let bestDiscardScore = -Infinity;

  for (const card of pool) {
    let score = 20 - card.rank * 1.6;
    // Never throw away an Ace or protected King easily
    if (card.rank === 14) score -= 50;
    if (card.rank === 13 && suitCounts[card.suit] >= 2) score -= 22;
    // Bonus for shedding from a singleton/doubleton of low cards
    if (suitCounts[card.suit] === 1 && card.rank <= 10) score += 8;
    else if (suitCounts[card.suit] === 2 && card.rank <= 9) score += 4;

    if (score > bestDiscardScore) {
      bestDiscardScore = score;
      best = card;
    }
  }

  return best;
}

/**
 * Prunes equivalent sequential cards in the same suit (e.g. 3♥ and 4♥ when 5♥ isn't between them)
 * so Monte Carlo simulation focuses only on strategically distinct moves.
 */
function pruneEquivalentMoves(
  legal: Card[],
  playedIds: Set<string>
): Card[] {
  if (legal.length <= 2) return legal;
  const bySuit: Record<Suit, Card[]> = {
    spades: [],
    hearts: [],
    clubs: [],
    diamonds: [],
  };
  for (const c of legal) bySuit[c.suit].push(c);

  const distinct: Card[] = [];
  for (const suit of SUITS) {
    const cards = bySuit[suit].sort((a, b) => a.rank - b.rank);
    for (let i = 0; i < cards.length; i++) {
      if (i === 0) {
        distinct.push(cards[i]);
        continue;
      }
      const prev = cards[i - 1];
      const curr = cards[i];
      // Check if any rank strictly between prev.rank and curr.rank is still unseen
      let unseenBetween = false;
      for (let r = prev.rank + 1; r < curr.rank; r++) {
        if (!playedIds.has(`${suit}-${r}`)) {
          unseenBetween = true;
          break;
        }
      }
      if (unseenBetween) {
        distinct.push(curr);
      }
    }
  }
  return distinct.length > 0 ? distinct : legal;
}

/**
 * Belief-space Monte Carlo rollout for the "استاد" (Master) AI difficulty.
 */
function chooseMasterCardMonteCarlo(params: {
  seat: Seat;
  hand: Card[];
  legal: Card[];
  currentTrick: PlayedCard[];
  hokmSuit: Suit;
  knowledge: AIKnowledge;
  usTricks: number;
  themTricks: number;
}): Card {
  const {
    seat,
    hand,
    legal,
    currentTrick,
    hokmSuit,
    knowledge,
    usTricks,
    themTricks,
  } = params;

  const candidates = pruneEquivalentMoves(legal, knowledge.playedIds);
  if (candidates.length === 1) return candidates[0];

  const myTeam = getTeamForSeat(seat);
  const otherSeats = ([0, 1, 2, 3] as Seat[]).filter((s) => s !== seat);

  // Pool of all unseen cards
  const unseenPool: Card[] = [
    ...knowledge.remainingBySuit.spades,
    ...knowledge.remainingBySuit.hearts,
    ...knowledge.remainingBySuit.clubs,
    ...knowledge.remainingBySuit.diamonds,
  ];

  // Number of rollouts scaled gently so total runtime stays < 20ms
  const NUM_WORLDS = hand.length >= 9 ? 20 : 28;
  const moveScores = new Map<string, number>();
  for (const c of candidates) moveScores.set(c.id, 0);

  for (let w = 0; w < NUM_WORLDS; w++) {
    const worldHands = dealConsistentWorld(
      otherSeats,
      unseenPool,
      knowledge.cardsLeftCount,
      knowledge.voidSuits
    );
    worldHands[seat] = [...hand];

    for (const candidate of candidates) {
      const simHands: Record<Seat, Card[]> = {
        0: [...worldHands[0]],
        1: [...worldHands[1]],
        2: [...worldHands[2]],
        3: [...worldHands[3]],
      };
      const simScore = simulateFromCandidate({
        startSeat: seat,
        candidate,
        hands: simHands,
        currentTrick: [...currentTrick],
        hokmSuit,
        usTricks,
        themTricks,
        myTeam,
      });
      moveScores.set(candidate.id, (moveScores.get(candidate.id) ?? 0) + simScore);
    }
  }

  let bestCard = candidates[0];
  let bestScore = -Infinity;
  for (const c of candidates) {
    const total = moveScores.get(c.id) ?? 0;
    if (total > bestScore) {
      bestScore = total;
      bestCard = c;
    }
  }
  return bestCard;
}

function dealConsistentWorld(
  otherSeats: Seat[],
  unseenPool: Card[],
  targetCounts: Record<Seat, number>,
  voidSuits: Record<Seat, Set<Suit>>
): Record<Seat, Card[]> {
  const pool = [...unseenPool];
  // Shuffle pool
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const dealt: Record<Seat, Card[]> = { 0: [], 1: [], 2: [], 3: [] };
  const remainingNeeded: Record<Seat, number> = {
    0: targetCounts[0],
    1: targetCounts[1],
    2: targetCounts[2],
    3: targetCounts[3],
  };

  // Sort seats by most constrained (most voids) first
  const orderedSeats = [...otherSeats].sort(
    (a, b) => voidSuits[b].size - voidSuits[a].size
  );

  const leftover: Card[] = [];
  for (const card of pool) {
    let assigned = false;
    for (const s of orderedSeats) {
      if (remainingNeeded[s] > 0 && !voidSuits[s].has(card.suit)) {
        dealt[s].push(card);
        remainingNeeded[s]--;
        assigned = true;
        break;
      }
    }
    if (!assigned) {
      leftover.push(card);
    }
  }

  // Fallback fill if random ordering created a constraint dead-end
  for (const card of leftover) {
    for (const s of orderedSeats) {
      if (remainingNeeded[s] > 0) {
        dealt[s].push(card);
        remainingNeeded[s]--;
        break;
      }
    }
  }

  return dealt;
}

function simulateFromCandidate(params: {
  startSeat: Seat;
  candidate: Card;
  hands: Record<Seat, Card[]>;
  currentTrick: PlayedCard[];
  hokmSuit: Suit;
  usTricks: number;
  themTricks: number;
  myTeam: 'us' | 'them';
}): number {
  const { startSeat, candidate, hands, hokmSuit, myTeam } = params;
  let trick = [...params.currentTrick];
  let usT = params.usTricks;
  let themT = params.themTricks;

  // Play candidate card
  hands[startSeat] = hands[startSeat].filter((c) => c.id !== candidate.id);
  trick.push({ seat: startSeat, card: candidate });
  let turn = getNextSeat(startSeat);

  // Finish current trick
  while (trick.length < 4) {
    const play = fastGreedyPlay(hands[turn], trick, turn, hokmSuit);
    hands[turn] = hands[turn].filter((c) => c.id !== play.id);
    trick.push({ seat: turn, card: play });
    turn = getNextSeat(turn);
  }

  const firstWinner = evaluateCurrentTrickWinner(trick, hokmSuit)!.seat;
  if (getTeamForSeat(firstWinner) === 'us') usT++;
  else themT++;

  let leader = firstWinner;

  // Simulate remaining tricks up to 7 wins
  while (usT < 7 && themT < 7 && hands[leader].length > 0) {
    const nextTrick: PlayedCard[] = [];
    let current = leader;
    for (let i = 0; i < 4; i++) {
      const card = fastGreedyPlay(hands[current], nextTrick, current, hokmSuit);
      hands[current] = hands[current].filter((c) => c.id !== card.id);
      nextTrick.push({ seat: current, card });
      current = getNextSeat(current);
    }
    const w = evaluateCurrentTrickWinner(nextTrick, hokmSuit)!.seat;
    if (getTeamForSeat(w) === 'us') usT++;
    else themT++;
    leader = w;
  }

  const myTricks = myTeam === 'us' ? usT : themT;
  const oppTricks = myTeam === 'us' ? themT : usT;

  let score = myTricks - oppTricks;
  if (myTricks >= 7) {
    score += 12;
    if (oppTricks === 0) score += 10; // Kot incentive
  } else if (oppTricks >= 7) {
    score -= 12;
    if (myTricks === 0) score -= 10; // Prevent getting Kotted
  }
  return score;
}

function fastGreedyPlay(
  hand: Card[],
  trick: PlayedCard[],
  seat: Seat,
  hokmSuit: Suit
): Card {
  const legal = getLegalCards(hand, trick);
  if (legal.length === 1) return legal[0];

  if (trick.length === 0) {
    // Lead highest non-trump Ace/King or lowest card
    const ace = legal.find((c) => c.suit !== hokmSuit && c.rank === 14);
    if (ace) return ace;
    const nonTrumps = legal.filter((c) => c.suit !== hokmSuit);
    const pool = nonTrumps.length > 0 ? nonTrumps : legal;
    return pool.reduce((best, c) => (c.rank > best.rank ? c : best), pool[0]);
  }

  const leadSuit = trick[0].card.suit;
  const currentBest = evaluateCurrentTrickWinner(trick, hokmSuit)!;
  const partnerWinning = getTeamForSeat(currentBest.seat) === getTeamForSeat(seat);

  const sortedAsc = [...legal].sort((a, b) =>
    compareStrength(a, b, leadSuit, hokmSuit)
  );

  if (partnerWinning && (trick.length === 3 || currentBest.card.rank >= 13)) {
    const nonTrumps = sortedAsc.filter((c) => c.suit !== hokmSuit);
    return nonTrumps.length > 0 ? nonTrumps[0] : sortedAsc[0];
  }

  const winners = sortedAsc.filter(
    (c) => compareStrength(c, currentBest.card, leadSuit, hokmSuit) > 0
  );
  if (winners.length > 0) {
    return trick.length === 3 ? winners[0] : winners[winners.length - 1];
  }

  const nonTrumps = sortedAsc.filter((c) => c.suit !== hokmSuit);
  return nonTrumps.length > 0 ? nonTrumps[0] : sortedAsc[0];
}

export function chooseAICard(params: {
  seat: Seat;
  hand: Card[];
  currentTrick: PlayedCard[];
  trickHistory: CompletedTrick[];
  hokmSuit: Suit;
  difficulty: AIDifficulty;
  usTricks: number;
  themTricks: number;
}): Card {
  const {
    seat,
    hand,
    currentTrick,
    trickHistory,
    hokmSuit,
    difficulty,
    usTricks,
    themTricks,
  } = params;

  const legal = getLegalCards(hand, currentTrick);
  if (legal.length === 1) return legal[0];

  const knowledge = buildKnowledge(seat, hand, currentTrick, trickHistory);

  if (difficulty === 'master') {
    return chooseMasterCardMonteCarlo({
      seat,
      hand,
      legal,
      currentTrick,
      hokmSuit,
      knowledge,
      usTricks,
      themTricks,
    });
  }

  if (currentTrick.length === 0) {
    return chooseLeadCard({
      seat,
      hand,
      hokmSuit,
      knowledge,
      difficulty,
    });
  }

  return chooseFollowCard({
    seat,
    hand,
    legal,
    currentTrick,
    hokmSuit,
    knowledge,
    difficulty,
  });
}
