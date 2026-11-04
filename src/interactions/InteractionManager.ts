import * as THREE from 'three';
import { BookshelfSymbolId } from '../core/types';

export interface InteractionCallbacks {
  onHoverChange: (objectId: string | null) => void;
  onSelectObject: (objectId: string) => void;
  onRotateInspectedDelta: (deltaX: number, deltaY: number) => void;
  onPanOverviewDelta: (deltaX: number) => void;
  onWheelIncrement: (wheelIndex: number) => void;
  onDrawerToggle: () => void;
  onCollectItem: (itemId: string) => void;
  onBookshelfSymbolClick: (symbolId: BookshelfSymbolId) => void;
  onMechanicalRingClick: (ringIndex: 0 | 1 | 2) => void;
  canInteract: () => boolean;
  getInspectedObjectId: () => string | null;
}

export class InteractionManager {
  private camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;
  private raycastMeshes: THREE.Object3D[];
  private interactiveGroups: Map<string, THREE.Object3D>;
  private callbacks: InteractionCallbacks;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private hoveredObjectId: string | null = null;
  private lastHoverRaycastTime = 0;

  private isPointerDown = false;
  private pointerDownPos = { x: 0, y: 0 };
  private lastDragPos = { x: 0, y: 0 };
  private hasDragged = false;

  private originalEmissiveMap = new Map<
    THREE.Material,
    { colorHex: number; intensity: number }
  >();

  constructor(
    camera: THREE.PerspectiveCamera,
    domElement: HTMLElement,
    raycastMeshes: THREE.Object3D[],
    interactiveGroups: Map<string, THREE.Object3D>,
    callbacks: InteractionCallbacks,
  ) {
    this.camera = camera;
    this.domElement = domElement;
    this.raycastMeshes = raycastMeshes;
    this.interactiveGroups = interactiveGroups;
    this.callbacks = callbacks;

    this.raycaster.layers.set(1);
    this.bindEvents();
  }

  private bindEvents(): void {
    this.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.domElement.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  private updatePointerNdc(clientX: number, clientY: number): void {
    const rect = this.domElement.getBoundingClientRect();
    this.pointerNdc.x =
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.pointerNdc.y =
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (!this.callbacks.canInteract()) return;
    this.isPointerDown = true;
    this.hasDragged = false;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastDragPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.callbacks.canInteract()) {
      this.setHoveredObject(null);
      return;
    }

    if (this.isPointerDown) {
      const dxTotal = e.clientX - this.pointerDownPos.x;
      const dyTotal = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dxTotal, dyTotal) > 6) {
        this.hasDragged = true;
      }

      const inspectedId = this.callbacks.getInspectedObjectId();
      if (this.hasDragged) {
        const stepX = e.clientX - this.lastDragPos.x;
        const stepY = e.clientY - this.lastDragPos.y;
        this.lastDragPos = { x: e.clientX, y: e.clientY };
        if (inspectedId) {
          this.callbacks.onRotateInspectedDelta(stepX * 0.012, stepY * 0.012);
        } else {
          this.callbacks.onPanOverviewDelta(stepX * 0.0055);
        }
        return;
      }
    }

    const now = performance.now();
    if (now - this.lastHoverRaycastTime < 40) return;
    this.lastHoverRaycastTime = now;

    this.updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.raycastMeshes, false);

    // Filter out hidden meshes
    const visibleHit = hits.find((h) => this.isObjectVisibleInHierarchy(h.object));

    if (visibleHit) {
      const hitObj = visibleHit.object;
      const interactiveId = hitObj.userData.interactiveId as string | undefined;
      this.setHoveredObject(interactiveId ?? null);
      this.domElement.style.cursor = interactiveId ? 'pointer' : 'default';
    } else {
      this.setHoveredObject(null);
      this.domElement.style.cursor = 'default';
    }
  };

  private isObjectVisibleInHierarchy(obj: THREE.Object3D | null): boolean {
    let curr: THREE.Object3D | null = obj;
    while (curr) {
      if (!curr.visible) return false;
      curr = curr.parent;
    }
    return true;
  }

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;

    if (!this.callbacks.canInteract()) return;
    if (this.hasDragged) return;

    this.updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.raycastMeshes, false);
    const visibleHit = hits.find((h) => this.isObjectVisibleInHierarchy(h.object));

    if (!visibleHit) return;

    const topHit = visibleHit.object;
    const hitId = topHit.userData.interactiveId as string | undefined;
    const currentInspected = this.callbacks.getInspectedObjectId();

    // 1. Direct 3D Collectible Item Click/Tap
    const collectibleId = topHit.userData.collectibleItemId as
      | string
      | undefined;
    if (collectibleId && currentInspected) {
      this.callbacks.onCollectItem(collectibleId);
      return;
    }

    // 2. Combination Box Number Wheel Click/Tap in 3D
    if (
      currentInspected === 'combination_box' &&
      typeof topHit.userData.wheelIndex === 'number'
    ) {
      this.callbacks.onWheelIncrement(topHit.userData.wheelIndex);
      return;
    }

    // 3. Bookshelf Symbol Medallion Click/Tap in 3D
    if (
      currentInspected === 'bookshelf' &&
      typeof topHit.userData.bookshelfSymbol === 'string'
    ) {
      this.callbacks.onBookshelfSymbolClick(
        topHit.userData.bookshelfSymbol as BookshelfSymbolId,
      );
      return;
    }

    // 4. Mechanical Alignment Ring Click/Tap in 3D
    if (
      currentInspected === 'hidden_compartment' &&
      typeof topHit.userData.mechanicalRingIndex === 'number'
    ) {
      this.callbacks.onMechanicalRingClick(
        topHit.userData.mechanicalRingIndex as 0 | 1 | 2,
      );
      return;
    }

    // 5. Desk Drawer Slide Click/Tap in 3D
    if (currentInspected === 'desk_drawers' && hitId === 'desk_drawers') {
      this.callbacks.onDrawerToggle();
      return;
    }

    // 6. Standard Object Selection / Inspection Transition
    if (hitId) {
      this.callbacks.onSelectObject(hitId);
    }
  };

  public setHoveredObject(objectId: string | null): void {
    if (this.hoveredObjectId === objectId) return;

    if (this.hoveredObjectId) {
      this.applyHighlight(this.hoveredObjectId, false);
    }
    this.hoveredObjectId = objectId;
    if (this.hoveredObjectId) {
      this.applyHighlight(this.hoveredObjectId, true);
    }
    this.callbacks.onHoverChange(this.hoveredObjectId);
  }

  private applyHighlight(objectId: string, highlighted: boolean): void {
    const group = this.interactiveGroups.get(objectId);
    if (!group) return;

    group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];

      mats.forEach((mat) => {
        const stdMat = mat as THREE.MeshStandardMaterial;
        if (!stdMat.emissive) return;
        if (stdMat.emissiveIntensity > 1.5) return;

        if (highlighted) {
          if (!this.originalEmissiveMap.has(stdMat)) {
            this.originalEmissiveMap.set(stdMat, {
              colorHex: stdMat.emissive.getHex(),
              intensity: stdMat.emissiveIntensity,
            });
          }
          stdMat.emissive.setHex(0xd4af37);
          stdMat.emissiveIntensity = 0.24;
        } else {
          const orig = this.originalEmissiveMap.get(stdMat);
          if (orig) {
            stdMat.emissive.setHex(orig.colorHex);
            stdMat.emissiveIntensity = orig.intensity;
          } else {
            stdMat.emissive.setHex(0x000000);
            stdMat.emissiveIntensity = 0;
          }
        }
      });
    });
  }

  public dispose(): void {
    this.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.domElement.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
  }
}
