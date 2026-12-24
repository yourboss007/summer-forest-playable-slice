import * as THREE from 'three';

function canvasTexture(draw, size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = 1;
  texture.needsUpdate = true;
  return texture;
}

function noise(ctx, size, alpha, count) {
  for (let i = 0; i < count; i++) {
    const shade = 70 + Math.floor(Math.random() * 140);
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

export function makeTextures() {
  const grass = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#5aaa4c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#3d9446' : i % 3 === 1 ? '#67c46a' : '#5bb85c';
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * size,
        Math.random() * size,
        5 + Math.random() * 12,
        2 + Math.random() * 5,
        Math.random() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(40, 110, 48, 0.35)' : 'rgba(120, 190, 90, 0.28)';
      ctx.beginPath();
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y - 6 - Math.random() * 5);
      ctx.stroke();
    }
    noise(ctx, size, 0.1, 260);
  }, 64);
  grass.repeat.set(18, 18);

  const stone = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#c9b08a';
    ctx.fillRect(0, 0, size, size);
    const rowH = 18;
    for (let y = 0; y < size; y += rowH) {
      const offset = (y / rowH) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < size; x += 32) {
        const warm = (x + y) % 3 === 0;
        ctx.fillStyle = warm ? '#d7c4a4' : '#bda888';
        ctx.fillRect(x + offset + 1, y + 1, 30, rowH - 2);
        ctx.fillStyle = 'rgba(255, 244, 220, 0.18)';
        ctx.fillRect(x + offset + 2, y + 2, 28, 4);
        ctx.strokeStyle = '#8a765c';
        ctx.strokeRect(x + offset + 1, y + 1, 30, rowH - 2);
      }
    }
    noise(ctx, size, 0.08, 180);
  }, 64);
  stone.repeat.set(3, 3);

  const path = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#cbb58a';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = i % 2 ? '#b89d72' : '#dcc9a0';
      ctx.beginPath();
      ctx.ellipse((i * 37) % size, (i * 53) % size, 16, 10, i, 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, size, 0.12, 180);
  }, 64);
  path.repeat.set(3, 8);

  const water = canvasTexture((ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#3eafd0');
    gradient.addColorStop(0.45, '#7ad8ee');
    gradient.addColorStop(1, '#2f97bc');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 2;
    for (let y = 6; y < size; y += 12) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 6) {
        const yy = y + Math.sin((x + y) * 0.14) * 3.2;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 10, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 64);
  water.repeat.set(2, 8);

  const bark = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#7a4e2c';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#5c3820';
    ctx.lineWidth = 2;
    for (let x = 4; x < size; x += 9) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, size * 0.3, x - 3, size * 0.7, x + 2, size);
      ctx.stroke();
    }
    noise(ctx, size, 0.1, 80);
  });

  const leaf = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#2f8f3c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 2 ? '#3eaa4a' : '#247a32';
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 9, 4, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, size, 0.08, 80);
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
    ctx.fillStyle = '#e09248';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(140, 70, 24, 0.28)';
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 8, 5, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, size, 0.08, 90);
  });

  const gulpHide = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#6d9a3c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = i % 2 ? '#587c30' : '#86b04c';
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, 3 + Math.random() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, size, 0.08, 90);
  });

  const scales = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#f4f0ff';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 10) {
      for (let x = 0; x < size; x += 10) {
        ctx.strokeStyle = 'rgba(70, 30, 130, 0.28)';
        ctx.beginPath();
        ctx.arc(x + ((y / 10) % 2) * 5, y + 2, 5, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
  });
  scales.repeat.set(3, 3);

  const belly = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#ffe0a8';
    ctx.fillRect(0, 0, size, size);
    for (let y = 8; y < size; y += 14) {
      ctx.fillStyle = y % 28 === 8 ? '#f0c878' : '#ffd090';
      ctx.fillRect(0, y, size, 10);
      ctx.strokeStyle = 'rgba(180, 120, 50, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, y + 10);
      ctx.lineTo(size, y + 10);
      ctx.stroke();
    }
  });
  belly.repeat.set(1, 2);

  const wing = canvasTexture((ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#ffd0a0');
    gradient.addColorStop(0.5, '#ffb070');
    gradient.addColorStop(1, '#f08a48');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(160, 70, 30, 0.28)';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 10 + i * 14);
      ctx.quadraticCurveTo(size * 0.5, 20 + i * 12, size, 8 + i * 15);
      ctx.stroke();
    }
  });

  const cape = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#6a2f9a';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(0, 0, size, 10);
    ctx.fillRect(0, size - 10, size, 10);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = 'rgba(40, 10, 70, 0.18)';
      ctx.fillRect(0, 16 + i * 6, size, 2);
    }
  });

  const dirt = canvasTexture((ctx, size) => {
    ctx.fillStyle = '#b89a68';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = i % 2 ? '#a88858' : '#c8ae7c';
      ctx.beginPath();
      ctx.ellipse(Math.random() * size, Math.random() * size, 12, 6, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
    noise(ctx, size, 0.12, 140);
  });
  dirt.repeat.set(2, 10);

  return { grass, stone, path, water, bark, leaf, roof, hide, gulpHide, scales, belly, wing, cape, dirt };
}
