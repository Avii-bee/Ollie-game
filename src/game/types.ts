export type GameScreen =
  | 'TITLE_MENU'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'SHOP'
  | 'ACHIEVEMENTS';

export type PlayOverlayState = 'NONE' | 'PAUSED' | 'LEVEL_COMPLETE' | 'GAME_OVER';

export type LevelTheme = 'city' | 'cloud' | 'jungle' | 'lab';

export type SkinId =
  | 'classic'
  | 'explorer'
  | 'racer'
  | 'space'
  | 'cyber'
  | 'gold';

export interface SkinDefinition {
  id: SkinId;
  name: string;
  description: string;
  cost: number;
  unlockType: 'free' | 'coins' | 'achievement';
  achievementId?: AchievementId;
  unlockHint: string;
  previewAccent: string;
}

export type AchievementId =
  | 'first_hop'
  | 'flagship_hunter'
  | 'secret_finder'
  | 'speed_signal'
  | 'untouched'
  | 'world_champion';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  rewardText: string;
  rewardCoins: number;
  rewardSkinId?: SkinId;
}

export type PlatformKind =
  | 'solid'
  | 'brick'
  | 'moving'
  | 'oneway'
  | 'mushroom'
  | 'conveyor'
  | 'blink'
  | 'secret_cover';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  // Moving platform parameters
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  // Conveyor speed (+ right, - left)
  conveyorSpeed?: number;
  // Blink phase offset in seconds
  blinkPeriod?: number;
  blinkOffset?: number;
  // Mushroom bounce velocity
  bounceVy?: number;
}

export interface WindZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  forceY: number;
}

export interface VineDef {
  id: string;
  x: number;
  y: number;
  h: number;
}

export interface LaserDoorDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  switchId: string;
}

export interface FloorSwitchDef {
  id: string;
  x: number;
  y: number;
  duration: number; // seconds door stays open
}

export interface SpikeDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EnemyDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minX: number;
  maxX: number;
  speed: number;
  kind: 'bugbot' | 'skydrone' | 'beetle' | 'labbot';
  stompable: boolean;
}

export interface PickupDef {
  id: string;
  x: number;
  y: number;
  kind: 'phone' | 'flagship' | 'heart';
  inSecret?: boolean;
}

export interface SecretZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface DecorationDef {
  x: number;
  y: number;
  kind: 'sign' | 'billboard' | 'bush' | 'cloud_prop' | 'antenna' | 'monitor';
  label?: string;
}

export interface LevelDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  theme: LevelTheme;
  timeLimit: number;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  goal: { x: number; y: number; w: number; h: number };
  platforms: PlatformDef[];
  windZones?: WindZoneDef[];
  vines?: VineDef[];
  switches?: FloorSwitchDef[];
  laserDoors?: LaserDoorDef[];
  spikes: SpikeDef[];
  enemies: EnemyDef[];
  pickups: PickupDef[];
  secrets: SecretZoneDef[];
  decorations: DecorationDef[];
}

export interface LevelProgress {
  completed: boolean;
  bestTimeLeft: number;
  bestScore: number;
  flagshipsFound: number;
  secretFound: boolean;
}

export interface SaveData {
  coins: number;
  totalCoinsEarned: number;
  unlockedSkins: SkinId[];
  equippedSkin: SkinId;
  unlockedAchievements: AchievementId[];
  levelProgress: Record<string, LevelProgress>;
  muted: boolean;
}

export interface RunSummary {
  levelId: string;
  levelName: string;
  won: boolean;
  reason?: string;
  score: number;
  coinsCollected: number;
  timeBonusCoins: number;
  healthBonusCoins: number;
  flagshipsCollected: number;
  totalFlagships: number;
  secretDiscovered: boolean;
  timeLeft: number;
  heartsLeft: number;
  newlyUnlockedAchievements: AchievementId[];
}
