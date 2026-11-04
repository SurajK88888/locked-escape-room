import { SaveDataV1 } from '../core/types';
import { YouTubePlayablesAdapter } from '../platform/YouTubePlayablesAdapter';

const LOCAL_STORAGE_KEY = 'locked_escape_room_save_v1';

export class SaveManager {
  private platformAdapter: YouTubePlayablesAdapter;

  constructor(platformAdapter: YouTubePlayablesAdapter) {
    this.platformAdapter = platformAdapter;
  }

  public createDefaultSave(): SaveDataV1 {
    return {
      schemaVersion: 1,
      currentLevelId: 'forgotten_room',
      discoveredClueIds: [],
      inspectedObjectIds: [],
      inventoryItemIds: [],
      completedPuzzleIds: [],
      drawerOpen: false,
      combinationWheels: [0, 0, 0, 0],
      hintsUsedCount: 0,
      elapsedSeconds: 0,
      lastSavedAt: new Date().toISOString(),
    };
  }

  public validateSaveData(raw: unknown): SaveDataV1 | null {
    if (!raw || typeof raw !== 'object') return null;
    const candidate = raw as Partial<SaveDataV1>;
    if (candidate.schemaVersion !== 1) return null;
    if (typeof candidate.currentLevelId !== 'string') return null;
    if (!Array.isArray(candidate.discoveredClueIds)) return null;
    if (!Array.isArray(candidate.inspectedObjectIds)) return null;
    if (!Array.isArray(candidate.inventoryItemIds)) return null;
    if (!Array.isArray(candidate.completedPuzzleIds)) return null;
    if (
      !Array.isArray(candidate.combinationWheels) ||
      candidate.combinationWheels.length !== 4
    ) {
      return null;
    }

    return {
      schemaVersion: 1,
      currentLevelId: candidate.currentLevelId,
      discoveredClueIds: candidate.discoveredClueIds.filter((x): x is string => typeof x === 'string'),
      inspectedObjectIds: candidate.inspectedObjectIds.filter((x): x is string => typeof x === 'string'),
      inventoryItemIds: candidate.inventoryItemIds.filter((x): x is string => typeof x === 'string'),
      completedPuzzleIds: candidate.completedPuzzleIds.filter((x): x is string => typeof x === 'string'),
      drawerOpen: Boolean(candidate.drawerOpen),
      combinationWheels: [
        Number(candidate.combinationWheels[0]) || 0,
        Number(candidate.combinationWheels[1]) || 0,
        Number(candidate.combinationWheels[2]) || 0,
        Number(candidate.combinationWheels[3]) || 0,
      ],
      hintsUsedCount: Number(candidate.hintsUsedCount) || 0,
      elapsedSeconds: Number(candidate.elapsedSeconds) || 0,
      lastSavedAt: typeof candidate.lastSavedAt === 'string' ? candidate.lastSavedAt : new Date().toISOString(),
    };
  }

  public async saveProgress(data: SaveDataV1): Promise<void> {
    const payload: SaveDataV1 = {
      ...data,
      lastSavedAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(payload);
    // Keep well within YouTube Playables 3 MiB save limit
    if (serialized.length > 512 * 1024) return;

    const savedToCloud = await this.platformAdapter.saveCloudData(serialized);
    if (!savedToCloud) {
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
      } catch {
        // Ignore storage quota / privacy mode errors
      }
    }
  }

  public loadLocalSync(): SaveDataV1 | null {
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return null;
      return this.validateSaveData(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  public clearSave(): void {
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}
