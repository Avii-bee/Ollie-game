import { drawOllieSprite } from './skinsAndAchievements';
import {
  DecorationDef,
  EnemyDef,
  FloorSwitchDef,
  LaserDoorDef,
  LevelDef,
  LevelTheme,
  PickupDef,
  PlatformDef,
  SkinId,
  SpikeDef,
  VineDef,
  WindZoneDef,
} from './types';

export const VIEWPORT_W = 960;
export const VIEWPORT_H = 540;

export interface RuntimePlatform extends PlatformDef {
  currX: number;
  currY: number;
  prevX: number;
  prevY: number;
  solidActive: boolean;
  blinkWarning: boolean;
}

export interface RuntimeEnemy extends EnemyDef {
  currX: number;
  currY: number;
  dir: 1 | -1;
  alive: boolean;
  squashTimer: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RenderState {
  level: LevelDef;
  time: number;
  camX: number;
  player: {
    x: number;
    y: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    grounded: boolean;
    invulnTimer: number;
    animPhase: number;
    squashX: number;
    squashY: number;
    onVine: boolean;
  };
  skin: SkinId;
  platforms: RuntimePlatform[];
  enemies: RuntimeEnemy[];
  collectedIds: Set<string>;
  switchTimers: Record<string, number>;
  discoveredSecrets: Set<string>;
  particles: Particle[];
  floatingTexts: FloatingText[];
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  theme: LevelTheme,
  camX: number,
  time: number
) {
  if (theme === 'city') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.65, '#7dd3fc');
    grad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

    // Distant fluffy clouds (slow parallax)
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 260 - camX * 0.15) % (VIEWPORT_W + 220)) - 100;
      const cy = 65 + (i % 3) * 42;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
      ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant skyline silhouettes
    ctx.fillStyle = '#0284c7';
    for (let i = 0; i < 14; i++) {
      const bx = ((i * 110 - camX * 0.28) % (VIEWPORT_W + 220)) - 110;
      const bh = 120 + ((i * 53) % 130);
      ctx.fillRect(bx, VIEWPORT_H - bh - 40, 84, bh + 40);
      // Windows
      ctx.fillStyle = '#bae6fd';
      for (let wy = VIEWPORT_H - bh - 24; wy < VIEWPORT_H - 60; wy += 22) {
        for (let wx = bx + 12; wx < bx + 70; wx += 20) {
          ctx.fillRect(wx, wy, 10, 12);
        }
      }
      ctx.fillStyle = '#0284c7';
    }
  } else if (theme === 'cloud') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);
    grad.addColorStop(0, '#0ea5e9');
    grad.addColorStop(0.55, '#60a5fa');
    grad.addColorStop(1, '#fde68a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

    // Sun halo
    ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.beginPath();
    ctx.arc(760 - camX * 0.04, 115, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(760 - camX * 0.04, 115, 38, 0, Math.PI * 2);
    ctx.fill();

    // Rolling cloud banks at bottom
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 10; i++) {
      const cx = ((i * 160 - camX * 0.2 + time * 12) % (VIEWPORT_W + 200)) - 100;
      ctx.beginPath();
      ctx.arc(cx, VIEWPORT_H - 12, 68, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'jungle') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.55, '#047857');
    grad.addColorStop(1, '#10b981');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

    // Distant canopy trunks
    ctx.fillStyle = '#065f46';
    for (let i = 0; i < 10; i++) {
      const tx = ((i * 150 - camX * 0.25) % (VIEWPORT_W + 180)) - 90;
      ctx.fillRect(tx, 0, 36, VIEWPORT_H);
      ctx.beginPath();
      ctx.arc(tx + 18, 40 + (i % 2) * 20, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sunbeams
    ctx.fillStyle = 'rgba(167, 243, 208, 0.09)';
    for (let i = 0; i < 5; i++) {
      const rx = ((i * 260 - camX * 0.12) % (VIEWPORT_W + 200)) - 80;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 60, 0);
      ctx.lineTo(rx + 180, VIEWPORT_H);
      ctx.lineTo(rx + 80, VIEWPORT_H);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Neon Lab
    const grad = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.6, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

    // Subtle technical grid
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
    ctx.lineWidth = 1;
    const gridOffset = -(camX * 0.3) % 48;
    for (let gx = gridOffset; gx < VIEWPORT_W; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, VIEWPORT_H);
      ctx.stroke();
    }
    for (let gy = 0; gy < VIEWPORT_H; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(VIEWPORT_W, gy);
      ctx.stroke();
    }

    // Lab pillars
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    for (let i = 0; i < 8; i++) {
      const px = ((i * 190 - camX * 0.35) % (VIEWPORT_W + 190)) - 95;
      ctx.fillRect(px, 0, 28, VIEWPORT_H);
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(px + 12, 60, 4, VIEWPORT_H - 120);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    }
  }
}

function drawBrickTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  // Matches the crisp orange-terracotta brick pattern in the attached Ollie screenshot!
  ctx.fillStyle = '#d96b27';
  ctx.fillRect(x, y, w, h);

  // Top grass/highlight rim
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x, y, w, 4);

  // Brick mortar lines
  ctx.fillStyle = '#7c2d12';
  const rowH = 16;
  const colW = 32;
  for (let ry = 0; ry < h; ry += rowH) {
    ctx.fillRect(x, y + ry, w, 2);
    const offset = Math.floor(ry / rowH) % 2 === 0 ? 0 : colW / 2;
    for (let rx = offset; rx < w; rx += colW) {
      ctx.fillRect(x + rx, y + ry, 2, Math.min(rowH, h - ry));
    }
  }

  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  p: RuntimePlatform,
  theme: LevelTheme,
  time: number,
  isSecretDiscovered: boolean
) {
  const x = Math.round(p.currX);
  const y = Math.round(p.currY);

  if (p.kind === 'secret_cover') {
    ctx.save();
    ctx.globalAlpha = isSecretDiscovered ? 0.25 : 0.96;
    if (theme === 'city') {
      drawBrickTile(ctx, x, y, p.w, p.h);
    } else if (theme === 'jungle') {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#22c55e';
      for (let ly = y + 8; ly < y + p.h - 8; ly += 22) {
        ctx.fillRect(x + 4, ly, p.w - 8, 8);
      }
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.strokeStyle = '#14b8a6';
      ctx.strokeRect(x + 2, y + 2, p.w - 4, p.h - 4);
    }
    ctx.restore();
    return;
  }

  if (p.kind === 'brick') {
    drawBrickTile(ctx, x, y, p.w, p.h);
    return;
  }

  if (p.kind === 'oneway') {
    ctx.fillStyle =
      theme === 'city'
        ? '#f59e0b'
        : theme === 'cloud'
        ? '#ffffff'
        : theme === 'jungle'
        ? '#854d0e'
        : '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 5);
    ctx.fill();
    ctx.fillStyle =
      theme === 'cloud' ? '#bae6fd' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 4, y + 3, p.w - 8, 4);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 5);
    ctx.stroke();
    return;
  }

  if (p.kind === 'moving') {
    ctx.fillStyle = theme === 'cloud' ? '#f8fafc' : '#334155';
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 6);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x + 10, y + 6, p.w - 20, 4);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 6);
    ctx.stroke();
    return;
  }

  if (p.kind === 'mushroom') {
    // Stem
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + p.w / 2 - 10, y + 8, 20, p.h - 4);
    // Spring cap
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(x + 8, y + 3, 10, 4);
    ctx.fillRect(x + p.w - 18, y + 3, 10, 4);
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, 14, 7);
    ctx.stroke();
    return;
  }

  if (p.kind === 'conveyor') {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Animated chevron arrows
    const dir = (p.conveyorSpeed ?? 100) >= 0 ? 1 : -1;
    const shift = ((time * (p.conveyorSpeed ?? 100)) % 24 + 24) % 24;
    ctx.fillStyle = '#38bdf8';
    for (let cx = x + 10 + shift; cx < x + p.w - 10; cx += 24) {
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(cx - 4, y + 6);
        ctx.lineTo(cx + 4, y + p.h / 2);
        ctx.lineTo(cx - 4, y + p.h - 6);
      } else {
        ctx.moveTo(cx + 4, y + 6);
        ctx.lineTo(cx - 4, y + p.h / 2);
        ctx.lineTo(cx + 4, y + p.h - 6);
      }
      ctx.stroke();
    }
    return;
  }

  if (p.kind === 'blink') {
    if (!p.solidActive) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, p.w, p.h);
      ctx.restore();
      return;
    }
    ctx.save();
    if (p.blinkWarning && Math.floor(time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.fillStyle = '#14b8a6';
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 5);
    ctx.fill();
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect(x + 6, y + 4, p.w - 12, 4);
    ctx.restore();
    return;
  }

  // Standard solid ground by theme
  if (theme === 'cloud') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 12);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x + 6, y + p.h - 10, p.w - 12, 6);
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, 12);
    ctx.stroke();
  } else if (theme === 'jungle') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x, y + 10, p.w, p.h - 10);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(x, y, p.w, 14);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x, y, p.w, 4);
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, p.w - 2, p.h - 2);
  } else {
    // Lab solid
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, y, p.w, p.h);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, y, p.w, 8);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(x, y, p.w, 3);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, p.w - 2, p.h - 2);
  }
}

function drawWindZone(
  ctx: CanvasRenderingContext2D,
  w: WindZoneDef,
  time: number
) {
  const grad = ctx.createLinearGradient(w.x, w.y + w.h, w.x, w.y);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
  ctx.fillStyle = grad;
  ctx.fillRect(w.x, w.y, w.w, w.h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const sx = w.x + 16 + i * ((w.w - 32) / 3);
    const offset = ((time * 180 + i * 70) % w.h);
    const sy = w.y + w.h - offset;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, Math.max(w.y, sy - 34));
    ctx.stroke();
  }
}

function drawVine(ctx: CanvasRenderingContext2D, v: VineDef, time: number) {
  const sway = Math.sin(time * 2 + v.x * 0.01) * 4;
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(v.x, v.y);
  ctx.quadraticCurveTo(v.x + sway, v.y + v.h / 2, v.x, v.y + v.h);
  ctx.stroke();

  // Leaves along vine
  ctx.fillStyle = '#4ade80';
  for (let ly = v.y + 24; ly < v.y + v.h - 16; ly += 36) {
    ctx.beginPath();
    ctx.ellipse(v.x + 7, ly, 7, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSwitchAndDoor(
  ctx: CanvasRenderingContext2D,
  switches: FloorSwitchDef[] | undefined,
  doors: LaserDoorDef[] | undefined,
  switchTimers: Record<string, number>,
  time: number
) {
  switches?.forEach((sw) => {
    const active = (switchTimers[sw.id] ?? 0) > 0;
    ctx.fillStyle = '#475569';
    ctx.fillRect(sw.x - 16, sw.y - 6, 32, 6);
    ctx.fillStyle = active ? '#10b981' : '#f59e0b';
    ctx.fillRect(sw.x - 11, active ? sw.y - 9 : sw.y - 13, 22, active ? 3 : 7);

    if (active) {
      const rem = switchTimers[sw.id].toFixed(1);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${rem}s`, sw.x, sw.y - 18);
    }
  });

  doors?.forEach((door) => {
    const open = (switchTimers[door.switchId] ?? 0) > 0;
    if (open) {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(door.x, door.y, door.w, door.h);
      ctx.setLineDash([]);
    } else {
      const pulse = 0.7 + Math.sin(time * 12) * 0.25;
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse * 0.35})`;
      ctx.fillRect(door.x, door.y, door.w, door.h);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(door.x + door.w / 2 - 3, door.y, 6, door.h);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(door.x + door.w / 2 - 1, door.y, 2, door.h);
    }
  });
}

function drawSpikes(ctx: CanvasRenderingContext2D, s: SpikeDef) {
  const count = Math.max(1, Math.floor(s.w / 16));
  const step = s.w / count;
  for (let i = 0; i < count; i++) {
    const sx = s.x + i * step;
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(sx, s.y + s.h);
    ctx.lineTo(sx + step / 2, s.y);
    ctx.lineTo(sx + step, s.y + s.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: RuntimeEnemy,
  time: number
) {
  if (!e.alive && e.squashTimer <= 0) return;

  ctx.save();
  const cx = e.currX + e.w / 2;
  const bottom = e.currY + e.h;
  ctx.translate(cx, bottom);
  if (!e.alive) {
    ctx.scale(1.25, 0.3);
  }

  const bob = e.alive ? Math.abs(Math.sin(time * 8 + e.currX * 0.05)) * 2 : 0;

  if (e.kind === 'skydrone') {
    // Propeller wings
    ctx.fillStyle = '#bae6fd';
    const wing = Math.sin(time * 24) * 5;
    ctx.fillRect(-16, -24 + wing * 0.3, 32, 4);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-13, -24 - bob, 26, 20, 8);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (e.kind === 'beetle') {
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.roundRect(-14, -24 - bob, 28, 22, 10);
    ctx.fill();
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (e.kind === 'labbot') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.roundRect(-14, -26 - bob, 28, 24, 5);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // Bugbot
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-14, -25 - bob, 28, 22, 8);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Angry pixel eyes
  const eyeOffset = e.dir * 3;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-7 + eyeOffset, -18 - bob, 5, 5);
  ctx.fillRect(3 + eyeOffset, -18 - bob, 5, 5);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-5 + eyeOffset, -16 - bob, 2, 3);
  ctx.fillRect(5 + eyeOffset, -16 - bob, 2, 3);

  // Little treads / feet
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-11, -4, 8, 4);
  ctx.fillRect(3, -4, 8, 4);

  ctx.restore();
}

function drawPhonePickup(
  ctx: CanvasRenderingContext2D,
  p: PickupDef,
  time: number
) {
  const floatY = Math.sin(time * 4.5 + p.x * 0.03) * 4;
  const cx = p.x;
  const cy = p.y + floatY;

  if (p.kind === 'heart') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-5, -3, 6, 0, Math.PI * 2);
    ctx.arc(5, -3, 6, 0, Math.PI * 2);
    ctx.moveTo(-11, -1);
    ctx.lineTo(0, 11);
    ctx.lineTo(11, -1);
    ctx.fill();
    ctx.fillStyle = '#fecaca';
    ctx.fillRect(-6, -5, 3, 3);
    ctx.restore();
    return;
  }

  if (p.kind === 'flagship') {
    // Modeled faithfully after the attached Find X10 Pro reference image!
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle radiant gold halo
    const glow = 0.25 + Math.sin(time * 5) * 0.1;
    ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Pearl white chassis
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-13, -19, 26, 38, 6);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner metallic highlight
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(-11, -17, 22, 34);

    // Distinctive rounded-square dark camera island (top-left)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-10, -16, 13, 13, 3.5);
    ctx.fill();

    // Triple sapphire camera lenses inside square island
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-8, -14, 3, 3);
    ctx.fillRect(-3, -14, 3, 3);
    ctx.fillRect(-8, -9, 3, 3);

    // Vertical pill flash/sensor strip (top-right)
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(5, -16, 5, 13, 2.5);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(6.5, -14, 2, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(6.5, -7, 2, 2);

    ctx.restore();
    return;
  }

  // Standard Phone Token pickup
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(-9, -13, 18, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.roundRect(-7, -10, 14, 20, 2.5);
  ctx.fill();
  // Screen shine
  ctx.fillStyle = '#bbf7d0';
  ctx.fillRect(-5, -8, 4, 10);
  // Top speaker notch
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3, -11, 6, 1.5);
  ctx.restore();
}

function drawDecorations(ctx: CanvasRenderingContext2D, decs: DecorationDef[]) {
  decs.forEach((d) => {
    if (d.kind === 'sign') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(d.x - 3, d.y - 36, 6, 36);
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(d.x - 46, d.y - 62, 92, 28, 5);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label ?? 'START', d.x, d.y - 44);
    } else if (d.kind === 'billboard') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(d.x - 4, d.y - 84, 8, 84);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(d.x - 58, d.y - 122, 116, 44, 6);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.label ?? 'FIND X10 PRO', d.x, d.y - 96);
    } else if (d.kind === 'bush') {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(d.x, d.y - 10, 16, Math.PI, 0);
      ctx.arc(d.x + 18, d.y - 12, 18, Math.PI, 0);
      ctx.arc(d.x + 36, d.y - 10, 14, Math.PI, 0);
      ctx.fill();
    } else if (d.kind === 'cloud_prop') {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(d.x, d.y - 12, 16, Math.PI, 0);
      ctx.arc(d.x + 18, d.y - 14, 18, Math.PI, 0);
      ctx.fill();
    } else if (d.kind === 'monitor') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(d.x - 24, d.y - 42, 48, 34);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(d.x - 20, d.y - 38, 40, 22);
      ctx.fillStyle = '#99f6e4';
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(d.label ?? 'LAB', d.x, d.y - 24);
      ctx.fillStyle = '#334155';
      ctx.fillRect(d.x - 5, d.y - 8, 10, 8);
    }
  });
}

function drawGoalTower(
  ctx: CanvasRenderingContext2D,
  goal: { x: number; y: number; w: number; h: number },
  time: number
) {
  const cx = goal.x + goal.w / 2;
  const base = goal.y + goal.h;

  // Base pedestal
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(goal.x + 4, base - 16, goal.w - 8, 16);

  // Mast
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 4, goal.y + 18, 8, goal.h - 34);

  // Signal banner
  const wave = Math.sin(time * 6) * 3;
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(cx + 4, goal.y + 22);
  ctx.lineTo(cx + 46, goal.y + 34 + wave);
  ctx.lineTo(cx + 4, goal.y + 52);
  ctx.closePath();
  ctx.fill();

  // Pulsing signal beacon rings at top
  const ring = (time * 1.8) % 1;
  ctx.strokeStyle = `rgba(52, 211, 153, ${1 - ring})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, goal.y + 14, 8 + ring * 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(cx, goal.y + 14, 7, 0, Math.PI * 2);
  ctx.fill();
}

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  state: RenderState
) {
  const { level, time, camX, player } = state;

  drawBackground(ctx, level.theme, camX, time);

  ctx.save();
  ctx.translate(-Math.round(camX), 0);

  // Wind zones behind platforms
  level.windZones?.forEach((w) => drawWindZone(ctx, w, time));

  // Decorations
  drawDecorations(ctx, level.decorations);

  // Vines
  level.vines?.forEach((v) => drawVine(ctx, v, time));

  // Goal Tower
  drawGoalTower(ctx, level.goal, time);

  // Switches & Laser Doors
  drawSwitchAndDoor(
    ctx,
    level.switches,
    level.laserDoors,
    state.switchTimers,
    time
  );

  // Spikes
  level.spikes.forEach((s) => drawSpikes(ctx, s));

  // Pickups
  level.pickups.forEach((p) => {
    if (!state.collectedIds.has(p.id)) {
      drawPhonePickup(ctx, p, time);
    }
  });

  // Platforms (draw secret_cover after pickups so secret feels hidden until discovered)
  state.platforms.forEach((p) => {
    if (p.kind !== 'secret_cover') {
      drawPlatform(ctx, p, level.theme, time, false);
    }
  });

  // Enemies
  state.enemies.forEach((e) => drawEnemy(ctx, e, time));

  // Player (with invulnerability flicker)
  const visible =
    player.invulnTimer <= 0 || Math.floor(time * 20) % 2 === 0;
  if (visible) {
    drawOllieSprite(ctx, player.x + player.w / 2, player.y + player.h, {
      skin: state.skin,
      facing: player.facing,
      animPhase: player.animPhase,
      isMoving: Math.abs(player.vx) > 20,
      isGrounded: player.grounded,
      vy: player.vy,
      squashX: player.squashX,
      squashY: player.squashY,
    });
  }

  // Draw secret_cover foreground tiles
  state.platforms.forEach((p) => {
    if (p.kind === 'secret_cover') {
      const secretHere = level.secrets.some((sec) =>
        state.discoveredSecrets.has(sec.id)
      );
      drawPlatform(ctx, p, level.theme, time, secretHere);
    }
  });

  // Particles
  state.particles.forEach((pt) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    ctx.restore();
  });

  // Floating score/secret texts
  state.floatingTexts.forEach((ft) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = 'bold 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });

  ctx.restore();
}
