# LOCKED — Escape Room: Victorian Mahogany & Artifact Theme Synchronization Plan

## 1. Goal & Scope
Synchronize both the **2D UI Overlays** and the **3D Study Room Materials & Lighting** with the uploaded Victorian Study & Artifact Collection reference imagery while preserving 100% of existing gameplay logic, puzzle mechanics, camera transitions, and performance safeguards:

- **2D UI Visual Direction**:
  - **Ornate Carved Mahogany Panels**: Deep grained mahogany surfaces (`#24160E` to `#170E09`) with beveled double-brass borders (`#D4AF37` / `#8B6914`) and metallic corner rivets.
  - **Artifact Header Banners**: Section headers (Title Screen, HUD Level Banner, Inspection Header, Pause & Victory Modals) adorned with inline SVG **Brass Gear Emblems** on the left and **Rolled Parchment Scroll Accents** on the right, inspired directly by *The Artifact Collection* reference sheet.
  - **Aged Parchment Cards**: Clue readouts, the Inventory Symbol Note reader, and Progressive Hint cards styled as warm aged parchment sheets (`#E8D8B9` / `#2A1E14` dark-parchment hybrid) with ink-style typography and brass corner clasps.
  - **Tactile Artifact Inventory & Object Dock**: Recessed mahogany slots with brass frames, gear/key iconography, and warm amber/emerald active states.

- **3D Room Lighting & Material Synchronization**:
  - **Rich Mahogany & Aged Walnut Wood**: Deepen the procedural wood grain palettes (`darkWalnut`, `mediumWalnut`, `inlaidFloor`) to match the warm, high-contrast mahogany cabinetry and coffered paneling in the study room photo.
  - **Glowing Emerald Banker's Lamp & Warm Chandelier Ambience**: Enhance the emerald glass banker's shade glow (`#1F8A4C` / `#2ECC71` warm green-gold transmission) and warm amber chandelier/candle fill lighting so the desk and bookshelves feel atmospheric while keeping all 4 clues (`2741`) and puzzle mechanisms crisp and readable.
  - **Ornate Brass & Parchment Desk Props**: Enrich the antique brass patina on the combination lockbox, keys, astrolabe rings, and bookshelf medallions.

---

## 2. Planned File Updates (Zero Breaking Changes)

1. **`/src/index.css`**
   - Add reusable theme variables and utility classes for ornate mahogany surfaces, double-brass borders, corner rivets, parchment panels, and themed scrollbars (no `backdrop-filter` over WebGL).

2. **`/src/ui/OrnateFramePrimitives.tsx` (New UI Presentational Helper)**
   - Create lightweight, reusable SVG and container primitives:
     - `BrassGearEmblem`: Intricate interlocking brass cog SVG ornament.
     - `ParchmentScrollCap`: Rolled parchment scroll SVG accent for banner headers.
     - `CornerRivets`: 4-corner burnished brass rivet accents for mahogany panels.
     - `ArtifactBannerHeader`: Banner header combining the brass gear emblem, mahogany plaque, and scroll accent.

3. **`/src/ui/GameplayHUD.tsx`**
   - Upgrade the Top-Left Level & Progress Banner, Contextual Hover Plaque, Top-Right Action Controls, Progressive Hint / Parchment Note overlays, and the Collapsible Bottom Mahogany Dock (Inspection controls, Horizontal Room-Object Bar, and Inventory Slots) with the ornate mahogany, brass rivet, gear emblem, and parchment styling.

4. **`/src/ui/TitleScreenModal.tsx`, `/src/ui/PauseModal.tsx`, & `/src/ui/VictoryModal.tsx`**
   - Update all three modals with `ArtifactBannerHeader`, corner-riveted mahogany frames, brass gear ornaments, and parchment summary cards.

5. **`/src/scene/ProceduralMaterials.ts` & `/src/scene/SceneManager.ts`**
   - Tune procedural wood and brass textures to match the rich Victorian mahogany and antique brass palette from the reference photos.
   - Balance the warm chandelier overhead light and emerald banker's desk lamp illumination in `SceneManager.ts` for cinematic warmth and high clue legibility.

---

## 3. Verification
- Run `compile_applet` and `lint_applet` to ensure zero TypeScript or build errors.
- Verify that hover isolation, object inspection transitions, all 4 puzzle stages (`2741`, Bookshelf Symbols, Mechanical Rings, Exit Door), audio, hints, and save/resume operate identically.
