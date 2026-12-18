import { AIDifficulty, MatchStats, PersistedGameState } from './types';

const STATS_KEY = 'iranian_hokm_stats_v1';
const SETTINGS_KEY = 'iranian_hokm_settings_v1';
const ACTIVE_GAME_KEY = 'iranian_hokm_active_match_v1';

export const DEFAULT_STATS: MatchStats = {
  matchesPlayed: 0,
  matchesWon: 0,
  handsWon: 0,
  handsLost: 0,
  kotsScored: 0,
  hakemKotsScored: 0,
  kotsSuffered: 0,
};

export interface UserSettings {
  difficulty: AIDifficulty;
  muted: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  difficulty: 'pro',
  muted: false,
};

export function loadStats(): MatchStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: MatchStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadActiveMatch(): PersistedGameState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_GAME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedGameState;
    if (!parsed || !parsed.hands || !parsed.phase || parsed.phase === 'MENU' || parsed.phase === 'MATCH_OVER') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveMatch(state: PersistedGameState | null): void {
  try {
    if (!state || state.phase === 'MENU' || state.phase === 'MATCH_OVER') {
      localStorage.removeItem(ACTIVE_GAME_KEY);
      return;
    }
    localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}
