# LOCKED — Escape Room
## Game Design Document (GDD)
**Version:** 1.0  
**Status:** Approved concept / initial production specification  
**Primary platform:** YouTube Playables (subject to developer access and approval)  
**Secondary platform:** Standalone web browsers

---

## 1. Project Overview

| Field | Specification |
|---|---|
| Game title | LOCKED |
| Subtitle | Escape Room |
| Tagline | Every object hides a clue. Every clue brings you closer to freedom. |
| Genre | 3D escape room / puzzle / mystery |
| Visual style | Realistic 3D |
| Camera | Fixed three-quarter / isometric-style perspective |
| Interaction | Point, click, tap, drag and rotate |
| Difficulty | Progressive: easy to challenging |
| Initial release scope | One complete, polished escape-room level |
| Primary target | YouTube Playables |
| Secondary target | Standalone browser-based game |
| Initial rendering technology | Three.js |
| Application language | TypeScript |
| Build tooling | Vite |
| 3D asset workflow | Blender-compatible; GLB/GLTF delivery |

### 1.1 High-level concept

The player wakes up inside an unfamiliar, abandoned private study room. The exit is locked. The room contains furniture, drawers, books, notes, antique mechanisms and hidden compartments. The player investigates the environment, discovers clues, collects useful objects, solves interconnected puzzles and unlocks the exit.

### 1.2 Design pillars

1. **Observation over guessing:** Every solution must be discoverable through clues available in the room.
2. **Tactile interaction:** Objects should feel satisfying to inspect, manipulate and use.
3. **Readable realism:** Realistic visuals must never make important clues or controls hard to see.
4. **Progressive challenge:** Begin with approachable interactions and build towards multi-step reasoning.
5. **Short-session accessibility:** Players should understand the objective quickly and make meaningful progress in short sessions.
6. **Reliable functionality:** Every visible interactive control must work; no fake buttons or decorative puzzle interactions.

---

## 2. Audience and Player Experience

### 2.1 Intended audience

- Casual puzzle players.
- Escape-room enthusiasts.
- Mystery and investigation fans.
- Players who enjoy logic and object-manipulation challenges.
- Mobile and desktop browser gamers.

### 2.2 Desired player experience

The player should feel curious, observant, clever and rewarded. The room should communicate that it contains secrets without overwhelming the player with instructions or lengthy dialogue.

### 2.3 Session design

- Start gameplay quickly.
- Keep the immediate objective clear: escape the room.
- Allow players to pause and resume.
- Provide optional progressive hints.
- Avoid time pressure in the initial release unless introduced as an explicitly tested optional mode.

---

## 3. Story and Setting

### 3.1 Premise

The player wakes up in a mysterious, abandoned private study room with no explanation of how they arrived. The exit door is locked. Objects throughout the room contain clues and mechanisms that lead towards escape.

### 3.2 Narrative delivery

Use environmental storytelling rather than long cutscenes. Convey mystery through object placement, handwritten notes, worn furniture, locked compartments and subtle audio.

### 3.3 First level

**Level name:** The Forgotten Room

**Objective:** Discover the clues, solve the room's interconnected puzzles, obtain the exit key and leave through the main door.

---

## 4. Core Gameplay Loop

1. Observe the room.
2. Identify suspicious or interactive objects.
3. Select an object to inspect it.
4. Discover clues or hidden mechanisms.
5. Collect useful inventory items.
6. Connect clues to relevant puzzles.
7. Solve puzzles and unlock mechanisms.
8. Use the final key on the exit.
9. View the completion screen and optionally replay.

The game must always provide a reasonable next action through environmental cues, contextual feedback or the hint system.

---

## 5. Camera and Controls

### 5.1 Main camera

- Use a fixed three-quarter / isometric-style camera.
- Keep the room and its important objects visible in the normal gameplay view.
- Do not allow unrestricted free camera rotation.
- Do not implement first-person walking in the initial release.
- Use smooth transitions into and out of object inspection.
- Preserve the normal camera framing when the viewport changes.

### 5.2 Desktop controls

| Input | Action |
|---|---|
| Mouse click | Select or interact with an object |
| Mouse drag | Rotate a supported inspected object |
| UI click | Activate buttons and inventory controls |
| Escape key (optional) | Close inspection or pause, where appropriate |

### 5.3 Mobile controls

| Input | Action |
|---|---|
| Tap | Select or interact with an object |
| Touch drag | Rotate a supported inspected object |
| Tap inventory item | Select an item |
| Tap compatible object | Use selected item |
| Tap UI control | Activate button |

All essential actions must be possible with touch alone. Controls must have comfortable touch targets and must not depend on hover.

### 5.4 Object inspection

When an interactive object is selected:

- Subtly highlight the selected object.
- Transition to a close-up inspection view.
- Show relevant interaction controls or instructions.
- Allow rotation when the object supports it.
- Allow interaction with individual components.
- Provide a clearly visible close/back control.
- Return to the previous room view and camera framing when inspection closes.

Do not force every object into a rotation interaction. Use interactions that make sense for each object.

---

## 6. Environment and Level Layout

### 6.1 Environment

An abandoned private study room with a mysterious, antique atmosphere.

### 6.2 Required environment objects

1. Main wooden exit door.
2. Wooden study desk.
3. Desk drawers.
4. Four-digit combination box.
5. Bookshelf.
6. Antique wall clock.
7. Table lamp.
8. Decorative painting.
9. Small cabinet.
10. Hidden compartment.
11. Collectible keys and clue notes.
12. Mechanical puzzle components.

### 6.3 Suggested room composition

- Back wall: bookshelf and wall clock.
- Side wall: decorative painting and main exit door.
- Front/side area: study desk and small cabinet.
- Center: enough clear space to preserve a readable camera view.

This is a gameplay layout guide, not a rigid architectural blueprint. The final composition should feel natural and keep interactive objects accessible.

### 6.4 Art direction

Use realistic 3D materials and believable scale.

**Materials**
- Aged dark walnut wood.
- Antique brass and worn metal.
- Muted beige plaster.
- Charcoal and dark green accents.
- Dusty paper and aged book covers.
- Glass and ceramic details.

**Lighting**
- Warm desk-lamp illumination.
- Soft ambient illumination.
- Controlled shadows.
- Subtle highlights on interactive objects.
- Avoid excessively dark corners that hide clues.
- Use performance-conscious lighting and shadows on mobile.

**Visual priorities**
1. Important clues must be readable.
2. Interactive objects must be recognizable.
3. Materials should communicate their physical properties.
4. Atmospheric effects must not harm clarity or performance.

---

## 7. Puzzle Progression

The first level contains four connected puzzle stages. Puzzle logic and clue placement must be consistent and testable.

### 7.1 Stage A — Four-digit combination

**Object:** Antique four-digit combination box on or inside the study desk.

**Mechanic:**
- Four independently adjustable number wheels.
- Player rotates or taps each wheel to select a digit.
- Player confirms the combination.
- Correct input unlocks and opens the box.
- Incorrect input gives clear, non-punitive feedback.

**Initial solution:** `2741`

**Reward:**
- Small brass key.
- Symbol note used in the bookshelf puzzle.

**Clue design requirement:** The four digits must be discoverable from environmental clues. Before implementation, define the exact location and interpretation of each digit. Do not rely on unexplained numbers or random guessing.

### 7.2 Stage B — Bookshelf symbol sequence

**Object:** Bookshelf with a concealed mechanism.

**Mechanic:**
- The player inspects the symbol note from the combination box.
- Four symbols must be arranged in the correct sequence.
- Support selecting or dragging symbols.
- Show the current sequence.
- Allow confirmation and provide clear feedback.
- Correct sequence triggers a hidden-compartment animation.

**Reward:** Mechanical component.

**Clue design requirement:** The note and any environmental symbols must clearly establish the intended order. Define the exact symbols and sequence before implementation.

### 7.3 Stage C — Mechanical alignment

**Object:** Antique brass mechanism in the hidden compartment.

**Mechanic:**
- The player inserts the mechanical component.
- The player rotates supported mechanism parts.
- Parts must align into a defined target configuration.
- Use clear visual feedback for alignment.
- Validate completion through deterministic puzzle logic.
- Correct alignment triggers the mechanism and reveals the final exit key.

**Reward:** Final exit key.

**Clue design requirement:** The target alignment must be discoverable from an in-room clue. Do not use arbitrary rotation counts without a clue.

### 7.4 Stage D — Exit door

**Object:** Main wooden exit door.

**Mechanic:**
- The player selects the final exit key in inventory.
- The player uses it on the compatible door lock.
- Play a key insertion and lock-opening animation.
- Animate the door opening.
- Trigger the victory sequence.

**Completion condition:** The player has solved all required puzzles and opened the exit door.

---

## 8. Puzzle and Interaction Rules

- Every puzzle must have a deterministic solution.
- All necessary clues must be available in the room.
- Do not require information the player could not reasonably discover.
- Give clear feedback for valid and invalid actions.
- Prevent duplicate collection of unique items.
- Prevent puzzle states from becoming irrecoverably stuck.
- Ensure puzzle completion is recorded only once.
- Support closing and reopening inspections without losing puzzle state.
- Provide a reset or recovery path for accidental interactions where appropriate.
- Keep puzzle definitions separate from rendering code.

### 8.1 Required puzzle validation

For each puzzle, test:
- Correct solution.
- Incorrect solution.
- Partial interaction.
- Repeated interaction.
- Closing inspection mid-puzzle.
- Returning to a previously completed puzzle.
- Reloading or resuming after partial progress.

---

## 9. Inventory System

### 9.1 Initial inventory items

- Small brass key.
- Paper clue / symbol note.
- Mechanical component.
- Final exit key.

### 9.2 Requirements

- Display collected objects in an inventory bar.
- Allow item selection and deselection.
- Clearly indicate the selected item.
- Allow selected items to be used on compatible objects.
- Provide useful feedback for incompatible uses.
- Prevent invalid item usage from breaking gameplay.
- Preserve inventory state in saved progress.

The inventory must be functional, not merely decorative.

---

## 10. Hint System

Implement three progressive hint levels for each puzzle.

| Hint level | Behaviour |
|---|---|
| Hint 1 | Direct attention towards the relevant room area |
| Hint 2 | Suggest which object or clue to investigate |
| Hint 3 | Provide a strong clue about the puzzle's solution |

Hints should guide rather than immediately reveal the full answer. Track hint usage for the completion summary.

The hint system must not reveal a clue that the player has not yet had a reasonable opportunity to discover, unless the hint is intentionally designed to do so.

---

## 11. User Interface and UX

### 11.1 Main menu

- LOCKED logo and subtitle.
- Play button.
- Continue button when saved progress exists.
- Settings.
- Sound controls.

### 11.2 Gameplay HUD

- Top-left: level title and progress indicator.
- Top-right: pause and settings.
- Bottom: inventory bar.
- Bottom-right: hint button.
- Main area: 3D room and interactive objects.
- Inspection view: close/back control and contextual instructions.

### 11.3 Pause menu

- Resume.
- Restart level, with confirmation.
- Sound settings.
- Return to main menu, with appropriate save handling.

### 11.4 Victory screen

Display:
- Escape completed.
- Completion time.
- Number of hints used.
- Puzzle completion summary.
- Replay button.

### 11.5 UX requirements

- Keep the interface visually consistent with the environment.
- Avoid covering important clues or interactive objects.
- Use readable typography and sufficient contrast.
- Provide clear hover, pressed, selected and disabled states.
- Provide touch-friendly controls.
- Do not make essential information available only through hover.
- Include appropriate loading and error states.

---

## 12. Audio Design

### 12.1 Audio elements

- Subtle mystery-themed ambient music.
- Object selection sound.
- Drawer opening sound.
- Key pickup sound.
- Combination-wheel and lock sounds.
- Correct puzzle sound.
- Incorrect answer sound.
- Hidden compartment sound.
- Mechanical alignment sound.
- Door unlocking and opening sounds.
- Victory sound.

### 12.2 Audio requirements

- Provide mute and volume controls.
- Respect host-platform audio state.
- Do not force unmuted playback before a valid user interaction.
- Avoid excessively loud or repetitive effects.
- Ensure audio failures do not prevent gameplay.

---

## 13. Game State and Save System

### 13.1 Data to preserve

- Save schema version.
- Current level.
- Completed puzzle states.
- Inventory items.
- Discovered clues.
- Hint count.
- Completion state.
- Completion time or best time, where applicable.

### 13.2 Requirements

- Use a centralized game-state manager.
- Use a versioned save-data structure.
- Validate save data before loading.
- Handle missing, malformed or outdated save data safely.
- Save progress at meaningful checkpoints.
- Avoid saving unnecessarily large data.

### 13.3 Platform strategy

**Standalone development:** Use a local development save adapter.

**YouTube Playables:** Use the official supported cloud-save functionality through a dedicated platform adapter.

Do not assume localStorage is a replacement for YouTube cloud saves. Do not claim cloud saving works until it has been tested in the appropriate platform environment.

---

## 14. Technical Architecture

### 14.1 Technology

- React + TypeScript for the application shell and UI.
- Three.js for 3D rendering.
- Vite for development and production builds.
- GLB/GLTF for 3D assets.
- Blender-compatible asset creation workflow.
- CSS for responsive UI.
- Web Audio API or a suitable audio library.

The initial implementation may use procedural geometry for the room and objects. Replace or improve assets incrementally without changing the gameplay specification.

### 14.2 Suggested modules

| Module | Responsibility |
|---|---|
| GameManager | Overall game lifecycle and state |
| SceneManager | Three.js scene setup and scene objects |
| CameraManager | Fixed camera and inspection transitions |
| InputManager | Mouse and touch input |
| InteractionManager | Raycasting and object selection |
| InspectionManager | Close-up object inspection |
| InventoryManager | Item collection and usage |
| PuzzleManager | Puzzle registration and validation |
| HintManager | Progressive hints |
| AudioManager | Music and sound effects |
| SaveManager | Save-data management |
| UIManager | Menus and gameplay UI |
| YouTubePlayablesAdapter | Platform-specific integration |

### 14.3 Architecture principles

- Keep rendering separate from game logic.
- Keep puzzle definitions data-driven.
- Use reusable interactive-object and puzzle components.
- Use TypeScript interfaces and types.
- Avoid one enormous React component.
- Avoid unnecessary dependencies.
- Dispose of Three.js resources correctly.
- Prevent memory leaks.
- Avoid unnecessary React re-renders of the 3D scene.

---

## 15. YouTube Playables Compatibility

YouTube Playables is the primary publishing target, subject to developer access, platform requirements and approval.

Prepare the game for the official SDK.

Requirements:
- Load and use the official SDK according to current documentation.
- Implement readiness notifications.
- Handle platform pause and resume.
- Respect platform audio state.
- Implement supported cloud-save functionality.
- Handle viewport and resize changes.
- Support mouse and touch.
- Use only the platform-supported advertising mechanisms.
- Do not add unauthorized third-party advertising SDKs or external payment flows.
- Keep the standalone development build functional when the platform SDK is unavailable.

Create a dedicated `YouTubePlayablesAdapter`.

Do not invent SDK method names, signatures or capabilities. Verify every integration against current official documentation.

If SDK access is unavailable, use a clearly identified development mock adapter. Never represent mock behaviour as a completed real integration.

---

## 16. Performance and Build Requirements

Prioritize mobile performance and stable gameplay.

### 16.1 Optimization practices

- Optimize GLB models.
- Compress textures where appropriate.
- Reuse geometry and materials.
- Use instancing for repeated objects where beneficial.
- Limit expensive real-time lighting and shadows.
- Load nonessential assets only when needed.
- Dispose of unused GPU resources.
- Avoid unnecessary post-processing.
- Avoid memory leaks.
- Profile actual performance on representative devices.

### 16.2 YouTube platform constraints

Treat the current official YouTube Playables documentation as authoritative. Verify limits before submission.

Design targets:
- Initial bundle: aim below 15 MiB.
- Total submission bundle: remain within the current 250 MiB limit.
- Individual files: respect the current 30 MiB limit.
- Save data: remain within the current 3 MiB limit.
- Aim for a fast initial loading experience and interaction within approximately five seconds where practical.

These are targets and documented constraints to verify, not assumed test results.

### 16.3 Responsive behaviour

- Support desktop and mobile viewports.
- Adapt the camera framing to different aspect ratios.
- Keep important room objects visible.
- Preserve game and puzzle state during resize.
- Do not lock device orientation.
- Ensure UI controls remain accessible.

---

## 17. Development Milestones

### Milestone 1 — Project Foundation
- Create React, TypeScript and Vite architecture.
- Configure Three.js.
- Create the renderer and scene.
- Build the initial procedural study room.
- Implement the fixed camera.
- Add basic object selection.
- Run and test the application.

### Milestone 2 — Environment
- Improve room geometry and composition.
- Add furniture and interactive objects.
- Add materials and lighting.
- Improve visual quality.
- Optimize rendering.

### Milestone 3 — Interaction
- Object selection and highlighting.
- Inspection mode.
- Drag and rotate supported objects.
- Touch support.
- Interaction feedback.

### Milestone 4 — Gameplay
- Inventory.
- Combination lock.
- Symbol sequence.
- Mechanical alignment.
- Final key and exit door.
- Victory sequence.

### Milestone 5 — Game Systems
- Main menu.
- Pause menu.
- Hint system.
- Audio.
- Save and resume.
- Completion statistics.

### Milestone 6 — YouTube Integration
- Official SDK integration.
- Lifecycle and readiness.
- Audio controls.
- Cloud save.
- Supported advertising integration where eligible.
- Platform test suite.

### Milestone 7 — QA and Release Preparation
- Desktop testing.
- Mobile testing.
- Responsive testing.
- Full-playthrough testing.
- Performance profiling.
- Accessibility review.
- Build validation.
- Submission preparation.

Complete and test each milestone before proceeding. Do not claim a milestone is complete merely because code was generated.

---

## 18. Quality Assurance and Acceptance Criteria

The first release is considered functionally complete only when:

- A player can start a new game.
- The room renders as a real interactive 3D environment.
- The fixed camera behaves correctly.
- Interactive objects can be selected.
- Inspection and return transitions work.
- Supported objects can be rotated.
- Inventory collection and usage work.
- Every puzzle has a discoverable, deterministic solution.
- Correct and incorrect puzzle feedback works.
- The hint system works.
- The exit key unlocks the door.
- The victory screen displays correctly.
- Progress can be saved and resumed through the applicable save adapter.
- Mouse and touch interactions work.
- Resizing does not destroy gameplay state.
- The production build succeeds.
- Runtime errors and major performance issues are resolved.
- YouTube Playables integration is tested in the appropriate environment before claiming compatibility.

---

## 19. Scope Boundaries

### Included in initial release

- One complete study-room level.
- Four connected puzzle stages.
- Inventory.
- Object inspection and manipulation.
- Progressive hints.
- Audio and settings.
- Save and resume.
- Victory and replay.

### Not included in initial release

- Multiple rooms or chapters.
- Multiplayer.
- Online leaderboards.
- User accounts.
- Backend database.
- In-game purchases.
- External advertising networks.
- Procedural level generation.
- First-person walking.
- Unrestricted camera movement.

These features may be considered for future versions, but must not distract from completing the first level.

---

## 20. Final Production Direction

LOCKED must feel like a premium, realistic 3D escape-room experience adapted for short browser-based gameplay sessions.

The most important priorities, in order, are:

1. A visually convincing and readable 3D room.
2. Responsive, satisfying object interactions.
3. Interconnected and logically solvable puzzles.
4. A complete beginning-to-end escape experience.
5. Reliable mobile performance.
6. Correct YouTube Playables integration and publishing preparation.

**Production rule:** Preserve this GDD as the source of truth. If a technical limitation requires a design change, explain the limitation and propose the smallest practical adjustment before changing the specification.

---

**END OF DOCUMENT**  
**LOCKED — Escape Room | GDD v1.0**
