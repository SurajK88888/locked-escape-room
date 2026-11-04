import React from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Home,
  Clock,
  HelpCircle,
  Award,
} from 'lucide-react';
import { GameStateSnapshot } from '../core/types';
import { ArtifactBannerHeader, CornerRivets } from './OrnateFramePrimitives';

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
      title: 'Stage A — Antique 4-Dial Combination Lock (2741)',
      detail: 'Synthesized Clues I–IV and unlocked the walnut lockbox',
    },
    {
      id: 'puzzle_b_bookshelf',
      title: 'Stage B — Mahogany Bookshelf Symbol Sequence',
      detail: 'Ordered Sun, Moon, Hourglass, and Key to unseal the secret panel',
    },
    {
      id: 'puzzle_c_mechanical',
      title: 'Stage C — Interlocking Brass Gear Alignment',
      detail: 'Installed the Planetary Gear and aligned 0° · 90° · 180°',
    },
    {
      id: 'puzzle_d_exit_door',
      title: 'Stage D — Ornate Vintage Brass Exit Key',
      detail: 'Unlocked the heavy brass mortise bolt with the Final Exit Key',
    },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 bg-[#120A06]/92 pointer-events-auto overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-xl mahogany-panel p-6 sm:p-7 my-auto">
        <CornerRivets />

        <div className="mb-5">
          <ArtifactBannerHeader
            title="FREEDOM ACHIEVED"
            subtitle={`You deciphered every mechanism in ${snapshot.levelTitle} and unlocked the exit.`}
            badgeText="ESCAPED"
          />
        </div>

        {/* Telemetry Summary Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
          <div className="p-3 rounded-lg mahogany-recessed text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#CBB692] mb-1">
              <Clock className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Escape Time</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#FCEBBE]">
              {formatDuration(snapshot.elapsedSeconds)}
            </div>
          </div>

          <div className="p-3 rounded-lg mahogany-recessed text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#CBB692] mb-1">
              <Award className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Best Time</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#E5C158]">
              {snapshot.bestTimeSeconds !== null
                ? formatDuration(snapshot.bestTimeSeconds)
                : formatDuration(snapshot.elapsedSeconds)}
            </div>
          </div>

          <div className="p-3 rounded-lg mahogany-recessed text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#CBB692] mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Hints Used</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#FCEBBE]">
              {snapshot.hintsUsedCount}
            </div>
          </div>

          <div className="p-3 rounded-lg mahogany-recessed text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#CBB692] mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Puzzles</span>
            </div>
            <div className="text-lg font-mono font-bold tabular-nums text-[#4ADE80]">
              {snapshot.completedPuzzleIds.length}/4
            </div>
          </div>
        </div>

        {/* Aged Parchment Puzzle Completion Ledger */}
        <div className="parchment-card rounded-lg p-3.5 space-y-2 mb-6">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#4A2C0A] border-b border-[#8B6914]/40 pb-1">
            Official Investigation Ledger — Completed Artifacts
          </div>
          {stages.map((st) => (
            <div
              key={st.id}
              className="flex items-start gap-2.5 py-1 border-b border-[#8B6914]/20 last:border-b-0"
            >
              <CheckCircle2 className="w-4 h-4 text-[#1E5E3A] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#24150B]">
                  {st.title}
                </div>
                <div className="text-[11px] text-[#4A3219]">{st.detail}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Replay & Main Menu Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="brass-button-primary w-full sm:flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg font-bold text-sm transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="mahogany-button-secondary w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg font-semibold text-sm transition-all cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#E5C158]" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
