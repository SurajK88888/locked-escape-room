import { BookshelfSymbolId, PuzzleId, SaveDataV1 } from '../core/types';
import {
  getUtf8ByteLength,
  YOUTUBE_PLAYABLES_MAX_SAVE_BYTES,
  YouTubePlayablesAdapter,
} from '../platform/YouTubePlayablesAdapter';

const LOCAL_STORAGE_KEY = 'locked_escape_room_save_v1';
const BEST_TIME_STORAGE_KEY = 'locked_escape_room_best_time_v1';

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
      collectedWorldItemIds: [],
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
      elapsedSeconds: 0,
      bestTimeSeconds: this.loadBestTimeSync(),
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

    const validSymbols = new Set<BookshelfSymbolId>(['sun', 'moon', 'hourglass', 'key']);
    const bookshelfSequence = Array.isArray(candidate.bookshelfSequence)
      ? candidate.bookshelfSequence.filter((s): s is BookshelfSymbolId =>
          validSymbols.has(s as BookshelfSymbolId),
        )
      : [];

    const mechanicalAngles: [number, number, number] =
      Array.isArray(candidate.mechanicalAngles) &&
      candidate.mechanicalAngles.length === 3
        ? [
            Number(candidate.mechanicalAngles[0]) || 0,
            Number(candidate.mechanicalAngles[1]) || 0,
            Number(candidate.mechanicalAngles[2]) || 0,
          ]
        : [135, 225, 45];

    const unlockedHintKeys = Array.isArray(candidate.unlockedHintKeys)
      ? candidate.unlockedHintKeys.filter(
          (k): k is string => typeof k === 'string',
        )
      : [];

    const bestTimeSeconds =
      typeof candidate.bestTimeSeconds === 'number' &&
      candidate.bestTimeSeconds > 0
        ? candidate.bestTimeSeconds
        : this.loadBestTimeSync();

    return {
      schemaVersion: 1,
      currentLevelId: candidate.currentLevelId,
      discoveredClueIds: candidate.discoveredClueIds.filter(
        (x): x is string => typeof x === 'string',
      ),
      inspectedObjectIds: candidate.inspectedObjectIds.filter(
        (x): x is string => typeof x === 'string',
      ),
      inventoryItemIds: candidate.inventoryItemIds.filter(
        (x): x is string => typeof x === 'string',
      ),
      collectedWorldItemIds: Array.isArray(candidate.collectedWorldItemIds)
        ? candidate.collectedWorldItemIds.filter(
            (x): x is string => typeof x === 'string',
          )
        : [],
      completedPuzzleIds: candidate.completedPuzzleIds.filter(
        (x): x is PuzzleId => typeof x === 'string',
      ),
      drawerOpen: Boolean(candidate.drawerOpen),
      cabinetUnlocked: Boolean(candidate.cabinetUnlocked),
      combinationWheels: [
        Number(candidate.combinationWheels[0]) || 0,
        Number(candidate.combinationWheels[1]) || 0,
        Number(candidate.combinationWheels[2]) || 0,
        Number(candidate.combinationWheels[3]) || 0,
      ],
      combinationUnlocked: Boolean(candidate.combinationUnlocked),
      bookshelfSequence,
      bookshelfSolved: Boolean(candidate.bookshelfSolved),
      gearInserted: Boolean(candidate.gearInserted),
      mechanicalAngles,
      mechanicalSolved: Boolean(candidate.mechanicalSolved),
      exitDoorUnlocked: Boolean(candidate.exitDoorUnlocked),
      hintsUsedCount: Number(candidate.hintsUsedCount) || 0,
      unlockedHintKeys,
      elapsedSeconds: Number(candidate.elapsedSeconds) || 0,
      bestTimeSeconds,
      lastSavedAt:
        typeof candidate.lastSavedAt === 'string'
          ? candidate.lastSavedAt
          : new Date().toISOString(),
    };
  }

  public async saveProgress(data: SaveDataV1): Promise<void> {
    const payload: SaveDataV1 = {
      ...data,
      lastSavedAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(payload);
    if (getUtf8ByteLength(serialized) > YOUTUBE_PLAYABLES_MAX_SAVE_BYTES) {
      return;
    }

    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota / privacy mode errors
    }

    await this.platformAdapter.saveCloudData(serialized);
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

  public async loadCloudAsync(): Promise<SaveDataV1 | null> {
    try {
      const cloudRaw = await this.platformAdapter.loadCloudData();
      if (!cloudRaw) return null;
      const validated = this.validateSaveData(JSON.parse(cloudRaw));
      if (validated) {
        try {
          window.localStorage.setItem(
            LOCAL_STORAGE_KEY,
            JSON.stringify(validated),
          );
        } catch {
          // Ignore
        }
      }
      return validated;
    } catch {
      return null;
    }
  }

  public loadBestTimeSync(): number | null {
    try {
      const raw = window.localStorage.getItem(BEST_TIME_STORAGE_KEY);
      if (!raw) return null;
      const num = Number(raw);
      return Number.isFinite(num) && num > 0 ? num : null;
    } catch {
      return null;
    }
  }

  public recordBestTime(elapsedSeconds: number): number {
    const safeElapsed = Math.max(1, Math.round(elapsedSeconds));
    const currentBest = this.loadBestTimeSync();
    const nextBest =
      currentBest === null ? safeElapsed : Math.min(currentBest, safeElapsed);
    try {
      window.localStorage.setItem(BEST_TIME_STORAGE_KEY, String(nextBest));
    } catch {
      // Ignore
    }
    return nextBest;
  }

  public clearSave(): void {
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}
