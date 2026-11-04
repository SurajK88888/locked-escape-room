import * as THREE from 'three';
import { BookshelfSymbolId } from '../core/types';
import { BOOKSHELF_SYMBOL_DEFINITIONS } from '../levels/forgottenRoomData';
import { ProceduralMaterialLibrary } from '../scene/ProceduralMaterials';

export interface BuiltRoomReferences {
  rootGroup: THREE.Group;
  interactiveGroups: Map<string, THREE.Object3D>;
  raycastMeshes: THREE.Object3D[];
  combinationBoxRotatable: THREE.Group;
  combinationLidPivot: THREE.Group;
  combinationWheelMeshes: THREE.Mesh[];
  wheelReadoutCanvas: HTMLCanvasElement;
  wheelReadoutTexture: THREE.CanvasTexture;
  smallBrassKeyMesh: THREE.Group;
  symbolNoteMesh: THREE.Mesh;
  bookshelfSymbolMeshes: Map<BookshelfSymbolId, THREE.Group>;
  bookshelfStatusCanvas: HTMLCanvasElement;
  bookshelfStatusTexture: THREE.CanvasTexture;
  slidingTopDrawer: THREE.Group;
  cabinetLeftDoorPivot: THREE.Group;
  cabinetRightDoorPivot: THREE.Group;
  hiddenCoverPanel: THREE.Mesh;
  mechanicalGearPickupMesh: THREE.Group;
  insertedGearVisualGroup: THREE.Group;
  mechanicalRingGroups: [THREE.Group, THREE.Group, THREE.Group];
  finalExitKeyMesh: THREE.Group;
  exitDoorPivot: THREE.Group;
  insertedExitKeyGroup: THREE.Group;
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
      const objectMaterialClones = new Map<THREE.Material, THREE.Material>();
      const isolateMaterial = (mat: THREE.Material): THREE.Material => {
        let cloned = objectMaterialClones.get(mat);
        if (!cloned) {
          cloned = mat.clone();
          objectMaterialClones.set(mat, cloned);
        }
        return cloned;
      };

      group.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          if (!mesh.userData.interactiveId) {
            mesh.userData.interactiveId = id;
          }
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map(isolateMaterial);
          } else if (mesh.material) {
            mesh.material = isolateMaterial(mesh.material);
          }
          mesh.layers.enable(1);
          raycastMeshes.push(mesh);
        }
      });
      rootGroup.add(group);
    };

    // 1. Static Room Architectural Shell
    this.buildRoomShell(rootGroup);

    // 2. Main Wooden Exit Door (Stage D)
    const {
      exitDoorGroup,
      exitDoorPivot,
      insertedExitKeyGroup,
    } = this.buildExitDoor();
    registerInteractive('exit_door', exitDoorGroup);

    // 3. Decorative Architectural Painting (Clue III = 4)
    const painting = this.buildDecorativePainting();
    registerInteractive('decorative_painting', painting);

    // 4. Antique Pendulum Wall Clock (Clue I = 2)
    const wallClock = this.buildWallClock();
    registerInteractive('wall_clock', wallClock);

    // 5. Tall Walnut Bookshelf (Clue II = 7 + Stage B 4 Symbol Medallions)
    const {
      bookshelfGroup,
      bookshelfSymbolMeshes,
      bookshelfStatusCanvas,
      bookshelfStatusTexture,
    } = this.buildBookshelf();
    registerInteractive('bookshelf', bookshelfGroup);

    // 6. Concealed Wall Mechanism (Stage C 3-Ring Alignment + Collectible Gear & Exit Key)
    const {
      compartmentGroup,
      hiddenCoverPanel,
      mechanicalGearPickupMesh,
      insertedGearVisualGroup,
      mechanicalRingGroups,
      finalExitKeyMesh,
    } = this.buildHiddenCompartment();
    registerInteractive('hidden_compartment', compartmentGroup);

    // 7. Antique Walnut Study Desk
    const studyDesk = this.buildStudyDesk();
    registerInteractive('study_desk', studyDesk);

    // 8. Study Desk Drawers (Sliding top drawer)
    const { drawersGroup, slidingTopDrawer } = this.buildDeskDrawers();
    registerInteractive('desk_drawers', drawersGroup);

    // 9. Banker's Brass Table Lamp (Clue IV = 1)
    const { lampGroup, lampPointLight } = this.buildTableLamp();
    registerInteractive('table_lamp', lampGroup);

    // 10. Four-Digit Combination Box (Stage A 2741 + Hinged Lid + Readout Window + Collectible Key & Symbol Note)
    const {
      boxOuterGroup,
      boxInnerRotatable,
      combinationLidPivot,
      wheelMeshes,
      wheelReadoutCanvas,
      wheelReadoutTexture,
      smallBrassKeyMesh,
      symbolNoteMesh,
    } = this.buildCombinationBox();
    registerInteractive('combination_box', boxOuterGroup);

    // 11. Side Curio Cabinet (Unlocked with Small Brass Key -> Stage C Alignment Schematic)
    const {
      cabinetGroup,
      cabinetLeftDoorPivot,
      cabinetRightDoorPivot,
    } = this.buildSmallCabinet();
    registerInteractive('small_cabinet', cabinetGroup);

    return {
      rootGroup,
      interactiveGroups,
      raycastMeshes,
      combinationBoxRotatable: boxInnerRotatable,
      combinationLidPivot,
      combinationWheelMeshes: wheelMeshes,
      wheelReadoutCanvas,
      wheelReadoutTexture,
      smallBrassKeyMesh,
      symbolNoteMesh,
      bookshelfSymbolMeshes,
      bookshelfStatusCanvas,
      bookshelfStatusTexture,
      slidingTopDrawer,
      cabinetLeftDoorPivot,
      cabinetRightDoorPivot,
      hiddenCoverPanel,
      mechanicalGearPickupMesh,
      insertedGearVisualGroup,
      mechanicalRingGroups,
      finalExitKeyMesh,
      exitDoorPivot,
      insertedExitKeyGroup,
      lampPointLight,
    };
  }

  private buildRoomShell(root: THREE.Group): void {
    const shell = new THREE.Group();

    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.16, 7.0),
      this.mats.parquetFloor,
    );
    floorMesh.position.set(0, -0.08, 0);
    floorMesh.receiveShadow = !this.isSoftwareGl;
    shell.add(floorMesh);

    const rugMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.9),
      this.mats.rugFabric,
    );
    rugMesh.rotation.x = -Math.PI / 2;
    rugMesh.position.set(0.1, 0.012, 0.15);
    rugMesh.receiveShadow = !this.isSoftwareGl;
    shell.add(rugMesh);

    const northWall = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 4.2, 0.2),
      this.mats.plasterWall,
    );
    northWall.position.set(0, 2.1, -3.4);
    northWall.receiveShadow = !this.isSoftwareGl;
    shell.add(northWall);

    const westWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 4.2, 7.0),
      this.mats.plasterWall,
    );
    westWall.position.set(-3.4, 2.1, 0);
    westWall.receiveShadow = !this.isSoftwareGl;
    shell.add(westWall);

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

  private createKeyModel(scale = 1, bright = false): THREE.Group {
    const keyGroup = new THREE.Group();
    const mat = bright ? this.mats.brightGoldBrass : this.mats.antiqueBrass;

    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.028 * scale, 0.006 * scale, 10, 20),
      mat,
    );
    bow.rotation.x = Math.PI / 2;
    bow.position.set(-0.045 * scale, 0, 0);
    keyGroup.add(bow);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.005 * scale,
        0.005 * scale,
        0.075 * scale,
        12,
      ),
      mat,
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.01 * scale, 0, 0);
    keyGroup.add(shaft);

    const bit = new THREE.Mesh(
      new THREE.BoxGeometry(0.018 * scale, 0.006 * scale, 0.022 * scale),
      mat,
    );
    bit.position.set(0.032 * scale, 0, 0.012 * scale);
    keyGroup.add(bit);

    return keyGroup;
  }

  private buildExitDoor(): {
    exitDoorGroup: THREE.Group;
    exitDoorPivot: THREE.Group;
    insertedExitKeyGroup: THREE.Group;
  } {
    const exitDoorGroup = new THREE.Group();
    exitDoorGroup.position.set(-3.26, 0, 1.35);

    const frameTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.14, 1.38),
      this.mats.darkWalnut,
    );
    frameTop.position.set(0, 2.48, 0);
    exitDoorGroup.add(frameTop);

    const frameLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.55, 0.12),
      this.mats.darkWalnut,
    );
    frameLeft.position.set(0, 1.275, -0.63);
    exitDoorGroup.add(frameLeft);

    const frameRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.55, 0.12),
      this.mats.darkWalnut,
    );
    frameRight.position.set(0, 1.275, 0.63);
    exitDoorGroup.add(frameRight);

    const portalGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 2.38),
      this.mats.warmFilament,
    );
    portalGlow.rotation.y = Math.PI / 2;
    portalGlow.position.set(-0.02, 1.2, 0);
    exitDoorGroup.add(portalGlow);

    const exitDoorPivot = new THREE.Group();
    exitDoorPivot.position.set(0.02, 0, 0.57);
    exitDoorGroup.add(exitDoorPivot);

    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.4, 1.14),
      this.mats.mediumWalnut,
    );
    doorLeaf.position.set(0, 1.2, -0.57);
    doorLeaf.castShadow = !this.isSoftwareGl;
    exitDoorPivot.add(doorLeaf);

    const panelOffsets = [
      { y: 1.78, z: -0.83, h: 0.72 },
      { y: 1.78, z: -0.31, h: 0.72 },
      { y: 0.72, z: -0.83, h: 0.82 },
      { y: 0.72, z: -0.31, h: 0.82 },
    ];
    panelOffsets.forEach((p) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, p.h, 0.36),
        this.mats.darkWalnut,
      );
      panel.position.set(0.035, p.y, p.z);
      exitDoorPivot.add(panel);
    });

    const lockPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.28, 0.08),
      this.mats.antiqueBrass,
    );
    lockPlate.position.set(0.05, 1.12, -1.01);
    exitDoorPivot.add(lockPlate);

    const handleSpindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.09, 16),
      this.mats.antiqueBrass,
    );
    handleSpindle.rotation.z = Math.PI / 2;
    handleSpindle.position.set(0.08, 1.16, -1.01);
    exitDoorPivot.add(handleSpindle);

    const handleLever = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.03, 0.14),
      this.mats.antiqueBrass,
    );
    handleLever.position.set(0.115, 1.16, -0.96);
    exitDoorPivot.add(handleLever);

    const keyhole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.03, 12),
      this.mats.agedIron,
    );
    keyhole.rotation.z = Math.PI / 2;
    keyhole.position.set(0.055, 1.04, -1.01);
    exitDoorPivot.add(keyhole);

    const insertedExitKeyGroup = this.createKeyModel(1.3, true);
    insertedExitKeyGroup.position.set(0.11, 1.04, -1.01);
    insertedExitKeyGroup.rotation.y = Math.PI;
    insertedExitKeyGroup.visible = false;
    exitDoorPivot.add(insertedExitKeyGroup);

    return { exitDoorGroup, exitDoorPivot, insertedExitKeyGroup };
  }

  private buildDecorativePainting(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(-3.26, 2.35, -0.85);

    const frameOuter = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.12, 1.44),
      this.mats.antiqueBrass,
    );
    frameOuter.castShadow = !this.isSoftwareGl;
    group.add(frameOuter);

    const frameInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.085, 0.94, 1.26),
      this.mats.darkWalnut,
    );
    frameInner.position.set(0.01, 0, 0);
    group.add(frameInner);

    const canvasMat = this.mats.createPaintingCanvasMaterial();
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.86),
      canvasMat,
    );
    canvasMesh.rotation.y = Math.PI / 2;
    canvasMesh.position.set(0.056, 0, 0);
    group.add(canvasMesh);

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

    const caseBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.28, 0.16),
      this.mats.darkWalnut,
    );
    caseBack.castShadow = !this.isSoftwareGl;
    group.add(caseBack);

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

    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.05, 32),
      this.mats.antiqueBrass,
    );
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, 0.26, 0.09);
    group.add(bezel);

    const dialMat = this.mats.createClockFaceMaterial();
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), dialMat);
    dial.position.set(0, 0.26, 0.118);
    group.add(dial);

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

    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.48),
      this.mats.clearGlass,
    );
    glassPane.position.set(0, -0.28, 0.095);
    glassPane.renderOrder = 2;
    group.add(glassPane);

    return group;
  }

  private buildBookshelf(): {
    bookshelfGroup: THREE.Group;
    bookshelfSymbolMeshes: Map<BookshelfSymbolId, THREE.Group>;
    bookshelfStatusCanvas: HTMLCanvasElement;
    bookshelfStatusTexture: THREE.CanvasTexture;
  } {
    const group = new THREE.Group();
    group.position.set(1.45, 0, -3.02);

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

    const shelfHeights = [0.18, 0.88, 1.56, 2.24, 2.92, 3.28];
    shelfHeights.forEach((y) => {
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(1.68, 0.05, 0.46),
        this.mats.mediumWalnut,
      );
      shelf.position.set(0, y, 0);
      group.add(shelf);
    });

    // 7 Crimson Collector Volumes (Clue II = 7)
    const crimsonStartX = -0.62;
    for (let i = 0; i < 7; i++) {
      const bx = crimsonStartX + i * 0.11;
      const bh = 0.44 + (i % 2) * 0.03;

      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, bh, 0.32),
        this.mats.crimsonBookCloth,
      );
      spine.position.set(bx, 1.585 + bh / 2, 0.02);
      group.add(spine);

      const goldBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.088, 0.035, 0.325),
        this.mats.antiqueBrass,
      );
      goldBand.position.set(bx, 1.585 + bh * 0.72, 0.02);
      group.add(goldBand);
    }

    const plaqueMat = this.mats.createBrassPlaqueMaterial('CLUE II = 7 BOOKS');
    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.14),
      plaqueMat,
    );
    plaqueMesh.position.set(0.44, 1.82, 0.19);
    group.add(plaqueMesh);

    const plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.16, 0.04),
      this.mats.antiqueBrass,
    );
    plaqueBacking.position.set(0.44, 1.82, 0.165);
    group.add(plaqueBacking);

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

    // Live 3D Sequence Status Bar above the 4 Symbol Medallions
    const {
      canvas: bookshelfStatusCanvas,
      texture: bookshelfStatusTexture,
      material: bookshelfStatusMat,
    } = this.mats.createBookshelfStatusCanvas();
    this.mats.drawBookshelfStatusCanvas(
      bookshelfStatusCanvas,
      bookshelfStatusTexture,
      [],
      false,
    );

    const statusBarPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.24),
      bookshelfStatusMat,
    );
    statusBarPlane.position.set(0, 2.12, 0.24);
    group.add(statusBarPlane);

    // Stage B Mechanism Trim Bar + 4 Upright Front-Facing Brass Symbol Medallions
    const symbolBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.64, 0.18, 0.04),
      this.mats.darkWalnut,
    );
    symbolBar.position.set(0, 1.5, 0.235);
    group.add(symbolBar);

    const bookshelfSymbolMeshes = new Map<BookshelfSymbolId, THREE.Group>();
    const displayOrder: BookshelfSymbolId[] = ['hourglass', 'sun', 'key', 'moon'];
    const xOffsets = [-0.48, -0.16, 0.16, 0.48];

    displayOrder.forEach((symId, idx) => {
      const def = BOOKSHELF_SYMBOL_DEFINITIONS.find((d) => d.id === symId)!;
      const medGroup = new THREE.Group();
      medGroup.position.set(xOffsets[idx], 1.5, 0.26);

      // Brass rim cylinder
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.082, 0.082, 0.024, 28),
        this.mats.antiqueBrass,
      );
      rim.rotation.x = Math.PI / 2;
      rim.userData.bookshelfSymbol = symId;
      medGroup.add(rim);

      // Upright front-facing symbol face (CircleGeometry faces +Z with upright UVs)
      const faceMat = this.mats.createSymbolMedallionMaterial(symId, def.glyph);
      const faceDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.075, 28),
        faceMat,
      );
      faceDisc.position.set(0, 0, 0.014);
      faceDisc.userData.bookshelfSymbol = symId;
      medGroup.add(faceDisc);

      group.add(medGroup);
      bookshelfSymbolMeshes.set(symId, medGroup);
    });

    return {
      bookshelfGroup: group,
      bookshelfSymbolMeshes,
      bookshelfStatusCanvas,
      bookshelfStatusTexture,
    };
  }

  private buildHiddenCompartment(): {
    compartmentGroup: THREE.Group;
    hiddenCoverPanel: THREE.Mesh;
    mechanicalGearPickupMesh: THREE.Group;
    insertedGearVisualGroup: THREE.Group;
    mechanicalRingGroups: [THREE.Group, THREE.Group, THREE.Group];
    finalExitKeyMesh: THREE.Group;
  } {
    const group = new THREE.Group();
    group.position.set(0.15, 0.94, -3.24);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.62, 0.08),
      this.mats.darkWalnut,
    );
    group.add(frame);

    const backPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.52, 0.02),
      this.mats.agedIron,
    );
    backPlate.position.set(0, 0, 0.02);
    group.add(backPlate);

    const markNorth = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.04, 0.02),
      this.mats.brightGoldBrass,
    );
    markNorth.position.set(0, 0.23, 0.04);
    group.add(markNorth);

    const markEast = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.022, 0.02),
      this.mats.brightGoldBrass,
    );
    markEast.position.set(0.23, 0, 0.04);
    group.add(markEast);

    const markSouth = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.04, 0.02),
      this.mats.brightGoldBrass,
    );
    markSouth.position.set(0, -0.23, 0.04);
    group.add(markSouth);

    const createAstrolabeRing = (
      innerR: number,
      outerR: number,
      ringIndex: number,
    ): THREE.Group => {
      const ringGroup = new THREE.Group();
      ringGroup.position.set(0, 0, 0.042 + ringIndex * 0.008);

      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(innerR, outerR, 32),
        this.mats.antiqueBrass,
      );
      ringMesh.userData.mechanicalRingIndex = ringIndex;
      ringGroup.add(ringMesh);

      const pointer = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, (outerR - innerR) * 1.35, 0.02),
        this.mats.brightGoldBrass,
      );
      pointer.position.set(0, (innerR + outerR) / 2, 0.008);
      pointer.userData.mechanicalRingIndex = ringIndex;
      ringGroup.add(pointer);

      return ringGroup;
    };

    const outerRing = createAstrolabeRing(0.155, 0.205, 0);
    const middleRing = createAstrolabeRing(0.1, 0.145, 1);
    const innerRing = createAstrolabeRing(0.045, 0.09, 2);

    group.add(outerRing);
    group.add(middleRing);
    group.add(innerRing);

    const insertedGearVisualGroup = new THREE.Group();
    insertedGearVisualGroup.position.set(0, 0, 0.055);
    const hubGear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.025, 16),
      this.mats.brightGoldBrass,
    );
    hubGear.rotation.x = Math.PI / 2;
    insertedGearVisualGroup.add(hubGear);
    insertedGearVisualGroup.visible = false;
    group.add(insertedGearVisualGroup);

    const mechanicalGearPickupMesh = new THREE.Group();
    mechanicalGearPickupMesh.position.set(-0.16, -0.18, 0.06);
    const gearDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.022, 18),
      this.mats.brightGoldBrass,
    );
    gearDisk.rotation.x = Math.PI / 2;
    gearDisk.userData.collectibleItemId = 'mechanical_component';
    mechanicalGearPickupMesh.add(gearDisk);
    group.add(mechanicalGearPickupMesh);

    const finalExitKeyMesh = this.createKeyModel(1.2, true);
    finalExitKeyMesh.rotation.x = Math.PI / 2;
    finalExitKeyMesh.position.set(0.12, -0.18, 0.065);
    finalExitKeyMesh.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.userData.collectibleItemId = 'final_exit_key';
      }
    });
    finalExitKeyMesh.visible = false;
    group.add(finalExitKeyMesh);

    const hiddenCoverPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.54, 0.03),
      this.mats.mediumWalnut,
    );
    hiddenCoverPanel.position.set(0, 0, 0.075);
    group.add(hiddenCoverPanel);

    return {
      compartmentGroup: group,
      hiddenCoverPanel,
      mechanicalGearPickupMesh,
      insertedGearVisualGroup,
      mechanicalRingGroups: [outerRing, middleRing, innerRing],
      finalExitKeyMesh,
    };
  }

  private buildStudyDesk(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(-1.45, 0, -1.85);

    const desktop = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 0.07, 0.96),
      this.mats.mediumWalnut,
    );
    desktop.position.set(0, 0.92, 0);
    desktop.castShadow = !this.isSoftwareGl;
    desktop.receiveShadow = !this.isSoftwareGl;
    group.add(desktop);

    const blotter = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.015, 0.64),
      this.mats.hunterLeather,
    );
    blotter.position.set(0, 0.96, 0.04);
    blotter.receiveShadow = !this.isSoftwareGl;
    group.add(blotter);

    // Scattered aged parchment manuscript sheets & brass magnifying glass on desk blotter
    const sheetOffsets: Array<[number, number, number, number, number]> = [
      [-0.22, 0.969, 0.14, 0.24, 0.18],
      [-0.04, 0.97, 0.18, -0.18, 0.15],
      [-0.32, 0.968, -0.04, 0.12, -0.12],
    ];
    sheetOffsets.forEach(([sx, sy, sz, rotY, wDelta]) => {
      const sheet = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24 + wDelta * 0.2, 0.18),
        this.mats.parchmentPaper,
      );
      sheet.rotation.x = -Math.PI / 2;
      sheet.rotation.z = rotY;
      sheet.position.set(sx, sy, sz);
      group.add(sheet);
    });

    // Brass magnifying glass resting over the parchment sheets
    const magRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.007, 10, 24),
      this.mats.antiqueBrass,
    );
    magRim.rotation.x = Math.PI / 2;
    magRim.position.set(-0.16, 0.976, 0.22);
    group.add(magRim);

    const magLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.052, 20),
      this.mats.clearGlass,
    );
    magLens.rotation.x = -Math.PI / 2;
    magLens.position.set(-0.16, 0.976, 0.22);
    group.add(magLens);

    const magHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.01, 0.11, 10),
      this.mats.darkWalnut,
    );
    magHandle.rotation.z = Math.PI / 2;
    magHandle.rotation.y = -0.45;
    magHandle.position.set(-0.08, 0.976, 0.26);
    group.add(magHandle);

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

      const ferrule = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.033, 0.07, 16),
        this.mats.antiqueBrass,
      );
      ferrule.position.set(lx, 0.035, lz);
      group.add(ferrule);
    });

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

    const innerNote = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.19),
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

    const lampPlaqueMat = this.mats.createBrassPlaqueMaterial('CLUE IV = 1');
    const lampPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.08),
      lampPlaqueMat,
    );
    lampPlaque.rotation.x = -0.35;
    lampPlaque.position.set(0, 0.075, 0.14);
    lampGroup.add(lampPlaque);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 0.38, 16),
      this.mats.antiqueBrass,
    );
    stem.position.set(0, 0.25, 0);
    lampGroup.add(stem);

    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.28, 20, 1, false, 0, Math.PI),
      this.mats.emeraldGlass,
    );
    shade.rotation.z = Math.PI / 2;
    shade.rotation.y = Math.PI / 2;
    shade.position.set(0, 0.42, 0.02);
    lampGroup.add(shade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      this.mats.warmFilament,
    );
    bulb.position.set(0, 0.39, 0.03);
    lampGroup.add(bulb);

    const lampPointLight = new THREE.PointLight(0xffb85c, 2.6, 5.5, 1.6);
    lampPointLight.position.set(0, 0.36, 0.06);
    lampGroup.add(lampPointLight);

    return { lampGroup, lampPointLight };
  }

  private buildCombinationBox(): {
    boxOuterGroup: THREE.Group;
    boxInnerRotatable: THREE.Group;
    combinationLidPivot: THREE.Group;
    wheelMeshes: THREE.Mesh[];
    wheelReadoutCanvas: HTMLCanvasElement;
    wheelReadoutTexture: THREE.CanvasTexture;
    smallBrassKeyMesh: THREE.Group;
    symbolNoteMesh: THREE.Mesh;
  } {
    const boxOuterGroup = new THREE.Group();
    boxOuterGroup.position.set(-1.18, 1.06, -1.78);

    const boxInnerRotatable = new THREE.Group();
    boxOuterGroup.add(boxInnerRotatable);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.14, 0.3),
      this.mats.darkWalnut,
    );
    body.position.set(0, -0.01, 0);
    body.castShadow = !this.isSoftwareGl;
    boxInnerRotatable.add(body);

    const velvetBed = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.26),
      this.mats.hunterLeather,
    );
    velvetBed.rotation.x = -Math.PI / 2;
    velvetBed.position.set(0, 0.062, 0);
    boxInnerRotatable.add(velvetBed);

    const smallBrassKeyMesh = this.createKeyModel(0.95, true);
    smallBrassKeyMesh.position.set(-0.09, 0.072, 0.01);
    smallBrassKeyMesh.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.userData.collectibleItemId = 'small_brass_key';
      }
    });
    boxInnerRotatable.add(smallBrassKeyMesh);

    const symbolNoteMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.008, 0.12),
      this.mats.parchmentPaper,
    );
    symbolNoteMesh.position.set(0.08, 0.068, 0.01);
    symbolNoteMesh.rotation.y = 0.18;
    symbolNoteMesh.userData.collectibleItemId = 'symbol_note';
    boxInnerRotatable.add(symbolNoteMesh);

    const combinationLidPivot = new THREE.Group();
    combinationLidPivot.position.set(0, 0.065, -0.15);
    boxInnerRotatable.add(combinationLidPivot);

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.05, 0.31),
      this.mats.mediumWalnut,
    );
    lid.position.set(0, 0.025, 0.15);
    combinationLidPivot.add(lid);

    // Large, High-Contrast 4-Digit Readout Window right on top of the Box Lid!
    const {
      canvas: wheelReadoutCanvas,
      texture: wheelReadoutTexture,
      material: wheelReadoutMat,
    } = this.mats.createWheelReadoutCanvas();
    this.mats.drawWheelReadoutCanvas(
      wheelReadoutCanvas,
      wheelReadoutTexture,
      [0, 0, 0, 0],
      false,
    );

    const readoutPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.12),
      wheelReadoutMat,
    );
    readoutPlane.rotation.x = -Math.PI / 2;
    readoutPlane.position.set(0, 0.053, 0.09);
    combinationLidPivot.add(readoutPlane);

    const dialPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.03, 0.11),
      this.mats.antiqueBrass,
    );
    dialPlate.position.set(0, 0.045, 0.23);
    combinationLidPivot.add(dialPlate);

    const wheelMeshes: THREE.Mesh[] = [];
    const wheelMat = this.mats.createNumberWheelMaterial();
    const wheelOffsets = [-0.115, -0.038, 0.038, 0.115];

    wheelOffsets.forEach((wx, idx) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.05, 32),
        wheelMat,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.055, 0.23);
      wheel.userData.wheelIndex = idx;
      combinationLidPivot.add(wheel);
      wheelMeshes.push(wheel);
    });

    const clasp = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.09, 0.025),
      this.mats.antiqueBrass,
    );
    clasp.position.set(0, -0.01, 0.308);
    combinationLidPivot.add(clasp);

    return {
      boxOuterGroup,
      boxInnerRotatable,
      combinationLidPivot,
      wheelMeshes,
      wheelReadoutCanvas,
      wheelReadoutTexture,
      smallBrassKeyMesh,
      symbolNoteMesh,
    };
  }

  private buildSmallCabinet(): {
    cabinetGroup: THREE.Group;
    cabinetLeftDoorPivot: THREE.Group;
    cabinetRightDoorPivot: THREE.Group;
  } {
    const group = new THREE.Group();
    group.position.set(2.55, 0, 1.15);
    group.rotation.y = -Math.PI / 2;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.92, 0.52),
      this.mats.darkWalnut,
    );
    body.position.set(0, 0.52, -0.02);
    body.castShadow = !this.isSoftwareGl;
    group.add(body);

    const topSlab = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.06, 0.62),
      this.mats.mediumWalnut,
    );
    topSlab.position.set(0, 1.01, 0);
    group.add(topSlab);

    const blueprintMat = this.mats.createCabinetBlueprintMaterial();
    const blueprintPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.42),
      blueprintMat,
    );
    blueprintPlane.position.set(0, 0.54, 0.245);
    group.add(blueprintPlane);

    const cabinetLeftDoorPivot = new THREE.Group();
    cabinetLeftDoorPivot.position.set(-0.52, 0.52, 0.26);
    const leftDoorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.74, 0.03),
      this.mats.mediumWalnut,
    );
    leftDoorMesh.position.set(0.25, 0, 0);
    cabinetLeftDoorPivot.add(leftDoorMesh);
    group.add(cabinetLeftDoorPivot);

    const cabinetRightDoorPivot = new THREE.Group();
    cabinetRightDoorPivot.position.set(0.52, 0.52, 0.26);
    const rightDoorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.74, 0.03),
      this.mats.mediumWalnut,
    );
    rightDoorMesh.position.set(-0.25, 0, 0);
    cabinetRightDoorPivot.add(rightDoorMesh);

    const lockPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.18, 0.02),
      this.mats.antiqueBrass,
    );
    lockPlate.position.set(-0.46, 0.02, 0.02);
    cabinetRightDoorPivot.add(lockPlate);
    group.add(cabinetRightDoorPivot);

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

    return {
      cabinetGroup: group,
      cabinetLeftDoorPivot,
      cabinetRightDoorPivot,
    };
  }
}
