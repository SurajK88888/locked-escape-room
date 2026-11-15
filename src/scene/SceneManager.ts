import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraManager } from '../camera/CameraManager';
import { BookshelfSymbolId } from '../core/types';
import {
  BuiltRoomReferences,
  ForgottenRoomBuilder,
} from '../objects/ForgottenRoomBuilder';
import { ProceduralMaterialLibrary } from './ProceduralMaterials';

export class SceneManager {
  public readonly scene: THREE.Scene;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly cameraManager: CameraManager;
  public readonly isSoftwareGl: boolean;
  public readonly roomRefs: BuiltRoomReferences;

  private materialLibrary: ProceduralMaterialLibrary;
  private envTexture: THREE.Texture | null = null;
  private clock = new THREE.Clock();
  private frameId = 0;
  private isDisposed = false;

  private targetDrawerZ = 0.36;
  private targetBoxRotY = 0;
  private targetBoxRotX = 0;
  private targetBoxLidAngle = 0;
  private currentWheelDigits: [number, number, number, number] = [0, 0, 0, 0];
  private isCombinationUnlocked = false;
  private targetWheelAngles: [number, number, number, number] = [0, 0, 0, 0];
  private targetCabinetDoorAngle = 0;
  private targetHiddenCoverX = 0;
  private targetMechanicalAnglesRad: [number, number, number] = [
    -THREE.MathUtils.degToRad(135),
    -THREE.MathUtils.degToRad(225),
    -THREE.MathUtils.degToRad(45),
  ];
  private targetExitDoorAngle = 0;
  private activeBookshelfSequence: BookshelfSymbolId[] = [];
  private isBookshelfSolved = false;
  private isExitDoorUnlocked = false;
  private victoryEffectIntensity = 0;
  private victoryElapsedTime = 0;
  private victoryEffectGroup = new THREE.Group();
  private victoryDoorLight: THREE.PointLight | null = null;
  private victoryDustPoints: THREE.Points | null = null;
  private victoryDustMaterial: THREE.PointsMaterial | null = null;
  private victoryDustBasePositions: Float32Array | null = null;
  private victoryDustPhases: Float32Array | null = null;
  private victoryLightRayMaterials: THREE.MeshBasicMaterial[] = [];
  private victoryGeneratedTextures: THREE.Texture[] = [];

  private onFirstFrameRendered?: () => void;
  private hasRenderedFirstFrame = false;

  constructor(container: HTMLElement, onFirstFrameRendered?: () => void) {
    this.onFirstFrameRendered = onFirstFrameRendered;

    this.isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#140C07');
    this.scene.fog = new THREE.FogExp2('#140C07', 0.03);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.58;
    pmremGenerator.dispose();

    this.cameraManager = new CameraManager(width, height);
    this.setupLighting();

    this.materialLibrary = new ProceduralMaterialLibrary(
      this.renderer,
      this.isSoftwareGl,
    );
    const builder = new ForgottenRoomBuilder(
      this.materialLibrary,
      this.isSoftwareGl,
    );
    this.roomRefs = builder.build();
    this.scene.add(this.roomRefs.rootGroup);
    this.setupVictoryDoorwayEffects();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.cameraManager.camera);
    }

    window.addEventListener('resize', this.handleWindowResize);
    this.startLoop();
  }

  private setupLighting(): void {
    const hemiLight = new THREE.HemisphereLight(0xf6df9e, 0x24140a, 0.78);
    hemiLight.position.set(0, 6, 0);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdba0, 1.75);
    keyLight.position.set(4.8, 6.5, 4.5);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    const d = 5.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Warm overhead Victorian chandelier candle glow
    const chandelierLight = new THREE.PointLight(0xffc978, 1.35, 9.5, 1.4);
    chandelierLight.position.set(-0.4, 3.6, -0.6);
    this.scene.add(chandelierLight);

    const fillLight = new THREE.DirectionalLight(0xb8a386, 0.58);
    fillLight.position.set(-2.5, 3.8, 5.2);
    this.scene.add(fillLight);
  }

  public setDrawerOpen(open: boolean): void {
    this.targetDrawerZ = open ? 0.66 : 0.36;
  }

  public setCombinationUnlocked(unlocked: boolean): void {
    this.isCombinationUnlocked = unlocked;
    this.targetBoxLidAngle = unlocked ? -Math.PI * 0.58 : 0;
    this.materialLibrary.drawWheelReadoutCanvas(
      this.roomRefs.wheelReadoutCanvas,
      this.roomRefs.wheelReadoutTexture,
      this.currentWheelDigits,
      this.isCombinationUnlocked,
    );
  }

  public setCabinetUnlocked(unlocked: boolean): void {
    this.targetCabinetDoorAngle = unlocked ? Math.PI * 0.62 : 0;
  }

  public setBookshelfSolved(solved: boolean): void {
    this.isBookshelfSolved = solved;
    this.targetHiddenCoverX = solved ? -0.56 : 0;
    this.materialLibrary.drawBookshelfStatusCanvas(
      this.roomRefs.bookshelfStatusCanvas,
      this.roomRefs.bookshelfStatusTexture,
      this.activeBookshelfSequence,
      this.isBookshelfSolved,
    );
  }

  public setBookshelfSequence(seq: BookshelfSymbolId[]): void {
    this.activeBookshelfSequence = [...seq];
    this.materialLibrary.drawBookshelfStatusCanvas(
      this.roomRefs.bookshelfStatusCanvas,
      this.roomRefs.bookshelfStatusTexture,
      this.activeBookshelfSequence,
      this.isBookshelfSolved,
    );
  }

  public setGearInserted(inserted: boolean): void {
    this.roomRefs.insertedGearVisualGroup.visible = inserted;
  }

  public setMechanicalAngles(anglesDeg: [number, number, number]): void {
    anglesDeg.forEach((deg, idx) => {
      this.targetMechanicalAnglesRad[idx] = -THREE.MathUtils.degToRad(deg);
    });
  }

  public setMechanicalSolved(solved: boolean, collectedFinalKey: boolean): void {
    this.roomRefs.finalExitKeyMesh.visible = solved && !collectedFinalKey;
  }

  public setExitDoorUnlocked(unlocked: boolean): void {
    this.isExitDoorUnlocked = unlocked;
    this.roomRefs.insertedExitKeyGroup.visible = unlocked;
    this.targetExitDoorAngle = unlocked ? -Math.PI * 0.48 : 0;
    if (unlocked) {
      this.victoryEffectGroup.visible = true;
    } else {
      this.victoryEffectIntensity = 0;
      this.victoryEffectGroup.visible = false;
    }
  }

  private setupVictoryDoorwayEffects(): void {
    this.victoryEffectGroup.position.set(-3.2, 0, 1.35);
    this.victoryEffectGroup.visible = false;
    this.scene.add(this.victoryEffectGroup);

    // 1. Warm Golden Doorway Threshold Light
    this.victoryDoorLight = new THREE.PointLight(0xffe7a8, 0, 6.5, 1.35);
    this.victoryDoorLight.position.set(0.35, 1.45, 0);
    this.victoryEffectGroup.add(this.victoryDoorLight);

    // 2. Volumetric Light Shafts (God-rays streaming into the room)
    const rayCanvas = document.createElement('canvas');
    rayCanvas.width = 128;
    rayCanvas.height = 256;
    const rCtx = rayCanvas.getContext('2d');
    if (rCtx) {
      const grad = rCtx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
      grad.addColorStop(0.45, 'rgba(245, 212, 132, 0.24)');
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      rCtx.fillStyle = grad;
      rCtx.fillRect(0, 0, 128, 256);

      // Soft horizontal vignette so beam edges feather smoothly
      rCtx.globalCompositeOperation = 'destination-in';
      const hGrad = rCtx.createLinearGradient(0, 0, 128, 0);
      hGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      hGrad.addColorStop(0.25, 'rgba(0, 0, 0, 1)');
      hGrad.addColorStop(0.75, 'rgba(0, 0, 0, 1)');
      hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      rCtx.fillStyle = hGrad;
      rCtx.fillRect(0, 0, 128, 256);
    }
    const rayTex = new THREE.CanvasTexture(rayCanvas);
    rayTex.colorSpace = THREE.SRGBColorSpace;
    this.victoryGeneratedTextures.push(rayTex);

    const beamConfigs = [
      { y: 1.32, z: -0.18, rotZ: -0.58, rotY: 0.08, width: 0.95, len: 2.85 },
      { y: 1.22, z: 0.06, rotZ: -0.64, rotY: 0.0, width: 1.05, len: 3.1 },
      { y: 1.12, z: 0.24, rotZ: -0.7, rotY: -0.08, width: 0.85, len: 2.65 },
    ];

    beamConfigs.forEach((cfg) => {
      const mat = new THREE.MeshBasicMaterial({
        map: rayTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      this.victoryLightRayMaterials.push(mat);

      const geo = new THREE.PlaneGeometry(cfg.width, cfg.len);
      const beamMesh = new THREE.Mesh(geo, mat);
      beamMesh.position.set(1.05, cfg.y, cfg.z);
      beamMesh.rotation.set(0, Math.PI / 2 + cfg.rotY, cfg.rotZ);
      this.victoryEffectGroup.add(beamMesh);
    });

    // 3. Floating Golden Dust Motes inside the Light Shafts
    const moteCanvas = document.createElement('canvas');
    moteCanvas.width = 64;
    moteCanvas.height = 64;
    const mCtx = moteCanvas.getContext('2d');
    if (mCtx) {
      const rad = mCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      rad.addColorStop(0, 'rgba(255, 250, 224, 1)');
      rad.addColorStop(0.4, 'rgba(245, 212, 128, 0.65)');
      rad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      mCtx.fillStyle = rad;
      mCtx.fillRect(0, 0, 64, 64);
    }
    const moteTex = new THREE.CanvasTexture(moteCanvas);
    moteTex.colorSpace = THREE.SRGBColorSpace;
    this.victoryGeneratedTextures.push(moteTex);

    const moteCount = 85;
    const positions = new Float32Array(moteCount * 3);
    const basePositions = new Float32Array(moteCount * 3);
    const phases = new Float32Array(moteCount);

    for (let i = 0; i < moteCount; i++) {
      // Distributed from doorway (x: 0.05..2.5) across the sunlit volume
      const bx = 0.05 + Math.random() * 2.45;
      const by = 0.18 + Math.random() * 2.15;
      const bz = (Math.random() - 0.5) * 1.35;
      positions[i * 3] = bx;
      positions[i * 3 + 1] = by;
      positions[i * 3 + 2] = bz;
      basePositions[i * 3] = bx;
      basePositions[i * 3 + 1] = by;
      basePositions[i * 3 + 2] = bz;
      phases[i] = Math.random() * Math.PI * 2;
    }

    this.victoryDustBasePositions = basePositions;
    this.victoryDustPhases = phases;

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.victoryDustMaterial = new THREE.PointsMaterial({
      map: moteTex,
      size: 0.065,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xffe9a6,
    });

    this.victoryDustPoints = new THREE.Points(dustGeo, this.victoryDustMaterial);
    this.victoryEffectGroup.add(this.victoryDustPoints);
  }

  public syncCollectibleVisibility(
    combinationUnlocked: boolean,
    bookshelfSolved: boolean,
    mechanicalSolved: boolean,
    collectedWorldItemIds: string[],
  ): void {
    const collected = new Set(collectedWorldItemIds);
    this.roomRefs.smallBrassKeyMesh.visible =
      combinationUnlocked && !collected.has('small_brass_key');
    this.roomRefs.symbolNoteMesh.visible =
      combinationUnlocked && !collected.has('symbol_note');
    this.roomRefs.mechanicalGearPickupMesh.visible =
      bookshelfSolved && !collected.has('mechanical_component');
    this.roomRefs.finalExitKeyMesh.visible =
      mechanicalSolved && !collected.has('final_exit_key');
  }

  public addInspectedBoxRotation(deltaYaw: number, deltaPitch: number): void {
    this.targetBoxRotY = THREE.MathUtils.clamp(
      this.targetBoxRotY + deltaYaw,
      -Math.PI * 0.75,
      Math.PI * 0.75,
    );
    this.targetBoxRotX = THREE.MathUtils.clamp(
      this.targetBoxRotX + deltaPitch,
      -0.4,
      0.6,
    );
  }

  public resetInspectedBoxRotation(): void {
    this.targetBoxRotY = 0;
    this.targetBoxRotX = 0;
  }

  public setCombinationWheels(digits: [number, number, number, number]): void {
    this.currentWheelDigits = [...digits];
    digits.forEach((d, idx) => {
      this.targetWheelAngles[idx] = (d / 10) * Math.PI * 2;
    });
    this.materialLibrary.drawWheelReadoutCanvas(
      this.roomRefs.wheelReadoutCanvas,
      this.roomRefs.wheelReadoutTexture,
      this.currentWheelDigits,
      this.isCombinationUnlocked,
    );
  }

  private handleWindowResize = (): void => {
    const parent = this.renderer.domElement.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || window.innerWidth;
    const height = parent.clientHeight || window.innerHeight;
    this.cameraManager.handleResize(width, height);
    this.renderer.setSize(width, height);
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDisposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.isDisposed) return;
      const rawDt = this.clock.getDelta();
      const delta = Math.min(rawDt, 0.05);

      this.cameraManager.update(delta);
      this.updateObjectAnimations(delta);

      this.renderer.render(this.scene, this.cameraManager.camera);

      if (!this.hasRenderedFirstFrame) {
        this.hasRenderedFirstFrame = true;
        this.onFirstFrameRendered?.();
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    this.frameId = requestAnimationFrame(tick);
  }

  private updateObjectAnimations(delta: number): void {
    const drawer = this.roomRefs.slidingTopDrawer;
    drawer.position.z = THREE.MathUtils.damp(
      drawer.position.z,
      this.targetDrawerZ,
      8,
      delta,
    );

    const box = this.roomRefs.combinationBoxRotatable;
    box.rotation.y = THREE.MathUtils.damp(
      box.rotation.y,
      this.targetBoxRotY,
      10,
      delta,
    );
    box.rotation.x = THREE.MathUtils.damp(
      box.rotation.x,
      this.targetBoxRotX,
      10,
      delta,
    );

    const lid = this.roomRefs.combinationLidPivot;
    lid.rotation.x = THREE.MathUtils.damp(
      lid.rotation.x,
      this.targetBoxLidAngle,
      7,
      delta,
    );

    this.roomRefs.combinationWheelMeshes.forEach((wheel, idx) => {
      wheel.rotation.x = THREE.MathUtils.damp(
        wheel.rotation.x,
        this.targetWheelAngles[idx],
        12,
        delta,
      );
    });

    this.roomRefs.bookshelfSymbolMeshes.forEach((medGroup, symId) => {
      const isSelected = this.activeBookshelfSequence.includes(symId);
      const targetZ = isSelected ? 0.242 : 0.26;
      medGroup.position.z = THREE.MathUtils.damp(
        medGroup.position.z,
        targetZ,
        12,
        delta,
      );
    });

    this.roomRefs.cabinetLeftDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.roomRefs.cabinetLeftDoorPivot.rotation.y,
      -this.targetCabinetDoorAngle,
      7,
      delta,
    );
    this.roomRefs.cabinetRightDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.roomRefs.cabinetRightDoorPivot.rotation.y,
      this.targetCabinetDoorAngle,
      7,
      delta,
    );

    this.roomRefs.hiddenCoverPanel.position.x = THREE.MathUtils.damp(
      this.roomRefs.hiddenCoverPanel.position.x,
      this.targetHiddenCoverX,
      6,
      delta,
    );

    this.roomRefs.mechanicalRingGroups.forEach((ringGrp, idx) => {
      ringGrp.rotation.z = THREE.MathUtils.damp(
        ringGrp.rotation.z,
        this.targetMechanicalAnglesRad[idx],
        10,
        delta,
      );
    });

    this.roomRefs.exitDoorPivot.rotation.y = THREE.MathUtils.damp(
      this.roomRefs.exitDoorPivot.rotation.y,
      this.targetExitDoorAngle,
      5,
      delta,
    );

    if (this.isExitDoorUnlocked) {
      this.victoryElapsedTime += delta;
      this.victoryEffectIntensity = THREE.MathUtils.damp(
        this.victoryEffectIntensity,
        1,
        3.2,
        delta,
      );

      if (this.victoryDoorLight) {
        this.victoryDoorLight.intensity = 2.35 * this.victoryEffectIntensity;
      }

      this.victoryLightRayMaterials.forEach((mat, idx) => {
        const pulse =
          0.88 + 0.12 * Math.sin(this.victoryElapsedTime * 1.6 + idx * 1.1);
        mat.opacity = 0.34 * this.victoryEffectIntensity * pulse;
      });

      if (
        this.victoryDustPoints &&
        this.victoryDustMaterial &&
        this.victoryDustBasePositions &&
        this.victoryDustPhases
      ) {
        this.victoryDustMaterial.opacity = 0.85 * this.victoryEffectIntensity;
        const posAttr = this.victoryDustPoints.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const count = this.victoryDustPhases.length;
        const t = this.victoryElapsedTime;

        for (let i = 0; i < count; i++) {
          const phase = this.victoryDustPhases[i];
          const bx = this.victoryDustBasePositions[i * 3];
          const by = this.victoryDustBasePositions[i * 3 + 1];
          const bz = this.victoryDustBasePositions[i * 3 + 2];

          // Gentle upward & inward drift through the doorway sunbeams
          arr[i * 3] = bx + Math.sin(t * 0.7 + phase) * 0.09;
          arr[i * 3 + 1] =
            0.15 + ((by + t * 0.11 + phase * 0.2) % 2.15);
          arr[i * 3 + 2] = bz + Math.cos(t * 0.55 + phase * 1.3) * 0.08;
        }
        posAttr.needsUpdate = true;
      }
    }
  }

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleWindowResize);

    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.victoryDustPoints?.geometry.dispose();
    this.victoryDustMaterial?.dispose();
    this.victoryLightRayMaterials.forEach((m) => m.dispose());
    this.victoryGeneratedTextures.forEach((t) => t.dispose());

    this.materialLibrary.dispose();
    this.envTexture?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
