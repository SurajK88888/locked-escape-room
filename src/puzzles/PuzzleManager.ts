import {
  BookshelfSymbolId,
  GameStateSnapshot,
  ProgressiveHint,
} from '../core/types';
import {
  FORGOTTEN_ROOM_HINTS,
  TARGET_BOOKSHELF_SEQUENCE,
  TARGET_COMBINATION_DIGITS,
  TARGET_MECHANICAL_ANGLES,
} from '../levels/forgottenRoomData';

export class PuzzleManager {
  public validateCombination(wheels: [number, number, number, number]): boolean {
    return (
      wheels[0] === TARGET_COMBINATION_DIGITS[0] &&
      wheels[1] === TARGET_COMBINATION_DIGITS[1] &&
      wheels[2] === TARGET_COMBINATION_DIGITS[2] &&
      wheels[3] === TARGET_COMBINATION_DIGITS[3]
    );
  }

  public validateBookshelfSequence(sequence: BookshelfSymbolId[]): boolean {
    if (sequence.length !== TARGET_BOOKSHELF_SEQUENCE.length) return false;
    return sequence.every((sym, idx) => sym === TARGET_BOOKSHELF_SEQUENCE[idx]);
  }

  public validateMechanicalAlignment(angles: [number, number, number]): boolean {
    const norm = (deg: number) => ((deg % 360) + 360) % 360;
    return (
      norm(angles[0]) === TARGET_MECHANICAL_ANGLES[0] &&
      norm(angles[1]) === TARGET_MECHANICAL_ANGLES[1] &&
      norm(angles[2]) === TARGET_MECHANICAL_ANGLES[2]
    );
  }

  public isRingAligned(ringIndex: 0 | 1 | 2, angleDeg: number): boolean {
    const norm = ((angleDeg % 360) + 360) % 360;
    return norm === TARGET_MECHANICAL_ANGLES[ringIndex];
  }

  public getActiveStageHint(state: GameStateSnapshot): ProgressiveHint {
    if (!state.combinationUnlocked) {
      return FORGOTTEN_ROOM_HINTS[0];
    }
    if (!state.bookshelfSolved) {
      return FORGOTTEN_ROOM_HINTS[1];
    }
    if (!state.mechanicalSolved) {
      return FORGOTTEN_ROOM_HINTS[2];
    }
    return FORGOTTEN_ROOM_HINTS[3];
  }
}
