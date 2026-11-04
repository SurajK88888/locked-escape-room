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
  private elapsedTime: number = 0;

  constructor(width: number, height: number) {
    this.viewportAspect = Math.max(0.4, width / Math.max(1, height));
    this.camera = new THREE.PerspectiveCamera(42, this.viewportAspect, 0.1, 45);
    this.setPoseImmediate(FORGOTTEN_ROOM_TITLE_POSE);
  }

  public setTitleBreathing(enabled: boolean): void {
    this.isTitleBreathing = enabled;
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
    if (this.savedPreInspectionPose) {
      this.transitionToPose(this.savedPreInspectionPose);
    } else {
      this.transitionToOverview();
    }
  }

  public transitionToPose(pose: CameraPose): void {
    this.desiredPosition.set(pose.position.x, pose.position.y, pose.position.z);
    this.desiredLookAt.set(pose.target.x, pose.target.y, pose.target.z);
    this.desiredBaseFov = pose.fov ?? 42;
  }

  public transitionToOverview(): void {
    this.isTitleBreathing = false;
    this.savedPreInspectionPose = {
      position: { ...FORGOTTEN_ROOM_OVERVIEW_POSE.position },
      target: { ...FORGOTTEN_ROOM_OVERVIEW_POSE.target },
      fov: FORGOTTEN_ROOM_OVERVIEW_POSE.fov,
    };
    this.transitionToPose(FORGOTTEN_ROOM_OVERVIEW_POSE);
  }

  public transitionToTitle(): void {
    this.isTitleBreathing = true;
    this.transitionToPose(FORGOTTEN_ROOM_TITLE_POSE);
  }

  public handleResize(width: number, height: number): void {
    this.viewportAspect = Math.max(0.4, width / Math.max(1, height));
    this.camera.aspect = this.viewportAspect;
    this.camera.fov = this.computeResponsiveFov(this.desiredBaseFov);
    this.camera.updateProjectionMatrix();
  }

  private computeResponsiveFov(baseFov: number): number {
    if (this.viewportAspect < 1.35) {
      const factor = Math.min(1.48, 1.35 / Math.max(0.55, this.viewportAspect));
      return Math.min(68, baseFov * Math.pow(factor, 0.58));
    }
    return baseFov;
  }

  public update(delta: number): void {
    this.elapsedTime += delta;
    const dampLambda = 6.5;

    let targetX = this.desiredPosition.x;
    let targetY = this.desiredPosition.y;
    let targetZ = this.desiredPosition.z;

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
      this.desiredLookAt.x,
      dampLambda,
      delta,
    );
    this.currentLookAt.y = THREE.MathUtils.damp(
      this.currentLookAt.y,
      this.desiredLookAt.y,
      dampLambda,
      delta,
    );
    this.currentLookAt.z = THREE.MathUtils.damp(
      this.currentLookAt.z,
      this.desiredLookAt.z,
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
