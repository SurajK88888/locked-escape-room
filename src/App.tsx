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
import { VictoryModal } from './ui/VictoryModal';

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
            savedSummary={gm.getSavedProgressSummary()}
            onStartNewGame={() => gm.startNewGame()}
            onContinueGame={() => gm.continueSavedGame()}
            onToggleMute={() => gm.toggleMute()}
            onChangeVolume={(v) => gm.setVolume(v)}
            onSimulatePlatformPauseResume={() =>
              gm.simulatePlatformPauseResume()
            }
            onSimulatePlatformAudioToggle={() =>
              gm.simulatePlatformAudioToggle()
            }
            onRunPlatformCloudSaveTest={() =>
              void gm.runPlatformCloudSaveTest()
            }
          />

          <GameplayHUD
            snapshot={snapshot}
            hoveredMetadata={gm.getObjectMetadata(snapshot.hoveredObjectId)}
            selectedMetadata={gm.getObjectMetadata(snapshot.selectedObjectId)}
            selectedInventoryItem={gm.getInventoryItemDefinition(
              snapshot.selectedInventoryItemId,
            )}
            activeStageHint={gm.getActiveHint()}
            onSelectObject={(id) => gm.inspectObject(id)}
            onCloseInspection={() => gm.closeInspection()}
            onResetRotation={() => gm.resetInspectedRotation()}
            onTogglePause={() => gm.togglePause()}
            onToggleMute={() => gm.toggleMute()}
            onToggleHudCollapsed={() => gm.toggleHudCollapsed()}
            onCycleHint={() => gm.cycleProgressiveHint()}
            onSelectHintLevel={(lvl) => gm.selectHintLevel(lvl)}
            onDismissHint={() => gm.dismissHint()}
            onIncrementWheel={(idx, delta) =>
              gm.incrementCombinationWheel(idx, delta)
            }
            onConfirmCombination={() => gm.confirmCombination()}
            onToggleBookshelfSymbol={(sym) => gm.toggleBookshelfSymbol(sym)}
            onResetBookshelfSequence={() => gm.resetBookshelfSequence()}
            onConfirmBookshelfSequence={() => gm.confirmBookshelfSequence()}
            onRotateMechanicalRing={(rIdx) => gm.rotateMechanicalRing(rIdx, 45)}
            onConfirmMechanicalAlignment={() => gm.confirmMechanicalAlignment()}
            onUnlockExitDoor={() => gm.unlockExitDoor()}
            onToggleDrawer={() => gm.toggleDeskDrawer()}
            onCollectItem={(itemId) => gm.collectWorldItem(itemId)}
            onSelectInventoryItem={(itemId) => gm.selectInventoryItem(itemId)}
            onUseSelectedInventoryItem={(targetId) =>
              gm.useSelectedInventoryItemOnObject(targetId)
            }
          />

          <PauseModal
            snapshot={snapshot}
            onResume={() => gm.togglePause()}
            onRestartLevel={() => gm.startNewGame()}
            onReturnToTitle={() => gm.setPhase('title')}
            onToggleMute={() => gm.toggleMute()}
            onChangeVolume={(v) => gm.setVolume(v)}
            onSimulatePlatformPauseResume={() =>
              gm.simulatePlatformPauseResume()
            }
            onSimulatePlatformAudioToggle={() =>
              gm.simulatePlatformAudioToggle()
            }
            onRunPlatformCloudSaveTest={() =>
              void gm.runPlatformCloudSaveTest()
            }
          />

          <VictoryModal
            snapshot={snapshot}
            onReplay={() => gm.startNewGame()}
            onReturnToTitle={() => gm.setPhase('title')}
          />
        </>
      )}
    </main>
  );
}
