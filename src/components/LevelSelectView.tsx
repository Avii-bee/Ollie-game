import React from 'react';
import { Play } from 'lucide-react';
import { sound } from '../game/audio';
import { LEVELS } from '../game/levels';
import { LevelTheme, SaveData } from '../game/types';

interface LevelSelectViewProps {
  save: SaveData;
  onSelectLevel: (index: number) => void;
  onBack: () => void;
}

const THEME_ACCENT: Record<LevelTheme, string> = {
  city: 'bg-sky-500/15 text-sky-300',
  cloud: 'bg-amber-500/15 text-amber-300',
  jungle: 'bg-emerald-500/15 text-emerald-300',
  lab: 'bg-teal-500/15 text-teal-300',
};

export const LevelSelectView: React.FC<LevelSelectViewProps> = ({
  save,
  onSelectLevel,
  onBack,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">
            Select Stage
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Four themed worlds with Find X10 Pro pickups and hidden bonus routes.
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

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {LEVELS.map((lvl, idx) => {
          const prog = save.levelProgress[lvl.id];
          const totalFlagships = lvl.pickups.filter(
            (p) => p.kind === 'flagship'
          ).length;

          return (
            <div
              key={lvl.id}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-num text-slate-400">
                    World 0{lvl.index} · {lvl.timeLimit}s Limit
                  </span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded ${
                      THEME_ACCENT[lvl.theme]
                    }`}
                  >
                    {prog?.completed ? 'Cleared' : 'Ready'}
                  </span>
                </div>

                <h2 className="text-xl font-display font-bold text-white mt-2">
                  {lvl.name}
                </h2>
                <p className="text-sm text-slate-400 mt-1">{lvl.subtitle}</p>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-4 text-xs text-slate-300 font-mono-num">
                  <span>
                    X10 Pro: {prog?.flagshipsFound ?? 0}/{totalFlagships}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Secret: {prog?.secretFound ? 'Found' : 'Hidden'}
                  </span>
                  {prog?.bestScore ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Best: {prog.bestScore.toLocaleString()}</span>
                    </>
                  ) : null}
                </div>
              </div>

              <button
                onClick={() => {
                  sound.uiClick();
                  onSelectLevel(idx);
                }}
                className="mt-5 w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Play {lvl.name}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
