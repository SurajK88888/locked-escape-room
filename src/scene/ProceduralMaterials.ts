import * as THREE from 'three';
import { BookshelfSymbolId } from '../core/types';

export class ProceduralMaterialLibrary {
  private textures: THREE.Texture[] = [];
  private materials: THREE.Material[] = [];
  private maxAnisotropy: number;
  private isSoftwareGl: boolean;

  public readonly darkWalnut: THREE.MeshStandardMaterial;
  public readonly mediumWalnut: THREE.MeshStandardMaterial;
  public readonly parquetFloor: THREE.MeshStandardMaterial;
  public readonly plasterWall: THREE.MeshStandardMaterial;
  public readonly antiqueBrass: THREE.MeshPhysicalMaterial;
  public readonly brightGoldBrass: THREE.MeshPhysicalMaterial;
  public readonly agedIron: THREE.MeshStandardMaterial;
  public readonly hunterLeather: THREE.MeshStandardMaterial;
  public readonly emeraldGlass: THREE.MeshPhysicalMaterial;
  public readonly clearGlass: THREE.MeshPhysicalMaterial;
  public readonly crimsonBookCloth: THREE.MeshStandardMaterial;
  public readonly parchmentPaper: THREE.MeshStandardMaterial;
  public readonly warmFilament: THREE.MeshStandardMaterial;
  public readonly rugFabric: THREE.MeshStandardMaterial;

  constructor(renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) {
    this.maxAnisotropy = renderer.capabilities.getMaxAnisotropy() || 1;
    this.isSoftwareGl = isSoftwareGl;

    const walnutTex = this.createWoodTexture('#2D180E', '#180B06', '#432617');
    const medWalnutTex = this.createWoodTexture('#422516', '#2A150B', '#593520');
    const parquetTex = this.createParquetTexture();
    const plasterTex = this.createPlasterTexture();
    const rugTex = this.createRugTexture();

    this.darkWalnut = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        roughness: 0.38,
        metalness: 0.06,
      }),
    );

    this.mediumWalnut = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: medWalnutTex,
        roughness: 0.48,
        metalness: 0.05,
      }),
    );

    this.parquetFloor = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: parquetTex,
        roughness: 0.44,
        metalness: 0.05,
      }),
    );

    this.plasterWall = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: plasterTex,
        roughness: 0.62,
        metalness: 0.04,
      }),
    );

    this.antiqueBrass = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#D4AA40'),
        roughness: 0.22,
        metalness: 0.92,
        anisotropy: 0.65,
        clearcoat: 0.28,
        clearcoatRoughness: 0.28,
      }),
    );

    this.brightGoldBrass = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#ECC860'),
        roughness: 0.16,
        metalness: 0.95,
        clearcoat: 0.42,
      }),
    );

    this.agedIron = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2A2C2E'),
        roughness: 0.52,
        metalness: 0.82,
      }),
    );

    this.hunterLeather = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#193829'),
        roughness: 0.62,
        metalness: 0.05,
      }),
    );

    this.emeraldGlass = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#1FA358'),
        roughness: 0.12,
        metalness: 0.04,
        transmission: this.isSoftwareGl ? 0 : 0.76,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.9 : 1.0,
        ior: 1.52,
        thickness: 0.4,
        emissive: new THREE.Color('#1D8A48'),
        emissiveIntensity: 0.72,
      }),
    );

    this.clearGlass = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8F1F2'),
        roughness: 0.08,
        metalness: 0.0,
        transmission: this.isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.28 : 1.0,
        depthWrite: false,
        ior: 1.5,
      }),
    );

    this.crimsonBookCloth = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#7C1D24'),
        roughness: 0.64,
        metalness: 0.08,
      }),
    );

    this.parchmentPaper = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E8D8B8'),
        roughness: 0.75,
        metalness: 0.0,
      }),
    );

    this.warmFilament = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#FFE6A3'),
        emissive: new THREE.Color('#FFB84D'),
        emissiveIntensity: 2.6,
        roughness: 0.2,
      }),
    );

    this.rugFabric = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: rugTex,
        roughness: 0.88,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
  }

  private registerTexture(
    canvas: HTMLCanvasElement,
    repeatX = 1,
    repeatY = 1,
  ): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    if (repeatX > 1 || repeatY > 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    this.textures.push(tex);
    return tex;
  }

  public trackMaterial<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  private createWoodTexture(
    baseHex: string,
    darkHex: string,
    highlightHex: string,
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 180; i++) {
      const y = (i / 180) * 512;
      ctx.strokeStyle = i % 3 === 0 ? darkHex : highlightHex;
      ctx.globalAlpha = 0.16 + (i % 5) * 0.03;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        const wave = Math.sin(x * 0.02 + i * 0.4) * 4;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return this.registerTexture(canvas, 2, 2);
  }

  private createParquetTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#24140B';
    ctx.fillRect(0, 0, 512, 512);

    const tones = ['#2D1A0E', '#382113', '#22130A', '#412717'];
    const plankW = 64;
    const plankH = 16;

    for (let y = 0; y < 512; y += plankH) {
      for (let x = 0; x < 512; x += plankW) {
        const idx = (x / plankW + y / plankH) % tones.length;
        ctx.fillStyle = tones[idx];
        const offsetX = ((y / plankH) % 2) * (plankW / 2);
        ctx.fillRect((x + offsetX) % 512, y, plankW - 1, plankH - 1);
      }
    }
    return this.registerTexture(canvas, 4, 4);
  }

  private createPlasterTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Rich Victorian coffered mahogany wall paneling gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#3C2618');
    grad.addColorStop(0.5, '#311E12');
    grad.addColorStop(1, '#26170D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle wood grain lines across wall panels
    for (let i = 0; i < 120; i++) {
      const y = (i / 120) * 512;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(20, 10, 5, 0.18)' : 'rgba(85, 53, 32, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Recessed coffered wall panel frames
    const panelCols = 4;
    const panelRows = 2;
    const colW = 512 / panelCols;
    const rowH = 340 / panelRows;
    for (let r = 0; r < panelRows; r++) {
      for (let c = 0; c < panelCols; c++) {
        const px = c * colW + 14;
        const py = r * rowH + 22;
        const pw = colW - 28;
        const ph = rowH - 32;
        ctx.strokeStyle = 'rgba(18, 9, 4, 0.65)';
        ctx.lineWidth = 4;
        ctx.strokeRect(px, py, pw, ph);
        ctx.strokeStyle = 'rgba(196, 154, 69, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8);
      }
    }
    return this.registerTexture(canvas, 2, 1);
  }

  private createRugTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#3B1816';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#9C7B38';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.strokeStyle = '#1E352B';
    ctx.lineWidth = 22;
    ctx.strokeRect(48, 48, 416, 416);

    ctx.strokeStyle = '#B89446';
    ctx.lineWidth = 4;
    ctx.strokeRect(68, 68, 376, 376);

    ctx.fillStyle = '#243C30';
    ctx.beginPath();
    ctx.arc(256, 256, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#C6A14B';
    ctx.lineWidth = 5;
    ctx.stroke();

    return this.registerTexture(canvas, 1, 1);
  }

  public createClockFaceMaterial(): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#F5ECD7';
    ctx.beginPath();
    ctx.arc(256, 256, 248, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.stroke();

    // High-contrast Clue I badge at top
    ctx.fillStyle = '#18120B';
    ctx.fillRect(186, 48, 140, 40);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.strokeRect(186, 48, 140, 40);

    ctx.fillStyle = '#FFE28A';
    ctx.font = 'bold 24px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CLUE I = 2', 256, 68);

    ctx.font = 'bold 36px "Cinzel", Georgia, serif';
    for (let h = 1; h <= 12; h++) {
      const angle = (h * Math.PI) / 6 - Math.PI / 2;
      const rx = 256 + Math.cos(angle) * 172;
      const ry = 256 + Math.sin(angle) * 172;
      if (h === 2) {
        ctx.fillStyle = '#9E1B1B';
        ctx.beginPath();
        ctx.arc(rx, ry, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
      } else {
        ctx.fillStyle = '#1E1812';
      }
      ctx.fillText(String(h), rx, ry);
    }

    // Minute hand pointing to 12
    ctx.strokeStyle = '#1A130E';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256, 108);
    ctx.stroke();

    // Hour hand pointing to 2
    const twoAngle = (2 * Math.PI) / 6 - Math.PI / 2;
    ctx.strokeStyle = '#9E1B1B';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(
      256 + Math.cos(twoAngle) * 126,
      256 + Math.sin(twoAngle) * 126,
    );
    ctx.stroke();

    ctx.fillStyle = '#C9A23F';
    ctx.beginPath();
    ctx.arc(256, 256, 14, 0, Math.PI * 2);
    ctx.fill();

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.38,
        metalness: 0.05,
        emissive: new THREE.Color('#2A2216'),
        emissiveIntensity: 0.18,
      }),
    );
  }

  public createPaintingCanvasMaterial(): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;

    const sky = ctx.createLinearGradient(0, 0, 0, 384);
    sky.addColorStop(0, '#16202A');
    sky.addColorStop(0.65, '#2E3B36');
    sky.addColorStop(1, '#1B1612');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = '#8A795D';
    ctx.beginPath();
    ctx.moveTo(64, 96);
    ctx.lineTo(256, 34);
    ctx.lineTo(448, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(72, 96, 368, 22);

    const colPositions = [110, 198, 286, 374];
    colPositions.forEach((x, idx) => {
      const colGrad = ctx.createLinearGradient(x, 0, x + 28, 0);
      colGrad.addColorStop(0, '#F5ECD7');
      colGrad.addColorStop(0.6, '#D4C2A3');
      colGrad.addColorStop(1, '#7E6E57');
      ctx.fillStyle = colGrad;
      ctx.fillRect(x, 118, 28, 188);

      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(x - 5, 114, 38, 8);
      ctx.fillRect(x - 6, 302, 40, 10);

      ctx.fillStyle = '#FFE28A';
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1), x + 14, 108);
    });

    ctx.fillStyle = '#5B4E3C';
    ctx.fillRect(56, 312, 400, 18);

    ctx.fillStyle = '#18120B';
    ctx.fillRect(116, 332, 280, 42);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.strokeRect(116, 332, 280, 42);

    ctx.fillStyle = '#FFE28A';
    ctx.font = 'bold 24px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CLUE III = 4 PILLARS', 256, 353);

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.48,
        metalness: 0.05,
        emissive: new THREE.Color('#221B12'),
        emissiveIntensity: 0.16,
      }),
    );
  }

  public createBrassPlaqueMaterial(label: string): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    // Dark recessed enamel background with bright brass border & text for high legibility
    ctx.fillStyle = '#18120C';
    ctx.fillRect(0, 0, 384, 128);

    ctx.strokeStyle = '#E5C158';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 368, 112);

    ctx.fillStyle = '#FFE699';
    ctx.font = 'bold 38px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 192, 64);

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.35,
        metalness: 0.12,
        emissive: new THREE.Color('#382910'),
        emissiveIntensity: 0.25,
      }),
    );
  }

  public createSymbolMedallionMaterial(
    symbol: BookshelfSymbolId,
    glyph: string,
    orderBadge?: number,
  ): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const isSelected = typeof orderBadge === 'number' && orderBadge > 0;

    ctx.fillStyle = isSelected ? '#E5C158' : '#1E1610';
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isSelected ? '#FFFFFF' : '#E5C158';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.fillStyle = isSelected ? '#140F0A' : '#FFE699';
    ctx.font = 'bold 92px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, 128, 108);

    ctx.font = 'bold 28px "Cinzel", Georgia, serif';
    ctx.fillText(symbol.toUpperCase(), 128, 184);

    if (isSelected) {
      ctx.fillStyle = '#140F0A';
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.fillText(`#${orderBadge}`, 128, 220);
    }

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.32,
        metalness: 0.12,
        emissive: new THREE.Color(isSelected ? '#523D14' : '#281E0D'),
        emissiveIntensity: isSelected ? 0.35 : 0.2,
      }),
    );
  }

  public createCabinetBlueprintMaterial(): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#132232';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#E5C158';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.fillStyle = '#F3EDE2';
    ctx.font = 'bold 22px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('STAGE C — ASTROLABE ALIGNMENT', 256, 46);

    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFE699';
    ctx.fillText('OUTER RING  :   0° (NORTH ▲)', 256, 102);
    ctx.fillText('MIDDLE RING :  90° (EAST  ▶)', 256, 150);
    ctx.fillText('INNER CORE  : 180° (SOUTH ▼)', 256, 198);

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.4,
        metalness: 0.08,
        emissive: new THREE.Color('#132232'),
        emissiveIntensity: 0.25,
      }),
    );
  }

  public createNumberWheelMaterial(): THREE.MeshStandardMaterial {
    // CylinderGeometry wraps UV.u horizontally (0..1024) around the circumference
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#20170F';
    ctx.fillRect(0, 0, 1024, 128);

    const step = 1024 / 10;
    for (let d = 0; d < 10; d++) {
      const x = d * step;
      ctx.fillStyle = d % 2 === 0 ? '#261B11' : '#1B130C';
      ctx.fillRect(x, 0, step, 128);

      ctx.strokeStyle = '#E5C158';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 3, 4, step - 6, 120);

      ctx.save();
      ctx.translate(x + step / 2, 64);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#FFE699';
      ctx.font = 'bold 64px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(d), 0, 0);
      ctx.restore();
    }

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.32,
        metalness: 0.15,
        emissive: new THREE.Color('#33240B'),
        emissiveIntensity: 0.24,
      }),
    );
  }

  public createWheelReadoutCanvas(): {
    canvas: HTMLCanvasElement;
    texture: THREE.CanvasTexture;
    material: THREE.MeshStandardMaterial;
  } {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const texture = this.registerTexture(canvas);
    const material = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.3,
        metalness: 0.1,
        emissive: new THREE.Color('#3A2B10'),
        emissiveIntensity: 0.28,
      }),
    );
    return { canvas, texture, material };
  }

  public drawWheelReadoutCanvas(
    canvas: HTMLCanvasElement,
    texture: THREE.CanvasTexture,
    digits: [number, number, number, number],
    unlocked: boolean,
  ): void {
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#16110B';
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = unlocked ? '#4ADE80' : '#E5C158';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);

    const romans = ['I', 'II', 'III', 'IV'];
    const slotW = 114;
    for (let i = 0; i < 4; i++) {
      const sx = 24 + i * 118;
      ctx.fillStyle = unlocked ? '#152A1E' : '#241B12';
      ctx.fillRect(sx, 18, slotW, 124);

      ctx.strokeStyle = unlocked ? '#4ADE80' : '#D4AF37';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, 18, slotW, 124);

      // Roman numeral header
      ctx.fillStyle = '#C9A23F';
      ctx.font = 'bold 22px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(romans[i], sx + slotW / 2, 24);

      // Crisp large digit value
      ctx.fillStyle = unlocked ? '#4ADE80' : '#FFF4C8';
      ctx.font = 'bold 72px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(digits[i]), sx + slotW / 2, 96);
    }

    texture.needsUpdate = true;
  }

  public createBookshelfStatusCanvas(): {
    canvas: HTMLCanvasElement;
    texture: THREE.CanvasTexture;
    material: THREE.MeshStandardMaterial;
  } {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 140;
    const texture = this.registerTexture(canvas);
    const material = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.32,
        metalness: 0.1,
        emissive: new THREE.Color('#2E220D'),
        emissiveIntensity: 0.25,
      }),
    );
    return { canvas, texture, material };
  }

  public drawBookshelfStatusCanvas(
    canvas: HTMLCanvasElement,
    texture: THREE.CanvasTexture,
    sequence: BookshelfSymbolId[],
    solved: boolean,
  ): void {
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#16110B';
    ctx.fillRect(0, 0, 640, 140);

    ctx.strokeStyle = solved ? '#4ADE80' : '#E5C158';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 130);

    ctx.fillStyle = '#E5C158';
    ctx.font = 'bold 20px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      solved
        ? 'ARCHIVE SEQUENCE VERIFIED — WALL PANEL UNSEALED'
        : 'ORDER: 1. SUN (☀) → 2. MOON (☾) → 3. HOURGLASS (⌛) → 4. KEY (⚷)',
      320,
      28,
    );

    const glyphMap: Record<BookshelfSymbolId, string> = {
      sun: '☀ SUN',
      moon: '☾ MOON',
      hourglass: '⌛ GLASS',
      key: '⚷ KEY',
    };

    for (let i = 0; i < 4; i++) {
      const sx = 24 + i * 150;
      const sym = sequence[i];
      ctx.fillStyle = solved
        ? '#152A1E'
        : sym
          ? '#332613'
          : '#211911';
      ctx.fillRect(sx, 48, 138, 72);

      ctx.strokeStyle = solved
        ? '#4ADE80'
        : sym
          ? '#FFE699'
          : '#786236';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx, 48, 138, 72);

      ctx.fillStyle = solved ? '#4ADE80' : sym ? '#FFF4C8' : '#8A7B65';
      ctx.font = 'bold 24px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym ? glyphMap[sym] : `SLOT ${i + 1}`, sx + 69, 84);
    }

    texture.needsUpdate = true;
  }

  public dispose(): void {
    this.textures.forEach((t) => t.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures = [];
    this.materials = [];
  }
}
