import { PlatformDiagnosticsSnapshot } from '../core/types';

export const YOUTUBE_PLAYABLES_MAX_SAVE_BYTES = 3 * 1024 * 1024; // 3 MiB documented limit

export interface YouTubePlayablesCallbacks {
  onPause: () => void;
  onResume: () => void;
  onAudioChange: (isAudioEnabled: boolean) => void;
  onDiagnosticsChange?: (diagnostics: PlatformDiagnosticsSnapshot) => void;
}

interface YTGameSDK {
  SDK_VERSION?: string;
  game?: {
    firstFrameReady?: () => void;
    gameReady?: () => void;
    saveData?: (data: string) => Promise<void>;
    loadData?: () => Promise<string>;
  };
  system?: {
    isAudioEnabled?: () => boolean;
    onAudioEnabledChange?: (cb: (enabled: boolean) => void) => void;
    onPause?: (cb: () => void) => void;
    onResume?: (cb: () => void) => void;
  };
  engagement?: {
    sendScore?: (score: { value: number }) => Promise<void> | void;
  };
  ads?: {
    requestAd?: () => Promise<void> | void;
  };
}

export function getUtf8ByteLength(str: string): number {
  try {
    return new Blob([str]).size;
  } catch {
    return str.length;
  }
}

export class YouTubePlayablesAdapter {
  private sdk: YTGameSDK | null = null;
  private isPlatformAvailable: boolean = false;
  private callbacks: YouTubePlayablesCallbacks;
  private simulatedCloudBuffer: string | null = null;

  private diagnostics: PlatformDiagnosticsSnapshot = {
    sdkDetected: false,
    sdkVersion: 'standalone-dev-mock-v1',
    firstFrameReadyCalled: false,
    gameReadyCalled: false,
    hostAudioEnabled: true,
    hostPaused: false,
    lastSaveBytes: 0,
    maxSaveBytes: YOUTUBE_PLAYABLES_MAX_SAVE_BYTES,
    lastCloudSyncStatus: 'idle',
    lastTestEvent: null,
  };

  constructor(callbacks: YouTubePlayablesCallbacks) {
    this.callbacks = callbacks;
    this.tryBindHostSdk();
    if (!this.isPlatformAvailable && typeof window !== 'undefined') {
      window.addEventListener(
        'load',
        () => {
          this.tryBindHostSdk();
        },
        { once: true },
      );
    }
  }

  private tryBindHostSdk(): void {
    if (this.isPlatformAvailable) return;
    const win = window as unknown as { ytgame?: YTGameSDK };
    if (!win.ytgame || typeof win.ytgame !== 'object') return;

    this.sdk = win.ytgame;
    this.isPlatformAvailable = true;
    this.diagnostics.sdkDetected = true;
    this.diagnostics.sdkVersion =
      typeof win.ytgame.SDK_VERSION === 'string'
        ? win.ytgame.SDK_VERSION
        : 'ytgame-v1';

    try {
      if (this.sdk.system?.onPause) {
        this.sdk.system.onPause(() => {
          this.diagnostics.hostPaused = true;
          this.diagnostics.lastTestEvent = 'Host SDK triggered onPause()';
          this.emitDiagnostics();
          this.callbacks.onPause();
        });
      }
      if (this.sdk.system?.onResume) {
        this.sdk.system.onResume(() => {
          this.diagnostics.hostPaused = false;
          this.diagnostics.lastTestEvent = 'Host SDK triggered onResume()';
          this.emitDiagnostics();
          this.callbacks.onResume();
        });
      }
      if (this.sdk.system?.onAudioEnabledChange) {
        this.sdk.system.onAudioEnabledChange((enabled: boolean) => {
          const flag = Boolean(enabled);
          this.diagnostics.hostAudioEnabled = flag;
          this.diagnostics.lastTestEvent = `Host SDK audio changed: ${flag ? 'Enabled' : 'Muted'}`;
          this.emitDiagnostics();
          this.callbacks.onAudioChange(flag);
        });
      }
      if (typeof this.sdk.system?.isAudioEnabled === 'function') {
        const initialAudio = Boolean(this.sdk.system.isAudioEnabled());
        this.diagnostics.hostAudioEnabled = initialAudio;
        this.callbacks.onAudioChange(initialAudio);
      }
      if (this.diagnostics.firstFrameReadyCalled) {
        this.sdk.game?.firstFrameReady?.();
      }
      if (this.diagnostics.gameReadyCalled) {
        this.sdk.game?.gameReady?.();
      }
    } catch {
      // Fallback safely if host SDK throws
    }
    this.emitDiagnostics();
  }

  public getPlatformMode(): 'youtube-playables' | 'standalone-dev' {
    return this.isPlatformAvailable ? 'youtube-playables' : 'standalone-dev';
  }

  public getDiagnostics(): PlatformDiagnosticsSnapshot {
    return { ...this.diagnostics };
  }

  private emitDiagnostics(): void {
    this.callbacks.onDiagnosticsChange?.(this.getDiagnostics());
  }

  public notifyFirstFrameReady(): void {
    if (this.diagnostics.firstFrameReadyCalled) return;
    this.diagnostics.firstFrameReadyCalled = true;
    try {
      this.sdk?.game?.firstFrameReady?.();
    } catch {
      // Safe no-op in standalone dev
    }
    this.emitDiagnostics();
  }

  public notifyGameReady(): void {
    if (this.diagnostics.gameReadyCalled) return;
    this.diagnostics.gameReadyCalled = true;
    try {
      this.sdk?.game?.gameReady?.();
    } catch {
      // Safe no-op in standalone dev
    }
    this.emitDiagnostics();
  }

  public async saveCloudData(serialized: string): Promise<boolean> {
    const byteLength = getUtf8ByteLength(serialized);
    this.diagnostics.lastSaveBytes = byteLength;

    if (byteLength > YOUTUBE_PLAYABLES_MAX_SAVE_BYTES) {
      this.diagnostics.lastCloudSyncStatus = 'error';
      this.diagnostics.lastTestEvent = `Cloud save rejected: ${byteLength} B exceeds 3 MiB limit`;
      this.emitDiagnostics();
      return false;
    }

    if (!this.isPlatformAvailable || !this.sdk?.game?.saveData) {
      // Standalone development mock cloud buffer
      this.simulatedCloudBuffer = serialized;
      this.diagnostics.lastCloudSyncStatus = 'simulated-cloud-synced';
      this.emitDiagnostics();
      return true;
    }

    try {
      await this.sdk.game.saveData(serialized);
      this.diagnostics.lastCloudSyncStatus = 'synced';
      this.emitDiagnostics();
      return true;
    } catch {
      this.diagnostics.lastCloudSyncStatus = 'error';
      this.emitDiagnostics();
      return false;
    }
  }

  public async loadCloudData(): Promise<string | null> {
    if (!this.isPlatformAvailable || !this.sdk?.game?.loadData) {
      return this.simulatedCloudBuffer;
    }
    try {
      const data = await this.sdk.game.loadData();
      if (data) {
        this.diagnostics.lastSaveBytes = getUtf8ByteLength(data);
        this.diagnostics.lastCloudSyncStatus = 'synced';
        this.emitDiagnostics();
      }
      return data || null;
    } catch {
      this.diagnostics.lastCloudSyncStatus = 'error';
      this.emitDiagnostics();
      return null;
    }
  }

  public async sendCompletionScore(scoreValue: number): Promise<void> {
    if (!this.isPlatformAvailable || !this.sdk?.engagement?.sendScore) {
      return;
    }
    try {
      await this.sdk.engagement.sendScore({
        value: Math.max(0, Math.round(scoreValue)),
      });
    } catch {
      // Non-fatal if unsupported by host
    }
  }

  public async requestOptionalHintHook(): Promise<void> {
    if (!this.isPlatformAvailable || !this.sdk?.ads?.requestAd) {
      return;
    }
    try {
      await this.sdk.ads.requestAd();
    } catch {
      // Never block hint delivery if ad hook is unavailable
    }
  }

  // ==========================================================================
  // PLATFORM TEST SUITE SIMULATION METHODS (Dev & QA Verification)
  // ==========================================================================

  public simulateHostPauseResumeCycle(): void {
    this.diagnostics.hostPaused = true;
    this.diagnostics.lastTestEvent =
      'Simulated ytgame.system.onPause() → Paused';
    this.emitDiagnostics();
    this.callbacks.onPause();
  }

  public simulateHostResume(): void {
    this.diagnostics.hostPaused = false;
    this.diagnostics.lastTestEvent =
      'Simulated ytgame.system.onResume() → Resumed';
    this.emitDiagnostics();
    this.callbacks.onResume();
  }

  public simulateHostAudioToggle(): boolean {
    const nextAudio = !this.diagnostics.hostAudioEnabled;
    this.diagnostics.hostAudioEnabled = nextAudio;
    this.diagnostics.lastTestEvent = `Simulated ytgame.system.onAudioEnabledChange(${nextAudio})`;
    this.emitDiagnostics();
    this.callbacks.onAudioChange(nextAudio);
    return nextAudio;
  }

  public async runCloudSaveRoundtripTest(serializedPayload: string): Promise<{
    passed: boolean;
    bytes: number;
    summary: string;
  }> {
    const bytes = getUtf8ByteLength(serializedPayload);
    const savedOk = await this.saveCloudData(serializedPayload);
    const loadedRaw = await this.loadCloudData();
    const matches = savedOk && loadedRaw === serializedPayload;
    const summary = matches
      ? `Cloud Save Roundtrip OK (${bytes} B / 3,145,728 B limit)`
      : `Cloud Save Roundtrip Failed (${bytes} B)`;
    this.diagnostics.lastTestEvent = summary;
    this.emitDiagnostics();
    return { passed: matches, bytes, summary };
  }
}
