import React, { useState } from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX } from 'lucide-react';
import { GameStateSnapshot } from '../core/types';

interface PauseModalProps {
  snapshot: GameStateSnapshot;
  onResume: () => void;
  onRestartLevel: () => void;
  onReturnToTitle: () => void;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  snapshot,
  onResume,
  onRestartLevel,
  onReturnToTitle,
  onToggleMute,
  onChangeVolume,
}) => {
  const [confirmingRestart, setConfirmingRestart] = useState(false);

  if (snapshot.phase !== 'paused') return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-6 bg-[#12100E]/90 pointer-events-auto">
      <div className="w-full max-w-md rounded-xl bg-[#181411] border border-[#D4AF37]/35 p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <h2
            className="text-2xl font-bold tracking-widest text-[#F3EDE2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            GAME PAUSED
          </h2>
          <p className="text-xs text-[#A89F91] mt-1">
            {snapshot.levelTitle} · Inspected {snapshot.inspectedObjectIds.length}/10 Objects
          </p>
        </div>

        {/* Sound Controls */}
        <div className="p-4 rounded-lg bg-[#12100E] border border-white/10 mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#F3EDE2]">
              Master Audio
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              className="flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline cursor-pointer"
            >
              {snapshot.audioMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Mute</span>
                </>
              )}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={snapshot.audioMuted ? 0 : snapshot.audioVolume}
            onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            className="w-full accent-[#D4AF37] cursor-pointer"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#D4AF37] text-[#12100E] font-semibold text-sm hover:bg-[#e0bd42] transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Investigation</span>
          </button>

          {!confirmingRestart ? (
            <button
              type="button"
              onClick={() => setConfirmingRestart(true)}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#221C18] border border-white/15 text-[#F3EDE2] font-medium text-sm hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
              <span>Restart Level</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#12100E] border border-[#D4AF37]/50">
              <span className="text-xs text-[#F3EDE2] flex-1 pl-1">
                Reset room progress?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmingRestart(false);
                  onRestartLevel();
                }}
                className="px-3 py-1.5 rounded bg-[#D4AF37] text-[#12100E] text-xs font-semibold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmingRestart(false)}
                className="px-3 py-1.5 rounded bg-[#221C18] text-[#A89F91] text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-transparent border border-white/10 text-[#A89F91] hover:text-[#F3EDE2] hover:border-white/25 font-medium text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
