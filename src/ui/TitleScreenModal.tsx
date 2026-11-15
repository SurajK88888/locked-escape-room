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
import {
  ArtifactBannerHeader,
  BrassGearEmblem,
  CornerRivets,
  ParchmentScrollCap,
} from './OrnateFramePrimitives';

interface TitleScreenModalProps {
  snapshot: GameStateSnapshot;
  hasSavedProgress: boolean;
  savedSummary: SaveDataV1 | null;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
  onSimulatePlatformPauseResume: () => void;
  onSimulatePlatformAudioToggle: () => void;
  onRunPlatformCloudSaveTest: () => void;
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
  onSimulatePlatformPauseResume,
  onSimulatePlatformAudioToggle,
  onRunPlatformCloudSaveTest,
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
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-10 pointer-events-auto bg-gradient-to-t from-[#120A06]/95 via-[#180E08]/60 to-[#120A06]/88">
      {/* Top Bar: Ornate Chapter Banner & Sound Controls */}
      <div className="w-full max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="relative mahogany-panel rounded-lg px-4 py-2 flex flex-wrap items-center gap-3 text-xs tracking-wider text-[#D7C39D]">
          <CornerRivets />
          <BrassGearEmblem className="w-5 h-5 shrink-0" />
          <span className="font-bold text-[#FCEBBE]">CHAPTER I</span>
          <span aria-hidden="true" className="text-[#D4AF37]">
            ·
          </span>
          <span className="text-[#F7EBCE]">THE FORGOTTEN ROOM</span>
          {snapshot.bestTimeSeconds !== null && (
            <>
              <span aria-hidden="true" className="text-[#D4AF37]">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#E5C158] font-semibold">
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
            className="mahogany-button-secondary flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5C158]" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={snapshot.audioMuted ? 'Unmute Audio' : 'Mute Audio'}
            className="mahogany-button-secondary flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {snapshot.audioMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#CBB692]" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#E5C158]" />
                <span>Audio On</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Center Hero Lockup with Horizontal Ornate Victorian Mahogany & Brass Plaque */}
      <div className="my-auto w-full max-w-4xl mx-auto flex items-center justify-center py-2">
        <div className="relative w-full mahogany-panel rounded-xl px-4 py-4 sm:px-5 sm:py-5 lg:px-7 lg:py-6 flex flex-col gap-4">
          <CornerRivets />

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 lg:gap-7">
            {/* Left Side: Ornate Crest + Horizontal Title & Tagline */}
            <div className="w-full md:flex-1 min-w-0 flex flex-row items-center justify-center md:justify-start gap-3 lg:gap-4 text-left border-b border-[#D4AF37]/25 pb-3.5 md:border-b-0 md:pb-0 md:border-r md:pr-4 lg:pr-7">
              {/* Ornate Brass Escutcheon & Interlocking Gear Crest */}
              <div className="relative flex items-center justify-center shrink-0">
                <BrassGearEmblem className="w-6 h-6 lg:w-8 lg:h-8 -mr-1.5 lg:-mr-2 opacity-85" />
                <svg
                  viewBox="0 0 120 120"
                  className="w-11 h-11 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-[#E5C158] drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] z-10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="#1D110A"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="44"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                    strokeOpacity="0.85"
                  />
                  <path d="M60 10 L65 21 L55 21 Z" fill="currentColor" />
                  <circle
                    cx="60"
                    cy="49"
                    r="12"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    fill="#120A06"
                  />
                  <path
                    d="M53 58 L67 58 L71 84 L49 84 Z"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    fill="#120A06"
                    strokeLinejoin="round"
                  />
                </svg>
                <ParchmentScrollCap className="w-4 h-5 lg:w-6 lg:h-7 -ml-1 lg:-ml-1.5 opacity-90" />
              </div>

              {/* Title, Subtitle Badge & Tagline */}
              <div className="flex flex-col items-start min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 lg:gap-2 mb-1">
                  <span className="text-[9px] lg:text-[10px] font-semibold tracking-[0.12em] lg:tracking-[0.15em] text-[#E5C158] uppercase whitespace-nowrap">
                    THE ARTIFACT COLLECTION
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#160D07] border border-[#D4AF37]/60 text-[9px] lg:text-[10px] font-bold tracking-[0.12em] text-[#FCEBBE] uppercase whitespace-nowrap">
                    ESCAPE ROOM
                  </span>
                </div>

                <h1
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.12em] text-[#FCEBBE] drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)] leading-none mb-1.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  LOCKED
                </h1>

                <p className="text-[11px] lg:text-xs text-[#D7C39D] max-w-xs lg:max-w-sm leading-snug lg:leading-relaxed">
                  Every object hides a clue. Every clue brings you closer to freedom.
                </p>
              </div>
            </div>

            {/* Right Side: Saved Progress Badge & Aligned Action Controls */}
            <div className="flex flex-col items-stretch justify-center gap-2.5 lg:gap-3 shrink-0 w-full md:w-[300px] lg:w-[360px]">
              {hasSavedProgress && savedSummary && (
                <div className="w-full px-3 py-1.5 lg:px-3.5 lg:py-2 rounded-lg parchment-card flex items-center justify-between gap-1.5 text-[11px] lg:text-xs font-mono tabular-nums whitespace-nowrap">
                  <span className="font-bold uppercase tracking-wider text-[#4A2C0A]">
                    SAVED:
                  </span>
                  <div className="flex items-center gap-1.5 lg:gap-2">
                    <span className="font-semibold">
                      Puzzles {savedSummary.completedPuzzleIds.length}/4
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold">
                      Clues {savedSummary.discoveredClueIds.length}/4
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#5E370C]">
                      <Clock className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                      {formatDuration(savedSummary.elapsedSeconds)}
                    </span>
                  </div>
                </div>
              )}

              {!confirmNewGame ? (
                <div
                  className={`grid gap-2 lg:gap-2.5 w-full ${
                    hasSavedProgress
                      ? 'grid-cols-1 sm:grid-cols-[1.45fr_1fr]'
                      : 'grid-cols-1'
                  }`}
                >
                  {hasSavedProgress && (
                    <button
                      type="button"
                      onClick={onContinueGame}
                      className="brass-button-primary w-full flex items-center justify-center gap-1.5 lg:gap-2 px-2.5 py-2 lg:px-4 lg:py-2.5 rounded-lg font-bold text-[11px] lg:text-sm tracking-wide transition-all whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3 h-3 lg:w-3.5 lg:h-3.5 fill-current shrink-0" />
                      <span>Continue Investigation</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (hasSavedProgress) {
                        setConfirmNewGame(true);
                      } else {
                        onStartNewGame();
                      }
                    }}
                    className={`w-full flex items-center justify-center gap-1.5 lg:gap-2 px-2.5 py-2 lg:px-4 lg:py-2.5 rounded-lg font-bold text-[11px] lg:text-sm tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                      hasSavedProgress
                        ? 'mahogany-button-secondary'
                        : 'brass-button-primary'
                    }`}
                  >
                    {hasSavedProgress ? (
                      <>
                        <RotateCcw className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-[#E5C158] shrink-0" />
                        <span>New Game</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 lg:w-4 lg:h-4 fill-current shrink-0" />
                        <span>Start New Game</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg mahogany-recessed">
                  <span className="text-[11px] lg:text-xs text-[#F7EBCE]">
                    Overwrite saved run?
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmNewGame(false);
                        onStartNewGame();
                      }}
                      className="brass-button-primary px-2.5 py-1.5 rounded text-[11px] lg:text-xs font-bold cursor-pointer"
                    >
                      Start Fresh
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmNewGame(false)}
                      className="mahogany-button-secondary px-2.5 py-1.5 rounded text-[11px] lg:text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Optional Horizontal Settings & YouTube Playables Platform Test Suite Bar */}
          {showSettings && (
            <div className="pt-3 border-t border-[#D4AF37]/25 flex flex-col gap-3 px-3.5 py-2.5 rounded-lg mahogany-recessed">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-xs font-semibold text-[#FCEBBE] whitespace-nowrap">
                    Master Audio Volume
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={snapshot.audioMuted ? 0 : snapshot.audioVolume}
                    onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                    className="w-full max-w-xs accent-[#D4AF37] cursor-pointer"
                  />
                  <span className="text-xs font-mono tabular-nums text-[#E5C158] w-9 text-right">
                    {snapshot.audioMuted
                      ? '0%'
                      : `${Math.round(snapshot.audioVolume * 100)}%`}
                  </span>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-[#CBB692] shrink-0">
                  <span>Adapter:</span>
                  <span className="px-2 py-0.5 rounded bg-[#140B06] border border-[#D4AF37]/40 font-mono text-[11px] text-[#FCEBBE]">
                    {snapshot.platformDiagnostics.sdkDetected
                      ? `YouTube Playables (${snapshot.platformDiagnostics.sdkVersion})`
                      : 'Standalone Dev Adapter'}
                  </span>
                </div>
              </div>

              {/* Phase 5: YouTube Playables Lifecycle & Cloud Save Test Suite */}
              <div className="pt-2.5 border-t border-[#D4AF37]/20 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-[#D7C39D]">
                  <span className="font-bold text-[#E5C158] uppercase tracking-wider">
                    YT Playables Suite:
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#140B06] border border-[#D4AF37]/30">
                    firstFrame:{' '}
                    {snapshot.platformDiagnostics.firstFrameReadyCalled
                      ? '✓'
                      : '…'}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#140B06] border border-[#D4AF37]/30">
                    gameReady:{' '}
                    {snapshot.platformDiagnostics.gameReadyCalled ? '✓' : '…'}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#140B06] border border-[#D4AF37]/30">
                    Host Audio:{' '}
                    {snapshot.platformDiagnostics.hostAudioEnabled
                      ? 'ON'
                      : 'MUTED'}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#140B06] border border-[#D4AF37]/30">
                    Save: {snapshot.platformDiagnostics.lastSaveBytes} B / 3 MiB
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onSimulatePlatformPauseResume}
                    className="mahogany-button-secondary px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer"
                  >
                    {snapshot.platformDiagnostics.hostPaused
                      ? 'Simulate Host Resume'
                      : 'Simulate Host Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={onSimulatePlatformAudioToggle}
                    className="mahogany-button-secondary px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer"
                  >
                    Simulate Host Audio Toggle
                  </button>
                  <button
                    type="button"
                    onClick={onRunPlatformCloudSaveTest}
                    className="brass-button-primary px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer"
                  >
                    Verify Cloud Save
                  </button>
                </div>
              </div>

              {snapshot.platformDiagnostics.lastTestEvent && (
                <div className="text-[11px] font-mono text-[#4ADE80] bg-[#13261B]/90 border border-[#4ADE80]/40 rounded px-2.5 py-1">
                  {snapshot.platformDiagnostics.lastTestEvent}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Carved Footer Hint Line */}
      <div className="w-full max-w-4xl mx-auto relative mahogany-panel rounded-lg px-5 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#D7C39D]">
        <CornerRivets />
        <span>
          Click / Tap Object to Inspect · Drag to Rotate Lockbox · Esc Back / Pause
        </span>
        <span className="font-mono tabular-nums text-[#E5C158]">
          Press Enter or Space to {hasSavedProgress ? 'Continue' : 'Start'}
        </span>
      </div>
    </div>
  );
};
