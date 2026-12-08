import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sound } from '../game/audio';
import {
  FloatingText,
  Particle,
  renderGameFrame,
  RuntimeEnemy,
  RuntimePlatform,
  VIEWPORT_H,
  VIEWPORT_W,
} from '../game/renderer';
import { ACHIEVEMENTS } from '../game/skinsAndAchievements';
import {
  LevelDef,
  PlayOverlayState,
  RunSummary,
  SkinId,
} from '../game/types';

interface GameCanvasProps {
  level: LevelDef;
  skin: SkinId;
  muted: boolean;
  onToggleMute: () => void;
  onExitToMenu: () => void;
  onNextLevel?: () => void;
  hasNextLevel: boolean;
  onOpenShop: () => void;
  onLevelEnd: (summary: RunSummary) => RunSummary;
}

interface HudSnapshot {
  hearts: number;
  maxHearts: number;
  coins: number;
  score: number;
  flagships: number;
  totalFlagships: number;
  timeLeft: number;
  secretFound: boolean;
  secretLabel: string | null;
}

const GRAVITY = 1500;
const JUMP_VY = -575;
const RUN_SPEED = 290;
const PLAYER_W = 26;
const PLAYER_H = 38;

export const GameCanvas: React.FC<GameCanvasProps> = ({
  level,
  skin,
  muted,
  onToggleMute,
  onExitToMenu,
  onNextLevel,
  hasNextLevel,
  onOpenShop,
  onLevelEnd,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [overlay, setOverlay] = useState<PlayOverlayState>('NONE');
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    hearts: 3,
    maxHearts: 3,
    coins: 0,
    score: 0,
    flagships: 0,
    totalFlagships: level.pickups.filter((p) => p.kind === 'flagship').length,
    timeLeft: level.timeLimit,
    secretFound: false,
    secretLabel: null,
  }));

  const overlayRef = useRef<PlayOverlayState>('NONE');
  overlayRef.current = overlay;

  const skinRef = useRef<SkinId>(skin);
  skinRef.current = skin;

  // Input ref
  const keysRef = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    jumpHeld: false,
  });

  // Mutable simulation state stored in ref for 60fps loop
  const simRef = useRef<{
    runId: number;
    time: number;
    timeLeft: number;
    camX: number;
    hearts: number;
    maxHearts: number;
    tookDamage: boolean;
    coins: number;
    score: number;
    flagships: number;
    totalFlagships: number;
    finished: boolean;
    player: {
      x: number;
      y: number;
      w: number;
      h: number;
      vx: number;
      vy: number;
      facing: 1 | -1;
      grounded: boolean;
      coyoteTimer: number;
      jumpBufferTimer: number;
      invulnTimer: number;
      animPhase: number;
      squashX: number;
      squashY: number;
      onVine: boolean;
      safeX: number;
      safeY: number;
      dropThroughTimer: number;
    };
    platforms: RuntimePlatform[];
    enemies: RuntimeEnemy[];
    collectedIds: Set<string>;
    switchTimers: Record<string, number>;
    discoveredSecrets: Set<string>;
    particles: Particle[];
    floatingTexts: FloatingText[];
  } | null>(null);

  const initSimulation = useCallback(() => {
    const totalFlagships = level.pickups.filter(
      (p) => p.kind === 'flagship'
    ).length;

    simRef.current = {
      runId: Date.now(),
      time: 0,
      timeLeft: level.timeLimit,
      camX: 0,
      hearts: 3,
      maxHearts: 3,
      tookDamage: false,
      coins: 0,
      score: 0,
      flagships: 0,
      totalFlagships,
      finished: false,
      player: {
        x: level.spawn.x,
        y: level.spawn.y,
        w: PLAYER_W,
        h: PLAYER_H,
        vx: 0,
        vy: 0,
        facing: 1,
        grounded: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        invulnTimer: 0,
        animPhase: 0,
        squashX: 1,
        squashY: 1,
        onVine: false,
        safeX: level.spawn.x,
        safeY: level.spawn.y,
        dropThroughTimer: 0,
      },
      platforms: level.platforms.map((p) => ({
        ...p,
        currX: p.x,
        currY: p.y,
        prevX: p.x,
        prevY: p.y,
        solidActive: true,
        blinkWarning: false,
      })),
      enemies: level.enemies.map((e) => ({
        ...e,
        currX: e.x,
        currY: e.y,
        dir: 1,
        alive: true,
        squashTimer: 0,
      })),
      collectedIds: new Set(),
      switchTimers: {},
      discoveredSecrets: new Set(),
      particles: [],
      floatingTexts: [],
    };

    setHud({
      hearts: 3,
      maxHearts: 3,
      coins: 0,
      score: 0,
      flagships: 0,
      totalFlagships,
      timeLeft: level.timeLimit,
      secretFound: false,
      secretLabel: null,
    });
    setSummary(null);
    setOverlay('NONE');
  }, [level]);

  useEffect(() => {
    initSimulation();
  }, [initSimulation]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysRef.current.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysRef.current.right = true;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (!keysRef.current.up) {
          keysRef.current.jumpPressed = true;
        }
        keysRef.current.up = true;
        keysRef.current.jumpHeld = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (!keysRef.current.jumpHeld) {
          keysRef.current.jumpPressed = true;
        }
        keysRef.current.jumpHeld = true;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        keysRef.current.down = true;
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        setOverlay((prev) => {
          if (prev === 'NONE') return 'PAUSED';
          if (prev === 'PAUSED') return 'NONE';
          return prev;
        });
      } else if (e.code === 'KeyR') {
        initSimulation();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysRef.current.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysRef.current.right = false;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        keysRef.current.up = false;
        keysRef.current.jumpHeld = false;
      } else if (e.code === 'Space') {
        keysRef.current.jumpHeld = false;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        keysRef.current.down = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [initSimulation]);

  // Main 60fps simulation & render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const spawnParticles = (
      x: number,
      y: number,
      color: string,
      count: number,
      speed = 130
    ) => {
      const sim = simRef.current;
      if (!sim) return;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const mag = speed * (0.4 + Math.random() * 0.7);
        sim.particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - 40,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          size: 4 + Math.random() * 3,
          color,
        });
      }
    };

    const addFloatingText = (x: number, y: number, text: string, color: string) => {
      const sim = simRef.current;
      if (!sim) return;
      sim.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.1,
        maxLife: 1.1,
      });
    };

    const endRun = (won: boolean, reason?: string) => {
      const sim = simRef.current;
      if (!sim || sim.finished) return;
      sim.finished = true;

      if (won) {
        sound.levelClear();
      } else {
        sound.gameOver();
      }

      const timeBonusCoins = won ? Math.floor(sim.timeLeft * 0.5) : 0;
      const healthBonusCoins = won ? sim.hearts * 15 : 0;

      const rawSummary: RunSummary = {
        levelId: level.id,
        levelName: level.name,
        won,
        reason,
        score:
          sim.score +
          (won ? Math.floor(sim.timeLeft * 15) + sim.hearts * 250 : 0),
        coinsCollected: sim.coins,
        timeBonusCoins,
        healthBonusCoins,
        flagshipsCollected: sim.flagships,
        totalFlagships: sim.totalFlagships,
        secretDiscovered: sim.discoveredSecrets.size > 0,
        timeLeft: Math.max(0, Math.ceil(sim.timeLeft)),
        heartsLeft: sim.hearts,
        newlyUnlockedAchievements: [],
      };

      const finalSummary = onLevelEnd(rawSummary);
      setSummary(finalSummary);
      setOverlay(won ? 'LEVEL_COMPLETE' : 'GAME_OVER');
    };

    const damagePlayer = (knockDir: number) => {
      const sim = simRef.current;
      if (!sim || sim.player.invulnTimer > 0 || sim.finished) return;

      sim.hearts -= 1;
      sim.tookDamage = true;
      sound.hurt();
      spawnParticles(
        sim.player.x + sim.player.w / 2,
        sim.player.y + sim.player.h / 2,
        '#ef4444',
        12,
        160
      );

      if (sim.hearts <= 0) {
        sim.hearts = 0;
        setHud((prev) => ({ ...prev, hearts: 0 }));
        endRun(false, 'Out of health!');
        return;
      }

      sim.player.invulnTimer = 1.3;
      sim.player.vy = -320;
      sim.player.vx = knockDir * 220;
      sim.player.squashX = 1.25;
      sim.player.squashY = 0.78;
    };

    const step = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      const sim = simRef.current;
      const canvas = canvasRef.current;
      if (sim && canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx && overlayRef.current === 'NONE' && !sim.finished) {
          sim.time += dt;
          sim.timeLeft -= dt;

          if (sim.timeLeft <= 0) {
            sim.timeLeft = 0;
            endRun(false, 'Time ran out!');
          }

          const p = sim.player;
          const keys = keysRef.current;

          // Update switch timers
          Object.keys(sim.switchTimers).forEach((swId) => {
            if (sim.switchTimers[swId] > 0) {
              sim.switchTimers[swId] = Math.max(0, sim.switchTimers[swId] - dt);
            }
          });

          // Update platforms (moving & blinking)
          sim.platforms.forEach((plat) => {
            plat.prevX = plat.currX;
            plat.prevY = plat.currY;

            if (plat.kind === 'moving') {
              const speed = plat.moveSpeed ?? 1.5;
              const range = plat.moveRange ?? 100;
              const factor = 0.5 - 0.5 * Math.cos(sim.time * speed);
              if (plat.moveAxis === 'y') {
                plat.currY = plat.y - factor * range;
              } else {
                plat.currX = plat.x + factor * range;
              }
            } else if (plat.kind === 'blink') {
              const period = plat.blinkPeriod ?? 2.4;
              const offset = plat.blinkOffset ?? 0;
              const phase = ((sim.time + offset) % period) / period;
              plat.solidActive = phase < 0.62;
              plat.blinkWarning = phase >= 0.44 && phase < 0.62;
            }
          });

          // Timers
          if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
          if (p.dropThroughTimer > 0)
            p.dropThroughTimer = Math.max(0, p.dropThroughTimer - dt);
          p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
          p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

          if (keys.jumpPressed) {
            p.jumpBufferTimer = 0.12;
            keys.jumpPressed = false;
          } else if (p.jumpBufferTimer > 0) {
            p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
          }

          if (p.grounded) {
            p.coyoteTimer = 0.11;
          } else if (p.coyoteTimer > 0) {
            p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
          }

          // Check Vine overlap
          let touchingVine = false;
          if (level.vines) {
            const pcx = p.x + p.w / 2;
            const pcy = p.y + p.h / 2;
            for (const v of level.vines) {
              if (
                Math.abs(pcx - v.x) < 18 &&
                pcy >= v.y &&
                pcy <= v.y + v.h
              ) {
                touchingVine = true;
                break;
              }
            }
          }

          if (touchingVine && (keys.up || keys.down)) {
            p.onVine = true;
          } else if (!touchingVine) {
            p.onVine = false;
          }

          // Horizontal velocity
          let targetVx = 0;
          if (keys.left) {
            targetVx -= RUN_SPEED;
            p.facing = -1;
          }
          if (keys.right) {
            targetVx += RUN_SPEED;
            p.facing = 1;
          }
          const accel = p.grounded ? 22 : 14;
          p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);

          if (Math.abs(p.vx) > 25 && p.grounded) {
            p.animPhase += dt;
          }

          // Drop through oneway platforms
          if (keys.down && p.grounded) {
            p.dropThroughTimer = 0.18;
          }

          // Jump execution
          if (p.onVine) {
            p.vy = 0;
            if (keys.up) p.vy = -170;
            if (keys.down) p.vy = 170;
            if (p.jumpBufferTimer > 0 && !keys.up) {
              p.onVine = false;
              p.vy = JUMP_VY * 0.92;
              p.jumpBufferTimer = 0;
              sound.jump();
            }
          } else {
            if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
              p.vy = JUMP_VY;
              p.grounded = false;
              p.coyoteTimer = 0;
              p.jumpBufferTimer = 0;
              p.squashX = 0.8;
              p.squashY = 1.24;
              sound.jump();
              spawnParticles(p.x + p.w / 2, p.y + p.h, '#e2e8f0', 5, 65);
            }

            // Variable jump height cut
            if (!keys.jumpHeld && p.vy < -220) {
              p.vy += GRAVITY * 1.9 * dt;
            }

            // Wind zones updraft
            let inWind = false;
            if (level.windZones) {
              for (const wz of level.windZones) {
                if (
                  p.x + p.w > wz.x &&
                  p.x < wz.x + wz.w &&
                  p.y + p.h > wz.y &&
                  p.y < wz.y + wz.h
                ) {
                  p.vy += wz.forceY * dt;
                  p.vy = Math.max(-360, p.vy);
                  inWind = true;
                  break;
                }
              }
            }

            if (!inWind) {
              p.vy = Math.min(920, p.vy + GRAVITY * dt);
            } else {
              p.vy = Math.min(920, p.vy + GRAVITY * 0.45 * dt);
            }
          }

          // Build solid collider list (platforms + closed laser doors)
          const activeSolids: {
            x: number;
            y: number;
            w: number;
            h: number;
            kind: string;
            plat?: RuntimePlatform;
          }[] = [];

          sim.platforms.forEach((plat) => {
            if (plat.kind === 'secret_cover') return;
            if (plat.kind === 'blink' && !plat.solidActive) return;
            activeSolids.push({
              x: plat.currX,
              y: plat.currY,
              w: plat.w,
              h: plat.h,
              kind: plat.kind,
              plat,
            });
          });

          level.laserDoors?.forEach((door) => {
            const isOpen = (sim.switchTimers[door.switchId] ?? 0) > 0;
            if (!isOpen) {
              activeSolids.push({
                x: door.x,
                y: door.y,
                w: door.w,
                h: door.h,
                kind: 'laser_door',
              });
            }
          });

          // Move X & resolve horizontal collisions
          p.x += p.vx * dt;
          if (p.x < 0) {
            p.x = 0;
            p.vx = 0;
          }
          if (p.x + p.w > level.width) {
            p.x = level.width - p.w;
            p.vx = 0;
          }

          for (const s of activeSolids) {
            if (s.kind === 'oneway') continue;
            if (
              p.x + p.w > s.x &&
              p.x < s.x + s.w &&
              p.y + p.h > s.y + 4 &&
              p.y < s.y + s.h - 4
            ) {
              if (s.kind === 'laser_door') {
                // Touching active laser gate pushes back & hurts
                if (p.vx > 0) p.x = s.x - p.w;
                else p.x = s.x + s.w;
                damagePlayer(p.x < s.x ? -1 : 1);
              } else if (p.vx > 0) {
                p.x = s.x - p.w;
                p.vx = 0;
              } else if (p.vx < 0) {
                p.x = s.x + s.w;
                p.vx = 0;
              }
            }
          }

          // Move Y & resolve vertical collisions
          const prevBottom = p.y + p.h;
          const prevGrounded = p.grounded;
          p.y += p.vy * dt;
          p.grounded = false;
          let standingPlatform: RuntimePlatform | undefined;

          for (const s of activeSolids) {
            if (p.x + p.w <= s.x + 2 || p.x >= s.x + s.w - 2) continue;

            if (s.kind === 'oneway') {
              if (
                p.dropThroughTimer <= 0 &&
                p.vy >= 0 &&
                prevBottom <= s.y + 10 &&
                p.y + p.h >= s.y
              ) {
                p.y = s.y - p.h;
                p.vy = 0;
                p.grounded = true;
                standingPlatform = s.plat;
              }
            } else {
              if (p.y + p.h > s.y && p.y < s.y + s.h) {
                if (p.vy >= 0 && prevBottom <= s.y + 16) {
                  p.y = s.y - p.h;
                  if (s.kind === 'mushroom' && s.plat) {
                    p.vy = s.plat.bounceVy ?? -840;
                    p.grounded = false;
                    p.squashX = 0.74;
                    p.squashY = 1.32;
                    sound.bounce();
                    spawnParticles(
                      p.x + p.w / 2,
                      s.y,
                      '#f472b6',
                      10,
                      130
                    );
                  } else {
                    if (!prevGrounded && p.vy > 220) {
                      p.squashX = 1.22;
                      p.squashY = 0.78;
                    }
                    p.vy = 0;
                    p.grounded = true;
                    standingPlatform = s.plat;
                  }
                } else if (p.vy < 0 && p.y >= s.y + s.h - 16) {
                  p.y = s.y + s.h;
                  p.vy = 0;
                }
              }
            }
          }

          // Moving platform carry & Conveyor push & safe respawn tracking
          if (p.grounded && standingPlatform) {
            if (standingPlatform.kind === 'moving') {
              p.x += standingPlatform.currX - standingPlatform.prevX;
              p.y += standingPlatform.currY - standingPlatform.prevY;
            } else if (standingPlatform.kind === 'conveyor') {
              p.x += (standingPlatform.conveyorSpeed ?? 100) * dt;
            }
            if (
              standingPlatform.kind !== 'blink' &&
              standingPlatform.kind !== 'moving'
            ) {
              p.safeX = Math.max(20, Math.min(level.width - 40, p.x));
              p.safeY = standingPlatform.currY - p.h - 2;
            }
          }

          // Floor switches
          level.switches?.forEach((sw) => {
            if (
              Math.abs(p.x + p.w / 2 - sw.x) < 24 &&
              Math.abs(p.y + p.h - sw.y) < 16
            ) {
              if ((sim.switchTimers[sw.id] ?? 0) <= 0.2) {
                sound.switchClick();
                addFloatingText(sw.x, sw.y - 26, 'GATE OPEN!', '#34d399');
              }
              sim.switchTimers[sw.id] = sw.duration;
            }
          });

          // Spikes hazard
          for (const sp of level.spikes) {
            if (
              p.x + p.w - 4 > sp.x &&
              p.x + 4 < sp.x + sp.w &&
              p.y + p.h > sp.y + 4 &&
              p.y < sp.y + sp.h
            ) {
              damagePlayer(p.x + p.w / 2 < sp.x + sp.w / 2 ? -1 : 1);
              break;
            }
          }

          // Pit fall recovery / game over
          if (p.y > VIEWPORT_H + 55) {
            sim.hearts -= 1;
            sim.tookDamage = true;
            sound.hurt();
            if (sim.hearts <= 0) {
              sim.hearts = 0;
              setHud((prev) => ({ ...prev, hearts: 0 }));
              endRun(false, 'Fell off the route!');
            } else {
              p.x = p.safeX;
              p.y = p.safeY;
              p.vx = 0;
              p.vy = 0;
              p.invulnTimer = 1.4;
              addFloatingText(p.x + 12, p.y - 12, '-1 HEART', '#f87171');
            }
          }

          // Enemies update & collision
          sim.enemies.forEach((en) => {
            if (!en.alive) {
              if (en.squashTimer > 0) en.squashTimer -= dt;
              return;
            }

            en.currX += en.dir * en.speed * dt;
            if (en.currX <= en.minX) {
              en.currX = en.minX;
              en.dir = 1;
            } else if (en.currX + en.w >= en.maxX) {
              en.currX = en.maxX - en.w;
              en.dir = -1;
            }

            // Player vs Enemy AABB
            if (
              p.x + p.w - 3 > en.currX &&
              p.x + 3 < en.currX + en.w &&
              p.y + p.h > en.currY &&
              p.y < en.currY + en.h
            ) {
              const stomping =
                en.stompable &&
                p.vy > 0 &&
                p.y + p.h - p.vy * dt <= en.currY + 14;
              if (stomping) {
                en.alive = false;
                en.squashTimer = 0.35;
                p.vy = -440;
                sim.score += 150;
                sim.coins += 5;
                sound.stomp();
                spawnParticles(
                  en.currX + en.w / 2,
                  en.currY + en.h / 2,
                  '#fb923c',
                  10,
                  140
                );
                addFloatingText(en.currX + 14, en.currY - 8, '+150', '#fde047');
              } else {
                damagePlayer(
                  p.x + p.w / 2 < en.currX + en.w / 2 ? -1 : 1
                );
              }
            }
          });

          // Pickups collection
          level.pickups.forEach((pk) => {
            if (sim.collectedIds.has(pk.id)) return;
            const pcx = p.x + p.w / 2;
            const pcy = p.y + p.h / 2;
            const dist = Math.hypot(pcx - pk.x, pcy - pk.y);
            const radius = pk.kind === 'flagship' ? 28 : 22;
            if (dist < radius) {
              sim.collectedIds.add(pk.id);
              if (pk.kind === 'phone') {
                sim.coins += 10;
                sim.score += 100;
                sound.phonePickup();
                spawnParticles(pk.x, pk.y, '#4ade80', 7, 90);
                addFloatingText(pk.x, pk.y - 12, '+10', '#86efac');
              } else if (pk.kind === 'flagship') {
                sim.coins += 50;
                sim.score += 500;
                sim.flagships += 1;
                sound.flagshipPickup();
                spawnParticles(pk.x, pk.y, '#facc15', 16, 170);
                addFloatingText(pk.x, pk.y - 18, 'FIND X10 PRO!', '#fde047');
              } else if (pk.kind === 'heart') {
                sim.hearts = Math.min(sim.maxHearts, sim.hearts + 1);
                sim.score += 100;
                sound.heartPickup();
                spawnParticles(pk.x, pk.y, '#f87171', 10, 120);
                addFloatingText(pk.x, pk.y - 14, '+1 HEART', '#fca5a5');
              }
            }
          });

          // Secret zones discovery
          level.secrets.forEach((sec) => {
            if (sim.discoveredSecrets.has(sec.id)) return;
            if (
              p.x + p.w > sec.x &&
              p.x < sec.x + sec.w &&
              p.y + p.h > sec.y &&
              p.y < sec.y + sec.h
            ) {
              sim.discoveredSecrets.add(sec.id);
              sim.score += 300;
              sim.coins += 25;
              sound.secretFound();
              spawnParticles(
                p.x + p.w / 2,
                p.y,
                '#34d399',
                18,
                190
              );
              addFloatingText(
                p.x + p.w / 2,
                p.y - 24,
                `SECRET: ${sec.label}`,
                '#34d399'
              );
            }
          });

          // Goal Tower check
          const g = level.goal;
          if (
            p.x + p.w > g.x + 8 &&
            p.x < g.x + g.w - 8 &&
            p.y + p.h > g.y &&
            p.y < g.y + g.h
          ) {
            endRun(true);
          }

          // Camera follow (smooth lead)
          const targetCamX = Math.max(
            0,
            Math.min(level.width - VIEWPORT_W, p.x - VIEWPORT_W * 0.36)
          );
          sim.camX += (targetCamX - sim.camX) * Math.min(1, dt * 8);

          // Update particles & floating texts
          sim.particles = sim.particles.filter((pt) => {
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vy += 320 * dt;
            pt.life -= dt;
            return pt.life > 0;
          });
          sim.floatingTexts = sim.floatingTexts.filter((ft) => {
            ft.y -= 28 * dt;
            ft.life -= dt;
            return ft.life > 0;
          });

          // Sync React HUD periodically (~10Hz)
          hudSyncAccum += dt;
          if (hudSyncAccum >= 0.1) {
            hudSyncAccum = 0;
            const firstSecId = Array.from(sim.discoveredSecrets)[0];
            const secObj = level.secrets.find((s) => s.id === firstSecId);
            setHud({
              hearts: sim.hearts,
              maxHearts: sim.maxHearts,
              coins: sim.coins,
              score: sim.score,
              flagships: sim.flagships,
              totalFlagships: sim.totalFlagships,
              timeLeft: Math.ceil(sim.timeLeft),
              secretFound: sim.discoveredSecrets.size > 0,
              secretLabel: secObj?.label ?? null,
            });
          }
        }

        if (ctx) {
          renderGameFrame(ctx, {
            level,
            time: sim.time,
            camX: sim.camX,
            player: sim.player,
            skin: skinRef.current,
            platforms: sim.platforms,
            enemies: sim.enemies,
            collectedIds: sim.collectedIds,
            switchTimers: sim.switchTimers,
            discoveredSecrets: sim.discoveredSecrets,
            particles: sim.particles,
            floatingTexts: sim.floatingTexts,
          });
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [level, onLevelEnd]);

  // Touch helpers
  const setTouchKey = (key: 'left' | 'right' | 'jump', pressed: boolean) => {
    if (key === 'left') keysRef.current.left = pressed;
    if (key === 'right') keysRef.current.right = pressed;
    if (key === 'jump') {
      if (pressed && !keysRef.current.jumpHeld) {
        keysRef.current.jumpPressed = true;
      }
      keysRef.current.jumpHeld = pressed;
      keysRef.current.up = pressed;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-2 sm:p-4 select-none">
      {/* Unobtrusive Single-Row Game HUD */}
      <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-t-xl px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={onExitToMenu}
            className="text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Menu
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-200 truncate">
            <span className="font-display font-bold text-white">
              {level.index}. {level.name}
            </span>
            {hud.secretFound && (
              <span className="text-xs text-emerald-400 font-medium">
                · Secret Found
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          {/* Health with explicit count */}
          <div
            className="flex items-center gap-1.5"
            aria-label={`Health ${hud.hearts} of ${hud.maxHearts}`}
          >
            {Array.from({ length: hud.maxHearts }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${
                  idx < hud.hearts
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-slate-700'
                }`}
              />
            ))}
            <span className="font-mono-num text-xs text-slate-300 ml-0.5">
              {hud.hearts}/{hud.maxHearts}
            </span>
          </div>

          {/* Find X10 Pro Flagships */}
          <div className="flex items-center gap-1.5 text-amber-300">
            <Smartphone className="w-4 h-4" />
            <span className="font-mono-num text-xs font-bold">
              X10 Pro {hud.flagships}/{hud.totalFlagships}
            </span>
          </div>

          {/* Coins */}
          <div className="text-xs font-mono-num text-emerald-400 font-bold">
            +{hud.coins} Coins
          </div>

          {/* Timer */}
          <div
            className={`font-mono-num text-sm font-bold ${
              hud.timeLeft <= 20 ? 'text-rose-400' : 'text-slate-100'
            }`}
          >
            {hud.timeLeft}s
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleMute}
              title={muted ? 'Unmute audio' : 'Mute audio'}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => initSimulation()}
              title="Restart level (R)"
              aria-label="Restart level"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() =>
                setOverlay((prev) => (prev === 'PAUSED' ? 'NONE' : 'PAUSED'))
              }
              title="Pause game (P)"
              aria-label="Pause game"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Game Canvas Viewport */}
      <div className="relative w-full max-w-5xl aspect-video bg-slate-900 border-x border-b border-slate-800 rounded-b-xl overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={VIEWPORT_W}
          height={VIEWPORT_H}
          className="w-full h-full block pixelated"
        />

        {/* Pause Overlay */}
        {overlay === 'PAUSED' && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-6">
            <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-xl p-6 text-center shadow-xl">
              <h2 className="text-2xl font-display font-bold text-white">
                Game Paused
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {level.name} — {level.subtitle}
              </p>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  onClick={() => setOverlay('NONE')}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Resume
                </button>
                <button
                  onClick={() => initSimulation()}
                  className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-colors cursor-pointer"
                >
                  Restart Level
                </button>
                <button
                  onClick={onExitToMenu}
                  className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-sm transition-colors cursor-pointer"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Level Complete / Game Over Overlay */}
        {(overlay === 'LEVEL_COMPLETE' || overlay === 'GAME_OVER') &&
          summary && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-2xl">
                <div className="text-center">
                  <h2
                    className={`text-2xl font-display font-extrabold ${
                      summary.won ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {summary.won ? 'Stage Cleared' : 'Run Ended'}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">
                    {summary.won
                      ? `Signal delivered in ${summary.levelName}`
                      : summary.reason ?? 'Try again!'}
                  </p>
                </div>

                {/* Clean tabular breakdown */}
                <div className="mt-5 border-t border-b border-slate-800 py-3.5 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>Score</span>
                    <span className="font-mono-num font-bold text-white">
                      {summary.score.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Find X10 Pro Pickups</span>
                    <span className="font-mono-num font-bold text-amber-300">
                      {summary.flagshipsCollected}/{summary.totalFlagships}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Secret Route</span>
                    <span className="font-medium text-emerald-400">
                      {summary.secretDiscovered ? 'Discovered' : 'Not found'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Ollie Coins Earned</span>
                    <span className="font-mono-num font-bold text-emerald-400">
                      +
                      {summary.coinsCollected +
                        summary.timeBonusCoins +
                        summary.healthBonusCoins}
                    </span>
                  </div>
                </div>

                {summary.newlyUnlockedAchievements.length > 0 && (
                  <div className="mt-4 bg-emerald-950/50 border border-emerald-800/70 rounded-lg p-3">
                    <div className="text-xs font-semibold text-emerald-300">
                      Achievement Unlocked
                    </div>
                    <div className="mt-1 space-y-1">
                      {summary.newlyUnlockedAchievements.map((achId) => {
                        const ach = ACHIEVEMENTS.find((a) => a.id === achId);
                        return (
                          <div
                            key={achId}
                            className="text-xs text-slate-200 flex justify-between"
                          >
                            <span>{ach?.title}</span>
                            <span className="text-emerald-400">
                              {ach?.rewardText}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {summary.won && hasNextLevel && onNextLevel && (
                    <button
                      onClick={onNextLevel}
                      className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm whitespace-nowrap transition-colors cursor-pointer"
                    >
                      Next Level
                    </button>
                  )}
                  <button
                    onClick={() => initSimulation()}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Play Again
                  </button>
                  <button
                    onClick={onOpenShop}
                    className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium text-sm whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Skins
                  </button>
                  <button
                    onClick={onExitToMenu}
                    className="py-2.5 px-4 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium text-sm whitespace-nowrap transition-colors cursor-pointer"
                  >
                    Menu
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>

      {/* Tactile Touch Controls (shown on mobile/tablet) + Desktop Hint */}
      <div className="w-full max-w-5xl mt-3 flex items-center justify-between gap-4 px-2">
        <div className="hidden md:flex items-center gap-3 text-xs text-slate-400">
          <span>Move: A / D or Arrow Keys</span>
          <span aria-hidden="true">·</span>
          <span>Jump / Climb: Space / W / Up</span>
          <span aria-hidden="true">·</span>
          <span>Drop: S / Down</span>
          <span aria-hidden="true">·</span>
          <span>Restart: R</span>
        </div>

        {/* Mobile Touch Controls */}
        <div className="flex md:hidden w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onPointerDown={() => setTouchKey('left', true)}
              onPointerUp={() => setTouchKey('left', false)}
              onPointerLeave={() => setTouchKey('left', false)}
              aria-label="Move Left"
              className="w-14 h-12 rounded-xl bg-slate-800 active:bg-slate-700 border border-slate-700 flex items-center justify-center text-white"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <button
              onPointerDown={() => setTouchKey('right', true)}
              onPointerUp={() => setTouchKey('right', false)}
              onPointerLeave={() => setTouchKey('right', false)}
              aria-label="Move Right"
              className="w-14 h-12 rounded-xl bg-slate-800 active:bg-slate-700 border border-slate-700 flex items-center justify-center text-white"
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
          <button
            onPointerDown={() => setTouchKey('jump', true)}
            onPointerUp={() => setTouchKey('jump', false)}
            onPointerLeave={() => setTouchKey('jump', false)}
            aria-label="Jump"
            className="px-6 h-12 rounded-xl bg-emerald-500 active:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-1.5"
          >
            <ArrowUp className="w-5 h-5" />
            Jump
          </button>
        </div>
      </div>
    </div>
  );
};
