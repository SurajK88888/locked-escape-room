import React, { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Award,
  Clock,
} from 'lucide-react';
import { GameStateSnapshot, SaveDataV1 } from '../core/types';

interface TitleScreenModalProps {
  snapshot: GameStateSnapshot;
  hasSavedProgress: boolean;
  savedSummary: SaveDataV1 | null;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TitleScreenModal: React.FC<TitleScreenModalProps> = ({
  snapshot,
  hasSavedProgress,
  savedSummary,
  onStartNewGame,
  onContinueGame,
  onToggleMute,
  onChangeVolume,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [confirmNewGame, setConfirmNewGame] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (snapshot.phase !== 'title') return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (hasSavedProgress) {
          onContinueGame();
        } else {
          onStartNewGame();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [snapshot.phase, hasSavedProgress, onStartNewGame, onContinueGame]);

  if (snapshot.phase !== 'title') return null;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 pointer-events-auto bg-gradient-to-t from-[#12100E]/95 via-[#12100E]/55 to-[#12100E]/80">
      {/* Top Bar: Minimal Spec & Sound Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs tracking-wider text-[#A89F91]">
          <span className="font-semibold text-[#D4AF37]">CHAPTER I</span>
          <span aria-hidden="true">·</span>
          <span>THE FORGOTTEN ROOM</span>
          {snapshot.bestTimeSeconds !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#D4AF37]">
                <Award className="w-3.5 h-3.5" />
                <span>Best Escape: {formatDuration(snapshot.bestTimeSeconds)}</span>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#181411] border border-[#D4AF37]/25 text-xs font-medium text-[#F3EDE2] hover:border-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={snapshot.audioMuted ? 'Unmute Audio' : 'Mute Audio'}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#181411] border border-[#D4AF37]/25 text-xs font-medium text-[#F3EDE2] hover:border-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {snapshot.audioMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#A89F91]" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Audio On</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Center Hero Lockup with generous negative space */}
      <div className="my-auto max-w-xl mx-auto w-full flex flex-col items-center text-center">
        {/* Bespoke Inline SVG Keyhole & Brass Escutcheon Lockup */}
        <svg
          viewBox="0 0 120 120"
          className="w-20 h-20 mb-5 text-[#D4AF37]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.45"
          />
          <circle
            cx="60"
            cy="60"
            r="44"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="6 4"
            strokeOpacity="0.7"
          />
          <path
            d="M60 12 L64 22 L56 22 Z"
            fill="currentColor"
            fillOpacity="0.8"
          />
          <circle
            cx="60"
            cy="49"
            r="12"
            stroke="currentColor"
            strokeWidth="3"
            fill="#181411"
          />
          <path
            d="M53 58 L67 58 L71 84 L49 84 Z"
            stroke="currentColor"
            strokeWidth="3"
            fill="#181411"
            strokeLinejoin="round"
          />
        </svg>

        <h1
          className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-[0.18em] text-[#F3EDE2] mb-2"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          LOCKED
        </h1>

        <p
          className="text-sm sm:text-base tracking-[0.32em] text-[#D4AF37] font-semibold mb-4"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          ESCAPE ROOM
        </p>

        <p className="text-sm sm:text-base text-[#A89F91] max-w-md mb-6 leading-relaxed">
          Every object hides a clue. Every clue brings you closer to freedom.
        </p>

        {/* Saved Progress Summary Badge */}
        {hasSavedProgress && savedSummary && (
          <div className="mb-5 px-4 py-2 rounded-lg bg-[#181411]/95 border border-[#D4AF37]/35 flex flex-wrap items-center justify-center gap-3 text-xs font-mono tabular-nums text-[#F3EDE2]">
            <span className="text-[#D4AF37] font-semibold">Saved Run:</span>
            <span>Puzzles {savedSummary.completedPuzzleIds.length}/4</span>
            <span aria-hidden="true">·</span>
            <span>Clues {savedSummary.discoveredClueIds.length}/4</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#D4AF37]" />
              {formatDuration(savedSummary.elapsedSeconds)}
            </span>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-md">
          {hasSavedProgress && !confirmNewGame && (
            <button
              type="button"
              onClick={onContinueGame}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#D4AF37] text-[#12100E] font-semibold text-sm tracking-wide hover:bg-[#e0bd42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Continue Investigation</span>
            </button>
          )}

          {!confirmNewGame ? (
            <button
              type="button"
              onClick={() => {
                if (hasSavedProgress) {
                  setConfirmNewGame(true);
                } else {
                  onStartNewGame();
                }
              }}
              className={`w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg font-semibold text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hasSavedProgress
                  ? 'bg-[#181411] text-[#F3EDE2] border border-[#D4AF37]/40 hover:border-[#D4AF37]'
                  : 'bg-[#D4AF37] text-[#12100E] hover:bg-[#e0bd42]'
              }`}
            >
              {hasSavedProgress ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>New Game</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start New Game</span>
                </>
              )}
            </button>
          ) : (
            <div className="w-full flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#181411] border border-[#D4AF37]/60">
              <span className="text-xs text-[#F3EDE2] pl-2">
                Overwrite saved progress and start fresh?
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmNewGame(false);
                    onStartNewGame();
                  }}
                  className="px-3.5 py-2 rounded bg-[#D4AF37] text-[#12100E] text-xs font-bold hover:bg-[#e0bd42] cursor-pointer"
                >
                  Start Fresh
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNewGame(false)}
                  className="px-3 py-2 rounded bg-[#221C18] text-[#A89F91] hover:text-[#F3EDE2] text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Optional Settings Drawer */}
        {showSettings && (
          <div className="mt-6 w-full max-w-md p-4 rounded-lg bg-[#181411] border border-[#D4AF37]/30 text-left">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#F3EDE2]">
                Audio Volume
              </span>
              <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                {snapshot.audioMuted ? '0%' : `${Math.round(snapshot.audioVolume * 100)}%`}
              </span>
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
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#A89F91]">
              <span>Platform Adapter</span>
              <span className="font-mono text-[#F3EDE2]">
                {snapshot.platformMode === 'youtube-playables'
                  ? 'YouTube Playables SDK'
                  : 'Standalone Browser'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Flat Control Hint Line */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A89F91] border-t border-white/10 pt-4">
        <span>
          Click / Tap Object to Inspect · Drag to Rotate Box · Esc Back / Pause
        </span>
        <span className="font-mono tabular-nums">
          Press Enter or Space to {hasSavedProgress ? 'Continue' : 'Start'}
        </span>
      </div>
    </div>
  );
};
