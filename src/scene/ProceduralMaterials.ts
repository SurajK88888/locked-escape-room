import * as THREE from 'three';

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

    const walnutTex = this.createWoodTexture('#2B1B12', '#1B100A', '#3A2518');
    const medWalnutTex = this.createWoodTexture('#3D271B', '#28180F', '#4E3324');
    const parquetTex = this.createParquetTexture();
    const plasterTex = this.createPlasterTexture();
    const rugTex = this.createRugTexture();

    this.darkWalnut = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        roughness: 0.42,
        metalness: 0.05,
      }),
    );

    this.mediumWalnut = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: medWalnutTex,
        roughness: 0.55,
        metalness: 0.04,
      }),
    );

    this.parquetFloor = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: parquetTex,
        roughness: 0.48,
        metalness: 0.05,
      }),
    );

    this.plasterWall = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: plasterTex,
        roughness: 0.85,
        metalness: 0.02,
      }),
    );

    this.antiqueBrass = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#C9A23F'),
        roughness: 0.24,
        metalness: 0.92,
        anisotropy: 0.65,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3,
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
        color: new THREE.Color('#1B362C'),
        roughness: 0.68,
        metalness: 0.04,
      }),
    );

    this.emeraldGlass = this.trackMaterial(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#1F6E4A'),
        roughness: 0.15,
        metalness: 0.05,
        transmission: this.isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.86 : 1.0,
        ior: 1.52,
        thickness: 0.4,
        emissive: new THREE.Color('#184D32'),
        emissiveIntensity: 0.45,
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
        color: new THREE.Color('#E6D7B9'),
        roughness: 0.78,
        metalness: 0.0,
      }),
    );

    this.warmFilament = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#FFE299'),
        emissive: new THREE.Color('#FFAE42'),
        emissiveIntensity: 2.4,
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

  private registerTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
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

  private createWoodTexture(baseHex: string, darkHex: string, highlightHex: string): THREE.CanvasTexture {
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

    ctx.fillStyle = '#261810';
    ctx.fillRect(0, 0, 512, 512);

    const tones = ['#2C1C12', '#352217', '#23150D', '#3B261A'];
    const plankW = 64;
    const plankH = 16;

    for (let y = 0; y < 512; y += plankH) {
      for (let x = 0; x < 512; x += plankW) {
        const idx = ((x / plankW) + (y / plankH)) % tones.length;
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

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#595045');
    grad.addColorStop(1, '#443C33');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle aged mottled patina
    for (let i = 0; i < 400; i++) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 512;
      const r = 8 + (i % 18);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 24, 18, 0.05)' : 'rgba(120, 108, 94, 0.04)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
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

    // Outer antique gold and deep green borders
    ctx.strokeStyle = '#9C7B38';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.strokeStyle = '#1E352B';
    ctx.lineWidth = 22;
    ctx.strokeRect(48, 48, 416, 416);

    ctx.strokeStyle = '#B89446';
    ctx.lineWidth = 4;
    ctx.strokeRect(68, 68, 376, 376);

    // Central medallion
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

    // Aged ivory dial
    ctx.fillStyle = '#EAE0C8';
    ctx.beginPath();
    ctx.arc(256, 256, 248, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Inner chapter ring
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.stroke();

    // Engraved Roman Clue Tag "I" at top 12-o'clock crest
    ctx.fillStyle = '#C9A23F';
    ctx.fillRect(216, 54, 80, 34);
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 2;
    ctx.strokeRect(216, 54, 80, 34);

    ctx.fillStyle = '#1A130E';
    ctx.font = 'bold 22px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CLUE I', 256, 71);

    // Hour numerals 1..12
    ctx.font = 'bold 34px "Cinzel", Georgia, serif';
    for (let h = 1; h <= 12; h++) {
      const angle = (h * Math.PI) / 6 - Math.PI / 2;
      const rx = 256 + Math.cos(angle) * 172;
      const ry = 256 + Math.sin(angle) * 172;
      ctx.fillStyle = h === 2 ? '#8E1B1B' : '#1E1812';
      ctx.fillText(String(h), rx, ry);
    }

    // Highlight frozen 2:00 reading
    // Minute hand pointing to 12
    ctx.strokeStyle = '#1A130E';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256, 108);
    ctx.stroke();

    // Hour hand pointing firmly to 2
    const twoAngle = (2 * Math.PI) / 6 - Math.PI / 2;
    ctx.strokeStyle = '#8E1B1B';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(twoAngle) * 126, 256 + Math.sin(twoAngle) * 126);
    ctx.stroke();

    // Center brass cap
    ctx.fillStyle = '#C9A23F';
    ctx.beginPath();
    ctx.arc(256, 256, 14, 0, Math.PI * 2);
    ctx.fill();

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.35,
        metalness: 0.1,
      }),
    );
  }

  public createPaintingCanvasMaterial(): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;

    // Chiaroscuro twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, 384);
    sky.addColorStop(0, '#16202A');
    sky.addColorStop(0.65, '#2E3B36');
    sky.addColorStop(1, '#1B1612');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 384);

    // Classical pediment & architrave
    ctx.fillStyle = '#8A795D';
    ctx.beginPath();
    ctx.moveTo(64, 96);
    ctx.lineTo(256, 34);
    ctx.lineTo(448, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(72, 96, 368, 22);

    // 4 Illuminated Classical Columns (Clue III = 4)
    const colPositions = [110, 198, 286, 374];
    colPositions.forEach((x, idx) => {
      // Column shaft
      const colGrad = ctx.createLinearGradient(x, 0, x + 28, 0);
      colGrad.addColorStop(0, '#E8DCC4');
      colGrad.addColorStop(0.6, '#C4B293');
      colGrad.addColorStop(1, '#6E5E47');
      ctx.fillStyle = colGrad;
      ctx.fillRect(x, 118, 28, 188);

      // Capital & base
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(x - 5, 114, 38, 8);
      ctx.fillRect(x - 6, 302, 40, 10);

      // Subtle numeral above each column
      ctx.fillStyle = '#F3EDE2';
      ctx.font = 'bold 16px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1), x + 14, 108);
    });

    // Stone stylobate steps
    ctx.fillStyle = '#5B4E3C';
    ctx.fillRect(56, 312, 400, 18);

    // Inscribed plaque on canvas bottom
    ctx.fillStyle = '#C9A23F';
    ctx.fillRect(156, 336, 200, 34);
    ctx.fillStyle = '#14100C';
    ctx.font = 'bold 20px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('III · FOUR PILLARS (4)', 256, 353);

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.55,
        metalness: 0.08,
      }),
    );
  }

  public createBrassPlaqueMaterial(label: string): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#C9A23F';
    ctx.fillRect(0, 0, 256, 96);

    ctx.strokeStyle = '#2B1F11';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 84);

    ctx.fillStyle = '#18120B';
    ctx.font = 'bold 30px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 48);

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        metalness: 0.85,
      }),
    );
  }

  public createNumberWheelMaterial(): THREE.MeshStandardMaterial {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#C9A23F';
    ctx.fillRect(0, 0, 128, 1024);

    const step = 1024 / 10;
    for (let d = 0; d < 10; d++) {
      const y = d * step;
      ctx.strokeStyle = '#3A2A14';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, y + 4, 120, step - 8);

      ctx.fillStyle = '#140F0A';
      ctx.font = 'bold 58px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(d), 64, y + step / 2);
    }

    const tex = this.registerTexture(canvas);
    return this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.28,
        metalness: 0.88,
      }),
    );
  }

  public dispose(): void {
    this.textures.forEach((t) => t.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures = [];
    this.materials = [];
  }
}
