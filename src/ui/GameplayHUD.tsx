import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Pause,
  RotateCw,
  Volume2,
  VolumeX,
  KeyRound,
  FileText,
  Cog,
  DoorOpen,
} from 'lucide-react';
import { GameStateSnapshot, InteractiveObjectMetadata } from '../core/types';
import {
  FORGOTTEN_ROOM_HINTS,
  FORGOTTEN_ROOM_OBJECTS,
  INITIAL_INVENTORY_DEFINITIONS,
} from '../levels/forgottenRoomData';

interface GameplayHUDProps {
  snapshot: GameStateSnapshot;
  hoveredMetadata: InteractiveObjectMetadata | null;
  selectedMetadata: InteractiveObjectMetadata | null;
  onSelectObject: (objectId: string) => void;
  onCloseInspection: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleHudCollapsed: () => void;
  onCycleHint: () => void;
  onDismissHint: () => void;
  onIncrementWheel: (wheelIndex: number) => void;
  onToggleDrawer: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GameplayHUD: React.FC<GameplayHUDProps> = ({
  snapshot,
  hoveredMetadata,
  selectedMetadata,
  onSelectObject,
  onCloseInspection,
  onTogglePause,
  onToggleMute,
  onToggleHudCollapsed,
  onCycleHint,
  onDismissHint,
  onIncrementWheel,
  onToggleDrawer,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (snapshot.phase !== 'playing' && snapshot.phase !== 'inspecting') return;
      if (e.code === 'Escape') {
        e.preventDefault();
        if (snapshot.phase === 'inspecting') {
          onCloseInspection();
        } else {
          onTogglePause();
        }
      } else if (e.code === 'KeyH') {
        onToggleHudCollapsed();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [snapshot.phase, onCloseInspection, onTogglePause, onToggleHudCollapsed]);

  if (snapshot.phase !== 'playing' && snapshot.phase !== 'inspecting') {
    return null;
  }

  const currentHint = FORGOTTEN_ROOM_HINTS[0];
  const hintText =
    snapshot.activeHintLevel === 1
      ? currentHint.level1
      : snapshot.activeHintLevel === 2
        ? currentHint.level2
        : snapshot.activeHintLevel === 3
          ? currentHint.level3
          : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      {/* Top Perimeter Bar */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Level Title & Unboxed Tabular Progress Readout */}
        <div className="pointer-events-auto bg-[#181411]/92 border border-[#D4AF37]/25 rounded-lg px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span
              className="text-sm sm:text-base font-bold tracking-wider text-[#F3EDE2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {snapshot.levelTitle}
            </span>
            <span className="text-xs text-[#A89F91]" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
              {formatDuration(snapshot.elapsedSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#A89F91] font-mono tabular-nums mt-0.5">
            <span>
              Inspected {snapshot.inspectedObjectIds.length}/{FORGOTTEN_ROOM_OBJECTS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>Clues {snapshot.discoveredClueIds.length}/4</span>
            <span aria-hidden="true">·</span>
            <span>Hints {snapshot.hintsUsedCount}</span>
          </div>
        </div>

        {/* Center Contextual Hover Indicator (Room Overview Mode) */}
        {snapshot.phase === 'playing' && hoveredMetadata && (
          <div className="hidden md:flex flex-col items-center bg-[#181411]/92 border border-[#D4AF37]/40 rounded-lg px-4 py-2">
            <span className="text-xs font-semibold text-[#F3EDE2]">
              {hoveredMetadata.name}
            </span>
            <span className="text-[11px] text-[#D4AF37]">
              Click to Inspect Closely
            </span>
          </div>
        )}

        {/* Top-Right: Back Button (in Inspection) + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          {snapshot.phase === 'inspecting' && (
            <button
              type="button"
              onClick={onCloseInspection}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Room (Esc)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={snapshot.audioMuted ? 'Unmute' : 'Mute'}
            className="p-2.5 rounded-lg bg-[#181411]/92 border border-[#D4AF37]/25 text-[#F3EDE2] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            {snapshot.audioMuted ? (
              <VolumeX className="w-4 h-4 text-[#A89F91]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#D4AF37]" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Pause Game"
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#181411]/92 border border-[#D4AF37]/25 text-xs font-medium text-[#F3EDE2] hover:border-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-4 h-4 text-[#D4AF37]" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>

      {/* Transient Status Notification Toast & Progressive Hint Banner */}
      <div className="my-auto flex flex-col items-center pointer-events-none gap-2">
        {snapshot.statusMessage && (
          <div className="bg-[#181411]/95 border border-[#D4AF37]/50 text-[#F3EDE2] text-xs sm:text-sm px-4 py-2 rounded-lg shadow-lg">
            {snapshot.statusMessage}
          </div>
        )}

        {hintText && (
          <div className="pointer-events-auto max-w-lg bg-[#181411]/95 border border-[#D4AF37] rounded-lg p-3.5 text-left shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-1">
              <span className="text-xs font-semibold text-[#D4AF37]">
                {currentHint.stageName} — Hint {snapshot.activeHintLevel}/3
              </span>
              <button
                type="button"
                onClick={onDismissHint}
                className="text-xs text-[#A89F91] hover:text-[#F3EDE2] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#F3EDE2] leading-relaxed">
              {hintText}
            </p>
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Dock */}
      <div className="w-full max-w-[940px] mx-auto flex flex-col items-center">
        {/* Collapse / Expand Toggle Button */}
        <button
          type="button"
          onClick={onToggleHudCollapsed}
          className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-[#181411]/92 border border-b-0 border-[#D4AF37]/25 text-[11px] font-medium text-[#A89F91] hover:text-[#F3EDE2] transition-colors cursor-pointer"
        >
          {snapshot.hudCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Show Controls (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Hide Controls (H)</span>
            </>
          )}
        </button>

        {!snapshot.hudCollapsed && (
          <div className="pointer-events-auto w-full bg-[#181411]/95 border border-[#D4AF37]/30 rounded-lg p-3.5 sm:p-4 shadow-2xl">
            {/* Inspection Mode Details or Room Overview Object Selector */}
            {snapshot.phase === 'inspecting' && selectedMetadata ? (
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-3 mb-3 border-b border-white/10">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      className="text-base sm:text-lg font-bold text-[#F3EDE2]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {selectedMetadata.name}
                    </h2>
                    <span className="text-xs text-[#A89F91]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-[#D4AF37]">
                      {selectedMetadata.subtitle}
                    </span>
                  </div>
                  <p className="text-xs text-[#A89F91] mt-1 leading-relaxed">
                    {selectedMetadata.description}
                  </p>
                  {selectedMetadata.embeddedClue && (
                    <p className="text-xs text-[#F3EDE2] mt-1.5 font-medium">
                      <span className="text-[#D4AF37] font-semibold">
                        Observed Clue [{selectedMetadata.embeddedClue.romanLabel}]:{' '}
                      </span>
                      {selectedMetadata.embeddedClue.observationDetail}
                    </p>
                  )}
                  <p className="text-[11px] text-[#D4AF37]/90 mt-1">
                    {selectedMetadata.inspectionInstruction}
                  </p>
                </div>

                {/* Contextual Object Sub-Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  {selectedMetadata.id === 'combination_box' && (
                    <div className="flex items-center gap-1.5 bg-[#12100E] px-3 py-2 rounded-lg border border-[#D4AF37]/30">
                      <span className="text-xs text-[#A89F91] mr-1">Wheels:</span>
                      {snapshot.combinationWheels.map((digit, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onIncrementWheel(idx)}
                          className="w-8 h-9 rounded bg-[#221C18] border border-[#D4AF37]/50 text-sm font-mono font-bold tabular-nums text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#12100E] transition-colors cursor-pointer"
                          title={`Rotate Wheel ${idx + 1}`}
                        >
                          {digit}
                        </button>
                      ))}
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#A89F91] ml-2">
                        <RotateCw className="w-3.5 h-3.5 text-[#D4AF37]" />
                        Drag 3D Box
                      </span>
                    </div>
                  )}

                  {selectedMetadata.id === 'desk_drawers' && (
                    <button
                      type="button"
                      onClick={onToggleDrawer}
                      className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {snapshot.drawerOpen ? 'Close Top Drawer' : 'Slide Top Drawer Open'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Room Overview Mode: Quick Interactive Object Bar for Touch & Desktop */
              <div className="pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center justify-between text-xs text-[#A89F91] mb-2">
                  <span>
                    Click or tap any object in the 3D room (or select below) to zoom in and inspect:
                  </span>
                  <span className="font-mono tabular-nums text-[#D4AF37]">
                    Discovered Combination Clues:{' '}
                    {(['wall_clock', 'bookshelf', 'decorative_painting', 'table_lamp'] as const)
                      .map((id, i) => {
                        const obj = FORGOTTEN_ROOM_OBJECTS.find((o) => o.id === id);
                        const clue = obj?.embeddedClue;
                        const found =
                          clue && snapshot.discoveredClueIds.includes(clue.clueId);
                        return `${['I', 'II', 'III', 'IV'][i]}:${found ? clue.digitValue : '?'}`;
                      })
                      .join(' · ')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {FORGOTTEN_ROOM_OBJECTS.map((obj) => {
                    const inspected = snapshot.inspectedObjectIds.includes(obj.id);
                    return (
                      <button
                        key={obj.id}
                        type="button"
                        onClick={() => onSelectObject(obj.id)}
                        className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                          inspected
                            ? 'bg-[#221C18] text-[#F3EDE2] border-[#D4AF37]/50 hover:border-[#D4AF37]'
                            : 'bg-[#12100E] text-[#A89F91] border-white/10 hover:text-[#F3EDE2] hover:border-[#D4AF37]/40'
                        }`}
                      >
                        {obj.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Row: Inventory Bar + Progressive Hint Button */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* 4 Inventory Slots */}
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-xs font-medium text-[#A89F91] mr-1 whitespace-nowrap">
                  Inventory:
                </span>
                {INITIAL_INVENTORY_DEFINITIONS.map((item, idx) => {
                  const collected = snapshot.inventoryItemIds.includes(item.id);
                  const IconComponent =
                    idx === 0
                      ? KeyRound
                      : idx === 1
                        ? FileText
                        : idx === 2
                          ? Cog
                          : DoorOpen;
                  return (
                    <div
                      key={item.id}
                      title={
                        collected
                          ? `${item.name}: ${item.description}`
                          : `${item.name} (Not yet collected)`
                      }
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs whitespace-nowrap shrink-0 ${
                        collected
                          ? 'bg-[#221C18] border-[#D4AF37] text-[#F3EDE2]'
                          : 'bg-[#12100E]/80 border-white/10 text-[#A89F91]/50'
                      }`}
                    >
                      <IconComponent className="w-3.5 h-3.5 text-[#D4AF37]/70" />
                      <span>{collected ? item.name : `Slot ${idx + 1}`}</span>
                    </div>
                  );
                })}
              </div>

              {/* Right: Progressive Hint Button */}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onCycleHint}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#221C18] border border-[#D4AF37]/40 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#12100E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>
                    {snapshot.activeHintLevel === 0
                      ? 'Request Hint (1/3)'
                      : snapshot.activeHintLevel < 3
                        ? `Next Hint (${snapshot.activeHintLevel + 1}/3)`
                        : 'Close Hint'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
