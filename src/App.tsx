/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { GameStateSnapshot } from './core/types';
import { GameManager } from './game/GameManager';
import { GameplayHUD } from './ui/GameplayHUD';
import { PauseModal } from './ui/PauseModal';
import { TitleScreenModal } from './ui/TitleScreenModal';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const gameManagerRef = useRef<GameManager | null>(null);
  const [snapshot, setSnapshot] = useState<GameStateSnapshot | null>(null);

  useEffect(() => {
    const gm = new GameManager();
    gameManagerRef.current = gm;

    const unsubscribe = gm.subscribe((nextState) => {
      setSnapshot({ ...nextState });
    });

    if (canvasContainerRef.current) {
      gm.mountScene(canvasContainerRef.current);
    }

    return () => {
      unsubscribe();
      gm.dispose();
      gameManagerRef.current = null;
    };
  }, []);

  const gm = gameManagerRef.current;

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#12100E] select-none">
      {/* Dedicated Isolated 3D WebGL Canvas Mount Container */}
      <div
        ref={canvasContainerRef}
        className="w-full h-full"
        aria-label="LOCKED 3D Escape Room Study Environment"
      />

      {/* Semantic UI Overlays */}
      {snapshot && gm && (
        <>
          <TitleScreenModal
            snapshot={snapshot}
            hasSavedProgress={gm.hasSavedProgress()}
            onStartNewGame={() => gm.startNewGame()}
            onContinueGame={() => gm.continueSavedGame()}
            onToggleMute={() => gm.toggleMute()}
            onChangeVolume={(v) => gm.setVolume(v)}
          />

          <GameplayHUD
            snapshot={snapshot}
            hoveredMetadata={gm.getObjectMetadata(snapshot.hoveredObjectId)}
            selectedMetadata={gm.getObjectMetadata(snapshot.selectedObjectId)}
            onSelectObject={(id) => gm.inspectObject(id)}
            onCloseInspection={() => gm.closeInspection()}
            onTogglePause={() => gm.togglePause()}
            onToggleMute={() => gm.toggleMute()}
            onToggleHudCollapsed={() => gm.toggleHudCollapsed()}
            onCycleHint={() => gm.cycleProgressiveHint()}
            onDismissHint={() => gm.dismissHint()}
            onIncrementWheel={(idx) => gm.incrementCombinationWheel(idx)}
            onToggleDrawer={() => gm.toggleDeskDrawer()}
          />

          <PauseModal
            snapshot={snapshot}
            onResume={() => gm.togglePause()}
            onRestartLevel={() => gm.startNewGame()}
            onReturnToTitle={() => gm.setPhase('title')}
            onToggleMute={() => gm.toggleMute()}
            onChangeVolume={(v) => gm.setVolume(v)}
          />
        </>
      )}
    </main>
  );
}
