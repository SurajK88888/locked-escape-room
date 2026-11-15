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
import {
  ArtifactBannerHeader,
  BrassGearEmblem,
  CornerRivets,
  ParchmentScrollCap,
} from './OrnateFramePrimitives';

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
      <div className="w-full max-w-5xl mx-auto flex items-start justify-between gap-3">
        {/* Top-Left: Ornate Mahogany Level Plaque with Brass Gear & Scroll Cap */}
        <div className="relative pointer-events-auto mahogany-panel rounded-lg px-4 py-2.5">
          <CornerRivets />
          <div className="flex items-center gap-2">
            <BrassGearEmblem className="w-5 h-5 shrink-0" />
            <span
              className="text-sm sm:text-base font-bold tracking-wider text-[#FCEBBE]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {snapshot.levelTitle}
            </span>
            <span className="text-xs text-[#D4AF37]" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono font-bold tabular-nums text-[#E5C158] bg-[#140B06] px-2 py-0.5 rounded border border-[#D4AF37]/40">
              {formatDuration(snapshot.elapsedSeconds)}
            </span>
            <ParchmentScrollCap className="w-4 h-5 shrink-0 hidden sm:block" />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D7C39D] font-mono tabular-nums mt-1 pl-7">
            <span>Puzzles {snapshot.completedPuzzleIds.length}/4</span>
            <span aria-hidden="true" className="text-[#D4AF37]">
              ·
            </span>
            <span>Clues {snapshot.discoveredClueIds.length}/4</span>
            <span aria-hidden="true" className="text-[#D4AF37]">
              ·
            </span>
            <span>Items {snapshot.inventoryItemIds.length}/4</span>
          </div>
        </div>

        {/* Center Contextual Hover Indicator (Room Overview Mode) */}
        {snapshot.phase === 'playing' && hoveredMetadata && (
          <div className="relative hidden md:flex items-center gap-2.5 mahogany-panel rounded-lg px-4 py-2.5">
            <CornerRivets />
            <BrassGearEmblem className="w-5 h-5 shrink-0" />
            <div className="flex flex-col items-center">
              <span
                className="text-xs font-bold tracking-wide text-[#FCEBBE]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {hoveredMetadata.name}
              </span>
              <span className="text-[11px] text-[#E5C158]">
                {selectedInventoryItem
                  ? `Click to Inspect or Use ${selectedInventoryItem.shortLabel}`
                  : 'Click / Tap to Inspect Closely'}
              </span>
            </div>
            <ParchmentScrollCap className="w-4 h-5 shrink-0" />
          </div>
        )}

        {/* Top-Right: Back Button (in Inspection) + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          {snapshot.phase === 'inspecting' && (
            <button
              type="button"
              onClick={onCloseInspection}
              className="brass-button-primary h-10 flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Room (Esc)</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={snapshot.audioMuted ? 'Unmute' : 'Mute'}
            className="mahogany-button-secondary h-10 w-10 flex items-center justify-center rounded-lg transition-all cursor-pointer shrink-0"
          >
            {snapshot.audioMuted ? (
              <VolumeX className="w-4 h-4 text-[#CBB692]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#E5C158]" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Pause Game"
            className="mahogany-button-secondary h-10 flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-4 h-4 text-[#E5C158]" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>

      {/* Middle Feedback / Aged Parchment Clue Note / Progressive Hint Banner */}
      <div className="w-full max-w-5xl mx-auto my-auto flex flex-col items-center justify-center pointer-events-none gap-2 px-2">
        {snapshot.puzzleFeedback && (
          <div
            className={`relative pointer-events-auto w-full max-w-3xl flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border-2 text-xs sm:text-sm shadow-2xl ${
              snapshot.puzzleFeedback.type === 'success'
                ? 'bg-[#13261B]/96 border-[#4ADE80] text-[#F7EBCE]'
                : snapshot.puzzleFeedback.type === 'error'
                  ? 'bg-[#2E1313]/96 border-[#F87171] text-[#F7EBCE]'
                  : 'mahogany-panel text-[#F7EBCE]'
            }`}
          >
            <CornerRivets />
            {snapshot.puzzleFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#E5C158] shrink-0" />
            )}
            <span className="font-medium leading-snug flex-1 text-left">
              {snapshot.puzzleFeedback.message}
            </span>
          </div>
        )}

        {!snapshot.puzzleFeedback && snapshot.statusMessage && (
          <div className="relative w-full max-w-2xl mahogany-panel text-[#FCEBBE] text-xs sm:text-sm px-4 py-2 rounded-lg flex items-center justify-center gap-2.5 text-center">
            <CornerRivets />
            <BrassGearEmblem className="w-4 h-4 shrink-0" />
            <span className="font-medium leading-snug">
              {snapshot.statusMessage}
            </span>
          </div>
        )}

        {/* Selected Symbol Note Aged Parchment Reader when selected in Inventory */}
        {selectedInventoryItem?.inspectableNoteText && (
          <div className="pointer-events-auto w-full max-w-3xl parchment-card rounded-lg px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-2 shrink-0">
              <ParchmentScrollCap className="w-4 h-5 shrink-0" />
              <span
                className="text-xs font-bold tracking-wider uppercase text-[#4A2C0A]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Parchment Note:
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#24150B] font-medium italic leading-snug flex-1">
              {selectedInventoryItem.inspectableNoteText}
            </p>
            <button
              type="button"
              onClick={() => onSelectInventoryItem(null)}
              className="px-2.5 py-1 rounded bg-[#382214] text-[#FCEBBE] text-[11px] font-semibold hover:bg-[#4D301D] shrink-0 cursor-pointer"
            >
              Close Note
            </button>
          </div>
        )}

        {hintText && (
          <div className="relative pointer-events-auto w-full max-w-3xl mahogany-panel rounded-lg px-4 py-2.5 text-left flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 animate-hint-panel overflow-hidden">
            <CornerRivets />
            <div
              key={`${activeStageHint.id}-${snapshot.activeHintLevel}`}
              className="flex items-center gap-2.5 min-w-0 flex-1 animate-hint-cycle"
            >
              <div className="shrink-0 animate-hint-gear">
                <BrassGearEmblem className="w-5 h-5" />
              </div>
              <div className="parchment-card rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium leading-snug flex-1">
                <span className="font-bold uppercase tracking-wider text-[#4A2C0A] mr-1.5">
                  {activeStageHint.stageName} ({snapshot.activeHintLevel}/3):
                </span>
                <span>{hintText}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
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
                    className={`px-2 py-1 rounded text-[11px] font-mono transition-all cursor-pointer ${
                      isActive
                        ? 'brass-button-primary font-bold'
                        : 'mahogany-button-secondary'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              {snapshot.activeHintLevel < 3 && (
                <button
                  type="button"
                  onClick={onCycleHint}
                  className="px-2 py-1 text-xs font-bold text-[#E5C158] hover:underline cursor-pointer"
                >
                  Next →
                </button>
              )}
              <button
                type="button"
                onClick={onDismissHint}
                className="px-2 py-1 rounded bg-[#140B06] border border-[#D4AF37]/30 text-[11px] text-[#CBB692] hover:text-[#FCEBBE] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Unified Collapsible Ornate Mahogany Bottom Dock */}
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
        <button
          type="button"
          onClick={onToggleHudCollapsed}
          className="pointer-events-auto flex items-center justify-center gap-1.5 px-4 py-1 rounded-t-lg bg-[#26170E] border-2 border-b-0 border-[#C9A23F]/65 text-[11px] font-semibold tracking-wider text-[#FCEBBE] hover:text-[#FFF6DC] transition-colors cursor-pointer"
        >
          {snapshot.hudCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Show Artifact Dock (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>Hide Artifact Dock (H)</span>
            </>
          )}
        </button>

        {!snapshot.hudCollapsed && (
          <div className="relative pointer-events-auto w-full mahogany-panel rounded-lg px-4 py-3 sm:px-5 sm:py-3.5">
            <CornerRivets />

            {/* Inspection Mode Context Panel OR Room Overview Bar */}
            {snapshot.phase === 'inspecting' && selectedMetadata ? (
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-[#D4AF37]/25">
                <div className="flex-1 min-w-0">
                  <ArtifactBannerHeader
                    title={selectedMetadata.name}
                    subtitle={selectedMetadata.description}
                    badgeText={selectedMetadata.subtitle}
                    compact
                  />
                  {selectedMetadata.embeddedClue && (
                    <div className="mt-2 px-3 py-1.5 rounded parchment-card text-xs font-semibold flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-[#28170D] text-[#FCEBBE] font-mono font-bold shrink-0">
                        Clue {selectedMetadata.embeddedClue.romanLabel}
                      </span>
                      <span className="truncate">
                        {selectedMetadata.embeddedClue.observationDetail}
                      </span>
                    </div>
                  )}
                </div>

                {/* Contextual Puzzle & Mechanism Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto justify-end">
                  {/* STAGE A: COMBINATION BOX */}
                  {selectedMetadata.id === 'combination_box' && (
                    <div className="flex flex-wrap items-center gap-2.5 mahogany-recessed px-3 py-2 rounded-lg">
                      {!snapshot.combinationUnlocked ? (
                        <>
                          <div className="flex items-center gap-1.5">
                            {snapshot.combinationWheels.map((digit, idx) => (
                              <div
                                key={idx}
                                className="flex flex-col items-center bg-[#23140B] border border-[#D4AF37]/55 rounded-md px-1.5 py-1 shadow-inner"
                              >
                                <span className="text-[10px] font-mono font-bold text-[#E5C158]">
                                  {['I', 'II', 'III', 'IV'][idx]}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onIncrementWheel(idx, 1)}
                                  className="text-[10px] text-[#D7C39D] hover:text-[#FCEBBE] px-1 cursor-pointer"
                                  title={`Increase Wheel ${idx + 1}`}
                                >
                                  ▲
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onIncrementWheel(idx, 1)}
                                  className="w-7 h-7 rounded bg-gradient-to-b from-[#3A2315] to-[#1D110A] border border-[#E5C158] text-sm font-mono font-bold tabular-nums text-[#FFF4C8] hover:bg-[#D4AF37] hover:text-[#12100E] transition-colors cursor-pointer"
                                  title={`Click to change Wheel ${idx + 1}`}
                                >
                                  {digit}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onIncrementWheel(idx, -1)}
                                  className="text-[10px] text-[#D7C39D] hover:text-[#FCEBBE] px-1 cursor-pointer"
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
                              className="brass-button-primary flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Confirm Code</span>
                            </button>

                            <button
                              type="button"
                              onClick={onResetRotation}
                              className="mahogany-button-secondary flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                              title="Reset 3D Box View Angle"
                            >
                              <RotateCw className="w-3 h-3 text-[#E5C158]" />
                              <span>Center 3D View</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#4ADE80] mr-1">
                            Box Unlocked (2741)
                          </span>
                          {!isSmallKeyCollected && (
                            <button
                              type="button"
                              onClick={() => onCollectItem('small_brass_key')}
                              className="brass-button-primary flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Take Small Brass Key</span>
                            </button>
                          )}
                          {!isSymbolNoteCollected && (
                            <button
                              type="button"
                              onClick={() => onCollectItem('symbol_note')}
                              className="brass-button-primary flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Take Symbol Note</span>
                            </button>
                          )}
                          {isSmallKeyCollected && isSymbolNoteCollected && (
                            <span className="text-xs text-[#D7C39D]">
                              All contents collected.
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* STAGE B: BOOKSHELF SYMBOL SEQUENCE */}
                  {selectedMetadata.id === 'bookshelf' && (
                    <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2.5 mahogany-recessed px-3 py-2 rounded-lg">
                      {!snapshot.bookshelfSolved ? (
                        <>
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1 text-[11px] font-mono text-[#E5C158]">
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
                                        ? 'bg-[#352013] border-[#E5C158] text-[#FFF4C8] font-bold'
                                        : 'bg-[#160D07] border-[#D4AF37]/25 text-[#CBB692]'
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
                                    className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-all cursor-pointer ${
                                      isSelected
                                        ? 'brass-button-primary font-bold'
                                        : 'mahogany-button-secondary font-medium'
                                    }`}
                                  >
                                    <span className="text-sm">{sym.glyph}</span>
                                    <span>{sym.name.split(' ')[1]}</span>
                                    {isSelected && (
                                      <span className="ml-0.5 px-1.5 py-0.2 rounded bg-[#180E08] text-[#FCEBBE] font-mono text-[10px]">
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
                              className="brass-button-primary flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Confirm</span>
                            </button>

                            <button
                              type="button"
                              onClick={onResetBookshelfSequence}
                              className="mahogany-button-secondary flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                              title="Reset Symbol Sequence"
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-[#E5C158]" />
                              <span>Reset</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#4ADE80]">
                            Symbol Sequence Solved (☀ → ☾ → ⌛ → ⚷)
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectObject('hidden_compartment')}
                            className="brass-button-primary px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                          >
                            Inspect Unsealed Wall Mechanism
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SIDE CURIO CABINET (Unlocked with Small Brass Key) */}
                  {selectedMetadata.id === 'small_cabinet' && (
                    <div className="flex flex-wrap items-center gap-2 mahogany-recessed px-3 py-2 rounded-lg">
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
                            className="brass-button-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Unlock Cabinet with Small Brass Key</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#D7C39D]">
                            Locked — Requires Small Brass Key (inside Combination Box)
                          </span>
                        )
                      ) : (
                        <div className="text-xs text-[#FCEBBE] font-mono tabular-nums">
                          <span className="text-[#4ADE80] font-bold mr-2">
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
                    <div className="flex flex-wrap items-center gap-2 mahogany-recessed px-3 py-2 rounded-lg">
                      {!snapshot.bookshelfSolved ? (
                        <span className="text-xs text-[#D7C39D]">
                          Sealed Wainscoting — Solve the Bookshelf Symbol Sequence first.
                        </span>
                      ) : !isGearCollected ? (
                        <button
                          type="button"
                          onClick={() => onCollectItem('mechanical_component')}
                          className="brass-button-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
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
                          className="brass-button-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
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
                                  className={`px-2.5 py-1.5 rounded border text-xs font-mono tabular-nums transition-all cursor-pointer ${
                                    aligned
                                      ? 'bg-[#15261E] border-[#4ADE80] text-[#4ADE80] font-bold'
                                      : 'mahogany-button-secondary'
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
                            className="brass-button-primary flex items-center gap-1 px-3.5 py-1.5 rounded text-xs font-bold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verify Alignment</span>
                          </button>
                        </>
                      ) : !isFinalKeyCollected ? (
                        <button
                          type="button"
                          onClick={() => onCollectItem('final_exit_key')}
                          className="brass-button-primary flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>Collect Heavy Ward Exit Key</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#4ADE80]">
                            Stage C Complete — Exit Key Collected
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectObject('exit_door')}
                            className="brass-button-primary px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                          >
                            Go to Exit Door
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STAGE D: MAIN WOODEN EXIT DOOR */}
                  {selectedMetadata.id === 'exit_door' && (
                    <div className="flex items-center gap-2 mahogany-recessed px-3 py-2 rounded-lg">
                      {snapshot.inventoryItemIds.includes('final_exit_key') ? (
                        <button
                          type="button"
                          onClick={onUnlockExitDoor}
                          className="brass-button-primary flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          <DoorOpen className="w-4 h-4" />
                          <span>Unlock Exit Door with Heavy Ward Exit Key</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#D7C39D]">
                          Locked — Solve Stages A, B, and C to obtain the Heavy Ward Exit Key.
                        </span>
                      )}
                    </div>
                  )}

                  {/* STUDY DESK DRAWERS */}
                  {selectedMetadata.id === 'desk_drawers' && (
                    <div className="flex items-center gap-2">
                      {snapshot.drawerOpen && (
                        <span className="text-xs parchment-card px-2.5 py-1 rounded italic max-w-xs font-medium">
                          Ledger Note: "Four Roman clues unlock the desk casket; its note awakens the bookshelf."
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={onToggleDrawer}
                        className="brass-button-primary px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer"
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
              <div className="pb-2.5 mb-2.5 border-b border-[#D4AF37]/25">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#D7C39D] mb-2">
                  <div className="flex items-center gap-1.5">
                    <BrassGearEmblem className="w-4 h-4 shrink-0" />
                    <span className="font-semibold text-[#FCEBBE]">
                      Study Room Artifacts — Click or tap any 3D object to inspect:
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-[#140B06] border border-[#D4AF37]/45 font-mono font-bold tabular-nums text-[#E5C158]">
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
                <div className="flex items-center gap-2 overflow-x-auto px-2.5 py-2 rounded-md mahogany-recessed [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-[#120A06] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:border [&::-webkit-scrollbar-track]:border-[#D4AF37]/30 [&::-webkit-scrollbar-thumb]:bg-gradient-to-r [&::-webkit-scrollbar-thumb]:from-[#9A7418] [&::-webkit-scrollbar-thumb]:via-[#E5C158] [&::-webkit-scrollbar-thumb]:to-[#9A7418] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-[#FFE89E]/55 hover:[&::-webkit-scrollbar-thumb]:from-[#B88E22] hover:[&::-webkit-scrollbar-thumb]:via-[#FCEBBE] hover:[&::-webkit-scrollbar-thumb]:to-[#B88E22]">
                  {FORGOTTEN_ROOM_OBJECTS.map((obj) => {
                    const inspected = snapshot.inspectedObjectIds.includes(
                      obj.id,
                    );
                    return (
                      <button
                        key={obj.id}
                        type="button"
                        onClick={() => onSelectObject(obj.id)}
                        className={`h-8 flex items-center gap-1.5 px-3 rounded-md text-xs font-medium tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                          inspected
                            ? 'bg-gradient-to-b from-[#3A2315] to-[#23140B] text-[#FCEBBE] border-[#E5C158]/75 shadow-[0_1px_6px_rgba(212,175,55,0.18)] hover:border-[#FCEBBE] hover:text-[#FFF8E4]'
                            : 'bg-gradient-to-b from-[#26160D] to-[#170D07] text-[#D7C39D] border-[#D4AF37]/30 hover:bg-[#311D11] hover:text-[#FCEBBE] hover:border-[#D4AF37]/65'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            inspected
                              ? 'bg-[#E5C158] shadow-[0_0_5px_#E5C158]'
                              : 'bg-[#CBB692]/40'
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
              <div className="flex items-center gap-1.5 overflow-x-auto px-2.5 py-1.5 rounded-md mahogany-recessed [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-[#120A06] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:border [&::-webkit-scrollbar-track]:border-[#D4AF37]/30 [&::-webkit-scrollbar-thumb]:bg-gradient-to-r [&::-webkit-scrollbar-thumb]:from-[#9A7418] [&::-webkit-scrollbar-thumb]:via-[#E5C158] [&::-webkit-scrollbar-thumb]:to-[#9A7418] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-[#FFE89E]/55 hover:[&::-webkit-scrollbar-thumb]:from-[#B88E22] hover:[&::-webkit-scrollbar-thumb]:via-[#FCEBBE] hover:[&::-webkit-scrollbar-thumb]:to-[#B88E22]">
                <span
                  className="text-xs font-bold tracking-wider uppercase text-[#E5C158] mr-1 whitespace-nowrap"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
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
                      className={`h-8 flex items-center gap-1.5 px-3 rounded-md text-xs transition-all whitespace-nowrap shrink-0 ${
                        !collected
                          ? 'bg-[#140B06]/75 border border-[#D4AF37]/15 text-[#CBB692]/35 cursor-not-allowed'
                          : isSelected
                            ? 'brass-button-primary font-bold cursor-pointer'
                            : 'mahogany-button-secondary font-medium cursor-pointer'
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
                      className="brass-button-primary h-8 ml-1 px-3 rounded-md text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center"
                    >
                      Use {selectedInventoryItem.shortLabel} Here
                    </button>
                  )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onCycleHint}
                  className="mahogany-button-secondary h-8 flex items-center gap-1.5 px-3.5 rounded-md text-xs font-bold text-[#E5C158] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#E5C158]" />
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
