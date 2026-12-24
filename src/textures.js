import * as THREE from 'three';

function canvasTexture(draw, size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function noise(ctx, size, alpha, count) {
  for (let i = 0; i < count; i++) {
    const shade = 80 + Math.floor(Math.random() * 120);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

export function makeTextures() {
  const grass = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#4caf55';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 ? '#3d9a48' : '#67c46a';
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 6 + Math.random() * 10, 3 + Math.random() * 6, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, size, 0.12, 220);
  });
  grass.repeat.set(10, 10);

  const stone = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#cbb89a';
    ctx.fillRect(0, 0, size, size);
    const rowH = 16;
    for (let y = 0; y < size; y += rowH) {
      const offset = (y / rowH) % 2 === 0 ? 0 : 14;
      for (let x = -14; x < size; x += 28) {
        ctx.fillStyle = (x + y) % 3 === 0 ? '#d8c7a8' : '#c2ae90';
        ctx.fillRect(x + offset + 1, y + 1, 26, rowH - 2);
        ctx.strokeStyle = '#8d7b64';
        ctx.strokeRect(x + offset + 1, y + 1, 26, rowH - 2);
      }
    }
    noise(ctx, size, 0.08, 160);
  });
  stone.repeat.set(2, 2);

  const path = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#d2c09a';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 ? '#c4b08a' : '#e0d0ae';
      ctx.fillRect((i * 17) % size, (i * 29) % size, 22, 14);
    }
    noise(ctx, size, 0.1, 140);
  });
  path.repeat.set(4, 4);

  const water = canvasTexture((ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#4eb7d4');
    gradient.addColorStop(0.5, '#7ad4ea');
    gradient.addColorStop(1, '#3aa0c4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    for (let y = 8; y < size; y += 14) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const yy = y + Math.sin((x + y) * 0.12) * 3;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  });
  water.repeat.set(2, 6);

  const bark = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#7a4e2c';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#5c3820';
    for (let x = 4; x < size; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, size * 0.3, x - 3, size * 0.7, x + 2, size);
      ctx.stroke();
    }
  });

  const leaf = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#2f8f3c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 ? '#3eaa4a' : '#247a32';
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 8, 4, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  leaf.repeat.set(2, 2);

  const roof = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#b5526e';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 10) {
      ctx.fillStyle = y % 20 === 0 ? '#c8647e' : '#a44660';
      ctx.fillRect(0, y, size, 8);
      ctx.strokeStyle = '#7a3048';
      ctx.beginPath();
      ctx.moveTo(0, y + 8);
      ctx.lineTo(size, y + 8);
      ctx.stroke();
    }
  });
  roof.repeat.set(3, 2);

  const hide = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#d9843a';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = 'rgba(120, 60, 20, 0.28)';
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 7, 4, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const gulpHide = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#6f8f3a';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = i % 2 ? '#5d7a30' : '#86a84a';
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, 3 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const scales = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#6d3fe0';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        ctx.strokeStyle = 'rgba(40, 16, 90, 0.35)';
        ctx.beginPath();
        ctx.arc(x + ((y / 8) % 2) * 4, y, 4, 0, Math.PI);
        ctx.stroke();
      }
    }
  });
  scales.repeat.set(2, 2);

  return { grass, stone, path, water, bark, leaf, roof, hide, gulpHide, scales };
}
