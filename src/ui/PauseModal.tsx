import React, { useState } from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX } from 'lucide-react';
import { GameStateSnapshot } from '../core/types';
import { ArtifactBannerHeader, CornerRivets } from './OrnateFramePrimitives';

interface PauseModalProps {
  snapshot: GameStateSnapshot;
  onResume: () => void;
  onRestartLevel: () => void;
  onReturnToTitle: () => void;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
  onSimulatePlatformPauseResume: () => void;
  onSimulatePlatformAudioToggle: () => void;
  onRunPlatformCloudSaveTest: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  snapshot,
  onResume,
  onRestartLevel,
  onReturnToTitle,
  onToggleMute,
  onChangeVolume,
  onSimulatePlatformPauseResume,
  onSimulatePlatformAudioToggle,
  onRunPlatformCloudSaveTest,
}) => {
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const [showPlatformSuite, setShowPlatformSuite] = useState(false);

  if (snapshot.phase !== 'paused') return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-6 bg-[#120A06]/90 pointer-events-auto">
      <div className="relative w-full max-w-md rounded-xl mahogany-panel p-6 sm:p-7">
        <CornerRivets />

        <div className="mb-5">
          <ArtifactBannerHeader
            title="INVESTIGATION PAUSED"
            subtitle={`${snapshot.levelTitle} · Inspected ${snapshot.inspectedObjectIds.length}/10 Objects`}
          />
        </div>

        {/* Sound & Platform Settings */}
        <div className="p-4 rounded-lg mahogany-recessed mb-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#FCEBBE]">
              Master Audio
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              className="flex items-center gap-1.5 text-xs text-[#E5C158] hover:underline cursor-pointer"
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

          <div className="mt-3 pt-3 border-t border-[#D4AF37]/20 flex items-center justify-between text-xs">
            <span className="text-[#CBB692] font-mono text-[11px]">
              {snapshot.platformDiagnostics.sdkDetected
                ? `YT Playables (${snapshot.platformDiagnostics.sdkVersion})`
                : 'Standalone Dev Adapter'}
            </span>
            <button
              type="button"
              onClick={() => setShowPlatformSuite((prev) => !prev)}
              className="text-[11px] font-semibold text-[#E5C158] hover:underline cursor-pointer"
            >
              {showPlatformSuite ? 'Hide Platform Suite' : 'YT Test Suite'}
            </button>
          </div>

          {showPlatformSuite && (
            <div className="mt-2.5 pt-2.5 border-t border-[#D4AF37]/20 flex flex-col gap-2 text-[11px]">
              <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono tabular-nums text-[#D7C39D]">
                <span>
                  Ready:{' '}
                  {snapshot.platformDiagnostics.firstFrameReadyCalled &&
                  snapshot.platformDiagnostics.gameReadyCalled
                    ? '✓'
                    : '…'}
                </span>
                <span>
                  Host Audio:{' '}
                  {snapshot.platformDiagnostics.hostAudioEnabled
                    ? 'ON'
                    : 'MUTED'}
                </span>
                <span>
                  Save: {snapshot.platformDiagnostics.lastSaveBytes} B / 3 MiB
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={onSimulatePlatformPauseResume}
                  className="mahogany-button-secondary px-2 py-1.5 rounded text-[10px] font-semibold cursor-pointer"
                >
                  {snapshot.platformDiagnostics.hostPaused
                    ? 'Host Resume'
                    : 'Host Pause'}
                </button>
                <button
                  type="button"
                  onClick={onSimulatePlatformAudioToggle}
                  className="mahogany-button-secondary px-2 py-1.5 rounded text-[10px] font-semibold cursor-pointer"
                >
                  Host Audio
                </button>
                <button
                  type="button"
                  onClick={onRunPlatformCloudSaveTest}
                  className="brass-button-primary px-2 py-1.5 rounded text-[10px] font-bold cursor-pointer"
                >
                  Cloud Save
                </button>
              </div>

              {snapshot.platformDiagnostics.lastTestEvent && (
                <div className="text-[10px] font-mono text-[#4ADE80] bg-[#13261B]/90 border border-[#4ADE80]/40 rounded px-2 py-1">
                  {snapshot.platformDiagnostics.lastTestEvent}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="brass-button-primary w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-bold text-sm transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Investigation</span>
          </button>

          {!confirmingRestart ? (
            <button
              type="button"
              onClick={() => setConfirmingRestart(true)}
              className="mahogany-button-secondary w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#E5C158]" />
              <span>Restart Level</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 p-2.5 rounded-lg mahogany-recessed">
              <span className="text-xs text-[#F7EBCE] flex-1 pl-1">
                Reset room progress?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmingRestart(false);
                  onRestartLevel();
                }}
                className="brass-button-primary px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmingRestart(false)}
                className="mahogany-button-secondary px-3 py-1.5 rounded text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onReturnToTitle}
            className="mahogany-button-secondary w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#E5C158]" />
            <span>Save & Return to Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
