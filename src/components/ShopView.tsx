import React from 'react';
import { Check, Lock } from 'lucide-react';
import { sound } from '../game/audio';
import { SKINS } from '../game/skinsAndAchievements';
import { SaveData, SkinId } from '../game/types';
import { SkinPreviewCanvas } from './SkinPreviewCanvas';

interface ShopViewProps {
  save: SaveData;
  onBuySkin: (skinId: SkinId) => void;
  onEquipSkin: (skinId: SkinId) => void;
  onBack: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  save,
  onBuySkin,
  onEquipSkin,
  onBack,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">
            Ollie Wardrobe
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cosmetic outfits only — every skin shares identical movement and jump physics.
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-xs text-slate-400">Available Balance</div>
            <div className="text-xl font-mono-num font-bold text-emerald-400">
              {save.coins} Ollie Coins
            </div>
          </div>
          <button
            onClick={() => {
              sound.uiClick();
              onBack();
            }}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SKINS.map((skin) => {
          const unlocked = save.unlockedSkins.includes(skin.id);
          const equipped = save.equippedSkin === skin.id;
          const canAfford = skin.unlockType === 'coins' && save.coins >= skin.cost;

          return (
            <div
              key={skin.id}
              className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                equipped
                  ? 'bg-slate-900 border-emerald-500/80'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div>
                <div className="bg-slate-950/70 rounded-lg py-3 mb-4 border border-slate-800/80">
                  <SkinPreviewCanvas skin={skin.id} animate={equipped} />
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-display font-bold text-white">
                    {skin.name}
                  </h2>
                  <span className="text-xs font-mono-num text-slate-400 shrink-0">
                    {unlocked
                      ? equipped
                        ? 'Equipped'
                        : 'Owned'
                      : skin.unlockType === 'coins'
                      ? `${skin.cost} Coins`
                      : 'Achievement'}
                  </span>
                </div>

                <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                  {skin.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80">
                {unlocked ? (
                  <button
                    onClick={() => {
                      sound.uiClick();
                      onEquipSkin(skin.id);
                    }}
                    disabled={equipped}
                    className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                      equipped
                        ? 'bg-emerald-500/15 text-emerald-300 cursor-default'
                        : 'bg-slate-800 hover:bg-slate-700 text-white cursor-pointer'
                    }`}
                  >
                    {equipped && <Check className="w-4 h-4" />}
                    {equipped ? 'Equipped' : 'Equip Outfit'}
                  </button>
                ) : skin.unlockType === 'coins' ? (
                  <button
                    onClick={() => {
                      if (canAfford) {
                        sound.flagshipPickup();
                        onBuySkin(skin.id);
                      }
                    }}
                    disabled={!canAfford}
                    className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                      canAfford
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {canAfford
                      ? `Unlock for ${skin.cost} Coins`
                      : `Need ${skin.cost - save.coins} More Coins`}
                  </button>
                ) : (
                  <div className="w-full py-2.5 px-4 rounded-lg bg-slate-800/60 text-slate-400 text-xs font-medium flex items-center justify-center gap-2">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{skin.unlockHint}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
