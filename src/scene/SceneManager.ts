import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraManager } from '../camera/CameraManager';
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

  // Damped animation targets for interactive components
  private targetDrawerZ = 0.36;
  private targetBoxRotY = 0;
  private targetBoxRotX = 0;
  private targetWheelAngles: [number, number, number, number] = [0, 0, 0, 0];
  private onFirstFrameRendered?: () => void;
  private hasRenderedFirstFrame = false;

  constructor(container: HTMLElement, onFirstFrameRendered?: () => void) {
    this.onFirstFrameRendered = onFirstFrameRendered;

    // 1. Detect software WebGL per threejs skill specification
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

    // 2. Scene & Studio Environment Map (RoomEnvironment PMREM)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#12100E');
    this.scene.fog = new THREE.FogExp2('#12100E', 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    // 3. Camera
    this.cameraManager = new CameraManager(width, height);

    // 4. Balanced 3-Point Warm/Cool Studio Lighting Rig
    this.setupLighting();

    // 5. Build Procedural Study Room & Interactive Objects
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

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.cameraManager.camera);
    }

    window.addEventListener('resize', this.handleWindowResize);
    this.startLoop();
  }

  private setupLighting(): void {
    // Warm/Cool Hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xf3e5ab, 0x261c14, 0.72);
    hemiLight.position.set(0, 6, 0);
    this.scene.add(hemiLight);

    // Main Warm Key Directional Light
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 1.65);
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

    // Cool Rim / Fill Light from right-front to keep dark walnut readable
    const fillLight = new THREE.DirectionalLight(0x9ab4c9, 0.62);
    fillLight.position.set(-2.5, 3.8, 5.2);
    this.scene.add(fillLight);
  }

  public setDrawerOpen(open: boolean): void {
    this.targetDrawerZ = open ? 0.66 : 0.36;
  }

  public addInspectedBoxRotation(deltaYaw: number, deltaPitch: number): void {
    this.targetBoxRotY = THREE.MathUtils.clamp(
      this.targetBoxRotY + deltaYaw,
      -Math.PI * 0.65,
      Math.PI * 0.65,
    );
    this.targetBoxRotX = THREE.MathUtils.clamp(
      this.targetBoxRotX + deltaPitch,
      -0.35,
      0.55,
    );
  }

  public resetInspectedBoxRotation(): void {
    this.targetBoxRotY = 0;
    this.targetBoxRotX = 0;
  }

  public setCombinationWheels(digits: [number, number, number, number]): void {
    digits.forEach((d, idx) => {
      this.targetWheelAngles[idx] = (d / 10) * Math.PI * 2;
    });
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
    // 1. Sliding Top Desk Drawer
    const drawer = this.roomRefs.slidingTopDrawer;
    drawer.position.z = THREE.MathUtils.damp(
      drawer.position.z,
      this.targetDrawerZ,
      8,
      delta,
    );

    // 2. Rotatable Combination Box during inspection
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

    // 3. Combination Box Number Wheels
    this.roomRefs.combinationWheelMeshes.forEach((wheel, idx) => {
      wheel.rotation.x = THREE.MathUtils.damp(
        wheel.rotation.x,
        this.targetWheelAngles[idx],
        12,
        delta,
      );
    });
  }

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleWindowResize);

    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry) {
        mesh.geometry.dispose();
      }
    });

    this.materialLibrary.dispose();
    this.envTexture?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
