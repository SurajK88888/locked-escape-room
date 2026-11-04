import React from 'react';
import { CheckCircle2, RotateCcw, Home, Clock, HelpCircle, Award } from 'lucide-react';
import { GameStateSnapshot } from '../core/types';

interface VictoryModalProps {
  snapshot: GameStateSnapshot;
  onReplay: () => void;
  onReturnToTitle: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  snapshot,
  onReplay,
  onReturnToTitle,
}) => {
  if (snapshot.phase !== 'victory') return null;

  const stages = [
    {
      id: 'puzzle_a_combination',
      title: 'Stage A — Four-Digit Combination (2741)',
      detail: 'Synthesized Clues I–IV and unlocked the antique walnut lockbox',
    },
    {
      id: 'puzzle_b_bookshelf',
      title: 'Stage B — Bookshelf Symbol Sequence',
      detail: 'Ordered Sun, Moon, Hourglass, and Key to unseal the wall panel',
    },
    {
      id: 'puzzle_c_mechanical',
      title: 'Stage C — Concentric Astrolabe Alignment',
      detail: 'Installed the Planetary Gear and aligned 0° · 90° · 180°',
    },
    {
      id: 'puzzle_d_exit_door',
      title: 'Stage D — Main Wooden Exit Door',
      detail: 'Unlocked the heavy brass mortise bolt with the Final Exit Key',
    },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 bg-[#12100E]/92 pointer-events-auto overflow-y-auto">
      <div className="w-full max-w-lg rounded-xl bg-[#181411] border border-[#D4AF37]/50 p-6 sm:p-8 shadow-2xl my-auto">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37] flex items-center justify-center mb-4">
            <Award className="w-7 h-7 text-[#D4AF37]" />
          </div>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#D4AF37] mb-1">
            ESCAPE COMPLETED
          </p>
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-wider text-[#F3EDE2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            FREEDOM ACHIEVED
          </h2>
          <p className="text-xs sm:text-sm text-[#A89F91] mt-1.5">
            You deciphered every mechanism in {snapshot.levelTitle} and unlocked the exit.
          </p>
        </div>

        {/* Telemetry Summary Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
          <div className="p-3 rounded-lg bg-[#12100E] border border-white/10 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#A89F91] mb-1">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Escape Time</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#F3EDE2]">
              {formatDuration(snapshot.elapsedSeconds)}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#12100E] border border-white/10 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#A89F91] mb-1">
              <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Best Time</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#D4AF37]">
              {snapshot.bestTimeSeconds !== null
                ? formatDuration(snapshot.bestTimeSeconds)
                : formatDuration(snapshot.elapsedSeconds)}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#12100E] border border-white/10 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#A89F91] mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Hints Used</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#F3EDE2]">
              {snapshot.hintsUsedCount}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#12100E] border border-white/10 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#A89F91] mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Puzzles</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#4ADE80]">
              {snapshot.completedPuzzleIds.length}/4
            </div>
          </div>
        </div>

        {/* Puzzle Completion Breakdown */}
        <div className="space-y-2 mb-6">
          {stages.map((st) => (
            <div
              key={st.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-[#12100E] border border-[#D4AF37]/25"
            >
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#F3EDE2]">
                  {st.title}
                </div>
                <div className="text-[11px] text-[#A89F91]">{st.detail}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Replay & Main Menu Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="w-full sm:flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#D4AF37] text-[#12100E] font-semibold text-sm hover:bg-[#e0bd42] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#221C18] border border-white/15 text-[#F3EDE2] hover:border-[#D4AF37] font-medium text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#D4AF37]" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
