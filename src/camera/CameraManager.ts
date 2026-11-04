import * as THREE from 'three';
import { CameraPose } from '../core/types';
import {
  FORGOTTEN_ROOM_OVERVIEW_POSE,
  FORGOTTEN_ROOM_TITLE_POSE,
} from '../levels/forgottenRoomData';

export class CameraManager {
  public readonly camera: THREE.PerspectiveCamera;
  private currentLookAt = new THREE.Vector3();
  private desiredPosition = new THREE.Vector3();
  private desiredLookAt = new THREE.Vector3();
  private desiredBaseFov: number = 42;
  private savedPreInspectionPose: CameraPose | null = null;
  private viewportAspect: number = 16 / 9;
  private isTitleBreathing: boolean = true;
  private isOverviewMode: boolean = true;
  private overviewPanOffset: number = 0;
  private savedPreInspectionPanOffset: number = 0;
  private elapsedTime: number = 0;

  // Isometric screen-right horizontal pan unit vector (perpendicular to view ray in XZ plane)
  private readonly panRightAxis = new THREE.Vector3(0.7071, 0, -0.7071);
  private readonly tempViewOffset = new THREE.Vector3();

  constructor(width: number, height: number) {
    this.viewportAspect = Math.max(0.4, width / Math.max(1, height));
    this.camera = new THREE.PerspectiveCamera(42, this.viewportAspect, 0.1, 45);
    this.setPoseImmediate(FORGOTTEN_ROOM_TITLE_POSE);
  }

  public setTitleBreathing(enabled: boolean): void {
    this.isTitleBreathing = enabled;
  }

  public addOverviewPan(deltaX: number): void {
    if (!this.isOverviewMode || this.isTitleBreathing) return;
    // Dragging finger right-to-left (negative deltaX) pans view toward the right wall;
    // dragging left-to-right (positive deltaX) pans view toward the left wall (exit door).
    this.overviewPanOffset = THREE.MathUtils.clamp(
      this.overviewPanOffset - deltaX * 2.2,
      -1.85,
      1.85,
    );
  }

  public resetOverviewPan(): void {
    this.overviewPanOffset = 0;
  }

  public setPoseImmediate(pose: CameraPose): void {
    this.desiredPosition.set(pose.position.x, pose.position.y, pose.position.z);
    this.desiredLookAt.set(pose.target.x, pose.target.y, pose.target.z);
    this.desiredBaseFov = pose.fov ?? 42;

    this.camera.position.copy(this.desiredPosition);
    this.currentLookAt.copy(this.desiredLookAt);
    this.camera.fov = this.computeResponsiveFov(this.desiredBaseFov);
    this.camera.lookAt(this.currentLookAt);
    this.camera.updateProjectionMatrix();
  }

  public savePreInspectionPose(): void {
    this.savedPreInspectionPanOffset = this.overviewPanOffset;
    this.savedPreInspectionPose = {
      position: {
        x: this.desiredPosition.x,
        y: this.desiredPosition.y,
        z: this.desiredPosition.z,
      },
      target: {
        x: this.desiredLookAt.x,
        y: this.desiredLookAt.y,
        z: this.desiredLookAt.z,
      },
      fov: this.desiredBaseFov,
    };
  }

  public restorePreInspectionPose(): void {
    this.isTitleBreathing = false;
    this.isOverviewMode = true;
    this.overviewPanOffset = this.savedPreInspectionPanOffset;
    if (this.savedPreInspectionPose) {
      this.transitionToPose(this.savedPreInspectionPose, true);
    } else {
      this.transitionToOverview();
    }
  }

  public transitionToPose(pose: CameraPose, keepOverviewMode = false): void {
    this.isOverviewMode = keepOverviewMode;
    this.desiredPosition.set(pose.position.x, pose.position.y, pose.position.z);
    this.desiredLookAt.set(pose.target.x, pose.target.y, pose.target.z);
    this.desiredBaseFov = pose.fov ?? 42;
  }

  public transitionToOverview(): void {
    this.isTitleBreathing = false;
    this.isOverviewMode = true;
    this.overviewPanOffset = 0;
    this.savedPreInspectionPanOffset = 0;
    this.savedPreInspectionPose = {
      position: { ...FORGOTTEN_ROOM_OVERVIEW_POSE.position },
      target: { ...FORGOTTEN_ROOM_OVERVIEW_POSE.target },
      fov: FORGOTTEN_ROOM_OVERVIEW_POSE.fov,
    };
    this.transitionToPose(FORGOTTEN_ROOM_OVERVIEW_POSE, true);
  }

  public transitionToTitle(): void {
    this.isTitleBreathing = true;
    this.isOverviewMode = true;
    this.overviewPanOffset = 0;
    this.transitionToPose(FORGOTTEN_ROOM_TITLE_POSE, true);
  }

  public handleResize(width: number, height: number): void {
    this.viewportAspect = Math.max(0.4, width / Math.max(1, height));
    this.camera.aspect = this.viewportAspect;
    this.camera.fov = this.computeResponsiveFov(this.desiredBaseFov);
    this.camera.updateProjectionMatrix();
  }

  private computeResponsiveFov(baseFov: number): number {
    if (this.viewportAspect < 1.35) {
      const factor = Math.min(1.85, 1.35 / Math.max(0.48, this.viewportAspect));
      return Math.min(64, baseFov * Math.pow(factor, 0.64));
    }
    return baseFov;
  }

  public update(delta: number): void {
    this.elapsedTime += delta;
    const dampLambda = 6.5;

    // In vertical / portrait viewports, step the camera slightly back along its view ray
    // so the room's left and right walls fit naturally without lens distortion.
    this.tempViewOffset.subVectors(this.desiredPosition, this.desiredLookAt);
    if (this.isOverviewMode && this.viewportAspect < 1.15) {
      const portraitPullback =
        1 + THREE.MathUtils.clamp((1.15 - this.viewportAspect) * 0.45, 0, 0.28);
      this.tempViewOffset.multiplyScalar(portraitPullback);
    }

    const panShiftX = this.isOverviewMode
      ? this.panRightAxis.x * this.overviewPanOffset
      : 0;
    const panShiftZ = this.isOverviewMode
      ? this.panRightAxis.z * this.overviewPanOffset
      : 0;

    const effectiveLookAtX = this.desiredLookAt.x + panShiftX;
    const effectiveLookAtY = this.desiredLookAt.y;
    const effectiveLookAtZ = this.desiredLookAt.z + panShiftZ;

    // Move camera position partially with pan so the three-quarter isometric framing stays natural
    let targetX =
      this.desiredLookAt.x + this.tempViewOffset.x + panShiftX * 0.55;
    let targetY = this.desiredLookAt.y + this.tempViewOffset.y;
    let targetZ =
      this.desiredLookAt.z + this.tempViewOffset.z + panShiftZ * 0.55;

    if (this.isTitleBreathing) {
      targetX += Math.sin(this.elapsedTime * 0.45) * 0.14;
      targetY += Math.cos(this.elapsedTime * 0.35) * 0.06;
      targetZ += Math.cos(this.elapsedTime * 0.45) * 0.14;
    }

    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      targetX,
      dampLambda,
      delta,
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      targetY,
      dampLambda,
      delta,
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      targetZ,
      dampLambda,
      delta,
    );

    this.currentLookAt.x = THREE.MathUtils.damp(
      this.currentLookAt.x,
      effectiveLookAtX,
      dampLambda,
      delta,
    );
    this.currentLookAt.y = THREE.MathUtils.damp(
      this.currentLookAt.y,
      effectiveLookAtY,
      dampLambda,
      delta,
    );
    this.currentLookAt.z = THREE.MathUtils.damp(
      this.currentLookAt.z,
      effectiveLookAtZ,
      dampLambda,
      delta,
    );

    const targetFov = this.computeResponsiveFov(this.desiredBaseFov);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(
        this.camera.fov,
        targetFov,
        dampLambda,
        delta,
      );
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(this.currentLookAt);
  }
}
