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
  Check,
  RotateCcw,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  BookshelfSymbolId,
  GameStateSnapshot,
  InteractiveObjectMetadata,
  InventoryItemDefinition,
  ProgressiveHint,
} from '../core/types';
import {
  BOOKSHELF_SYMBOL_DEFINITIONS,
  FORGOTTEN_ROOM_OBJECTS,
  INITIAL_INVENTORY_DEFINITIONS,
  TARGET_MECHANICAL_ANGLES,
} from '../levels/forgottenRoomData';

interface GameplayHUDProps {
  snapshot: GameStateSnapshot;
  hoveredMetadata: InteractiveObjectMetadata | null;
  selectedMetadata: InteractiveObjectMetadata | null;
  selectedInventoryItem: InventoryItemDefinition | null;
  activeStageHint: ProgressiveHint;
  onSelectObject: (objectId: string) => void;
  onCloseInspection: () => void;
  onResetRotation: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleHudCollapsed: () => void;
  onCycleHint: () => void;
  onSelectHintLevel: (level: 1 | 2 | 3) => void;
  onDismissHint: () => void;
  onIncrementWheel: (wheelIndex: number, delta: number) => void;
  onConfirmCombination: () => void;
  onToggleBookshelfSymbol: (symbolId: BookshelfSymbolId) => void;
  onResetBookshelfSequence: () => void;
  onConfirmBookshelfSequence: () => void;
  onRotateMechanicalRing: (ringIndex: 0 | 1 | 2) => void;
  onConfirmMechanicalAlignment: () => void;
  onUnlockExitDoor: () => void;
  onToggleDrawer: () => void;
  onCollectItem: (itemId: string) => void;
  onSelectInventoryItem: (itemId: string | null) => void;
  onUseSelectedInventoryItem: (targetObjectId?: string) => void;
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
  selectedInventoryItem,
  activeStageHint,
  onSelectObject,
  onCloseInspection,
  onResetRotation,
  onTogglePause,
  onToggleMute,
  onToggleHudCollapsed,
  onCycleHint,
  onSelectHintLevel,
  onDismissHint,
  onIncrementWheel,
  onConfirmCombination,
  onToggleBookshelfSymbol,
  onResetBookshelfSequence,
  onConfirmBookshelfSequence,
  onRotateMechanicalRing,
  onConfirmMechanicalAlignment,
  onUnlockExitDoor,
  onToggleDrawer,
  onCollectItem,
  onSelectInventoryItem,
  onUseSelectedInventoryItem,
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

  const hintText =
    snapshot.activeHintLevel === 1
      ? activeStageHint.level1
      : snapshot.activeHintLevel === 2
        ? activeStageHint.level2
        : snapshot.activeHintLevel === 3
          ? activeStageHint.level3
          : null;

  const isSmallKeyCollected =
    snapshot.collectedWorldItemIds.includes('small_brass_key');
  const isSymbolNoteCollected =
    snapshot.collectedWorldItemIds.includes('symbol_note');
  const isGearCollected =
    snapshot.collectedWorldItemIds.includes('mechanical_component');
  const isFinalKeyCollected =
    snapshot.collectedWorldItemIds.includes('final_exit_key');

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Top Perimeter Bar */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left: Level Title & Tabular Progress Readout */}
        <div className="pointer-events-auto bg-[#181411]/94 border border-[#D4AF37]/30 rounded-lg px-3.5 py-2">
          <div className="flex items-center gap-2">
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
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A89F91] font-mono tabular-nums mt-0.5">
            <span>Puzzles {snapshot.completedPuzzleIds.length}/4</span>
            <span aria-hidden="true">·</span>
            <span>Clues {snapshot.discoveredClueIds.length}/4</span>
            <span aria-hidden="true">·</span>
            <span>Items {snapshot.inventoryItemIds.length}/4</span>
          </div>
        </div>

        {/* Center Contextual Hover Indicator (Room Overview Mode) */}
        {snapshot.phase === 'playing' && hoveredMetadata && (
          <div className="hidden md:flex flex-col items-center bg-[#181411]/94 border border-[#D4AF37]/45 rounded-lg px-4 py-2">
            <span className="text-xs font-semibold text-[#F3EDE2]">
              {hoveredMetadata.name}
            </span>
            <span className="text-[11px] text-[#D4AF37]">
              {selectedInventoryItem
                ? `Click to Inspect or Use ${selectedInventoryItem.shortLabel}`
                : 'Click / Tap to Inspect Closely'}
            </span>
          </div>
        )}

        {/* Top-Right: Back Button (in Inspection) + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          {snapshot.phase === 'inspecting' && (
            <button
              type="button"
              onClick={onCloseInspection}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Room (Esc)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={snapshot.audioMuted ? 'Unmute' : 'Mute'}
            className="p-2.5 rounded-lg bg-[#181411]/94 border border-[#D4AF37]/30 text-[#F3EDE2] hover:border-[#D4AF37] transition-colors cursor-pointer"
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
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#181411]/94 border border-[#D4AF37]/30 text-xs font-medium text-[#F3EDE2] hover:border-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-4 h-4 text-[#D4AF37]" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>

      {/* Middle Feedback / Clue Note / Progressive Hint Banner */}
      <div className="my-auto flex flex-col items-center pointer-events-none gap-2 px-2">
        {snapshot.puzzleFeedback && (
          <div
            className={`pointer-events-auto max-w-lg flex items-start gap-2.5 px-4 py-2.5 rounded-lg border text-xs sm:text-sm shadow-xl ${
              snapshot.puzzleFeedback.type === 'success'
                ? 'bg-[#15261E]/95 border-[#4ADE80]/60 text-[#F3EDE2]'
                : snapshot.puzzleFeedback.type === 'error'
                  ? 'bg-[#2C1414]/95 border-[#F87171]/60 text-[#F3EDE2]'
                  : 'bg-[#181411]/95 border-[#D4AF37]/60 text-[#F3EDE2]'
            }`}
          >
            {snapshot.puzzleFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            )}
            <span>{snapshot.puzzleFeedback.message}</span>
          </div>
        )}

        {!snapshot.puzzleFeedback && snapshot.statusMessage && (
          <div className="bg-[#181411]/94 border border-[#D4AF37]/45 text-[#F3EDE2] text-xs sm:text-sm px-4 py-2 rounded-lg shadow-lg">
            {snapshot.statusMessage}
          </div>
        )}

        {/* Selected Symbol Note Reader Overlay when selected in Inventory */}
        {selectedInventoryItem?.inspectableNoteText && (
          <div className="pointer-events-auto max-w-md bg-[#221C16]/95 border border-[#D4AF37]/60 rounded-lg p-3.5 text-left shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-semibold text-[#D4AF37]">
                Parchment Symbol Note (Inventory)
              </span>
              <button
                type="button"
                onClick={() => onSelectInventoryItem(null)}
                className="text-[11px] text-[#A89F91] hover:text-[#F3EDE2] cursor-pointer"
              >
                Close Note
              </button>
            </div>
            <p className="text-xs text-[#F3EDE2] italic leading-relaxed">
              {selectedInventoryItem.inspectableNoteText}
            </p>
          </div>
        )}

        {hintText && (
          <div className="pointer-events-auto max-w-lg w-full bg-[#181411]/96 border border-[#D4AF37] rounded-lg p-3.5 text-left shadow-xl">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-semibold text-[#D4AF37]">
                {activeStageHint.stageName} — Progressive Hint ({snapshot.activeHintLevel}/3)
              </span>
              <button
                type="button"
                onClick={onDismissHint}
                className="text-xs text-[#A89F91] hover:text-[#F3EDE2] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#F3EDE2] leading-relaxed mb-3">
              {hintText}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { level: 1, label: '1: Area' },
                    { level: 2, label: '2: Clue' },
                    { level: 3, label: '3: Solution' },
                  ] as const
                ).map(({ level, label }) => {
                  const isActive = snapshot.activeHintLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onSelectHintLevel(level)}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer border ${
                        isActive
                          ? 'bg-[#D4AF37] text-[#12100E] border-[#D4AF37] font-bold'
                          : 'bg-[#12100E] text-[#A89F91] border-[#D4AF37]/30 hover:text-[#F3EDE2] hover:border-[#D4AF37]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              {snapshot.activeHintLevel < 3 && (
                <button
                  type="button"
                  onClick={onCycleHint}
                  className="text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer"
                >
                  Next Hint →
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Dock */}
      <div className="w-full max-w-[940px] mx-auto flex flex-col items-center">
        <button
          type="button"
          onClick={onToggleHudCollapsed}
          className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-[#181411]/94 border border-b-0 border-[#D4AF37]/30 text-[11px] font-medium text-[#A89F91] hover:text-[#F3EDE2] transition-colors cursor-pointer"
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
          <div className="pointer-events-auto w-full bg-[#181411]/96 border border-[#D4AF37]/35 rounded-lg p-3 sm:p-4 shadow-2xl">
            {/* Inspection Mode Context Panel OR Room Overview Bar */}
            {snapshot.phase === 'inspecting' && selectedMetadata ? (
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3.5 pb-3 mb-3 border-b border-white/10">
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
                    <p className="text-xs text-[#F3EDE2] mt-1 font-medium">
                      <span className="text-[#D4AF37] font-semibold">
                        Clue [{selectedMetadata.embeddedClue.romanLabel}]:{' '}
                      </span>
                      {selectedMetadata.embeddedClue.observationDetail}
                    </p>
                  )}
                </div>

                {/* Contextual Puzzle & Mechanism Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto justify-end">
                  {/* STAGE A: COMBINATION BOX */}
                  {selectedMetadata.id === 'combination_box' && (
                    <div className="flex flex-wrap items-center gap-2.5 bg-[#12100E] px-3.5 py-2.5 rounded-lg border border-[#D4AF37]/45">
                      {!snapshot.combinationUnlocked ? (
                        <>
                          <div className="flex items-center gap-2">
                            {snapshot.combinationWheels.map((digit, idx) => (
                              <div
                                key={idx}
                                className="flex flex-col items-center bg-[#1C1612] border border-[#D4AF37]/40 rounded-md px-1.5 py-1"
                              >
                                <span className="text-[10px] font-mono font-semibold text-[#D4AF37]">
                                  {['I', 'II', 'III', 'IV'][idx]}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onIncrementWheel(idx, 1)}
                                  className="text-[10px] text-[#A89F91] hover:text-[#F3EDE2] px-1 cursor-pointer"
                                  title={`Increase Wheel ${idx + 1}`}
                                >
                                  ▲
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onIncrementWheel(idx, 1)}
                                  className="w-8 h-8 rounded bg-[#2A211B] border border-[#D4AF37]/60 text-base font-mono font-bold tabular-nums text-[#FFF4C8] hover:bg-[#D4AF37] hover:text-[#12100E] transition-colors cursor-pointer"
                                  title={`Click to change Wheel ${idx + 1}`}
                                >
                                  {digit}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onIncrementWheel(idx, -1)}
                                  className="text-[10px] text-[#A89F91] hover:text-[#F3EDE2] px-1 cursor-pointer"
                                  title={`Decrease Wheel ${idx + 1}`}
                                >
                                  ▼
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={onConfirmCombination}
                              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-bold hover:bg-[#e0bd42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Confirm Code</span>
                            </button>

                            <button
                              type="button"
                              onClick={onResetRotation}
                              className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#221C18] border border-white/15 text-[11px] text-[#A89F91] hover:text-[#F3EDE2] cursor-pointer"
                              title="Reset 3D Box View Angle"
                            >
                              <RotateCw className="w-3 h-3 text-[#D4AF37]" />
                              <span>Center 3D View</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#4ADE80] mr-1">
                            Box Unlocked (2741)
                          </span>
                          {!isSmallKeyCollected && (
                            <button
                              type="button"
                              onClick={() => onCollectItem('small_brass_key')}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Take Small Brass Key</span>
                            </button>
                          )}
                          {!isSymbolNoteCollected && (
                            <button
                              type="button"
                              onClick={() => onCollectItem('symbol_note')}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Take Symbol Note</span>
                            </button>
                          )}
                          {isSmallKeyCollected && isSymbolNoteCollected && (
                            <span className="text-xs text-[#A89F91]">
                              All contents collected.
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* STAGE B: BOOKSHELF SYMBOL SEQUENCE */}
                  {selectedMetadata.id === 'bookshelf' && (
                    <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2.5 bg-[#12100E] px-3.5 py-2.5 rounded-lg border border-[#D4AF37]/45">
                      {!snapshot.bookshelfSolved ? (
                        <>
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1 text-[11px] font-mono text-[#D4AF37]">
                              <span>Sequence Slots:</span>
                              {[0, 1, 2, 3].map((slotIdx) => {
                                const symId =
                                  snapshot.bookshelfSequence[slotIdx];
                                const def = BOOKSHELF_SYMBOL_DEFINITIONS.find(
                                  (d) => d.id === symId,
                                );
                                return (
                                  <span
                                    key={slotIdx}
                                    className={`px-1.5 py-0.5 rounded border ${
                                      def
                                        ? 'bg-[#2A2116] border-[#D4AF37] text-[#FFF4C8] font-bold'
                                        : 'bg-[#181411] border-white/15 text-[#A89F91]'
                                    }`}
                                  >
                                    {def
                                      ? `${slotIdx + 1}:${def.glyph}`
                                      : `${slotIdx + 1}:_`}
                                  </span>
                                );
                              })}
                            </div>

                            {/* Medallion buttons in shelf order (Hourglass, Sun, Key, Moon) */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(
                                ['hourglass', 'sun', 'key', 'moon'] as const
                              ).map((symId) => {
                                const sym = BOOKSHELF_SYMBOL_DEFINITIONS.find(
                                  (d) => d.id === symId,
                                )!;
                                const orderIdx =
                                  snapshot.bookshelfSequence.indexOf(sym.id);
                                const isSelected = orderIdx !== -1;
                                return (
                                  <button
                                    key={sym.id}
                                    type="button"
                                    onClick={() =>
                                      onToggleBookshelfSymbol(sym.id)
                                    }
                                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer ${
                                      isSelected
                                        ? 'bg-[#D4AF37] text-[#12100E] border-[#D4AF37] font-bold'
                                        : 'bg-[#221C18] text-[#F3EDE2] border-[#D4AF37]/40 hover:border-[#D4AF37]'
                                    }`}
                                  >
                                    <span className="text-sm">{sym.glyph}</span>
                                    <span>{sym.name.split(' ')[1]}</span>
                                    {isSelected && (
                                      <span className="ml-0.5 px-1.5 py-0.2 rounded bg-[#12100E] text-[#D4AF37] font-mono text-[10px]">
                                        #{orderIdx + 1}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={onConfirmBookshelfSequence}
                              className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-bold hover:bg-[#e0bd42] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Confirm</span>
                            </button>

                            <button
                              type="button"
                              onClick={onResetBookshelfSequence}
                              className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#221C18] border border-white/15 text-xs text-[#A89F91] hover:text-[#F3EDE2] cursor-pointer"
                              title="Reset Symbol Sequence"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reset</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#4ADE80]">
                            Symbol Sequence Solved (☀ → ☾ → ⌛ → ⚷)
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectObject('hidden_compartment')}
                            className="px-3 py-1.5 rounded bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                          >
                            Inspect Unsealed Wall Mechanism
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SIDE CURIO CABINET (Unlocked with Small Brass Key) */}
                  {selectedMetadata.id === 'small_cabinet' && (
                    <div className="flex flex-wrap items-center gap-2 bg-[#12100E] px-3 py-2 rounded-lg border border-[#D4AF37]/35">
                      {!snapshot.cabinetUnlocked ? (
                        snapshot.inventoryItemIds.includes('small_brass_key') ? (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectInventoryItem('small_brass_key');
                              setTimeout(
                                () =>
                                  onUseSelectedInventoryItem('small_cabinet'),
                                10,
                              );
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Unlock Cabinet with Small Brass Key</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#A89F91]">
                            Locked — Requires Small Brass Key (inside Combination Box)
                          </span>
                        )
                      ) : (
                        <div className="text-xs text-[#F3EDE2] font-mono tabular-nums">
                          <span className="text-[#4ADE80] font-semibold mr-2">
                            Blueprint Revealed:
                          </span>
                          <span>
                            Outer = 0° (▲) · Middle = 90° (▶) · Inner = 180° (▼)
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STAGE C: CONCEALED WALL MECHANISM */}
                  {selectedMetadata.id === 'hidden_compartment' && (
                    <div className="flex flex-wrap items-center gap-2 bg-[#12100E] px-3 py-2 rounded-lg border border-[#D4AF37]/35">
                      {!snapshot.bookshelfSolved ? (
                        <span className="text-xs text-[#A89F91]">
                          Sealed Wainscoting — Solve the Bookshelf Symbol Sequence first.
                        </span>
                      ) : !isGearCollected ? (
                        <button
                          type="button"
                          onClick={() => onCollectItem('mechanical_component')}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                        >
                          <Cog className="w-4 h-4" />
                          <span>Collect Brass Planetary Gear</span>
                        </button>
                      ) : !snapshot.gearInserted ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              snapshot.selectedInventoryItemId !==
                              'mechanical_component'
                            ) {
                              onSelectInventoryItem('mechanical_component');
                            }
                            setTimeout(
                              () =>
                                onUseSelectedInventoryItem(
                                  'hidden_compartment',
                                ),
                              10,
                            );
                          }}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                        >
                          <Cog className="w-4 h-4" />
                          <span>Insert Brass Planetary Gear</span>
                        </button>
                      ) : !snapshot.mechanicalSolved ? (
                        <>
                          {(['Outer', 'Middle', 'Inner'] as const).map(
                            (label, idx) => {
                              const rIdx = idx as 0 | 1 | 2;
                              const deg = snapshot.mechanicalAngles[rIdx];
                              const aligned =
                                deg === TARGET_MECHANICAL_ANGLES[rIdx];
                              return (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() => onRotateMechanicalRing(rIdx)}
                                  className={`px-2.5 py-1.5 rounded border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                                    aligned
                                      ? 'bg-[#15261E] border-[#4ADE80] text-[#4ADE80] font-semibold'
                                      : 'bg-[#221C18] border-[#D4AF37]/40 text-[#F3EDE2] hover:border-[#D4AF37]'
                                  }`}
                                >
                                  {label}: {deg}°
                                </button>
                              );
                            },
                          )}

                          <button
                            type="button"
                            onClick={onConfirmMechanicalAlignment}
                            className="flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verify Alignment</span>
                          </button>
                        </>
                      ) : !isFinalKeyCollected ? (
                        <button
                          type="button"
                          onClick={() => onCollectItem('final_exit_key')}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>Collect Heavy Ward Exit Key</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#4ADE80]">
                            Stage C Complete — Exit Key Collected
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectObject('exit_door')}
                            className="px-3 py-1.5 rounded bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] cursor-pointer"
                          >
                            Go to Exit Door
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STAGE D: MAIN WOODEN EXIT DOOR */}
                  {selectedMetadata.id === 'exit_door' && (
                    <div className="flex items-center gap-2 bg-[#12100E] px-3 py-2 rounded-lg border border-[#D4AF37]/35">
                      {snapshot.inventoryItemIds.includes('final_exit_key') ? (
                        <button
                          type="button"
                          onClick={onUnlockExitDoor}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-bold hover:bg-[#e0bd42] transition-colors cursor-pointer"
                        >
                          <DoorOpen className="w-4 h-4" />
                          <span>Unlock Exit Door with Heavy Ward Exit Key</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#A89F91]">
                          Locked — Solve Stages A, B, and C to obtain the Heavy Ward Exit Key.
                        </span>
                      )}
                    </div>
                  )}

                  {/* STUDY DESK DRAWERS */}
                  {selectedMetadata.id === 'desk_drawers' && (
                    <div className="flex items-center gap-2">
                      {snapshot.drawerOpen && (
                        <span className="text-xs text-[#D4AF37] italic max-w-xs">
                          Ledger Note: "Four Roman clues unlock the desk casket; its note awakens the bookshelf."
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={onToggleDrawer}
                        className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {snapshot.drawerOpen
                          ? 'Close Top Drawer'
                          : 'Slide Top Drawer Open'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Room Overview Mode: Quick Interactive Object Bar + Discovered Clues Readout */
              <div className="pb-2.5 mb-2.5 border-b border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A89F91] mb-2">
                  <span>
                    Click or tap any 3D object to zoom in and inspect:
                  </span>
                  <span className="font-mono tabular-nums text-[#D4AF37]">
                    Clues:{' '}
                    {(
                      [
                        'wall_clock',
                        'bookshelf',
                        'decorative_painting',
                        'table_lamp',
                      ] as const
                    )
                      .map((id, i) => {
                        const obj = FORGOTTEN_ROOM_OBJECTS.find(
                          (o) => o.id === id,
                        );
                        const clue = obj?.embeddedClue;
                        const found =
                          clue &&
                          snapshot.discoveredClueIds.includes(clue.clueId);
                        return `${['I', 'II', 'III', 'IV'][i]}:${
                          found ? clue.digitValue : '?'
                        }`;
                      })
                      .join(' · ')}
                  </span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto px-2.5 py-2 rounded-md bg-[#12100E]/90 border border-[#D4AF37]/25 shadow-inner [scrollbar-width:thin] [scrollbar-color:rgba(212,175,55,0.55)_#14100D] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-[#14100D] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#D4AF37]/50 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#D4AF37]/85">
                  {FORGOTTEN_ROOM_OBJECTS.map((obj) => {
                    const inspected = snapshot.inspectedObjectIds.includes(
                      obj.id,
                    );
                    return (
                      <button
                        key={obj.id}
                        type="button"
                        onClick={() => onSelectObject(obj.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                          inspected
                            ? 'bg-gradient-to-b from-[#2A221B] to-[#1E1813] text-[#F3EDE2] border-[#D4AF37]/65 shadow-[0_1px_6px_rgba(212,175,55,0.12)] hover:border-[#D4AF37] hover:text-[#FFF4C8]'
                            : 'bg-gradient-to-b from-[#1C1713] to-[#14100D] text-[#A89F91] border-[#D4AF37]/25 hover:bg-[#241D17] hover:text-[#F3EDE2] hover:border-[#D4AF37]/55'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            inspected
                              ? 'bg-[#D4AF37] shadow-[0_0_5px_#D4AF37]'
                              : 'bg-[#A89F91]/40'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{obj.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Row: Interactive Inventory Bar + Use Item Action + Progressive Hint Button */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-xs font-medium text-[#A89F91] mr-1 whitespace-nowrap">
                  Inventory:
                </span>
                {INITIAL_INVENTORY_DEFINITIONS.map((item, idx) => {
                  const collected = snapshot.inventoryItemIds.includes(item.id);
                  const isSelected =
                    snapshot.selectedInventoryItemId === item.id;
                  const IconComponent =
                    idx === 0
                      ? KeyRound
                      : idx === 1
                        ? FileText
                        : idx === 2
                          ? Cog
                          : DoorOpen;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!collected}
                      onClick={() => onSelectInventoryItem(item.id)}
                      title={
                        collected
                          ? `${item.name}: ${item.description} (Click to select/deselect)`
                          : `${item.name} (Locked)`
                      }
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-colors whitespace-nowrap shrink-0 ${
                        !collected
                          ? 'bg-[#12100E]/60 border-white/10 text-[#A89F91]/40 cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#D4AF37] border-[#D4AF37] text-[#12100E] font-semibold cursor-pointer'
                            : 'bg-[#221C18] border-[#D4AF37]/45 text-[#F3EDE2] hover:border-[#D4AF37] cursor-pointer'
                      }`}
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                      <span>{collected ? item.shortLabel : `Slot ${idx + 1}`}</span>
                    </button>
                  );
                })}

                {selectedInventoryItem &&
                  snapshot.phase === 'inspecting' &&
                  selectedMetadata && (
                    <button
                      type="button"
                      onClick={() =>
                        onUseSelectedInventoryItem(selectedMetadata.id)
                      }
                      className="ml-1 px-3 py-1.5 rounded-md bg-[#D4AF37] text-[#12100E] text-xs font-semibold hover:bg-[#e0bd42] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Use {selectedInventoryItem.shortLabel} Here
                    </button>
                  )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onCycleHint}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#221C18] border border-[#D4AF37]/45 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#12100E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>
                    {snapshot.activeHintLevel === 0
                      ? 'Hint (1/3)'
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
