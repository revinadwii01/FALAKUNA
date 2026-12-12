import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createIslamicTileTexture(
  renderer: THREE.WebGLRenderer,
  repeatX = 6,
  repeatY = 6
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Cream travertine base
  ctx.fillStyle = '#F2EBE0';
  ctx.fillRect(0, 0, size, size);

  const cell = size / 4;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const cx = gx * cell + cell / 2;
      const cy = gy * cell + cell / 2;

      // Subtle tile border
      ctx.strokeStyle = 'rgba(180, 140, 60, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx * cell + 2, gy * cell + 2, cell - 4, cell - 4);

      // 8-pointed Islamic star (Rub el Hizb)
      ctx.save();
      ctx.translate(cx, cy);
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.rotate((r * Math.PI) / 4);
        ctx.fillStyle = r === 0 ? 'rgba(6, 95, 70, 0.16)' : 'rgba(197, 155, 39, 0.16)';
        ctx.strokeStyle = '#065F46';
        ctx.lineWidth = 1.5;
        const s = cell * 0.56;
        ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.restore();
      }
      // Inner gold dot
      ctx.fillStyle = '#C59B27';
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createLimestoneTexture(
  renderer: THREE.WebGLRenderer,
  repeatX = 4,
  repeatY = 4
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EFE6D5';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = size / cols;
    const offset = (r % 2) * (colW / 2);
    for (let c = -1; c <= cols; c++) {
      const shade = 230 + ((r * 7 + c * 13) % 16);
      ctx.fillStyle = `rgb(${shade}, ${shade - 9}, ${shade - 24})`;
      ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createTeakWoodTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6D3E1E';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * h;
    const alpha = 0.08 + ((i * 19) % 12) * 0.015;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(42, 20, 8, ${alpha})` : `rgba(145, 90, 48, ${alpha})`;
    ctx.lineWidth = 2 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.33, y + Math.sin(i) * 8, w * 0.66, y - Math.cos(i) * 8, w, y);
    ctx.stroke();
  }

  // Carved ornamental gold-inlay band near ends
  ctx.fillStyle = '#C59B27';
  ctx.fillRect(0, 26, w, 10);
  ctx.fillRect(0, h - 36, w, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createDrumheadTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.48);
  grad.addColorStop(0, '#F3DFC1');
  grad.addColorStop(0.75, '#DEC096');
  grad.addColorStop(1, '#A67A4B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric hide rings
  ctx.strokeStyle = 'rgba(110, 72, 36, 0.25)';
  ctx.lineWidth = 3;
  [0.18, 0.32, 0.43].forEach((ratio) => {
    ctx.beginPath();
    ctx.arc(cx, cy, size * ratio, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Brass rivet studs around perimeter
  const rivets = 16;
  for (let i = 0; i < rivets; i++) {
    const angle = (i / rivets) * Math.PI * 2;
    const rx = cx + Math.cos(angle) * (size * 0.43);
    const ry = cy + Math.sin(angle) * (size * 0.43);
    ctx.fillStyle = '#C59B27';
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createDomeRibTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#065F46';
  ctx.fillRect(0, 0, w, h);

  const ribs = 24;
  const ribW = w / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    const g = ctx.createLinearGradient(x, 0, x + ribW, 0);
    g.addColorStop(0, '#044734');
    g.addColorStop(0.5, '#0D8A65');
    g.addColorStop(1, '#044734');
    ctx.fillStyle = g;
    ctx.fillRect(x + 1, 0, ribW - 2, h);

    // Gold rib seam
    ctx.fillStyle = '#C59B27';
    ctx.fillRect(x, 0, 2, h);
  }

  // Ornamental golden lower collar band
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, h - 34, w, 24);
  ctx.fillStyle = '#043927';
  for (let x = 8; x < w; x += 24) {
    ctx.beginPath();
    ctx.arc(x, h - 22, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createBambooWeaveTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#D1A96A';
  ctx.fillRect(0, 0, size, size);

  const step = 24;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const even = ((x / step) + (y / step)) % 2 === 0;
      ctx.fillStyle = even ? '#DFBC82' : '#B98E4F';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  // Emerald trim near base
  ctx.fillStyle = '#065F46';
  ctx.fillRect(0, size - 36, size, 20);
  ctx.fillStyle = '#C59B27';
  ctx.fillRect(0, size - 42, size, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, 'rgba(10, 30, 22, 0.42)');
  grad.addColorStop(0.55, 'rgba(10, 30, 22, 0.16)');
  grad.addColorStop(1, 'rgba(10, 30, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createLabelSprite(
  text: string,
  bgColor = '#043927',
  textColor = '#FAF7F0',
  borderColor = '#C59B27'
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);
  const pad = 16;
  const r = 24;
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 6;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(512 - pad - r, pad);
  ctx.quadraticCurveTo(512 - pad, pad, 512 - pad, pad + r);
  ctx.lineTo(512 - pad, 128 - pad - r);
  ctx.quadraticCurveTo(512 - pad, 128 - pad, 512 - pad - r, 128 - pad);
  ctx.lineTo(pad + r, 128 - pad);
  ctx.quadraticCurveTo(pad, 128 - pad, pad, 128 - pad - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 36px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.7, 1);
  return sprite;
}
