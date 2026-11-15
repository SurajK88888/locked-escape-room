import { AudioManager } from '../audio/AudioManager';
import {
  BookshelfSymbolId,
  FeedbackState,
  GameLifecyclePhase,
  GameStateSnapshot,
  InteractiveObjectMetadata,
  InventoryItemDefinition,
  ProgressiveHint,
  PuzzleId,
  SaveDataV1,
} from '../core/types';
import { InteractionManager } from '../interactions/InteractionManager';
import {
  FORGOTTEN_ROOM_OBJECTS,
  INITIAL_INVENTORY_DEFINITIONS,
} from '../levels/forgottenRoomData';
import { YouTubePlayablesAdapter } from '../platform/YouTubePlayablesAdapter';
import { PuzzleManager } from '../puzzles/PuzzleManager';
import { SceneManager } from '../scene/SceneManager';
import { SaveManager } from '../storage/SaveManager';

type StateListener = (snapshot: GameStateSnapshot) => void;

export class GameManager {
  private sceneManager: SceneManager | null = null;
  private interactionManager: InteractionManager | null = null;
  public readonly audioManager: AudioManager;
  public readonly platformAdapter: YouTubePlayablesAdapter;
  public readonly saveManager: SaveManager;
  public readonly puzzleManager: PuzzleManager;

  private listeners = new Set<StateListener>();
  private timerIntervalId: number | null = null;
  private statusTimeoutId: number | null = null;
  private victoryTimeoutId: number | null = null;
  private hasSavedGameData: boolean = false;

  private state: GameStateSnapshot = {
    phase: 'title',
    levelId: 'forgotten_room',
    levelTitle: 'The Forgotten Room',
    hoveredObjectId: null,
    selectedObjectId: null,
    discoveredClueIds: [],
    inspectedObjectIds: [],
    inventoryItemIds: [],
    collectedWorldItemIds: [],
    selectedInventoryItemId: null,
    completedPuzzleIds: [],
    drawerOpen: false,
    cabinetUnlocked: false,
    combinationWheels: [0, 0, 0, 0],
    combinationUnlocked: false,
    bookshelfSequence: [],
    bookshelfSolved: false,
    gearInserted: false,
    mechanicalAngles: [135, 225, 45],
    mechanicalSolved: false,
    exitDoorUnlocked: false,
    hintsUsedCount: 0,
    unlockedHintKeys: [],
    activeHintLevel: 0,
    elapsedSeconds: 0,
    bestTimeSeconds: null,
    audioMuted: false,
    audioVolume: 0.75,
    hudCollapsed: false,
    statusMessage: null,
    puzzleFeedback: null,
    platformMode: 'standalone-dev',
    platformDiagnostics: {
      sdkDetected: false,
      sdkVersion: 'standalone-dev-mock-v1',
      firstFrameReadyCalled: false,
      gameReadyCalled: false,
      hostAudioEnabled: true,
      hostPaused: false,
      lastSaveBytes: 0,
      maxSaveBytes: 3 * 1024 * 1024,
      lastCloudSyncStatus: 'idle',
      lastTestEvent: null,
    },
    isSoftwareGl: false,
  };

  constructor() {
    this.audioManager = new AudioManager();
    this.puzzleManager = new PuzzleManager();
    this.platformAdapter = new YouTubePlayablesAdapter({
      onPause: () => {
        if (
          this.state.phase === 'playing' ||
          this.state.phase === 'inspecting'
        ) {
          this.setPhase('paused');
        }
      },
      onResume: () => {
        if (this.state.phase === 'paused') {
          this.setPhase(this.state.selectedObjectId ? 'inspecting' : 'playing');
        }
      },
      onAudioChange: (enabled: boolean) => {
        this.audioManager.setPlatformMuted(!enabled);
      },
      onDiagnosticsChange: (diagnostics) => {
        this.state = {
          ...this.state,
          platformDiagnostics: diagnostics,
        };
        this.emit();
      },
    });

    this.saveManager = new SaveManager(this.platformAdapter);
    this.state.platformMode = this.platformAdapter.getPlatformMode();
    this.state.platformDiagnostics = this.platformAdapter.getDiagnostics();
    this.state.bestTimeSeconds = this.saveManager.loadBestTimeSync();

    const existingSave = this.saveManager.loadLocalSync();
    if (existingSave) {
      this.hasSavedGameData = true;
      if (existingSave.bestTimeSeconds) {
        this.state.bestTimeSeconds = existingSave.bestTimeSeconds;
      }
    }

    void this.saveManager.loadCloudAsync().then((cloudSave) => {
      if (cloudSave) {
        this.hasSavedGameData = true;
        if (cloudSave.bestTimeSeconds) {
          this.updateState({ bestTimeSeconds: cloudSave.bestTimeSeconds });
        } else {
          this.emit();
        }
      }
    });
  }

  public mountScene(container: HTMLElement): void {
    if (this.sceneManager) return;

    this.sceneManager = new SceneManager(container, () => {
      this.platformAdapter.notifyFirstFrameReady();
      this.platformAdapter.notifyGameReady();
    });

    this.state.isSoftwareGl = this.sceneManager.isSoftwareGl;
    this.syncSceneWithState();

    this.interactionManager = new InteractionManager(
      this.sceneManager.cameraManager.camera,
      this.sceneManager.renderer.domElement,
      this.sceneManager.roomRefs.raycastMeshes,
      this.sceneManager.roomRefs.interactiveGroups,
      {
        canInteract: () =>
          this.state.phase === 'playing' || this.state.phase === 'inspecting',
        getInspectedObjectId: () => this.state.selectedObjectId,
        onHoverChange: (objectId) => {
          if (this.state.hoveredObjectId !== objectId) {
            if (objectId && this.state.phase === 'playing') {
              this.audioManager.playHoverSound();
            }
            this.updateState({ hoveredObjectId: objectId });
          }
        },
        onSelectObject: (objectId) => {
          // If an inventory item is selected and the player taps the currently inspected object, try using the item
          if (
            this.state.phase === 'inspecting' &&
            this.state.selectedObjectId === objectId
          ) {
            if (this.state.selectedInventoryItemId) {
              this.useSelectedInventoryItemOnObject(objectId);
              return;
            }
            if (
              objectId === 'exit_door' &&
              !this.state.exitDoorUnlocked &&
              this.state.inventoryItemIds.includes('final_exit_key')
            ) {
              this.unlockExitDoor();
              return;
            }
            if (
              objectId === 'small_cabinet' &&
              !this.state.cabinetUnlocked &&
              this.state.inventoryItemIds.includes('small_brass_key')
            ) {
              this.selectInventoryItem('small_brass_key');
              this.useSelectedInventoryItemOnObject('small_cabinet');
              return;
            }
          }
          this.inspectObject(objectId);
        },
        onRotateInspectedDelta: (dx, dy) => {
          if (this.state.selectedObjectId === 'combination_box') {
            this.sceneManager?.addInspectedBoxRotation(dx, dy);
          }
        },
        onPanOverviewDelta: (dx) => {
          if (this.state.phase === 'playing' && !this.state.selectedObjectId) {
            this.sceneManager?.cameraManager.addOverviewPan(dx);
          }
        },
        onWheelIncrement: (wheelIndex) => {
          this.incrementCombinationWheel(wheelIndex, 1);
        },
        onDrawerToggle: () => {
          this.toggleDeskDrawer();
        },
        onCollectItem: (itemId) => {
          this.collectWorldItem(itemId);
        },
        onBookshelfSymbolClick: (symbolId) => {
          this.toggleBookshelfSymbol(symbolId);
        },
        onMechanicalRingClick: (ringIndex) => {
          this.rotateMechanicalRing(ringIndex, 45);
        },
      },
    );

    this.startTimer();
    this.emit();
  }

  private syncSceneWithState(): void {
    if (!this.sceneManager) return;
    this.sceneManager.setDrawerOpen(this.state.drawerOpen);
    this.sceneManager.setCombinationWheels(this.state.combinationWheels);
    this.sceneManager.setCombinationUnlocked(this.state.combinationUnlocked);
    this.sceneManager.setCabinetUnlocked(this.state.cabinetUnlocked);
    this.sceneManager.setBookshelfSequence(this.state.bookshelfSequence);
    this.sceneManager.setBookshelfSolved(this.state.bookshelfSolved);
    this.sceneManager.setGearInserted(this.state.gearInserted);
    this.sceneManager.setMechanicalAngles(this.state.mechanicalAngles);
    this.sceneManager.setMechanicalSolved(
      this.state.mechanicalSolved,
      this.state.collectedWorldItemIds.includes('final_exit_key'),
    );
    this.sceneManager.setExitDoorUnlocked(this.state.exitDoorUnlocked);
    this.sceneManager.syncCollectibleVisibility(
      this.state.combinationUnlocked,
      this.state.bookshelfSolved,
      this.state.mechanicalSolved,
      this.state.collectedWorldItemIds,
    );
  }

  public hasSavedProgress(): boolean {
    return this.hasSavedGameData;
  }

  public getSavedProgressSummary(): SaveDataV1 | null {
    if (!this.hasSavedGameData) return null;
    return this.saveManager.loadLocalSync();
  }

  public startNewGame(): void {
    if (this.victoryTimeoutId) {
      clearTimeout(this.victoryTimeoutId);
      this.victoryTimeoutId = null;
    }
    this.audioManager.unlockAndStartAmbient();
    this.audioManager.playSelectSound();
    this.saveManager.clearSave();
    this.hasSavedGameData = false;

    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToOverview();

    this.updateState({
      phase: 'playing',
      selectedObjectId: null,
      hoveredObjectId: null,
      discoveredClueIds: [],
      inspectedObjectIds: [],
      inventoryItemIds: [],
      collectedWorldItemIds: [],
      selectedInventoryItemId: null,
      completedPuzzleIds: [],
      drawerOpen: false,
      cabinetUnlocked: false,
      combinationWheels: [0, 0, 0, 0],
      combinationUnlocked: false,
      bookshelfSequence: [],
      bookshelfSolved: false,
      gearInserted: false,
      mechanicalAngles: [135, 225, 45],
      mechanicalSolved: false,
      exitDoorUnlocked: false,
      hintsUsedCount: 0,
      unlockedHintKeys: [],
      activeHintLevel: 0,
      elapsedSeconds: 0,
      bestTimeSeconds: this.saveManager.loadBestTimeSync(),
      puzzleFeedback: null,
      statusMessage:
        'Investigate the room. Every object hides a discoverable clue.',
    });
    this.syncSceneWithState();
  }

  public continueSavedGame(): void {
    this.audioManager.unlockAndStartAmbient();
    this.audioManager.playSelectSound();

    const saved = this.saveManager.loadLocalSync();
    if (!saved) {
      this.startNewGame();
      return;
    }

    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToOverview();

    this.updateState({
      phase: saved.exitDoorUnlocked ? 'victory' : 'playing',
      selectedObjectId: null,
      discoveredClueIds: saved.discoveredClueIds,
      inspectedObjectIds: saved.inspectedObjectIds,
      inventoryItemIds: saved.inventoryItemIds,
      collectedWorldItemIds: saved.collectedWorldItemIds,
      selectedInventoryItemId: null,
      completedPuzzleIds: saved.completedPuzzleIds,
      drawerOpen: saved.drawerOpen,
      cabinetUnlocked: saved.cabinetUnlocked,
      combinationWheels: saved.combinationWheels,
      combinationUnlocked: saved.combinationUnlocked,
      bookshelfSequence: saved.bookshelfSequence,
      bookshelfSolved: saved.bookshelfSolved,
      gearInserted: saved.gearInserted,
      mechanicalAngles: saved.mechanicalAngles,
      mechanicalSolved: saved.mechanicalSolved,
      exitDoorUnlocked: saved.exitDoorUnlocked,
      hintsUsedCount: saved.hintsUsedCount,
      unlockedHintKeys: saved.unlockedHintKeys ?? [],
      elapsedSeconds: saved.elapsedSeconds,
      bestTimeSeconds:
        saved.bestTimeSeconds ?? this.saveManager.loadBestTimeSync(),
      puzzleFeedback: null,
      statusMessage: 'Saved investigation progress restored.',
    });
    this.syncSceneWithState();
  }

  public inspectObject(objectId: string): void {
    const metadata = this.getObjectMetadata(objectId);
    if (!metadata) return;

    this.audioManager.unlockAndStartAmbient();
    this.audioManager.playSelectSound();

    // Save exact previous camera position when transitioning from room overview
    if (this.state.phase === 'playing') {
      this.sceneManager?.cameraManager.savePreInspectionPose();
    }

    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToPose(metadata.inspectionPose);

    const inspectedSet = new Set(this.state.inspectedObjectIds);
    inspectedSet.add(objectId);

    const discoveredSet = new Set(this.state.discoveredClueIds);
    let newlyDiscoveredClue = false;
    if (
      metadata.embeddedClue &&
      !discoveredSet.has(metadata.embeddedClue.clueId)
    ) {
      discoveredSet.add(metadata.embeddedClue.clueId);
      newlyDiscoveredClue = true;
    }

    if (newlyDiscoveredClue) {
      this.audioManager.playClueDiscoveredSound();
    }

    this.updateState({
      phase: 'inspecting',
      selectedObjectId: objectId,
      inspectedObjectIds: Array.from(inspectedSet),
      discoveredClueIds: Array.from(discoveredSet),
      puzzleFeedback: null,
      statusMessage:
        newlyDiscoveredClue && metadata.embeddedClue
          ? `Clue Discovered: ${metadata.embeddedClue.summary}`
          : null,
    });

    this.persistCheckpoint();
  }

  public closeInspection(): void {
    if (this.state.phase !== 'inspecting') return;
    this.audioManager.playBackSound();
    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.restorePreInspectionPose();

    this.updateState({
      phase: 'playing',
      selectedObjectId: null,
      activeHintLevel: 0,
      puzzleFeedback: null,
    });
  }

  public resetInspectedRotation(): void {
    this.audioManager.playSelectSound();
    this.sceneManager?.resetInspectedBoxRotation();
  }

  // ============================================================================
  // INVENTORY COLLECTION, SELECTION & USAGE
  // ============================================================================

  public collectWorldItem(itemId: string): void {
    if (this.state.collectedWorldItemIds.includes(itemId)) return;

    const itemDef = INITIAL_INVENTORY_DEFINITIONS.find((i) => i.id === itemId);
    if (!itemDef) return;

    this.audioManager.playKeyPickupSound();

    const nextInventory = Array.from(
      new Set([...this.state.inventoryItemIds, itemId]),
    );
    const nextCollected = Array.from(
      new Set([...this.state.collectedWorldItemIds, itemId]),
    );

    this.updateState({
      inventoryItemIds: nextInventory,
      collectedWorldItemIds: nextCollected,
      selectedInventoryItemId: itemId,
      puzzleFeedback: {
        type: 'success',
        message: `Collected ${itemDef.name} into inventory.`,
        timestamp: Date.now(),
      },
      statusMessage: `Added to Inventory: ${itemDef.name}`,
    });

    this.syncSceneWithState();
    this.persistCheckpoint();
  }

  public selectInventoryItem(itemId: string | null): void {
    this.audioManager.playSelectSound();
    const nextSelected =
      this.state.selectedInventoryItemId === itemId ? null : itemId;
    const itemDef = INITIAL_INVENTORY_DEFINITIONS.find(
      (i) => i.id === nextSelected,
    );

    this.updateState({
      selectedInventoryItemId: nextSelected,
      statusMessage: itemDef
        ? `Selected ${itemDef.name} — Inspect a compatible object to use it.`
        : null,
    });
  }

  public useSelectedInventoryItemOnObject(targetObjectId?: string): void {
    const targetId = targetObjectId ?? this.state.selectedObjectId;
    const itemId = this.state.selectedInventoryItemId;
    if (!itemId || !targetId) return;

    const itemDef = INITIAL_INVENTORY_DEFINITIONS.find((i) => i.id === itemId);
    const objMeta = this.getObjectMetadata(targetId);
    if (!itemDef || !objMeta) return;

    if (!itemDef.compatibleTargets.includes(targetId)) {
      this.audioManager.playIncorrectAnswerSound();
      this.setFeedback(
        'error',
        `The ${itemDef.name} cannot be used on the ${objMeta.name}.`,
      );
      return;
    }

    // 1. Small Brass Key -> Side Curio Cabinet
    if (itemId === 'small_brass_key' && targetId === 'small_cabinet') {
      if (this.state.cabinetUnlocked) {
        this.setFeedback('info', 'The Side Curio Cabinet is already unlocked.');
        return;
      }
      this.audioManager.playDoorUnlockSound();
      this.updateState({
        cabinetUnlocked: true,
        selectedInventoryItemId: null,
        puzzleFeedback: {
          type: 'success',
          message:
            'Unlocked Side Curio Cabinet! Revealed Stage C Alignment Blueprint: Outer = 0° (▲), Middle = 90° (▶), Inner = 180° (▼).',
          timestamp: Date.now(),
        },
        statusMessage: 'Curio Cabinet unlocked! Stage C schematic revealed.',
      });
      this.syncSceneWithState();
      this.persistCheckpoint();
      return;
    }

    // 2. Parchment Symbol Note -> Bookshelf
    if (itemId === 'symbol_note' && targetId === 'bookshelf') {
      this.audioManager.playSelectSound();
      this.setFeedback(
        'info',
        'Symbol Note Verse: 1st SUN (☀) → 2nd MOON (☾) → 3rd HOURGLASS (⌛) → 4th KEY (⚷).',
      );
      return;
    }

    // 3. Brass Planetary Gear -> Concealed Wall Mechanism
    if (
      itemId === 'mechanical_component' &&
      targetId === 'hidden_compartment'
    ) {
      if (!this.state.bookshelfSolved) {
        this.audioManager.playIncorrectAnswerSound();
        this.setFeedback(
          'error',
          'The concealed wall panel is still sealed. Solve the Bookshelf Symbol Sequence first.',
        );
        return;
      }
      if (this.state.gearInserted) {
        this.setFeedback(
          'info',
          'The Brass Planetary Gear is already installed in the center hub.',
        );
        return;
      }
      this.audioManager.playMechanicalAlignSound();
      this.updateState({
        gearInserted: true,
        selectedInventoryItemId: null,
        puzzleFeedback: {
          type: 'success',
          message:
            'Brass Planetary Gear engaged! You can now rotate the Outer, Middle, and Inner rings into alignment.',
          timestamp: Date.now(),
        },
        statusMessage: 'Planetary Gear installed in wall mechanism!',
      });
      this.syncSceneWithState();
      this.persistCheckpoint();
      return;
    }

    // 4. Heavy Ward Exit Key -> Main Wooden Exit Door
    if (itemId === 'final_exit_key' && targetId === 'exit_door') {
      this.unlockExitDoor();
    }
  }

  // ============================================================================
  // STAGE A — FOUR-DIGIT COMBINATION (2741)
  // ============================================================================

  public incrementCombinationWheel(wheelIndex: number, delta = 1): void {
    if (wheelIndex < 0 || wheelIndex > 3) return;
    if (this.state.combinationUnlocked) return;

    this.audioManager.playWheelClickSound();
    const nextWheels: [number, number, number, number] = [
      ...this.state.combinationWheels,
    ];
    nextWheels[wheelIndex] = (nextWheels[wheelIndex] + delta + 10) % 10;
    this.sceneManager?.setCombinationWheels(nextWheels);

    this.updateState({
      combinationWheels: nextWheels,
      puzzleFeedback: null,
    });
    this.persistCheckpoint();
  }

  public confirmCombination(): void {
    if (this.state.combinationUnlocked) return;

    const isCorrect = this.puzzleManager.validateCombination(
      this.state.combinationWheels,
    );

    if (isCorrect) {
      this.audioManager.playCorrectPuzzleSound();
      const completed = Array.from(
        new Set<PuzzleId>([
          ...this.state.completedPuzzleIds,
          'puzzle_a_combination',
        ]),
      );

      this.updateState({
        combinationUnlocked: true,
        completedPuzzleIds: completed,
        puzzleFeedback: {
          type: 'success',
          message:
            'Combination 2-7-4-1 Accepted! The brass lockbox lid swings open. Collect the Small Brass Key and Symbol Note inside.',
          timestamp: Date.now(),
        },
        statusMessage: 'Stage A Solved: Combination Box Unlocked!',
      });
      this.syncSceneWithState();
      this.persistCheckpoint();
    } else {
      this.audioManager.playIncorrectAnswerSound();
      const entered = this.state.combinationWheels.join('-');
      this.setFeedback(
        'error',
        `Combination ${entered} is incorrect. Check Clues [I] Wall Clock, [II] Bookshelf, [III] Painting, and [IV] Table Lamp.`,
      );
    }
  }

  // ============================================================================
  // STAGE B — BOOKSHELF SYMBOL SEQUENCE (SUN -> MOON -> HOURGLASS -> KEY)
  // ============================================================================

  public toggleBookshelfSymbol(symbolId: BookshelfSymbolId): void {
    if (this.state.bookshelfSolved) return;

    this.audioManager.playWheelClickSound();
    const current = [...this.state.bookshelfSequence];
    const existingIdx = current.indexOf(symbolId);

    let nextSeq: BookshelfSymbolId[];
    if (existingIdx !== -1) {
      // Clicking an already-selected symbol removes it and any symbols after it
      nextSeq = current.slice(0, existingIdx);
    } else if (current.length < 4) {
      nextSeq = [...current, symbolId];
    } else {
      // Start a fresh sequence with this symbol if all 4 slots were already full
      nextSeq = [symbolId];
    }

    this.sceneManager?.setBookshelfSequence(nextSeq);
    this.updateState({
      bookshelfSequence: nextSeq,
      puzzleFeedback: null,
    });

    // If all 4 slots are now filled and match the solution, automatically trigger unlock!
    if (
      nextSeq.length === 4 &&
      this.puzzleManager.validateBookshelfSequence(nextSeq)
    ) {
      this.confirmBookshelfSequence();
      return;
    }

    this.persistCheckpoint();
  }

  public resetBookshelfSequence(): void {
    if (this.state.bookshelfSolved) return;
    this.audioManager.playBackSound();
    this.sceneManager?.setBookshelfSequence([]);
    this.updateState({
      bookshelfSequence: [],
      puzzleFeedback: null,
    });
  }

  public confirmBookshelfSequence(): void {
    if (this.state.bookshelfSolved) return;

    if (this.state.bookshelfSequence.length < 4) {
      this.audioManager.playIncorrectAnswerSound();
      this.setFeedback(
        'error',
        `Selected ${this.state.bookshelfSequence.length}/4 symbols. Click all 4 brass medallions in order: Sun (☀) → Moon (☾) → Hourglass (⌛) → Key (⚷).`,
      );
      return;
    }

    const isCorrect = this.puzzleManager.validateBookshelfSequence(
      this.state.bookshelfSequence,
    );

    if (isCorrect) {
      this.audioManager.playCorrectPuzzleSound();
      window.setTimeout(
        () => this.audioManager.playHiddenCompartmentSound(),
        220,
      );

      const completed = Array.from(
        new Set<PuzzleId>([
          ...this.state.completedPuzzleIds,
          'puzzle_b_bookshelf',
        ]),
      );

      this.updateState({
        bookshelfSolved: true,
        completedPuzzleIds: completed,
        puzzleFeedback: {
          type: 'success',
          message:
            'Sequence Verified (☀ Sun → ☾ Moon → ⌛ Hourglass → ⚷ Key)! The Concealed Wall Panel beside the bookshelf slides open!',
          timestamp: Date.now(),
        },
        statusMessage: 'Stage B Solved: Hidden Wall Compartment Unsealed!',
      });
      this.syncSceneWithState();
      this.persistCheckpoint();
    } else {
      this.audioManager.playIncorrectAnswerSound();
      this.sceneManager?.setBookshelfSequence([]);
      this.updateState({
        bookshelfSequence: [],
        puzzleFeedback: {
          type: 'error',
          message:
            'Incorrect symbol order. Medallions reset — enter: 1. Sun (☀) → 2. Moon (☾) → 3. Hourglass (⌛) → 4. Key (⚷).',
          timestamp: Date.now(),
        },
      });
    }
  }

  // ============================================================================
  // STAGE C — MECHANICAL ALIGNMENT (OUTER 0°, MIDDLE 90°, INNER 180°)
  // ============================================================================

  public rotateMechanicalRing(ringIndex: 0 | 1 | 2, stepDeg = 45): void {
    if (this.state.mechanicalSolved) return;

    if (!this.state.bookshelfSolved) {
      this.audioManager.playIncorrectAnswerSound();
      this.setFeedback(
        'error',
        'The concealed wall panel is sealed. Solve the Bookshelf Symbol Sequence first.',
      );
      return;
    }

    if (!this.state.gearInserted) {
      this.audioManager.playIncorrectAnswerSound();
      this.setFeedback(
        'error',
        'The concentric rings spin freely without a drive cog. Collect and insert the Brass Planetary Gear first.',
      );
      return;
    }

    this.audioManager.playMechanicalAlignSound();
    const nextAngles: [number, number, number] = [
      ...this.state.mechanicalAngles,
    ];
    nextAngles[ringIndex] = ((nextAngles[ringIndex] + stepDeg) % 360 + 360) % 360;

    this.sceneManager?.setMechanicalAngles(nextAngles);
    this.updateState({
      mechanicalAngles: nextAngles,
      puzzleFeedback: null,
    });

    if (this.puzzleManager.validateMechanicalAlignment(nextAngles)) {
      this.confirmMechanicalAlignment();
      return;
    }

    this.persistCheckpoint();
  }

  public confirmMechanicalAlignment(): void {
    if (this.state.mechanicalSolved) return;

    if (!this.state.gearInserted) {
      this.audioManager.playIncorrectAnswerSound();
      this.setFeedback(
        'error',
        'Insert the Brass Planetary Gear before verifying alignment.',
      );
      return;
    }

    const isCorrect = this.puzzleManager.validateMechanicalAlignment(
      this.state.mechanicalAngles,
    );

    if (isCorrect) {
      this.audioManager.playCorrectPuzzleSound();
      const completed = Array.from(
        new Set<PuzzleId>([
          ...this.state.completedPuzzleIds,
          'puzzle_c_mechanical',
        ]),
      );

      this.updateState({
        mechanicalSolved: true,
        completedPuzzleIds: completed,
        puzzleFeedback: {
          type: 'success',
          message:
            'Astrolabe Rings Aligned (0° · 90° · 180°)! The inner vault releases the Heavy Ward Exit Key!',
          timestamp: Date.now(),
        },
        statusMessage: 'Stage C Solved: Heavy Ward Exit Key Revealed!',
      });
      this.syncSceneWithState();
      this.persistCheckpoint();
    } else {
      this.audioManager.playIncorrectAnswerSound();
      const [o, m, i] = this.state.mechanicalAngles;
      this.setFeedback(
        'error',
        `Current alignment (${o}° · ${m}° · ${i}°) does not match the Curio Cabinet blueprint (Outer 0° ▲, Middle 90° ▶, Inner 180° ▼).`,
      );
    }
  }

  // ============================================================================
  // STAGE D — EXIT DOOR UNLOCK & VICTORY
  // ============================================================================

  public unlockExitDoor(): void {
    if (this.state.exitDoorUnlocked) return;

    if (!this.state.inventoryItemIds.includes('final_exit_key')) {
      this.audioManager.playIncorrectAnswerSound();
      this.setFeedback(
        'error',
        'The heavy mortise lock is bolted shut. You need the Heavy Ward Exit Key.',
      );
      return;
    }

    this.audioManager.playDoorUnlockSound();
    const completed = Array.from(
      new Set<PuzzleId>([
        ...this.state.completedPuzzleIds,
        'puzzle_d_exit_door',
      ]),
    );

    const nextBest = this.saveManager.recordBestTime(this.state.elapsedSeconds);
    const completionScore = Math.max(
      100,
      10000 - this.state.elapsedSeconds * 10 - this.state.hintsUsedCount * 250,
    );
    void this.platformAdapter.sendCompletionScore(completionScore);

    this.updateState({
      exitDoorUnlocked: true,
      selectedInventoryItemId: null,
      completedPuzzleIds: completed,
      bestTimeSeconds: nextBest,
      puzzleFeedback: {
        type: 'success',
        message:
          'Heavy Ward Exit Key turned! The mortise bolt retracts and the study door swings open!',
        timestamp: Date.now(),
      },
      statusMessage: 'Exit Door Unlocked — Escaping The Forgotten Room...',
    });

    this.syncSceneWithState();
    this.persistCheckpoint();

    if (this.victoryTimeoutId) clearTimeout(this.victoryTimeoutId);
    this.victoryTimeoutId = window.setTimeout(() => {
      this.audioManager.playVictorySound();
      this.updateState({
        phase: 'victory',
      });
    }, 1350);
  }

  public toggleDeskDrawer(): void {
    const nextOpen = !this.state.drawerOpen;
    this.audioManager.playDrawerSound();
    this.sceneManager?.setDrawerOpen(nextOpen);
    this.updateState({
      drawerOpen: nextOpen,
      statusMessage: nextOpen
        ? 'Top study drawer slid open — Ledger note visible inside.'
        : 'Top study drawer closed.',
    });
    this.persistCheckpoint();
  }

  public getActiveHint(): ProgressiveHint {
    return this.puzzleManager.getActiveStageHint(this.state);
  }

  public selectHintLevel(level: 1 | 2 | 3): void {
    this.audioManager.playSelectSound();
    if (level === 3) {
      void this.platformAdapter.requestOptionalHintHook();
    }
    const activeHint = this.getActiveHint();
    const hintKey = `${activeHint.puzzleId}_L${level}`;
    const unlockedSet = new Set(this.state.unlockedHintKeys);
    let nextCount = this.state.hintsUsedCount;
    if (!unlockedSet.has(hintKey)) {
      unlockedSet.add(hintKey);
      nextCount += 1;
    }

    this.updateState({
      activeHintLevel: level,
      unlockedHintKeys: Array.from(unlockedSet),
      hintsUsedCount: nextCount,
    });
    this.persistCheckpoint();
  }

  public cycleProgressiveHint(): void {
    const nextLevel = ((this.state.activeHintLevel + 1) % 4) as 0 | 1 | 2 | 3;
    if (nextLevel === 0) {
      this.audioManager.playBackSound();
      this.updateState({ activeHintLevel: 0 });
      return;
    }
    this.selectHintLevel(nextLevel);
  }

  public dismissHint(): void {
    this.audioManager.playBackSound();
    this.updateState({ activeHintLevel: 0 });
  }

  public setPhase(phase: GameLifecyclePhase): void {
    if (phase === 'title') {
      if (
        this.state.phase === 'playing' ||
        this.state.phase === 'inspecting' ||
        this.state.phase === 'paused'
      ) {
        this.persistCheckpoint();
      }
      this.sceneManager?.cameraManager.transitionToTitle();
      this.updateState({
        phase: 'title',
        selectedObjectId: null,
        activeHintLevel: 0,
      });
      return;
    }
    this.updateState({ phase });
  }

  public togglePause(): void {
    if (this.state.phase === 'playing' || this.state.phase === 'inspecting') {
      this.audioManager.playSelectSound();
      this.persistCheckpoint();
      this.updateState({ phase: 'paused' });
    } else if (this.state.phase === 'paused') {
      this.audioManager.playBackSound();
      this.updateState({
        phase: this.state.selectedObjectId ? 'inspecting' : 'playing',
      });
    }
  }

  public toggleMute(): void {
    const nextMuted = !this.state.audioMuted;
    this.audioManager.setMuted(nextMuted);
    this.updateState({ audioMuted: nextMuted });
  }

  public setVolume(volume: number): void {
    this.audioManager.setVolume(volume);
    if (volume > 0 && this.state.audioMuted) {
      this.audioManager.setMuted(false);
      this.updateState({ audioVolume: volume, audioMuted: false });
    } else {
      this.updateState({ audioVolume: volume });
    }
  }

  public toggleHudCollapsed(): void {
    this.updateState({ hudCollapsed: !this.state.hudCollapsed });
  }

  // ============================================================================
  // PHASE 5 — YOUTUBE PLAYABLES PLATFORM TEST SUITE ACTIONS
  // ============================================================================

  public simulatePlatformPauseResume(): void {
    this.audioManager.playSelectSound();
    if (this.state.platformDiagnostics.hostPaused) {
      this.platformAdapter.simulateHostResume();
    } else {
      this.platformAdapter.simulateHostPauseResumeCycle();
    }
  }

  public simulatePlatformAudioToggle(): void {
    const enabled = this.platformAdapter.simulateHostAudioToggle();
    if (enabled) {
      this.audioManager.playSelectSound();
    }
  }

  public async runPlatformCloudSaveTest(): Promise<void> {
    this.audioManager.playSelectSound();
    const samplePayload: SaveDataV1 = {
      schemaVersion: 1,
      currentLevelId: this.state.levelId,
      discoveredClueIds: this.state.discoveredClueIds,
      inspectedObjectIds: this.state.inspectedObjectIds,
      inventoryItemIds: this.state.inventoryItemIds,
      collectedWorldItemIds: this.state.collectedWorldItemIds,
      completedPuzzleIds: this.state.completedPuzzleIds,
      drawerOpen: this.state.drawerOpen,
      cabinetUnlocked: this.state.cabinetUnlocked,
      combinationWheels: this.state.combinationWheels,
      combinationUnlocked: this.state.combinationUnlocked,
      bookshelfSequence: this.state.bookshelfSequence,
      bookshelfSolved: this.state.bookshelfSolved,
      gearInserted: this.state.gearInserted,
      mechanicalAngles: this.state.mechanicalAngles,
      mechanicalSolved: this.state.mechanicalSolved,
      exitDoorUnlocked: this.state.exitDoorUnlocked,
      hintsUsedCount: this.state.hintsUsedCount,
      unlockedHintKeys: this.state.unlockedHintKeys,
      elapsedSeconds: this.state.elapsedSeconds,
      bestTimeSeconds: this.state.bestTimeSeconds,
      lastSavedAt: new Date().toISOString(),
    };
    await this.platformAdapter.runCloudSaveRoundtripTest(
      JSON.stringify(samplePayload),
    );
  }

  public getObjectMetadata(id: string | null): InteractiveObjectMetadata | null {
    if (!id) return null;
    return FORGOTTEN_ROOM_OBJECTS.find((obj) => obj.id === id) ?? null;
  }

  public getInventoryItemDefinition(
    id: string | null,
  ): InventoryItemDefinition | null {
    if (!id) return null;
    return INITIAL_INVENTORY_DEFINITIONS.find((item) => item.id === id) ?? null;
  }

  public getSnapshot(): GameStateSnapshot {
    return this.state;
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setFeedback(
    type: FeedbackState['type'],
    message: string,
  ): void {
    this.updateState({
      puzzleFeedback: {
        type,
        message,
        timestamp: Date.now(),
      },
    });
  }

  private persistCheckpoint(): void {
    const payload: SaveDataV1 = {
      schemaVersion: 1,
      currentLevelId: this.state.levelId,
      discoveredClueIds: this.state.discoveredClueIds,
      inspectedObjectIds: this.state.inspectedObjectIds,
      inventoryItemIds: this.state.inventoryItemIds,
      collectedWorldItemIds: this.state.collectedWorldItemIds,
      completedPuzzleIds: this.state.completedPuzzleIds,
      drawerOpen: this.state.drawerOpen,
      cabinetUnlocked: this.state.cabinetUnlocked,
      combinationWheels: this.state.combinationWheels,
      combinationUnlocked: this.state.combinationUnlocked,
      bookshelfSequence: this.state.bookshelfSequence,
      bookshelfSolved: this.state.bookshelfSolved,
      gearInserted: this.state.gearInserted,
      mechanicalAngles: this.state.mechanicalAngles,
      mechanicalSolved: this.state.mechanicalSolved,
      exitDoorUnlocked: this.state.exitDoorUnlocked,
      hintsUsedCount: this.state.hintsUsedCount,
      unlockedHintKeys: this.state.unlockedHintKeys,
      elapsedSeconds: this.state.elapsedSeconds,
      bestTimeSeconds: this.state.bestTimeSeconds,
      lastSavedAt: new Date().toISOString(),
    };
    this.hasSavedGameData = true;
    void this.saveManager.saveProgress(payload);
  }

  private startTimer(): void {
    if (this.timerIntervalId !== null) return;
    this.timerIntervalId = window.setInterval(() => {
      if (this.state.phase === 'playing' || this.state.phase === 'inspecting') {
        this.state = {
          ...this.state,
          elapsedSeconds: this.state.elapsedSeconds + 1,
        };
        this.emit();
      }
    }, 1000);
  }

  private updateState(partial: Partial<GameStateSnapshot>): void {
    if (partial.statusMessage) {
      if (this.statusTimeoutId) window.clearTimeout(this.statusTimeoutId);
      this.statusTimeoutId = window.setTimeout(() => {
        this.state = { ...this.state, statusMessage: null };
        this.emit();
      }, 4200);
    }

    this.state = {
      ...this.state,
      ...partial,
    };
    this.emit();
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  public dispose(): void {
    if (this.timerIntervalId !== null) {
      clearInterval(this.timerIntervalId);
      this.timerIntervalId = null;
    }
    if (this.statusTimeoutId !== null) {
      clearTimeout(this.statusTimeoutId);
      this.statusTimeoutId = null;
    }
    if (this.victoryTimeoutId !== null) {
      clearTimeout(this.victoryTimeoutId);
      this.victoryTimeoutId = null;
    }
    this.interactionManager?.dispose();
    this.sceneManager?.dispose();
    this.interactionManager = null;
    this.sceneManager = null;
  }
}
