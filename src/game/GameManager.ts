import { AudioManager } from '../audio/AudioManager';
import {
  GameLifecyclePhase,
  GameStateSnapshot,
  InteractiveObjectMetadata,
  SaveDataV1,
} from '../core/types';
import { InteractionManager } from '../interactions/InteractionManager';
import {
  FORGOTTEN_ROOM_OBJECTS,
} from '../levels/forgottenRoomData';
import { YouTubePlayablesAdapter } from '../platform/YouTubePlayablesAdapter';
import { SceneManager } from '../scene/SceneManager';
import { SaveManager } from '../storage/SaveManager';

type StateListener = (snapshot: GameStateSnapshot) => void;

export class GameManager {
  private sceneManager: SceneManager | null = null;
  private interactionManager: InteractionManager | null = null;
  public readonly audioManager: AudioManager;
  public readonly platformAdapter: YouTubePlayablesAdapter;
  public readonly saveManager: SaveManager;

  private listeners = new Set<StateListener>();
  private timerIntervalId: number | null = null;
  private statusTimeoutId: number | null = null;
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
    selectedInventoryItemId: null,
    completedPuzzleIds: [],
    drawerOpen: false,
    combinationWheels: [0, 0, 0, 0],
    hintsUsedCount: 0,
    activeHintLevel: 0,
    elapsedSeconds: 0,
    audioMuted: false,
    audioVolume: 0.75,
    hudCollapsed: false,
    statusMessage: null,
    platformMode: 'standalone-dev',
    isSoftwareGl: false,
  };

  constructor() {
    this.audioManager = new AudioManager();
    this.platformAdapter = new YouTubePlayablesAdapter({
      onPause: () => {
        if (this.state.phase === 'playing' || this.state.phase === 'inspecting') {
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
    });

    this.saveManager = new SaveManager(this.platformAdapter);
    this.state.platformMode = this.platformAdapter.getPlatformMode();

    const existingSave = this.saveManager.loadLocalSync();
    if (existingSave) {
      this.hasSavedGameData = true;
    }
  }

  public mountScene(container: HTMLElement): void {
    if (this.sceneManager) return;

    this.sceneManager = new SceneManager(container, () => {
      this.platformAdapter.notifyFirstFrameReady();
      this.platformAdapter.notifyGameReady();
    });

    this.state.isSoftwareGl = this.sceneManager.isSoftwareGl;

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
          this.inspectObject(objectId);
        },
        onRotateInspectedDelta: (dx, dy) => {
          if (this.state.selectedObjectId === 'combination_box') {
            this.sceneManager?.addInspectedBoxRotation(dx, dy);
          }
        },
        onWheelIncrement: (wheelIndex) => {
          this.incrementCombinationWheel(wheelIndex);
        },
        onDrawerToggle: () => {
          this.toggleDeskDrawer();
        },
      },
    );

    this.startTimer();
    this.emit();
  }

  public hasSavedProgress(): boolean {
    return this.hasSavedGameData;
  }

  public startNewGame(): void {
    this.audioManager.unlockAndStartAmbient();
    this.audioManager.playSelectSound();
    this.saveManager.clearSave();
    this.hasSavedGameData = false;

    this.sceneManager?.setDrawerOpen(false);
    this.sceneManager?.setCombinationWheels([0, 0, 0, 0]);
    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToOverview();

    this.updateState({
      phase: 'playing',
      selectedObjectId: null,
      hoveredObjectId: null,
      discoveredClueIds: [],
      inspectedObjectIds: [],
      inventoryItemIds: [],
      selectedInventoryItemId: null,
      completedPuzzleIds: [],
      drawerOpen: false,
      combinationWheels: [0, 0, 0, 0],
      hintsUsedCount: 0,
      activeHintLevel: 0,
      elapsedSeconds: 0,
      statusMessage: 'Select any suspicious object in the study to inspect it closely.',
    });
  }

  public continueSavedGame(): void {
    this.audioManager.unlockAndStartAmbient();
    this.audioManager.playSelectSound();

    const saved = this.saveManager.loadLocalSync();
    if (!saved) {
      this.startNewGame();
      return;
    }

    this.sceneManager?.setDrawerOpen(saved.drawerOpen);
    this.sceneManager?.setCombinationWheels(saved.combinationWheels);
    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToOverview();

    this.updateState({
      phase: 'playing',
      selectedObjectId: null,
      discoveredClueIds: saved.discoveredClueIds,
      inspectedObjectIds: saved.inspectedObjectIds,
      inventoryItemIds: saved.inventoryItemIds,
      completedPuzzleIds: saved.completedPuzzleIds,
      drawerOpen: saved.drawerOpen,
      combinationWheels: saved.combinationWheels,
      hintsUsedCount: saved.hintsUsedCount,
      elapsedSeconds: saved.elapsedSeconds,
      statusMessage: 'Saved investigation progress restored.',
    });
  }

  public inspectObject(objectId: string): void {
    const metadata = this.getObjectMetadata(objectId);
    if (!metadata) return;

    this.audioManager.unlockAndStartAmbient();
    this.audioManager.playSelectSound();

    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToPose(metadata.inspectionPose);

    const inspectedSet = new Set(this.state.inspectedObjectIds);
    inspectedSet.add(objectId);

    const discoveredSet = new Set(this.state.discoveredClueIds);
    let newlyDiscoveredClue = false;
    if (metadata.embeddedClue && !discoveredSet.has(metadata.embeddedClue.clueId)) {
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
      statusMessage: newlyDiscoveredClue && metadata.embeddedClue
        ? `Clue Recorded: ${metadata.embeddedClue.summary}`
        : null,
    });

    this.persistCheckpoint();
  }

  public closeInspection(): void {
    if (this.state.phase !== 'inspecting') return;
    this.audioManager.playBackSound();
    this.sceneManager?.resetInspectedBoxRotation();
    this.sceneManager?.cameraManager.transitionToOverview();

    this.updateState({
      phase: 'playing',
      selectedObjectId: null,
      activeHintLevel: 0,
    });
  }

  public toggleDeskDrawer(): void {
    const nextOpen = !this.state.drawerOpen;
    this.audioManager.playDrawerSound();
    this.sceneManager?.setDrawerOpen(nextOpen);
    this.updateState({
      drawerOpen: nextOpen,
      statusMessage: nextOpen
        ? 'Top study drawer slid open.'
        : 'Top study drawer closed.',
    });
    this.persistCheckpoint();
  }

  public incrementCombinationWheel(wheelIndex: number): void {
    if (wheelIndex < 0 || wheelIndex > 3) return;
    this.audioManager.playWheelClickSound();
    const nextWheels: [number, number, number, number] = [
      ...this.state.combinationWheels,
    ];
    nextWheels[wheelIndex] = (nextWheels[wheelIndex] + 1) % 10;
    this.sceneManager?.setCombinationWheels(nextWheels);

    const codeStr = nextWheels.join('');
    const isTargetMatch = codeStr === '2741';

    this.updateState({
      combinationWheels: nextWheels,
      statusMessage: isTargetMatch
        ? 'Dial aligned to 2-7-4-1! (Full Stage A unlock logic activates in Phase 4)'
        : `Dial ${wheelIndex + 1} set to ${nextWheels[wheelIndex]} (Current: ${codeStr})`,
    });
    this.persistCheckpoint();
  }

  public cycleProgressiveHint(): void {
    this.audioManager.playSelectSound();
    const nextLevel = ((this.state.activeHintLevel + 1) % 4) as 0 | 1 | 2 | 3;
    const nextCount =
      nextLevel > 0 ? this.state.hintsUsedCount + 1 : this.state.hintsUsedCount;

    this.updateState({
      activeHintLevel: nextLevel,
      hintsUsedCount: nextCount,
    });
    this.persistCheckpoint();
  }

  public dismissHint(): void {
    this.updateState({ activeHintLevel: 0 });
  }

  public setPhase(phase: GameLifecyclePhase): void {
    if (phase === 'title') {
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

  public getObjectMetadata(id: string | null): InteractiveObjectMetadata | null {
    if (!id) return null;
    return FORGOTTEN_ROOM_OBJECTS.find((obj) => obj.id === id) ?? null;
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

  private persistCheckpoint(): void {
    const payload: SaveDataV1 = {
      schemaVersion: 1,
      currentLevelId: this.state.levelId,
      discoveredClueIds: this.state.discoveredClueIds,
      inspectedObjectIds: this.state.inspectedObjectIds,
      inventoryItemIds: this.state.inventoryItemIds,
      completedPuzzleIds: this.state.completedPuzzleIds,
      drawerOpen: this.state.drawerOpen,
      combinationWheels: this.state.combinationWheels,
      hintsUsedCount: this.state.hintsUsedCount,
      elapsedSeconds: this.state.elapsedSeconds,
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
    this.interactionManager?.dispose();
    this.sceneManager?.dispose();
    this.interactionManager = null;
    this.sceneManager = null;
  }
}
