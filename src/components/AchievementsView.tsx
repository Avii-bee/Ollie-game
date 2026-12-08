import React from 'react';
import { Award, Lock } from 'lucide-react';
import { sound } from '../game/audio';
import { ACHIEVEMENTS } from '../game/skinsAndAchievements';
import { SaveData } from '../game/types';

interface AchievementsViewProps {
  save: SaveData;
  onBack: () => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  save,
  onBack,
}) => {
  const unlockedCount = save.unlockedAchievements.length;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">
            Achievements
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {unlockedCount} of {ACHIEVEMENTS.length} milestones completed · Earn bonus coins and exclusive skins.
          </p>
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

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = save.unlockedAchievements.includes(ach.id);
          return (
            <div
              key={ach.id}
              className={`rounded-xl border p-5 flex items-start gap-4 ${
                unlocked
                  ? 'bg-slate-900 border-emerald-500/60'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${
                  unlocked
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {unlocked ? (
                  <Award className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-base font-display font-bold text-white">
                    {ach.title}
                  </h2>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      unlocked ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-1">{ach.description}</p>
                <div className="text-xs font-medium text-amber-300 mt-2.5">
                  Reward: {ach.rewardText}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
