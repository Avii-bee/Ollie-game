import { SaveData } from './types';

const STORAGE_KEY = 'ollie_phone_hop_save_v1';

export const DEFAULT_SAVE_DATA: SaveData = {
  coins: 0,
  totalCoinsEarned: 0,
  unlockedSkins: ['classic'],
  equippedSkin: 'classic',
  unlockedAchievements: [],
  levelProgress: {},
  muted: false,
};

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE_DATA };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : 0,
      totalCoinsEarned:
        typeof parsed.totalCoinsEarned === 'number'
          ? parsed.totalCoinsEarned
          : 0,
      unlockedSkins: Array.isArray(parsed.unlockedSkins)
        ? Array.from(new Set(['classic', ...parsed.unlockedSkins]))
        : ['classic'],
      equippedSkin: parsed.equippedSkin ?? 'classic',
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      levelProgress:
        parsed.levelProgress && typeof parsed.levelProgress === 'object'
          ? parsed.levelProgress
          : {},
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE_DATA };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
