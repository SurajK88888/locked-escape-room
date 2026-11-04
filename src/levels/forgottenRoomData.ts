import {
  BookshelfSymbolId,
  CameraPose,
  InteractiveObjectMetadata,
  InventoryItemDefinition,
  ProgressiveHint,
} from '../core/types';

export const FORGOTTEN_ROOM_OVERVIEW_POSE: CameraPose = {
  position: { x: 5.4, y: 4.35, z: 5.65 },
  target: { x: -0.3, y: 1.35, z: -0.4 },
  fov: 42,
};

export const FORGOTTEN_ROOM_TITLE_POSE: CameraPose = {
  position: { x: 5.85, y: 4.55, z: 5.95 },
  target: { x: -0.2, y: 1.45, z: -0.35 },
  fov: 40,
};

export const BOOKSHELF_SYMBOL_DEFINITIONS: {
  id: BookshelfSymbolId;
  name: string;
  glyph: string;
  verseClue: string;
}[] = [
  {
    id: 'sun',
    name: 'Radiant Sun',
    glyph: '☀',
    verseClue: '1st: First rises the Golden Sun at dawn',
  },
  {
    id: 'moon',
    name: 'Crescent Moon',
    glyph: '☾',
    verseClue: '2nd: Next wakes the Silver Crescent Moon at dusk',
  },
  {
    id: 'hourglass',
    name: 'Sand Hourglass',
    glyph: '⌛',
    verseClue: '3rd: Measured by the Falling Sands of Time',
  },
  {
    id: 'key',
    name: 'Warded Key',
    glyph: '⚷',
    verseClue: '4th: Until the Iron Key turns the final lock',
  },
];

export const TARGET_COMBINATION_DIGITS: [number, number, number, number] = [2, 7, 4, 1];

export const TARGET_BOOKSHELF_SEQUENCE: BookshelfSymbolId[] = [
  'sun',
  'moon',
  'hourglass',
  'key',
];

// Target mechanical ring angles in degrees: Outer = 0° (North ▲), Middle = 90° (East ▶), Inner = 180° (South ▼)
export const TARGET_MECHANICAL_ANGLES: [number, number, number] = [0, 90, 180];

export const FORGOTTEN_ROOM_OBJECTS: InteractiveObjectMetadata[] = [
  {
    id: 'wall_clock',
    name: 'Antique Pendulum Wall Clock',
    subtitle: 'Back Wall · Horological Mechanism',
    category: 'clue',
    description:
      'A walnut-cased regulator clock suspended on the north wall. Its brass pendulum is motionless behind the glass door.',
    inspectionInstruction:
      'Observe the frozen brass hands and the engraved Roman index plate [I] on the dial.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: -1.1, y: 2.55, z: -1.35 },
      target: { x: -1.1, y: 2.55, z: -3.28 },
      fov: 32,
    },
    embeddedClue: {
      clueId: 'clue_digit_1_clock',
      sequenceIndex: 1,
      romanLabel: 'I',
      digitValue: 2,
      summary: 'Index I: Clock Hands Frozen at 2:00 (Digit 1 = 2)',
      observationDetail:
        'A brass plate at the top of the bezel is stamped "I". The hour hand points firmly to 2 while the minute hand rests at 12.',
    },
    statusText: 'Hands stopped at 2:00 · Engraved Tag [I]',
  },
  {
    id: 'bookshelf',
    name: 'Tall Walnut Bookshelf',
    subtitle: 'Back Wall · Stage B Symbol Mechanism',
    category: 'puzzle',
    description:
      'Floor-to-ceiling dark walnut shelving filled with leather-bound tomes, 7 crimson volumes beside tag [II], and four recessed brass symbol medallions.',
    inspectionInstruction:
      'Count the 7 crimson volumes for Clue [II], or press the 4 brass symbol medallions in the sequence described on the Symbol Note.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: 1.45, y: 1.85, z: -0.78 },
      target: { x: 1.45, y: 1.75, z: -3.1 },
      fov: 35,
    },
    embeddedClue: {
      clueId: 'clue_digit_2_books',
      sequenceIndex: 2,
      romanLabel: 'II',
      digitValue: 7,
      summary: 'Index II: 7 Crimson Collector Volumes (Digit 2 = 7)',
      observationDetail:
        'Beside the brass shelf plaque engraved "II", exactly 7 tall crimson-spined volumes with gold tooling stand grouped together.',
    },
    statusText: '7 Crimson Volumes [II] · 4 Brass Symbol Medallions',
  },
  {
    id: 'decorative_painting',
    name: 'Framed Architectural Oil Painting',
    subtitle: 'West Wall · Gilt Frame Study',
    category: 'clue',
    description:
      'An oil study of a classical portico set inside a heavy bevelled antique-gold frame on the west plaster wall.',
    inspectionInstruction:
      'Examine the illuminated marble columns on the canvas and the brass title plaque [III] on the lower frame.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: -1.25, y: 2.35, z: -0.85 },
      target: { x: -3.28, y: 2.35, z: -0.85 },
      fov: 32,
    },
    embeddedClue: {
      clueId: 'clue_digit_3_painting',
      sequenceIndex: 3,
      romanLabel: 'III',
      digitValue: 4,
      summary: 'Index III: 4 Portico Columns on Canvas (Digit 3 = 4)',
      observationDetail:
        'The gilt plaque beneath the canvas reads "III — The Four Pillars (4)". Four sunlit marble columns dominate the composition.',
    },
    statusText: '4 Portico Columns · Frame Plaque [III · 4]',
  },
  {
    id: 'table_lamp',
    name: "Banker's Brass Table Lamp",
    subtitle: 'Study Desk · Practical Illumination',
    category: 'clue',
    description:
      'An emerald-glass banker lamp with a weighted tarnished brass base casting warm amber light across the desk blotter.',
    inspectionInstruction:
      'Inspect the stamped brass collar [IV] at the base of the lamp stem.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: -0.85, y: 1.52, z: -1.05 },
      target: { x: -1.92, y: 1.24, z: -1.95 },
      fov: 30,
    },
    embeddedClue: {
      clueId: 'clue_digit_4_lamp',
      sequenceIndex: 4,
      romanLabel: 'IV',
      digitValue: 1,
      summary: 'Index IV: Stamped Base Collar "IV · 1" (Digit 4 = 1)',
      observationDetail:
        'Engraved into the stepped brass pedestal is the mark "IV — Solitary Flame (1)", illuminated by its single warm bulb.',
    },
    statusText: 'Warm Filament Active · Pedestal Stamp [IV · 1]',
  },
  {
    id: 'combination_box',
    name: 'Four-Digit Combination Box',
    subtitle: 'Study Desk · Stage A Lockbox',
    category: 'puzzle',
    description:
      'A heavy walnut and brass lockbox resting on the desk blotter. Four numbered brass wheels (I · II · III · IV) guard its clasp.',
    inspectionInstruction:
      'Drag to rotate the 3D box in any direction. Adjust the 4 brass number wheels to match Clues I–IV and press Confirm Combination.',
    supportsRotation: true,
    inspectionPose: {
      position: { x: -0.62, y: 1.52, z: -1.02 },
      target: { x: -1.18, y: 1.08, z: -1.78 },
      fov: 28,
    },
    statusText: 'Stage A Puzzle · 4-Wheel Combination Lock',
  },
  {
    id: 'study_desk',
    name: 'Antique Walnut Study Desk',
    subtitle: 'North-West Area · Writing Table',
    category: 'furniture',
    description:
      'A substantial dark walnut writing desk topped with an aged hunter-green leather blotter, brass corner mounts, and study instruments.',
    inspectionInstruction:
      'Click the Combination Box, Banker Lamp, or Desk Drawers directly in 3D to inspect them.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: -0.1, y: 2.15, z: -0.25 },
      target: { x: -1.45, y: 0.95, z: -1.85 },
      fov: 38,
    },
    statusText: 'Holds Combination Box, Banker Lamp & Drawers',
  },
  {
    id: 'desk_drawers',
    name: 'Study Desk Drawers',
    subtitle: 'Study Desk · Scholar Journal Note',
    category: 'compartment',
    description:
      'Fitted walnut drawers beneath the writing surface. The top drawer slides open to reveal an architect ledger note.',
    inspectionInstruction:
      'Click the top drawer in 3D or use the toggle button to slide it open and read the ledger note inside.',
    supportsRotation: false,
    supportsDirectToggle: true,
    toggleActionLabel: 'Slide Top Drawer',
    inspectionPose: {
      position: { x: -0.45, y: 1.38, z: -0.42 },
      target: { x: -1.45, y: 0.78, z: -1.62 },
      fov: 32,
    },
    statusText: 'Contains Ledger Note on Room Mechanisms',
  },
  {
    id: 'small_cabinet',
    name: 'Side Curio Cabinet',
    subtitle: 'East Area · Mechanical Alignment Blueprint',
    category: 'compartment',
    description:
      'A compact walnut credenza with fluted corner pilasters and a brass keyhole escutcheon. Locked until opened with the Small Brass Key.',
    inspectionInstruction:
      'Select the Small Brass Key in your inventory and use it here to unlock the cabinet doors and reveal the Stage C alignment schematic.',
    supportsRotation: false,
    requiredInventoryItemId: 'small_brass_key',
    inspectionPose: {
      position: { x: 0.85, y: 1.32, z: 1.15 },
      target: { x: 2.55, y: 0.72, z: 1.15 },
      fov: 34,
    },
    statusText: 'Locked · Uses Small Brass Key',
  },
  {
    id: 'hidden_compartment',
    name: 'Concealed Wall Mechanism',
    subtitle: 'Back Wall · Stage C Mechanical Alignment',
    category: 'puzzle',
    description:
      'A recessed wainscoting compartment between the bookshelf and the desk housing an antique 3-ring concentric brass astrolabe lock.',
    inspectionInstruction:
      'First solve the Bookshelf Symbol Sequence to unseal the panel. Then insert the Brass Planetary Gear and align the Outer, Middle, and Inner rings.',
    supportsRotation: false,
    requiredInventoryItemId: 'mechanical_component',
    inspectionPose: {
      position: { x: 0.15, y: 1.18, z: -1.45 },
      target: { x: 0.15, y: 0.96, z: -3.24 },
      fov: 28,
    },
    statusText: 'Stage C Puzzle · 3-Ring Brass Alignment',
  },
  {
    id: 'exit_door',
    name: 'Main Wooden Exit Door',
    subtitle: 'West Wall · Stage D Final Escape',
    category: 'mechanism',
    description:
      'A reinforced paneled walnut door set into deep timber moulding. Its heavy brass mortise lock awaits the Final Exit Key.',
    inspectionInstruction:
      'Select the Heavy Ward Exit Key in your inventory and use it on the brass mortise lock to escape the room.',
    supportsRotation: false,
    requiredInventoryItemId: 'final_exit_key',
    inspectionPose: {
      position: { x: -0.95, y: 1.5, z: 1.35 },
      target: { x: -3.28, y: 1.3, z: 1.35 },
      fov: 35,
    },
    statusText: 'Stage D · Requires Heavy Ward Exit Key',
  },
];

export const INITIAL_INVENTORY_DEFINITIONS: InventoryItemDefinition[] = [
  {
    id: 'small_brass_key',
    name: 'Small Brass Key',
    shortLabel: 'Brass Key',
    description:
      'An ornate bow key retrieved from the four-digit combination box. Fits the Side Curio Cabinet keyhole.',
    compatibleTargets: ['small_cabinet'],
  },
  {
    id: 'symbol_note',
    name: 'Parchment Symbol Note',
    shortLabel: 'Symbol Note',
    description:
      'Aged vellum slip retrieved from the combination box detailing the four-symbol sequence for the bookshelf.',
    inspectableNoteText:
      '"Order of the Archive Medallions: First rises the Golden SUN (☀) at dawn; Second wakes the Crescent MOON (☾) at dusk; Third flows the SAND HOURGLASS (⌛); Fourth turns the Ward KEY (⚷)."',
    compatibleTargets: ['bookshelf'],
  },
  {
    id: 'mechanical_component',
    name: 'Brass Planetary Gear',
    shortLabel: 'Planetary Gear',
    description:
      'Precision-machined brass cog retrieved from the bookshelf secret compartment. Fits the Concealed Wall Mechanism.',
    compatibleTargets: ['hidden_compartment'],
  },
  {
    id: 'final_exit_key',
    name: 'Heavy Ward Exit Key',
    shortLabel: 'Exit Key',
    description:
      'The master key released by aligning the concentric brass mechanism. Unlocks the Main Wooden Exit Door.',
    compatibleTargets: ['exit_door'],
  },
];

export const FORGOTTEN_ROOM_HINTS: ProgressiveHint[] = [
  {
    id: 'hint_stage_a',
    puzzleId: 'puzzle_a_combination',
    stageName: 'Stage A — Four-Digit Combination',
    level1:
      'Hint 1 (Area): Examine the four fixtures marked with Roman numerals I, II, III, and IV around the study.',
    level2:
      'Hint 2 (Clues): Check the Wall Clock [I], the Crimson Volumes on the Bookshelf [II], the Columns in the Painting [III], and the Table Lamp base [IV].',
    level3:
      'Hint 3 (Solution): Clock = 2 (I), Crimson Books = 7 (II), Painting Pillars = 4 (III), Lamp Base = 1 (IV). Enter 2-7-4-1 on the Combination Box and press Confirm.',
  },
  {
    id: 'hint_stage_b',
    puzzleId: 'puzzle_b_bookshelf',
    stageName: 'Stage B — Bookshelf Symbol Sequence',
    level1:
      'Hint 1 (Area): Open the unlocked Combination Box on the desk to collect the Small Brass Key and the Parchment Symbol Note.',
    level2:
      'Hint 2 (Clues): Inspect the Tall Walnut Bookshelf and read the Parchment Symbol Note in your inventory for the exact order of the four brass medallions.',
    level3:
      'Hint 3 (Solution): Select the Bookshelf symbols in order: Sun (☀) → Moon (☾) → Hourglass (⌛) → Key (⚷), then press Confirm Sequence.',
  },
  {
    id: 'hint_stage_c',
    puzzleId: 'puzzle_c_mechanical',
    stageName: 'Stage C — Mechanical Alignment',
    level1:
      'Hint 1 (Area): Collect the Brass Planetary Gear revealed by the Bookshelf, and unlock the Side Curio Cabinet using the Small Brass Key.',
    level2:
      'Hint 2 (Clues): Inside the unlocked Side Curio Cabinet is the brass alignment schematic. Insert the Brass Planetary Gear into the Concealed Wall Mechanism.',
    level3:
      'Hint 3 (Solution): Rotate the three brass rings to match the cabinet schematic: Outer Ring = 0° (North ▲), Middle Ring = 90° (East ▶), Inner Core = 180° (South ▼), then press Verify Alignment.',
  },
  {
    id: 'hint_stage_d',
    puzzleId: 'puzzle_d_exit_door',
    stageName: 'Stage D — Main Exit Door',
    level1:
      'Hint 1 (Area): Collect the Heavy Ward Exit Key from the aligned wall mechanism and move to the Main Wooden Exit Door on the west wall.',
    level2:
      'Hint 2 (Clues): Select the Heavy Ward Exit Key in your bottom inventory bar while inspecting the Main Wooden Exit Door.',
    level3:
      'Hint 3 (Solution): With the Heavy Ward Exit Key selected, click the door lock or press "Use Heavy Ward Exit Key on Door" to unlock the exit and escape.',
  },
];
