# LOCKED — Escape Room (Phase 1: Foundation & Interactive 3D Study Room)

Establish the foundational 3D architecture, realistic procedural study room ("The Forgotten Room"), fixed three-quarter camera system with smooth close-up inspection transitions, raycast object selection, and low-occlusion game shell for **LOCKED — Escape Room**.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural and gameplay decisions incorporate your confirmed choices from Phase 1 and align strictly with the **LOCKED Game Design Document (v1.0)** and **Master Prompt**.

- **Confirmed Decision 1 — Initial Build Scope**: Deliver **Phase 1 (Project Foundation & Interactive 3D Room Selection)** first, establishing the modular architecture, Three.js PBR renderer, procedural study room with all required interactive furniture and mechanisms, raycast selection, and polished game shell before advancing to subsequent phases.
- **Confirmed Decision 2 — Object Inspection Choreography**: Selecting any interactive object smoothly interpolates the camera from the fixed three-quarter room overview into a dedicated close-up inspection framing for that object, accompanied by a clear Back/Close control (`Esc` or UI button) and contextual inspection readout.
- **Confirmed Decision 3 — Environmental Clue Embedding (`2741`)**: Visually embed the four-digit combination clues (`2-7-4-1`) directly into the 3D procedural study objects so they are observable during close-up inspection:
  - **1st Digit (`2`) — Antique Wall Clock**: Brass hour and minute hands frozen at **2:00** with a subtle Roman numeral `I` marker engraving indicating the first sequence position.
  - **2nd Digit (`7`) — Bookshelf**: A distinct row of **7** crimson-and-gold leather-bound volumes stood upright beside an etched brass index tag `II`.
  - **3rd Digit (`4`) — Decorative Painting**: An antique gilt-framed canvas depicting four architectural pillars and a cornerstone inscribed `III · IV` (`4`).
  - **4th Digit (`1`) — Table Lamp**: A warm banker's brass desk lamp featuring a single glowing filament bulb and a stamped base plate marked `IV · 1`.

---

## 1. Overview & Core Concept

- **What It Does**: Places the player inside **The Forgotten Room**, an atmospheric, abandoned antique study rendered in real-time 3D with physically based materials, warm desk-lamp lighting, and tactile object selection. Players can start the game from an atmospheric live-3D title screen, survey the room from a fixed three-quarter isometric-style perspective, highlight interactive objects via pointer or touch, and smoothly zoom in to inspect each object and its embedded clues.
- **Target Audience / Persona**: Casual puzzle players, escape-room enthusiasts, and mystery fans playing on desktop or mobile browsers (and prepared for YouTube Playables).
- **Key Value**: Delivers a responsive, zero-404 procedural 3D environment where every piece of furniture and puzzle apparatus is built from multi-part composite geometry, establishing a solid, maintainable foundation for Phases 2–7.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Title Screen (Live 3D Backdrop)**:
   - Displays the live 3D study room in the background with a gentle, damped camera breathing motion.
   - Features a bespoke inline `<svg>` **LOCKED — ESCAPE ROOM** title lockup, tagline (*"Every object hides a clue. Every clue brings you closer to freedom."*), a primary **Play** CTA (`Enter` / `Space` or click/tap), audio mute toggle, and a concise single-line control hint (`Click / Tap Inspect · Drag Rotate · Esc Back / Pause`).
2. **Room Overview Mode (Fixed Three-Quarter Camera)**:
   - Dismisses the title overlay and frames the entire study room from an elevated three-quarter corner angle so the **Main Exit Door**, **Wooden Study Desk**, **Desk Drawers**, **Four-Digit Combination Box**, **Bookshelf**, **Antique Wall Clock**, **Table Lamp**, **Decorative Painting**, **Small Cabinet**, and **Hidden Compartment** remain clearly visible and unobstructed.
   - Hovering (desktop) or tapping (mobile) an interactive object applies a subtle warm brass emissive highlight and displays a contextual object label without obscuring the viewport.
3. **Close-Up Object Inspection Mode**:
   - Clicking or tapping a selectable object smoothly damps the camera position and look-at target (`THREE.MathUtils.damp`) to a custom vantage point tailored to that object.
   - Displays an unobtrusive inspection HUD with the object's title, architectural description, clue observation notes, drag-to-rotate support for inspectable tabletop items (such as the combination box), and a prominent **Back to Room** button (`Esc`).
4. **Pause & Settings Modal**:
   - Accessible from the top-right HUD button or `Esc` when in Room Overview. Allows resuming gameplay, toggling Web Audio procedural sound effects/ambience, restarting the room state, or returning to the Title Screen.

### Visual Identity & Theme

- **Aesthetic Direction**: Realistic antique private study room with tactile dark walnut cabinetry, brushed antique brass mechanisms, warm banker's lamp illumination, and clean, low-occlusion perimeter UI.
- **Color Palette & Mood**:
  - `--background`: `#12100E` (Deep aged obsidian walnut shadow)
  - `--surface`: `rgba(24, 20, 17, 0.88)` (Solid dark espresso HUD surface — no `backdrop-filter` over active WebGL canvas to preserve mobile and software WebGL frame rates)
  - `--primary`: `#D4AF37` (Antique tarnished brass accent for active states and primary CTAs)
  - `--secondary`: `#2C4A3E` (Deep library banker's green accent)
  - `--text-primary`: `#F3EDE2` (Warm parchment ivory)
  - `--text-muted`: `#A89F91` (Muted plaster beige)
- **Typography & Hierarchy**:
  - **Display / Titles**: `Cinzel` or `Playfair Display` serif for the **LOCKED** title lockup, level header (*The Forgotten Room*), and inspected object titles.
  - **UI & Instructions**: `Plus Jakarta Sans` for crisp, high-contrast HUD controls, descriptions, and hint prompts.
  - **Numeric Readouts & Combinations**: `JetBrains Mono` with `tabular-nums` for combination wheels, clock numerals, progress counters, and timer readouts.
- **Component Styling & Viewport Budget**:
  - At least **85% of the 3D viewport remains completely unobstructed** at all times.
  - Perimeter HUD uses a minimal top bar (Level Name + Phase/Progress readout on top-left; Audio Mute + Pause on top-right) and a compact bottom dock (Inventory slots + Hint button + collapsible HUD toggle) with `pointer-events: none` on wrapper containers and `pointer-events: auto` strictly on interactive buttons.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Composite Multi-Part Procedural 3D Models with PBR Canvas Textures**:
  - *Chosen Approach*: Construct every required room object as a hierarchical `THREE.Group` of 4–12 distinct geometric sub-parts (e.g., beveled wood frames, lathe-turned brass knobs, extruded mouldings, individual book spines, clock hands, and rotating number wheels) paired with procedural Canvas2D wood grain, plaster, painting canvas, and dial markings (`SRGBColorSpace` + max anisotropy) and `RoomEnvironment` PMREM reflections.
  - *Why*: Guarantees zero external `.glb`/`.png` 404 failures, instantaneous startup (<1s), tiny bundle size well below the 15 MiB YouTube Playables target, and immediate readiness for interactive sub-component manipulation in Phases 2–4.
  - *Alternatives Considered*: Waiting for external Blender GLB files (rejected by Master Prompt Rule 20: *"Use procedural geometry and materials for the first environment. Do not wait for external 3D models"*).
- **Decision 2 — Fixed Three-Quarter Camera with Damped Inspection Targets**:
  - *Chosen Approach*: Maintain a locked three-quarter perspective camera (`FOV 42°`) positioned to frame the two visible back/side walls and floor area, using exponential damping (`THREE.MathUtils.damp`) to glide smoothly between the room overview pose and per-object inspection poses.
  - *Why*: Preserves spatial orientation, prevents motion sickness or clipping behind walls, and works identically with mouse clicks and single-finger mobile taps.
- **Decision 3 — Dedicated YouTube Playables Adapter & Software-WebGL Guard**:
  - *Chosen Approach*: Isolate platform lifecycle (`gameReady`, pause/resume, audio state) in a dedicated `YouTubePlayablesAdapter` with safe feature detection and a clearly labeled standalone development fallback, while using GPU renderer detection (`isSoftwareGl`) to pace frames safely on headless/software WebGL environments without altering scene geometry.
  - *Why*: Ensures smooth verification and strict compliance with Section 15 & Section 16 of the GDD.

---

## 4. Technical Architecture & Data Strategy

### Architecture & Component Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       React Application Shell (App.tsx)                 │
│  ┌───────────────────┐  ┌─────────────────────┐  ┌───────────────────┐  │
│  │ TitleScreenModal  │  │   GameplayHUD       │  │   PauseModal      │  │
│  │ (Live 3D Bg + SVG)│  │ (Top Bar + Bottom   │  │ (Resume, Audio,   │  │
│  └─────────┬─────────┘  │  Inventory/Inspect) │  │  Restart, Title)  │  │
│            │            └──────────┬──────────┘  └─────────┬─────────┘  │
└────────────┼───────────────────────┼───────────────────────┼────────────┘
             │                       ▼                       │
┌────────────┴───────────────────────────────────────────────┴────────────┐
│                     GameManager & Central State Store                   │
│  • Lifecycle Phase: 'title' | 'playing' | 'inspecting' | 'paused'       │
│  • Selected Object ID, Discovered Clues, Inventory Slots, Audio State   │
│  • YouTubePlayablesAdapter (SDK readiness, pause/audio hooks, dev mode) │
└────────────┬───────────────────────┬───────────────────────┬────────────┘
             │                       │                       │
             ▼                       ▼                       ▼
┌────────────────────────┐ ┌────────────────────┐ ┌───────────────────────┐
│     SceneManager       │ │   CameraManager    │ │  InteractionManager   │
│ • WebGLRenderer + PMREM│ │ • Fixed 3/4 Pose   │ │ • Layer-Filtered      │
│ • 3-Point Warm/Cool Rig│ │ • Per-Object Zoom  │ │   Raycaster           │
│ • ProceduralPBR Library│ │   Poses + Damping  │ │ • Hover Emissive Glow │
│ • ForgottenRoomBuilder │ │ • Aspect Resize    │ │ • Click/Tap Selection │
│   (10+ Interactive     │ │   Framing Guard    │ │ • Inspected Object    │
│    Multi-Part Groups)  │ └────────────────────┘ │   Drag-Rotation       │
└────────────────────────┘                        └───────────────────────┘
```

### Data Model & Interactive Object Registry

Each interactive object in **The Forgotten Room** is registered with typed metadata separating game logic from Three.js meshes:

| Object ID | Display Name | Category | Inspection Camera Pose | Embedded Clue / Phase 1 Role |
| :--- | :--- | :--- | :--- | :--- |
| `exit_door` | Main Wooden Exit Door | `mechanism` | Front-left framing brass deadbolt & keyhole | Locked heavy walnut door requiring the Final Exit Key |
| `study_desk` | Antique Study Desk | `furniture` | Elevated close-up of leather blotter & desktop | Houses the Combination Box, Table Lamp, and Drawers |
| `desk_drawers` | Study Desk Drawers | `compartment` | Angled close-up on brass drawer pulls | Interactive top drawer slides open on click/tap |
| `combination_box` | Four-Digit Combination Box | `puzzle` | Macro top-front view of 4 brass number wheels | Supports drag-rotation & displays 4-wheel lock (`2741` target) |
| `bookshelf` | Tall Walnut Bookshelf | `puzzle` | Eye-level framing of central shelf & symbol trim | Displays **7** crimson volumes with brass tag `II` (2nd digit = `7`) |
| `wall_clock` | Antique Pendulum Wall Clock | `clue` | Direct face-on framing of clock dial | Hands frozen at **2:00** with numeral `I` mark (1st digit = `2`) |
| `table_lamp` | Banker's Brass Table Lamp | `clue` | Close-up on green glass shade & stamped base | Warm point light source; base plaque stamped `IV · 1` (4th digit = `1`) |
| `decorative_painting` | Framed Architectural Oil Painting | `clue` | Straight-on framing of canvas & gilt plaque | Depicts 4 classical columns with plaque `III · IV` (3rd digit = `4`) |
| `small_cabinet` | Side Curio Cabinet | `furniture` | Low three-quarter close-up of cabinet doors | Locked lower doors with antique brass keyhole |
| `hidden_compartment` | Concealed Wall Panel | `compartment` | Close-up on recessed wainscoting seam | Secret compartment housing the brass mechanical alignment housing |

### Interactive Component & State Mapping

- **Canvas Lifecycle Isolation**: `ThreeViewport` mounts the WebGL `<canvas>` inside an isolated `useRef` container (`canvasMountRef`). All React state changes (hover tooltips, selected object panel, pause overlay, audio mute) communicate with `GameManager` via refs and subscriptions so the 3D scene never re-initializes or drops frames on UI updates.
- **Raycasting & Input Handling**:
  - `InputManager` normalizes desktop mouse (`pointerdown`, `pointermove`, `pointerup`) and mobile touch gestures, distinguishing a clean tap/click (`< 6px` movement) from an inspection drag gesture.
  - `InteractionManager` raycasts against interactive hitboxes, applying a subtle brass highlight on hover and triggering `CameraManager.transitionToObject(objectId)` + procedural Web Audio click feedback on selection.
  - In Inspection Mode, dragging rotates supported tabletop objects (such as the `combination_box`) smoothly with damping, while clicking **Back to Room** or pressing `Esc` restores the exact fixed three-quarter room camera pose.
