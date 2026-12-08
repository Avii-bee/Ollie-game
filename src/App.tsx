import { useCallback, useEffect, useState } from 'react';
import { Award, Play, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import { AchievementsView } from './components/AchievementsView';
import { GameCanvas } from './components/GameCanvas';
import { LevelSelectView } from './components/LevelSelectView';
import { ShopView } from './components/ShopView';
import { SkinPreviewCanvas } from './components/SkinPreviewCanvas';
import { sound } from './game/audio';
import { LEVELS } from './game/levels';
import { ACHIEVEMENTS, SKINS } from './game/skinsAndAchievements';
import { loadSaveData, persistSaveData } from './game/storage';
import {
  AchievementId,
  GameScreen,
  RunSummary,
  SaveData,
  SkinId,
} from './game/types';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [activeLevelIndex, setActiveLevelIndex] = useState(0);
  const [ollieImgFailed, setOllieImgFailed] = useState(false);
  const [phoneImgFailed, setPhoneImgFailed] = useState(false);

  useEffect(() => {
    sound.setMuted(save.muted);
    persistSaveData(save);
  }, [save]);

  const toggleMute = useCallback(() => {
    setSave((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const startLevel = useCallback((idx: number) => {
    setActiveLevelIndex(idx);
    setScreen('PLAYING');
  }, []);

  const handleBuySkin = useCallback((skinId: SkinId) => {
    const target = SKINS.find((s) => s.id === skinId);
    if (!target) return;
    setSave((prev) => {
      if (prev.unlockedSkins.includes(skinId) || prev.coins < target.cost) {
        return prev;
      }
      return {
        ...prev,
        coins: prev.coins - target.cost,
        unlockedSkins: [...prev.unlockedSkins, skinId],
        equippedSkin: skinId,
      };
    });
  }, []);

  const handleEquipSkin = useCallback((skinId: SkinId) => {
    setSave((prev) => {
      if (!prev.unlockedSkins.includes(skinId)) return prev;
      return { ...prev, equippedSkin: skinId };
    });
  }, []);

  const handleLevelEnd = useCallback((summary: RunSummary): RunSummary => {
    let newlyUnlocked: AchievementId[] = [];

    setSave((prev) => {
      const earnedCoins =
        summary.coinsCollected +
        summary.timeBonusCoins +
        summary.healthBonusCoins;

      const nextProgress = { ...prev.levelProgress };
      const existing = nextProgress[summary.levelId];

      if (summary.won) {
        nextProgress[summary.levelId] = {
          completed: true,
          bestTimeLeft: Math.max(
            existing?.bestTimeLeft ?? 0,
            summary.timeLeft
          ),
          bestScore: Math.max(existing?.bestScore ?? 0, summary.score),
          flagshipsFound: Math.max(
            existing?.flagshipsFound ?? 0,
            summary.flagshipsCollected
          ),
          secretFound: Boolean(existing?.secretFound || summary.secretDiscovered),
        };
      } else if (summary.secretDiscovered || summary.flagshipsCollected > 0) {
        nextProgress[summary.levelId] = {
          completed: Boolean(existing?.completed),
          bestTimeLeft: existing?.bestTimeLeft ?? 0,
          bestScore: Math.max(existing?.bestScore ?? 0, summary.score),
          flagshipsFound: Math.max(
            existing?.flagshipsFound ?? 0,
            summary.flagshipsCollected
          ),
          secretFound: Boolean(existing?.secretFound || summary.secretDiscovered),
        };
      }

      const unlockedAch = new Set<AchievementId>(prev.unlockedAchievements);
      const unlockedSkins = new Set<SkinId>(prev.unlockedSkins);
      let bonusAchCoins = 0;

      const grantAchievement = (id: AchievementId) => {
        if (unlockedAch.has(id)) return;
        unlockedAch.add(id);
        newlyUnlocked.push(id);
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) {
          bonusAchCoins += def.rewardCoins;
          if (def.rewardSkinId) {
            unlockedSkins.add(def.rewardSkinId);
          }
        }
      };

      if (summary.won) {
        grantAchievement('first_hop');
        if (summary.timeLeft >= 45) {
          grantAchievement('speed_signal');
        }
        if (summary.heartsLeft === 3) {
          grantAchievement('untouched');
        }
        const allCleared = LEVELS.every(
          (lvl) => nextProgress[lvl.id]?.completed
        );
        if (allCleared) {
          grantAchievement('world_champion');
        }
      }

      if (
        summary.totalFlagships > 0 &&
        summary.flagshipsCollected >= summary.totalFlagships
      ) {
        grantAchievement('flagship_hunter');
      }

      if (summary.secretDiscovered) {
        grantAchievement('secret_finder');
      }

      return {
        ...prev,
        coins: prev.coins + earnedCoins + bonusAchCoins,
        totalCoinsEarned: prev.totalCoinsEarned + earnedCoins + bonusAchCoins,
        levelProgress: nextProgress,
        unlockedAchievements: Array.from(unlockedAch),
        unlockedSkins: Array.from(unlockedSkins),
      };
    });

    return {
      ...summary,
      newlyUnlockedAchievements: newlyUnlocked,
    };
  }, []);

  if (screen === 'PLAYING') {
    const currentLevel = LEVELS[activeLevelIndex] ?? LEVELS[0];
    return (
      <GameCanvas
        key={currentLevel.id}
        level={currentLevel}
        skin={save.equippedSkin}
        muted={save.muted}
        onToggleMute={toggleMute}
        onExitToMenu={() => setScreen('TITLE_MENU')}
        hasNextLevel={activeLevelIndex < LEVELS.length - 1}
        onNextLevel={() => startLevel(activeLevelIndex + 1)}
        onOpenShop={() => setScreen('SHOP')}
        onLevelEnd={handleLevelEnd}
      />
    );
  }

  const clearedCount = LEVELS.filter(
    (l) => save.levelProgress[l.id]?.completed
  ).length;
  const totalFlagshipsCollected = LEVELS.reduce(
    (acc, l) => acc + (save.levelProgress[l.id]?.flagshipsFound ?? 0),
    0
  );
  const totalFlagshipsPossible = LEVELS.reduce(
    (acc, l) => acc + l.pickups.filter((p) => p.kind === 'flagship').length,
    0
  );
  const equippedSkinDef =
    SKINS.find((s) => s.id === save.equippedSkin) ?? SKINS[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-800/90 bg-slate-950/90 sticky top-0 z-20 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => setScreen('TITLE_MENU')}
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ollie: Phone-Hop Adventure
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              onClick={() => {
                sound.uiClick();
                setScreen('TITLE_MENU');
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'TITLE_MENU' ? 'text-white underline underline-offset-4' : ''
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => {
                sound.uiClick();
                setScreen('LEVEL_SELECT');
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'LEVEL_SELECT' ? 'text-white underline underline-offset-4' : ''
              }`}
            >
              Stages
            </button>
            <button
              onClick={() => {
                sound.uiClick();
                setScreen('SHOP');
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'SHOP' ? 'text-white underline underline-offset-4' : ''
              }`}
            >
              Wardrobe
            </button>
            <button
              onClick={() => {
                sound.uiClick();
                setScreen('ACHIEVEMENTS');
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'ACHIEVEMENTS' ? 'text-white underline underline-offset-4' : ''
              }`}
            >
              Achievements
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              onClick={() => {
                sound.uiClick();
                startLevel(0);
              }}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Stage 1
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {screen === 'LEVEL_SELECT' && (
          <LevelSelectView
            save={save}
            onSelectLevel={startLevel}
            onBack={() => setScreen('TITLE_MENU')}
          />
        )}

        {screen === 'SHOP' && (
          <ShopView
            save={save}
            onBuySkin={handleBuySkin}
            onEquipSkin={handleEquipSkin}
            onBack={() => setScreen('TITLE_MENU')}
          />
        )}

        {screen === 'ACHIEVEMENTS' && (
          <AchievementsView
            save={save}
            onBack={() => setScreen('TITLE_MENU')}
          />
        )}

        {screen === 'TITLE_MENU' && (
          <div className="max-w-6xl mx-auto px-6 py-10 lg:py-14">
            {/* Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <div className="text-xs font-mono-num text-emerald-400 font-medium">
                  4 Themed Stages · Cosmetic Wardrobe · Local Progress Saved
                </div>

                <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-white tracking-tight mt-3 leading-[1.08]">
                  Run, hop, and hunt the Find X10 Pro.
                </h1>

                <p className="text-base text-slate-300 mt-4 max-w-xl leading-relaxed">
                  Guide Ollie across brick rooftops, cloud wind gusts, jungle
                  vines, and neon security labs. Stomp patrol bots, uncover
                  hidden bonus routes, and collect Ollie Coins to unlock pure
                  cosmetic outfits.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      sound.uiClick();
                      startLevel(0);
                    }}
                    className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Start Game
                  </button>

                  <button
                    onClick={() => {
                      sound.uiClick();
                      setScreen('LEVEL_SELECT');
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    All 4 Stages
                  </button>

                  <button
                    onClick={() => {
                      sound.uiClick();
                      setScreen('SHOP');
                    }}
                    className="px-5 py-3 rounded-xl border border-slate-700 hover:bg-slate-900 text-slate-200 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Skins ({save.unlockedSkins.length}/{SKINS.length})
                  </button>

                  <button
                    onClick={() => {
                      sound.uiClick();
                      setScreen('ACHIEVEMENTS');
                    }}
                    className="px-4 py-3 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-300 font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    Achievements
                  </button>

                  <button
                    onClick={toggleMute}
                    aria-label={save.muted ? 'Unmute sound' : 'Mute sound'}
                    className="p-3 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-300 transition-colors cursor-pointer"
                  >
                    {save.muted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Controls Reference */}
                <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="font-semibold text-white">Move &amp; Hop</div>
                    <div className="text-slate-400 text-xs mt-1">
                      Arrow keys or WASD to run, Space to jump, S to drop down.
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      Flagship Pickups
                    </div>
                    <div className="text-slate-400 text-xs mt-1">
                      Collect standard phone tokens and 3 hidden Find X10 Pros per stage.
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-white">
                      Cosmetic Skins
                    </div>
                    <div className="text-slate-400 text-xs mt-1">
                      Spend coins or complete achievements with zero unfair boosts.
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Equipped Preview & Reference Showcase */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Active Outfit</span>
                    <span className="font-mono-num text-emerald-400 font-bold">
                      {save.coins} Ollie Coins
                    </span>
                  </div>

                  <div className="mt-3 bg-slate-950 border border-slate-800 rounded-xl py-4 px-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-lg font-display font-bold text-white">
                        {equippedSkinDef.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 max-w-[190px]">
                        {equippedSkinDef.description}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <SkinPreviewCanvas
                        skin={save.equippedSkin}
                        animate={true}
                        width={96}
                        height={88}
                      />
                    </div>
                  </div>
                </div>

                {/* Reference Art Strip */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col">
                    <div className="aspect-square rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center">
                      {!ollieImgFailed ? (
                        <img
                          src={`${import.meta.env.BASE_URL}assets/aistudio/Screenshot_2026-12-08-14-19-40-82_1c337646f29875672b5a61192b9010f9_916ad2e4.jpg`}
                          alt="Ollie pixel mascot running on a brick platform"
                          referrerPolicy="no-referrer"
                          onError={() => setOllieImgFailed(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <SkinPreviewCanvas skin="classic" animate={false} />
                      )}
                    </div>
                    <div className="mt-2.5 text-xs font-semibold text-white">
                      Ollie Mascot
                    </div>
                    <div className="text-xs text-slate-400">
                      Hero sprite inspiration
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col">
                    <div className="aspect-square rounded-lg overflow-hidden bg-white flex items-center justify-center p-2">
                      {!phoneImgFailed ? (
                        <img
                          src={`${import.meta.env.BASE_URL}assets/aistudio/IMG_8c676d88-0053-4cfe-a0e9-203ab733ed7f_e56937e0.jpg`}
                          alt="Find X10 Pro flagship smartphone collectible reference"
                          referrerPolicy="no-referrer"
                          onError={() => setPhoneImgFailed(true)}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="text-slate-900 font-display font-bold text-xs text-center">
                          Find X10 Pro
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5 text-xs font-semibold text-white">
                      Find X10 Pro
                    </div>
                    <div className="text-xs text-slate-400">
                      Special +50 Coin pickup
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Progress Strip below Hero */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-800/80 pt-8">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Stages Cleared</div>
                <div className="text-2xl font-mono-num font-bold text-white mt-1">
                  {clearedCount} / {LEVELS.length}
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Find X10 Pro Found</div>
                <div className="text-2xl font-mono-num font-bold text-amber-300 mt-1">
                  {totalFlagshipsCollected} / {totalFlagshipsPossible}
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Outfits Unlocked</div>
                <div className="text-2xl font-mono-num font-bold text-emerald-400 mt-1">
                  {save.unlockedSkins.length} / {SKINS.length}
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Achievements</div>
                <div className="text-2xl font-mono-num font-bold text-white mt-1">
                  {save.unlockedAchievements.length} / {ACHIEVEMENTS.length}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-900 py-5 px-6 text-center text-xs text-slate-500">
        Ollie: Phone-Hop Adventure — Interactive platformer prototype. Confirm
        trademark and character permissions before commercial distribution.
      </footer>
    </div>
  );
}
