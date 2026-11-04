export type GameLifecyclePhase = 'title' | 'playing' | 'inspecting' | 'paused' | 'victory';

export type ObjectCategory = 'furniture' | 'puzzle' | 'clue' | 'compartment' | 'mechanism';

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
  inspectionPose: CameraPose;
  embeddedClue?: EmbeddedClueInfo;
  statusText: string;
}

export interface InventoryItemDefinition {
  id: string;
  name: string;
  description: string;
  compatibleTargets: string[];
}

export interface ProgressiveHint {
  id: string;
  stageName: string;
  level1: string;
  level2: string;
  level3: string;
}

export interface SaveDataV1 {
  schemaVersion: 1;
  currentLevelId: string;
  discoveredClueIds: string[];
  inspectedObjectIds: string[];
  inventoryItemIds: string[];
  completedPuzzleIds: string[];
  drawerOpen: boolean;
  combinationWheels: [number, number, number, number];
  hintsUsedCount: number;
  elapsedSeconds: number;
  lastSavedAt: string;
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
  selectedInventoryItemId: string | null;
  completedPuzzleIds: string[];
  drawerOpen: boolean;
  combinationWheels: [number, number, number, number];
  hintsUsedCount: number;
  activeHintLevel: 0 | 1 | 2 | 3;
  elapsedSeconds: number;
  audioMuted: boolean;
  audioVolume: number;
  hudCollapsed: boolean;
  statusMessage: string | null;
  platformMode: 'youtube-playables' | 'standalone-dev';
  isSoftwareGl: boolean;
}
