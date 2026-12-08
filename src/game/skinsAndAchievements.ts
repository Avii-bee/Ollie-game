import { AchievementDefinition, SkinDefinition, SkinId } from './types';

export const SKINS: SkinDefinition[] = [
  {
    id: 'classic',
    name: 'Classic Ollie',
    description: 'Signature pearl-white pixel mascot with lime-green ear pads.',
    cost: 0,
    unlockType: 'free',
    unlockHint: 'Unlocked by default',
    previewAccent: '#4ade80',
  },
  {
    id: 'explorer',
    name: 'Explorer Ollie',
    description: 'Equipped with a safari brim hat and adventure field vest.',
    cost: 120,
    unlockType: 'coins',
    unlockHint: '120 Ollie Coins',
    previewAccent: '#d97706',
  },
  {
    id: 'racer',
    name: 'Racer Ollie',
    description: 'Crimson aero helmet and racing stripes for high-speed runs.',
    cost: 240,
    unlockType: 'coins',
    unlockHint: '240 Ollie Coins',
    previewAccent: '#ef4444',
  },
  {
    id: 'space',
    name: 'Space Ollie',
    description: 'Pressurized astro visor and cobalt orbital suit.',
    cost: 380,
    unlockType: 'coins',
    unlockHint: '380 Ollie Coins',
    previewAccent: '#38bdf8',
  },
  {
    id: 'cyber',
    name: 'Cyber Signal',
    description: 'Matte obsidian frame with neon teal optical trim.',
    cost: 0,
    unlockType: 'achievement',
    achievementId: 'flagship_hunter',
    unlockHint: 'Unlock via Flagship Hunter achievement',
    previewAccent: '#2dd4bf',
  },
  {
    id: 'gold',
    name: 'Golden Flagship',
    description: 'Championship brushed-gold finish awarded to master explorers.',
    cost: 0,
    unlockType: 'achievement',
    achievementId: 'world_champion',
    unlockHint: 'Unlock via World Champion achievement',
    previewAccent: '#facc15',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_hop',
    title: 'First Signal',
    description: 'Complete any stage and reach the Signal Tower.',
    rewardText: '+60 Ollie Coins',
    rewardCoins: 60,
  },
  {
    id: 'flagship_hunter',
    title: 'Flagship Hunter',
    description: 'Collect all 3 Find X10 Pro phones in a single stage.',
    rewardText: 'Cyber Signal Skin + 80 Coins',
    rewardCoins: 80,
    rewardSkinId: 'cyber',
  },
  {
    id: 'secret_finder',
    title: 'Secret Seeker',
    description: 'Discover a hidden bonus route in any stage.',
    rewardText: '+75 Ollie Coins',
    rewardCoins: 75,
  },
  {
    id: 'speed_signal',
    title: 'Express Delivery',
    description: 'Finish any stage with at least 45 seconds remaining.',
    rewardText: '+90 Ollie Coins',
    rewardCoins: 90,
  },
  {
    id: 'untouched',
    title: 'Flawless Hop',
    description: 'Clear a stage without taking any damage.',
    rewardText: '+100 Ollie Coins',
    rewardCoins: 100,
  },
  {
    id: 'world_champion',
    title: 'World Champion',
    description: 'Complete all four themed stages.',
    rewardText: 'Golden Flagship Skin + 150 Coins',
    rewardCoins: 150,
    rewardSkinId: 'gold',
  },
];

interface SkinPalette {
  body: string;
  shade: string;
  outline: string;
  earOuter: string;
  earInner: string;
  eye: string;
  vest?: string;
}

function getPalette(skin: SkinId): SkinPalette {
  switch (skin) {
    case 'explorer':
      return {
        body: '#f8fafc',
        shade: '#dbeafe',
        outline: '#1e293b',
        earOuter: '#d97706',
        earInner: '#fef3c7',
        eye: '#0f172a',
        vest: '#b45309',
      };
    case 'racer':
      return {
        body: '#f8fafc',
        shade: '#e2e8f0',
        outline: '#18181b',
        earOuter: '#ef4444',
        earInner: '#fee2e2',
        eye: '#0f172a',
        vest: '#dc2626',
      };
    case 'space':
      return {
        body: '#e2e8f0',
        shade: '#94a3b8',
        outline: '#0f172a',
        earOuter: '#f59e0b',
        earInner: '#fef08a',
        eye: '#0f172a',
        vest: '#0284c7',
      };
    case 'cyber':
      return {
        body: '#1e293b',
        shade: '#0f172a',
        outline: '#020617',
        earOuter: '#14b8a6',
        earInner: '#99f6e4',
        eye: '#2dd4bf',
        vest: '#0f766e',
      };
    case 'gold':
      return {
        body: '#facc15',
        shade: '#ca8a04',
        outline: '#422006',
        earOuter: '#ffffff',
        earInner: '#fef08a',
        eye: '#1c1917',
        vest: '#eab308',
      };
    case 'classic':
    default:
      return {
        body: '#ffffff',
        shade: '#cbd5e1',
        outline: '#0f172a',
        earOuter: '#65a30d',
        earInner: '#bef264',
        eye: '#0f172a',
      };
  }
}

/**
 * Draws Ollie in crisp pixel-inspired vector blocks matching the attached character.
 * Center-bottom anchor is (cx, bottomY). Standard hitbox is ~28x38.
 */
export function drawOllieSprite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  options: {
    skin: SkinId;
    facing: 1 | -1;
    animPhase: number;
    isMoving: boolean;
    isGrounded: boolean;
    vy: number;
    squashX?: number;
    squashY?: number;
  }
) {
  const {
    skin,
    facing,
    animPhase,
    isMoving,
    isGrounded,
    vy,
    squashX = 1,
    squashY = 1,
  } = options;
  const p = getPalette(skin);

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(bottomY));
  ctx.scale(facing * squashX, squashY);

  const stride = !isGrounded
    ? 1
    : isMoving
    ? Math.sin(animPhase * 14)
    : 0;
  const bob = isGrounded && isMoving ? Math.abs(Math.cos(animPhase * 14)) * 2 : 0;

  // Back arm
  ctx.save();
  ctx.translate(-5, -16 - bob);
  ctx.rotate(-stride * 0.55);
  ctx.fillStyle = p.outline;
  ctx.fillRect(-4, -2, 7, 10);
  ctx.fillStyle = p.shade;
  ctx.fillRect(-3, -1, 5, 8);
  ctx.restore();

  // Back leg
  ctx.save();
  ctx.translate(-3, -9);
  ctx.rotate(-stride * 0.65);
  ctx.fillStyle = p.outline;
  ctx.fillRect(-4, 0, 8, 10);
  ctx.fillStyle = p.shade;
  ctx.fillRect(-3, 1, 6, 8);
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(3, -9);
  ctx.rotate(stride * 0.65);
  ctx.fillStyle = p.outline;
  ctx.fillRect(-4, 0, 8, 10);
  ctx.fillStyle = p.body;
  ctx.fillRect(-3, 1, 6, 8);
  ctx.restore();

  // Torso
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.roundRect(-9, -20 - bob, 18, 13, 5);
  ctx.fill();

  ctx.fillStyle = p.body;
  ctx.beginPath();
  ctx.roundRect(-7, -18 - bob, 14, 10, 4);
  ctx.fill();

  if (p.vest) {
    ctx.fillStyle = p.vest;
    ctx.fillRect(-7, -17 - bob, 14, 7);
    ctx.fillStyle = p.body;
    ctx.fillRect(-2, -17 - bob, 4, 7);
  }

  // Front arm
  ctx.save();
  ctx.translate(5, -16 - bob);
  ctx.rotate(stride * 0.6);
  ctx.fillStyle = p.outline;
  ctx.fillRect(-3, -2, 7, 10);
  ctx.fillStyle = p.body;
  ctx.fillRect(-2, -1, 5, 8);
  ctx.restore();

  // Head (large adorable pixel mascot head)
  const headY = -30 - bob + (vy < -50 ? -1 : 0);

  // Cute top hair tuft / cowlick
  ctx.fillStyle = p.outline;
  ctx.fillRect(-3, headY - 14, 7, 5);
  ctx.fillStyle = p.body;
  ctx.fillRect(-2, headY - 13, 5, 4);

  // Head silhouette
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.roundRect(-13, headY - 11, 26, 22, 9);
  ctx.fill();

  // Inner head shading
  ctx.fillStyle = p.shade;
  ctx.beginPath();
  ctx.roundRect(-11, headY - 9, 22, 18, 7);
  ctx.fill();

  // Main bright face
  ctx.fillStyle = p.body;
  ctx.beginPath();
  ctx.roundRect(-10, headY - 9, 21, 16, 7);
  ctx.fill();

  // Eyes (two crisp vertical pixel eyes shifted slightly toward facing)
  ctx.fillStyle = p.eye;
  ctx.fillRect(1, headY - 4, 3, 5);
  ctx.fillRect(7, headY - 4, 3, 5);

  // Smile
  ctx.fillStyle = p.outline;
  if (skin === 'cyber') {
    ctx.fillStyle = p.earInner;
  }
  ctx.fillRect(4, headY + 3, 5, 2);
  ctx.fillRect(3, headY + 2, 1, 1);
  ctx.fillRect(9, headY + 2, 1, 1);

  // Signature circular side ear-pad (on the back-left side of face)
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.arc(-8, headY, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.earOuter;
  ctx.beginPath();
  ctx.arc(-8, headY, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.earInner;
  ctx.beginPath();
  ctx.arc(-8, headY, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Skin-specific headwear
  if (skin === 'explorer') {
    // Safari Hat
    ctx.fillStyle = p.outline;
    ctx.fillRect(-16, headY - 10, 32, 4);
    ctx.fillRect(-10, headY - 17, 20, 8);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-15, headY - 9, 30, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-9, headY - 16, 18, 6);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-9, headY - 12, 18, 2);
  } else if (skin === 'racer') {
    // Crimson Racing Helmet & Visor
    ctx.fillStyle = p.outline;
    ctx.beginPath();
    ctx.roundRect(-14, headY - 13, 28, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-12, headY - 12, 24, 9, 5);
    ctx.fill();
    // White stripe
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-10, headY - 12, 20, 2);
    // Dark racing visor
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(-1, headY - 5, 13, 5);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(2, headY - 4, 6, 1);
  } else if (skin === 'space') {
    // Translucent Astro Dome
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.beginPath();
    ctx.arc(0, headY - 1, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Specular glint
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(5, headY - 11, 4, 2);
  } else if (skin === 'cyber') {
    // Glowing neon visor strip
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(0, headY - 5, 12, 4);
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect(2, headY - 4, 8, 1);
  } else if (skin === 'gold') {
    // Small championship crown
    ctx.fillStyle = '#422006';
    ctx.fillRect(-8, headY - 16, 16, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-7, headY - 14, 14, 3);
    ctx.fillRect(-7, headY - 16, 3, 3);
    ctx.fillRect(-1, headY - 17, 3, 4);
    ctx.fillRect(4, headY - 16, 3, 3);
  }

  ctx.restore();
}
