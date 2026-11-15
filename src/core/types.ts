export type GameLifecyclePhase = 'title' | 'playing' | 'inspecting' | 'paused' | 'victory';

export type ObjectCategory = 'furniture' | 'puzzle' | 'clue' | 'compartment' | 'mechanism';

export type BookshelfSymbolId = 'sun' | 'moon' | 'hourglass' | 'key';

export type PuzzleId =
  | 'puzzle_a_combination'
  | 'puzzle_b_bookshelf'
  | 'puzzle_c_mechanical'
  | 'puzzle_d_exit_door';

export interface Vector3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraPose {
  position: Vector3Tuple;
  target: Vector3Tuple;
  fov?: number;
}

export interface EmbeddedClueInfo {
  clueId: string;
  sequenceIndex: 1 | 2 | 3 | 4;
  romanLabel: string;
  digitValue: number;
  summary: string;
  observationDetail: string;
}

export interface InteractiveObjectMetadata {
  id: string;
  name: string;
  subtitle: string;
  category: ObjectCategory;
  description: string;
  inspectionInstruction: string;
  supportsRotation: boolean;
  supportsDirectToggle?: boolean;
  toggleActionLabel?: string;
  requiredInventoryItemId?: string;
  inspectionPose: CameraPose;
  embeddedClue?: EmbeddedClueInfo;
  statusText: string;
}

export interface InventoryItemDefinition {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  inspectableNoteText?: string;
  compatibleTargets: string[];
}

export interface ProgressiveHint {
  id: string;
  puzzleId: PuzzleId;
  stageName: string;
  level1: string;
  level2: string;
  level3: string;
}

export interface FeedbackState {
  type: 'success' | 'error' | 'info';
  message: string;
  timestamp: number;
}

export interface SaveDataV1 {
  schemaVersion: 1;
  currentLevelId: string;
  discoveredClueIds: string[];
  inspectedObjectIds: string[];
  inventoryItemIds: string[];
  collectedWorldItemIds: string[];
  completedPuzzleIds: PuzzleId[];
  drawerOpen: boolean;
  cabinetUnlocked: boolean;
  combinationWheels: [number, number, number, number];
  combinationUnlocked: boolean;
  bookshelfSequence: BookshelfSymbolId[];
  bookshelfSolved: boolean;
  gearInserted: boolean;
  mechanicalAngles: [number, number, number]; // degrees: [outer, middle, inner]
  mechanicalSolved: boolean;
  exitDoorUnlocked: boolean;
  hintsUsedCount: number;
  unlockedHintKeys?: string[];
  elapsedSeconds: number;
  bestTimeSeconds?: number | null;
  lastSavedAt: string;
}

export interface PlatformDiagnosticsSnapshot {
  sdkDetected: boolean;
  sdkVersion: string;
  firstFrameReadyCalled: boolean;
  gameReadyCalled: boolean;
  hostAudioEnabled: boolean;
  hostPaused: boolean;
  lastSaveBytes: number;
  maxSaveBytes: number;
  lastCloudSyncStatus: 'idle' | 'synced' | 'simulated-cloud-synced' | 'error';
  lastTestEvent: string | null;
}

export interface GameStateSnapshot {
  phase: GameLifecyclePhase;
  levelId: string;
  levelTitle: string;
  hoveredObjectId: string | null;
  selectedObjectId: string | null;
  discoveredClueIds: string[];
  inspectedObjectIds: string[];
  inventoryItemIds: string[];
  collectedWorldItemIds: string[];
  selectedInventoryItemId: string | null;
  completedPuzzleIds: PuzzleId[];
  drawerOpen: boolean;
  cabinetUnlocked: boolean;
  combinationWheels: [number, number, number, number];
  combinationUnlocked: boolean;
  bookshelfSequence: BookshelfSymbolId[];
  bookshelfSolved: boolean;
  gearInserted: boolean;
  mechanicalAngles: [number, number, number];
  mechanicalSolved: boolean;
  exitDoorUnlocked: boolean;
  hintsUsedCount: number;
  unlockedHintKeys: string[];
  activeHintLevel: 0 | 1 | 2 | 3;
  elapsedSeconds: number;
  bestTimeSeconds: number | null;
  audioMuted: boolean;
  audioVolume: number;
  hudCollapsed: boolean;
  statusMessage: string | null;
  puzzleFeedback: FeedbackState | null;
  platformMode: 'youtube-playables' | 'standalone-dev';
  platformDiagnostics: PlatformDiagnosticsSnapshot;
  isSoftwareGl: boolean;
}
