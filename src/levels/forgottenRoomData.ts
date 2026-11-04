import {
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

export const FORGOTTEN_ROOM_OBJECTS: InteractiveObjectMetadata[] = [
  {
    id: 'wall_clock',
    name: 'Antique Pendulum Wall Clock',
    subtitle: 'Back Wall · Horological Mechanism',
    category: 'clue',
    description:
      'A walnut-cased regulator clock suspended on the north wall. Its brass pendulum is motionless behind the glass door.',
    inspectionInstruction: 'Observe the frozen brass hands and the engraved Roman index plate on the dial.',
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
      summary: 'Index I: Clock Hands Frozen at 2:00',
      observationDetail:
        'A small brass plate at the top of the bezel is stamped "I". The hour hand points firmly to 2 while the minute hand rests at 12.',
    },
    statusText: 'Hands stopped at 2:00 · Engraved Tag [I]',
  },
  {
    id: 'bookshelf',
    name: 'Tall Walnut Bookshelf',
    subtitle: 'Back Wall · Scholarly Archive',
    category: 'puzzle',
    description:
      'Floor-to-ceiling dark walnut shelving filled with leather-bound tomes, brass dividers, and a recessed symbol trim along the middle shelf.',
    inspectionInstruction: 'Count the distinct crimson-and-gold volumes aligned beside the brass index plaque.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: 1.45, y: 1.9, z: -0.85 },
      target: { x: 1.45, y: 1.82, z: -3.1 },
      fov: 35,
    },
    embeddedClue: {
      clueId: 'clue_digit_2_books',
      sequenceIndex: 2,
      romanLabel: 'II',
      digitValue: 7,
      summary: 'Index II: 7 Crimson Collector Volumes',
      observationDetail:
        'Beside the brass shelf plaque engraved "II", exactly 7 tall crimson-spined volumes with gold tooling stand grouped together.',
    },
    statusText: '7 Crimson Volumes · Engraved Plaque [II] · Concealed Slot',
  },
  {
    id: 'decorative_painting',
    name: 'Framed Architectural Oil Painting',
    subtitle: 'West Wall · Gilt Frame Study',
    category: 'clue',
    description:
      'An oil study of a classical portico set inside a heavy bevelled antique-gold frame on the west plaster wall.',
    inspectionInstruction: 'Examine the illuminated columns on the canvas and the brass title plaque on the lower frame.',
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
      summary: 'Index III: 4 Portico Columns on Canvas',
      observationDetail:
        'The gilt plaque beneath the canvas reads "III — The Four Pillars (IV)". Four sunlit marble columns dominate the composition.',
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
    inspectionInstruction: 'Inspect the stamped brass collar at the base of the lamp stem.',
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
      summary: 'Index IV: Stamped Base Collar "IV · 1"',
      observationDetail:
        'Engraved into the stepped brass pedestal is the mark "IV — Solitary Flame (1)", illuminated by its single warm bulb.',
    },
    statusText: 'Warm Filament Active · Pedestal Stamp [IV · 1]',
  },
  {
    id: 'combination_box',
    name: 'Four-Digit Combination Box',
    subtitle: 'Study Desk · Stage A Casket',
    category: 'puzzle',
    description:
      'A heavy walnut and brass lockbox resting on the desk blotter. Four numbered brass wheels guard its clasp.',
    inspectionInstruction:
      'Drag horizontally or vertically to rotate and inspect the box, or tap the brass number wheels to test rotation.',
    supportsRotation: true,
    inspectionPose: {
      position: { x: -0.65, y: 1.48, z: -1.05 },
      target: { x: -1.25, y: 1.08, z: -1.75 },
      fov: 28,
    },
    statusText: 'Locked 4-Wheel Mechanism · Target Sequence [I · II · III · IV]',
  },
  {
    id: 'study_desk',
    name: 'Antique Walnut Study Desk',
    subtitle: 'North-West Area · Writing Table',
    category: 'furniture',
    description:
      'A substantial dark walnut writing desk topped with an aged hunter-green leather blotter, brass corner mounts, and study instruments.',
    inspectionInstruction: 'Survey the desktop layout or select individual items resting upon the blotter.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: -0.1, y: 2.15, z: -0.25 },
      target: { x: -1.45, y: 0.95, z: -1.85 },
      fov: 38,
    },
    statusText: 'Contains Combination Box, Banker Lamp & Drawers',
  },
  {
    id: 'desk_drawers',
    name: 'Study Desk Drawers',
    subtitle: 'Study Desk · Lower Compartments',
    category: 'compartment',
    description:
      'Fitted walnut drawers with swan-neck antique brass pulls beneath the writing surface.',
    inspectionInstruction: 'Use the drawer toggle control or click the top drawer to slide it open and inspect inside.',
    supportsRotation: false,
    supportsDirectToggle: true,
    toggleActionLabel: 'Slide Top Drawer',
    inspectionPose: {
      position: { x: -0.35, y: 1.25, z: -0.35 },
      target: { x: -1.45, y: 0.72, z: -1.65 },
      fov: 34,
    },
    statusText: 'Top Drawer Unlocked · Lower Pedestal Locked',
  },
  {
    id: 'exit_door',
    name: 'Main Wooden Exit Door',
    subtitle: 'West Wall · Primary Escape Route',
    category: 'mechanism',
    description:
      'A reinforced paneled walnut door set into deep timber moulding. Its heavy brass mortise lock is bolted shut from the inside.',
    inspectionInstruction: 'Inspect the antique brass escutcheon and keyhole plate.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: -0.95, y: 1.55, z: 1.35 },
      target: { x: -3.28, y: 1.35, z: 1.35 },
      fov: 35,
    },
    statusText: 'Locked · Requires Final Exit Key (Stage D)',
  },
  {
    id: 'small_cabinet',
    name: 'Side Curio Cabinet',
    subtitle: 'East Area · Storage Credenza',
    category: 'furniture',
    description:
      'A compact walnut credenza with fluted corner pilasters, brass hinges, and a recessed keyhole escutcheon.',
    inspectionInstruction: 'Examine the cabinet joinery and brass lock plate.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: 0.95, y: 1.35, z: 1.15 },
      target: { x: 2.55, y: 0.75, z: 1.15 },
      fov: 34,
    },
    statusText: 'Brass Lock Engaged · Awaits Small Brass Key',
  },
  {
    id: 'hidden_compartment',
    name: 'Concealed Wall Panel',
    subtitle: 'Back Wall · Recessed Wainscoting',
    category: 'compartment',
    description:
      'A subtle seam in the timber wainscoting between the bookshelf and the desk, concealing a brass mechanical housing.',
    inspectionInstruction: 'Inspect the fine mitred seam and brass alignment bezel.',
    supportsRotation: false,
    inspectionPose: {
      position: { x: 0.15, y: 1.25, z: -1.25 },
      target: { x: 0.15, y: 1.05, z: -3.28 },
      fov: 30,
    },
    statusText: 'Sealed Behind Bookshelf Mechanism (Stage B/C)',
  },
];

export const INITIAL_INVENTORY_DEFINITIONS: InventoryItemDefinition[] = [
  {
    id: 'small_brass_key',
    name: 'Small Brass Key',
    description: 'An ornate bow key retrieved from the four-digit combination box.',
    compatibleTargets: ['small_cabinet', 'desk_drawers'],
  },
  {
    id: 'symbol_note',
    name: 'Parchment Symbol Note',
    description: 'Aged vellum slip detailing the four-symbol sequence for the bookshelf.',
    compatibleTargets: ['bookshelf'],
  },
  {
    id: 'mechanical_component',
    name: 'Brass Planetary Gear',
    description: 'Precision-machined brass cog required for the concealed wall mechanism.',
    compatibleTargets: ['hidden_compartment'],
  },
  {
    id: 'final_exit_key',
    name: 'Heavy Ward Exit Key',
    description: 'The master key that unlocks the main wooden exit door.',
    compatibleTargets: ['exit_door'],
  },
];

export const FORGOTTEN_ROOM_HINTS: ProgressiveHint[] = [
  {
    id: 'hint_stage_a',
    stageName: 'Stage A — Four-Digit Combination (2741)',
    level1:
      'Hint 1 (Area): Look closely at the four prominent study fixtures around the desk, back wall, and west wall.',
    level2:
      'Hint 2 (Objects): Inspect the Wall Clock [I], Bookshelf [II], Framed Painting [III], and Banker Table Lamp [IV] in Roman numeral order.',
    level3:
      'Hint 3 (Clue Synthesis): Clock hands = 2 (I), Crimson books = 7 (II), Painting columns = 4 (III), Lamp pedestal stamp = 1 (IV) → 2741.',
  },
];
