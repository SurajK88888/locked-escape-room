export interface YouTubePlayablesCallbacks {
  onPause: () => void;
  onResume: () => void;
  onAudioChange: (isAudioEnabled: boolean) => void;
}

interface YTGameSDK {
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
}

export class YouTubePlayablesAdapter {
  private sdk: YTGameSDK | null = null;
  private isPlatformAvailable: boolean = false;
  private firstFrameNotified: boolean = false;
  private gameReadyNotified: boolean = false;

  constructor(callbacks: YouTubePlayablesCallbacks) {
    const win = window as unknown as { ytgame?: YTGameSDK };
    if (win.ytgame && typeof win.ytgame === 'object') {
      this.sdk = win.ytgame;
      this.isPlatformAvailable = true;

      try {
        if (this.sdk.system?.onPause) {
          this.sdk.system.onPause(() => callbacks.onPause());
        }
        if (this.sdk.system?.onResume) {
          this.sdk.system.onResume(() => callbacks.onResume());
        }
        if (this.sdk.system?.onAudioEnabledChange) {
          this.sdk.system.onAudioEnabledChange((enabled: boolean) =>
            callbacks.onAudioChange(Boolean(enabled)),
          );
        }
        if (typeof this.sdk.system?.isAudioEnabled === 'function') {
          callbacks.onAudioChange(Boolean(this.sdk.system.isAudioEnabled()));
        }
      } catch {
        // Fallback safely if host SDK throws
      }
    }
  }

  public getPlatformMode(): 'youtube-playables' | 'standalone-dev' {
    return this.isPlatformAvailable ? 'youtube-playables' : 'standalone-dev';
  }

  public notifyFirstFrameReady(): void {
    if (this.firstFrameNotified) return;
    this.firstFrameNotified = true;
    try {
      this.sdk?.game?.firstFrameReady?.();
    } catch {
      // Safe no-op in standalone dev
    }
  }

  public notifyGameReady(): void {
    if (this.gameReadyNotified) return;
    this.gameReadyNotified = true;
    try {
      this.sdk?.game?.gameReady?.();
    } catch {
      // Safe no-op in standalone dev
    }
  }

  public async saveCloudData(serialized: string): Promise<boolean> {
    if (!this.isPlatformAvailable || !this.sdk?.game?.saveData) {
      return false;
    }
    try {
      await this.sdk.game.saveData(serialized);
      return true;
    } catch {
      return false;
    }
  }

  public async loadCloudData(): Promise<string | null> {
    if (!this.isPlatformAvailable || !this.sdk?.game?.loadData) {
      return null;
    }
    try {
      const data = await this.sdk.game.loadData();
      return data || null;
    } catch {
      return null;
    }
  }
}
