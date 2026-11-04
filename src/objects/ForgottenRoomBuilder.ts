import * as THREE from 'three';
import { ProceduralMaterialLibrary } from '../scene/ProceduralMaterials';

export interface BuiltRoomReferences {
  rootGroup: THREE.Group;
  interactiveGroups: Map<string, THREE.Object3D>;
  raycastMeshes: THREE.Object3D[];
  combinationBoxRotatable: THREE.Group;
  combinationWheelMeshes: THREE.Mesh[];
  slidingTopDrawer: THREE.Group;
  lampPointLight: THREE.PointLight;
}

export class ForgottenRoomBuilder {
  private mats: ProceduralMaterialLibrary;
  private isSoftwareGl: boolean;

  constructor(mats: ProceduralMaterialLibrary, isSoftwareGl: boolean) {
    this.mats = mats;
    this.isSoftwareGl = isSoftwareGl;
  }

  public build(): BuiltRoomReferences {
    const rootGroup = new THREE.Group();
    const interactiveGroups = new Map<string, THREE.Object3D>();
    const raycastMeshes: THREE.Object3D[] = [];

    const registerInteractive = (id: string, group: THREE.Object3D) => {
      group.userData.interactiveId = id;
      interactiveGroups.set(id, group);
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.interactiveId = id;
          child.layers.enable(1);
          raycastMeshes.push(child);
        }
      });
      rootGroup.add(group);
    };

    // 1. Static Room Architectural Shell (Floor, North & West Walls, Wainscoting, Rug)
    this.buildRoomShell(rootGroup);

    // 2. Main Wooden Exit Door (West Wall, front-left z = +1.35)
    const exitDoor = this.buildExitDoor();
    registerInteractive('exit_door', exitDoor);

    // 3. Decorative Architectural Painting (West Wall, back-left z = -0.85) — Clue III (4)
    const painting = this.buildDecorativePainting();
    registerInteractive('decorative_painting', painting);

    // 4. Antique Pendulum Wall Clock (North Wall, x = -1.1) — Clue I (2)
    const wallClock = this.buildWallClock();
    registerInteractive('wall_clock', wallClock);

    // 5. Tall Walnut Bookshelf (North Wall, x = +1.45) — Clue II (7 crimson volumes)
    const bookshelf = this.buildBookshelf();
    registerInteractive('bookshelf', bookshelf);

    // 6. Concealed Wall Panel / Hidden Compartment (North Wall Wainscoting, x = +0.15)
    const hiddenCompartment = this.buildHiddenCompartment();
    registerInteractive('hidden_compartment', hiddenCompartment);

    // 7. Antique Walnut Study Desk (North-West quadrant, x = -1.45, z = -1.85)
    const studyDesk = this.buildStudyDesk();
    registerInteractive('study_desk', studyDesk);

    // 8. Study Desk Drawers (Interactive sliding top drawer + side drawers)
    const { drawersGroup, slidingTopDrawer } = this.buildDeskDrawers();
    registerInteractive('desk_drawers', drawersGroup);

    // 9. Banker's Brass Table Lamp (On Desk left side) — Clue IV (1)
    const { lampGroup, lampPointLight } = this.buildTableLamp();
    registerInteractive('table_lamp', lampGroup);

    // 10. Four-Digit Combination Box (On Desk right-center) — Stage A Puzzle (2741)
    const { boxOuterGroup, boxInnerRotatable, wheelMeshes } = this.buildCombinationBox();
    registerInteractive('combination_box', boxOuterGroup);

    // 11. Side Curio Cabinet (East Area, x = +2.55, z = +1.15)
    const smallCabinet = this.buildSmallCabinet();
    registerInteractive('small_cabinet', smallCabinet);

    return {
      rootGroup,
      interactiveGroups,
      raycastMeshes,
      combinationBoxRotatable: boxInnerRotatable,
      combinationWheelMeshes: wheelMeshes,
      slidingTopDrawer,
      lampPointLight,
    };
  }

  private buildRoomShell(root: THREE.Group): void {
    const shell = new THREE.Group();

    // Parquet Floor (7m x 7m)
    const floorGeo = new THREE.BoxGeometry(7.0, 0.16, 7.0);
    const floorMesh = new THREE.Mesh(floorGeo, this.mats.parquetFloor);
    floorMesh.position.set(0, -0.08, 0);
    floorMesh.receiveShadow = !this.isSoftwareGl;
    shell.add(floorMesh);

    // Persian Study Rug in center
    const rugGeo = new THREE.PlaneGeometry(3.8, 2.9);
    const rugMesh = new THREE.Mesh(rugGeo, this.mats.rugFabric);
    rugMesh.rotation.x = -Math.PI / 2;
    rugMesh.position.set(0.1, 0.012, 0.15);
    rugMesh.receiveShadow = !this.isSoftwareGl;
    shell.add(rugMesh);

    // North Back Wall (z = -3.4)
    const northWall = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 4.2, 0.2),
      this.mats.plasterWall,
    );
    northWall.position.set(0, 2.1, -3.4);
    northWall.receiveShadow = !this.isSoftwareGl;
    shell.add(northWall);

    // West Left Wall (x = -3.4)
    const westWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 4.2, 7.0),
      this.mats.plasterWall,
    );
    westWall.position.set(-3.4, 2.1, 0);
    westWall.receiveShadow = !this.isSoftwareGl;
    shell.add(westWall);

    // Walnut Wainscoting panels on North & West walls (height 1.15m)
    const northWainscot = new THREE.Mesh(
      new THREE.BoxGeometry(6.9, 1.15, 0.06),
      this.mats.darkWalnut,
    );
    northWainscot.position.set(0, 0.575, -3.28);
    northWainscot.receiveShadow = !this.isSoftwareGl;
    shell.add(northWainscot);

    const westWainscot = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.15, 6.9),
      this.mats.darkWalnut,
    );
    westWainscot.position.set(-3.28, 0.575, 0);
    westWainscot.receiveShadow = !this.isSoftwareGl;
    shell.add(westWainscot);

    // Dado rail moulding
    const northDado = new THREE.Mesh(
      new THREE.BoxGeometry(6.92, 0.07, 0.09),
      this.mats.mediumWalnut,
    );
    northDado.position.set(0, 1.16, -3.27);
    shell.add(northDado);

    const westDado = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.07, 6.92),
      this.mats.mediumWalnut,
    );
    westDado.position.set(-3.27, 1.16, 0);
    shell.add(westDado);

    // Crown Cornice Moulding
    const northCornice = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.14, 0.14),
      this.mats.darkWalnut,
    );
    northCornice.position.set(0, 4.12, -3.28);
    shell.add(northCornice);

    const westCornice = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 7.0),
      this.mats.darkWalnut,
    );
    westCornice.position.set(-3.28, 4.12, 0);
    shell.add(westCornice);

    root.add(shell);
  }

  private buildExitDoor(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(-3.26, 0, 1.35);

    // Door architrave frame
    const frameTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.14, 1.38),
      this.mats.darkWalnut,
    );
    frameTop.position.set(0, 2.48, 0);
    group.add(frameTop);

    const frameLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.55, 0.12),
      this.mats.darkWalnut,
    );
    frameLeft.position.set(0, 1.275, -0.63);
    group.add(frameLeft);

    const frameRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.55, 0.12),
      this.mats.darkWalnut,
    );
    frameRight.position.set(0, 1.275, 0.63);
    group.add(frameRight);

    // Main heavy walnut door leaf
    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.4, 1.14),
      this.mats.mediumWalnut,
    );
    doorLeaf.position.set(0.02, 1.2, 0);
    doorLeaf.castShadow = !this.isSoftwareGl;
    group.add(doorLeaf);

    // 4 Recessed Moulding Panels
    const panelOffsets = [
      { y: 1.78, z: -0.26, h: 0.72 },
      { y: 1.78, z: 0.26, h: 0.72 },
      { y: 0.72, z: -0.26, h: 0.82 },
      { y: 0.72, z: 0.26, h: 0.82 },
    ];
    panelOffsets.forEach((p) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, p.h, 0.36),
        this.mats.darkWalnut,
      );
      panel.position.set(0.055, p.y, p.z);
      group.add(panel);
    });

    // Brass Mortise Lock Plate & Lever Handle
    const lockPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.28, 0.08),
      this.mats.antiqueBrass,
    );
    lockPlate.position.set(0.07, 1.12, -0.44);
    group.add(lockPlate);

    const handleSpindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.09, 16),
      this.mats.antiqueBrass,
    );
    handleSpindle.rotation.z = Math.PI / 2;
    handleSpindle.position.set(0.1, 1.16, -0.44);
    group.add(handleSpindle);

    const handleLever = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.03, 0.14),
      this.mats.antiqueBrass,
    );
    handleLever.position.set(0.135, 1.16, -0.39);
    group.add(handleLever);

    // Keyhole cylinder detail
    const keyhole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.03, 12),
      this.mats.agedIron,
    );
    keyhole.rotation.z = Math.PI / 2;
    keyhole.position.set(0.075, 1.04, -0.44);
    group.add(keyhole);

    return group;
  }

  private buildDecorativePainting(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(-3.26, 2.35, -0.85);

    // Outer gilt frame
    const frameOuter = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.12, 1.44),
      this.mats.antiqueBrass,
    );
    frameOuter.castShadow = !this.isSoftwareGl;
    group.add(frameOuter);

    // Dark walnut inner liner
    const frameInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.94, 1.26),
      this.mats.darkWalnut,
    );
    frameInner.position.set(0.01, 0, 0);
    group.add(frameInner);

    // Painted Canvas (4 columns + Clue III)
    const canvasMat = this.mats.createPaintingCanvasMaterial();
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.86),
      canvasMat,
    );
    canvasMesh.rotation.y = Math.PI / 2;
    canvasMesh.position.set(0.056, 0, 0);
    group.add(canvasMesh);

    // Brass Picture Light Bar mounted above frame
    const lightArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.03, 0.04),
      this.mats.antiqueBrass,
    );
    lightArm.position.set(0.1, 0.62, 0);
    group.add(lightArm);

    const lightHood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.56, 16),
      this.mats.antiqueBrass,
    );
    lightHood.rotation.x = Math.PI / 2;
    lightHood.position.set(0.2, 0.61, 0);
    group.add(lightHood);

    return group;
  }

  private buildWallClock(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(-1.1, 2.55, -3.22);

    // Regulator Walnut Case
    const caseBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.28, 0.16),
      this.mats.darkWalnut,
    );
    caseBack.castShadow = !this.isSoftwareGl;
    group.add(caseBack);

    // Crown pediment on clock
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.1, 0.22),
      this.mats.mediumWalnut,
    );
    crown.position.set(0, 0.67, 0.02);
    group.add(crown);

    const baseSkirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.1, 0.2),
      this.mats.mediumWalnut,
    );
    baseSkirt.position.set(0, -0.66, 0.02);
    group.add(baseSkirt);

    // Brass Bezel & Clock Dial (Hands at 2:00 + Clue I)
    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.05, 32),
      this.mats.antiqueBrass,
    );
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, 0.26, 0.09);
    group.add(bezel);

    const dialMat = this.mats.createClockFaceMaterial();
    const dial = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 32),
      dialMat,
    );
    dial.position.set(0, 0.26, 0.118);
    group.add(dial);

    // Lower pendulum chamber & brass pendulum bob
    const pendulumRod = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.42, 0.01),
      this.mats.antiqueBrass,
    );
    pendulumRod.position.set(0, -0.16, 0.06);
    group.add(pendulumRod);

    const pendulumBob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24),
      this.mats.antiqueBrass,
    );
    pendulumBob.rotation.x = Math.PI / 2;
    pendulumBob.position.set(0, -0.36, 0.07);
    group.add(pendulumBob);

    // Glass front window over pendulum
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.48),
      this.mats.clearGlass,
    );
    glassPane.position.set(0, -0.28, 0.095);
    glassPane.renderOrder = 2;
    group.add(glassPane);

    return group;
  }

  private buildBookshelf(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(1.45, 0, -3.02);

    // Outer bookcase carcass
    const backPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 3.3, 0.06),
      this.mats.darkWalnut,
    );
    backPanel.position.set(0, 1.65, -0.22);
    group.add(backPanel);

    const leftSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.3, 0.48),
      this.mats.darkWalnut,
    );
    leftSide.position.set(-0.84, 1.65, 0);
    leftSide.castShadow = !this.isSoftwareGl;
    group.add(leftSide);

    const rightSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.3, 0.48),
      this.mats.darkWalnut,
    );
    rightSide.position.set(0.84, 1.65, 0);
    rightSide.castShadow = !this.isSoftwareGl;
    group.add(rightSide);

    // 5 Horizontal Shelves
    const shelfHeights = [0.18, 0.88, 1.56, 2.24, 2.92, 3.28];
    shelfHeights.forEach((y) => {
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(1.68, 0.05, 0.46),
        this.mats.mediumWalnut,
      );
      shelf.position.set(0, y, 0);
      group.add(shelf);
    });

    // Eye-level Shelf (y = 1.56): 7 Distinct Crimson-and-Gold Volumes (Clue II = 7)
    const crimsonStartX = -0.62;
    for (let i = 0; i < 7; i++) {
      const bookGroup = new THREE.Group();
      const bx = crimsonStartX + i * 0.11;
      const bh = 0.44 + (i % 2) * 0.03;

      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, bh, 0.32),
        this.mats.crimsonBookCloth,
      );
      spine.position.set(bx, 1.585 + bh / 2, 0.02);
      bookGroup.add(spine);

      // Gold foil spine band
      const goldBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.088, 0.035, 0.325),
        this.mats.antiqueBrass,
      );
      goldBand.position.set(bx, 1.585 + bh * 0.72, 0.02);
      bookGroup.add(goldBand);

      group.add(bookGroup);
    }

    // Brass Index Plaque stamped "CLUE II · 7" next to the 7 crimson volumes
    const plaqueMat = this.mats.createBrassPlaqueMaterial('II · VII VOLS');
    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.13),
      plaqueMat,
    );
    plaqueMesh.position.set(0.42, 1.82, 0.18);
    group.add(plaqueMesh);

    const plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.15, 0.04),
      this.mats.antiqueBrass,
    );
    plaqueBacking.position.set(0.42, 1.82, 0.155);
    group.add(plaqueBacking);

    // Other decorative volumes on upper and lower shelves
    const otherShelves = [0.88, 2.24];
    otherShelves.forEach((sy, sIdx) => {
      for (let b = 0; b < 9; b++) {
        const bw = 0.075;
        const bh = 0.36 + ((b + sIdx) % 3) * 0.05;
        const bx = -0.68 + b * 0.14;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, 0.28),
          b % 2 === 0 ? this.mats.darkWalnut : this.mats.hunterLeather,
        );
        book.position.set(bx, sy + 0.025 + bh / 2, 0);
        group.add(book);
      }
    });

    // Brass Symbol Mechanism Trim Bar on shelf 3
    const symbolBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.64, 0.06, 0.03),
      this.mats.antiqueBrass,
    );
    symbolBar.position.set(0, 1.56, 0.235);
    group.add(symbolBar);

    return group;
  }

  private buildHiddenCompartment(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0.15, 0.92, -3.24);

    // Recessed Wainscoting Frame
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.56, 0.05),
      this.mats.mediumWalnut,
    );
    group.add(frame);

    // Inner sliding panel with brass planetary ring
    const innerPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.46, 0.06),
      this.mats.darkWalnut,
    );
    innerPanel.position.set(0, 0, 0.01);
    group.add(innerPanel);

    const brassRing = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.16, 28),
      this.mats.antiqueBrass,
    );
    brassRing.position.set(0, 0, 0.045);
    group.add(brassRing);

    const centerSocket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16),
      this.mats.agedIron,
    );
    centerSocket.rotation.x = Math.PI / 2;
    centerSocket.position.set(0, 0, 0.035);
    group.add(centerSocket);

    return group;
  }

  private buildStudyDesk(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(-1.45, 0, -1.85);

    // Desktop Slab (1.85m wide x 0.95m deep at y = 0.92m)
    const desktop = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 0.07, 0.96),
      this.mats.mediumWalnut,
    );
    desktop.position.set(0, 0.92, 0);
    desktop.castShadow = !this.isSoftwareGl;
    desktop.receiveShadow = !this.isSoftwareGl;
    group.add(desktop);

    // Hunter-Green Leather Writing Blotter
    const blotter = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.015, 0.64),
      this.mats.hunterLeather,
    );
    blotter.position.set(0, 0.96, 0.04);
    blotter.receiveShadow = !this.isSoftwareGl;
    group.add(blotter);

    // 4 Turned Walnut Legs
    const legCoords = [
      [-0.84, -0.4],
      [0.84, -0.4],
      [-0.84, 0.4],
      [0.84, 0.4],
    ];
    legCoords.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.032, 0.89, 16),
        this.mats.darkWalnut,
      );
      leg.position.set(lx, 0.445, lz);
      leg.castShadow = !this.isSoftwareGl;
      group.add(leg);

      // Brass foot ferrule
      const ferrule = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.033, 0.07, 16),
        this.mats.antiqueBrass,
      );
      ferrule.position.set(lx, 0.035, lz);
      group.add(ferrule);
    });

    // Desk Apron Frame
    const backApron = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.18, 0.04),
      this.mats.darkWalnut,
    );
    backApron.position.set(0, 0.8, -0.4);
    group.add(backApron);

    return group;
  }

  private buildDeskDrawers(): {
    drawersGroup: THREE.Group;
    slidingTopDrawer: THREE.Group;
  } {
    const drawersGroup = new THREE.Group();
    drawersGroup.position.set(-1.45, 0, -1.85);

    // Center Sliding Top Drawer
    const slidingTopDrawer = new THREE.Group();
    slidingTopDrawer.position.set(0, 0.8, 0.36);

    const drawerFront = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.14, 0.04),
      this.mats.darkWalnut,
    );
    drawerFront.position.set(0, 0, 0.06);
    slidingTopDrawer.add(drawerFront);

    const drawerTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.1, 0.42),
      this.mats.mediumWalnut,
    );
    drawerTray.position.set(0, -0.01, -0.15);
    slidingTopDrawer.add(drawerTray);

    // Parchment note sheet visible inside drawer when slid open
    const innerNote = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.18),
      this.mats.parchmentPaper,
    );
    innerNote.rotation.x = -Math.PI / 2;
    innerNote.position.set(0, 0.045, -0.08);
    slidingTopDrawer.add(innerNote);

    const brassPull = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.008, 10, 20, Math.PI),
      this.mats.antiqueBrass,
    );
    brassPull.rotation.x = Math.PI;
    brassPull.position.set(0, 0.01, 0.085);
    slidingTopDrawer.add(brassPull);

    drawersGroup.add(slidingTopDrawer);

    // Left and Right Drawer Fronts
    [-0.56, 0.56].forEach((dx) => {
      const sideDrawer = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.14, 0.04),
        this.mats.darkWalnut,
      );
      sideDrawer.position.set(dx, 0.8, 0.42);
      drawersGroup.add(sideDrawer);

      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 14, 14),
        this.mats.antiqueBrass,
      );
      knob.position.set(dx, 0.8, 0.45);
      drawersGroup.add(knob);
    });

    return { drawersGroup, slidingTopDrawer };
  }

  private buildTableLamp(): {
    lampGroup: THREE.Group;
    lampPointLight: THREE.PointLight;
  } {
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-1.95, 0.96, -2.02);

    // Weighted Stepped Brass Base
    const baseBottom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.04, 24),
      this.mats.antiqueBrass,
    );
    baseBottom.position.set(0, 0.02, 0);
    lampGroup.add(baseBottom);

    const baseStep = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.13, 0.04, 24),
      this.mats.antiqueBrass,
    );
    baseStep.position.set(0, 0.06, 0);
    lampGroup.add(baseStep);

    // Engraved Clue IV Plaque on the front of the lamp pedestal (Clue IV = 1)
    const lampPlaqueMat = this.mats.createBrassPlaqueMaterial('IV · LAMP 1');
    const lampPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.065),
      lampPlaqueMat,
    );
    lampPlaque.rotation.x = -0.35;
    lampPlaque.position.set(0, 0.065, 0.135);
    lampGroup.add(lampPlaque);

    // Brass Stem & Yoke
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 0.38, 16),
      this.mats.antiqueBrass,
    );
    stem.position.set(0, 0.25, 0);
    lampGroup.add(stem);

    // Emerald Glass Banker's Shade
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.28, 20, 1, false, 0, Math.PI),
      this.mats.emeraldGlass,
    );
    shade.rotation.z = Math.PI / 2;
    shade.rotation.y = Math.PI / 2;
    shade.position.set(0, 0.42, 0.02);
    lampGroup.add(shade);

    // Warm Glowing Filament Bulb inside shade
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      this.mats.warmFilament,
    );
    bulb.position.set(0, 0.39, 0.03);
    lampGroup.add(bulb);

    // Practical Warm PointLight illuminating the desk & study
    const lampPointLight = new THREE.PointLight(0xffb85c, 2.6, 5.5, 1.6);
    lampPointLight.position.set(0, 0.36, 0.06);
    lampGroup.add(lampPointLight);

    return { lampGroup, lampPointLight };
  }

  private buildCombinationBox(): {
    boxOuterGroup: THREE.Group;
    boxInnerRotatable: THREE.Group;
    wheelMeshes: THREE.Mesh[];
  } {
    const boxOuterGroup = new THREE.Group();
    boxOuterGroup.position.set(-1.18, 1.06, -1.78);

    const boxInnerRotatable = new THREE.Group();
    boxOuterGroup.add(boxInnerRotatable);

    // Main Walnut Lockbox Body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.16, 0.28),
      this.mats.darkWalnut,
    );
    body.castShadow = !this.isSoftwareGl;
    boxInnerRotatable.add(body);

    // Beveled Lid
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(0.43, 0.05, 0.29),
      this.mats.mediumWalnut,
    );
    lid.position.set(0, 0.105, 0);
    boxInnerRotatable.add(lid);

    // Brass Top Inlay Plate engraved "I · II · III · IV"
    const inlayMat = this.mats.createBrassPlaqueMaterial('I · II · III · IV');
    const inlayPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.11),
      inlayMat,
    );
    inlayPlane.rotation.x = -Math.PI / 2;
    inlayPlane.position.set(0, 0.132, -0.02);
    boxInnerRotatable.add(inlayPlane);

    // Brass Lock Escutcheon Plate on top-front
    const dialPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.03, 0.11),
      this.mats.antiqueBrass,
    );
    dialPlate.position.set(0, 0.125, 0.08);
    boxInnerRotatable.add(dialPlate);

    // 4 Independently Rotatable Brass Number Wheels
    const wheelMeshes: THREE.Mesh[] = [];
    const wheelMat = this.mats.createNumberWheelMaterial();
    const wheelOffsets = [-0.105, -0.035, 0.035, 0.105];

    wheelOffsets.forEach((wx, idx) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.038, 0.042, 24),
        wheelMat,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.132, 0.08);
      wheel.userData.wheelIndex = idx;
      boxInnerRotatable.add(wheel);
      wheelMeshes.push(wheel);
    });

    // Front Brass Clasp
    const clasp = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.09, 0.025),
      this.mats.antiqueBrass,
    );
    clasp.position.set(0, 0.05, 0.148);
    boxInnerRotatable.add(clasp);

    return { boxOuterGroup, boxInnerRotatable, wheelMeshes };
  }

  private buildSmallCabinet(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(2.55, 0, 1.15);
    group.rotation.y = -Math.PI / 2;

    // Credenza Body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.92, 0.56),
      this.mats.darkWalnut,
    );
    body.position.set(0, 0.52, 0);
    body.castShadow = !this.isSoftwareGl;
    group.add(body);

    // Top Slab
    const topSlab = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.06, 0.62),
      this.mats.mediumWalnut,
    );
    topSlab.position.set(0, 1.01, 0);
    group.add(topSlab);

    // Double Doors & Brass Keyhole Escutcheon
    [-0.27, 0.27].forEach((dx) => {
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.74, 0.03),
        this.mats.mediumWalnut,
      );
      door.position.set(dx, 0.52, 0.285);
      group.add(door);
    });

    const lockPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.18, 0.02),
      this.mats.antiqueBrass,
    );
    lockPlate.position.set(0, 0.54, 0.305);
    group.add(lockPlate);

    // Decorative Brass Astrolabe Sphere on top of cabinet
    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.11, 0.04, 20),
      this.mats.antiqueBrass,
    );
    standBase.position.set(0, 1.06, 0);
    group.add(standBase);

    const ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.012, 12, 28),
      this.mats.antiqueBrass,
    );
    ringOuter.position.set(0, 1.24, 0);
    group.add(ringOuter);

    const coreGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 20, 20),
      this.mats.hunterLeather,
    );
    coreGlobe.position.set(0, 1.24, 0);
    group.add(coreGlobe);

    return group;
  }
}
