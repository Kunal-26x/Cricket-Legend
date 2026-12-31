// All textures in the game are drawn in code. No image files, no copyrighted art.

export function createTextures(scene) {
  makeBallTexture(scene);
  makeCrowdTexture(scene);
}

function makeBallTexture(scene) {
  if (scene.textures.exists('ball')) return;
  const size = 28;
  const canvas = scene.textures.createCanvas('ball', size, size);
  const ctx = canvas.getContext();
  const c = size / 2;
  const r = 11;

  // shaded red leather
  const grad = ctx.createRadialGradient(c - 4, c - 5, 2, c, c, r);
  grad.addColorStop(0, '#ff8a6b');
  grad.addColorStop(0.45, '#e8232a');
  grad.addColorStop(1, '#9c0d19');
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // dark anime-style outline
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#4b0910';
  ctx.stroke();

  // seam and highlight
  ctx.beginPath();
  ctx.moveTo(c - 8, c - 5);
  ctx.quadraticCurveTo(c + 3, c - 1, c - 5, c + 8);
  ctx.strokeStyle = '#fff2dc';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c - 4, c - 5, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();

  canvas.refresh();
}

function makeCrowdTexture(scene) {
  if (scene.textures.exists('crowd')) return;
  const w = 960;
  const h = 132;
  const canvas = scene.textures.createCanvas('crowd', w, h);
  const ctx = canvas.getContext();

  const colors = ['#ff5a5f', '#ffd21f', '#2ec5ff', '#ff8ad8', '#7cff6b', '#ff9f43', '#ffffff', '#a78bfa'];
  const skin = ['#ffd9b3', '#f2bd8f', '#d99a6c', '#ffe4c7'];

  for (let row = 0; row < 6; row++) {
    const y = 16 + row * 20;
    for (let i = 0; i < 60; i++) {
      const x = 6 + i * 16 + (row % 2) * 8;
      const seed = row * 61 + i * 17;
      const wobble = ((seed * 37) % 7) - 3;
      const color = colors[seed % colors.length];

      // shirt
      ctx.beginPath();
      ctx.arc(x, y + wobble, 6.4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(12,18,46,0.8)';
      ctx.stroke();

      // head
      ctx.beginPath();
      ctx.arc(x, y - 7 + wobble, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = skin[(seed >> 2) % skin.length];
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // a few raised hands / mini flags for anime energy
  for (let i = 0; i < 14; i++) {
    const x = 30 + i * 68;
    const y = 30 + (i % 3) * 30;
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x + 16, y - 6);
    ctx.lineTo(x + 24, y + 10);
    ctx.closePath();
    ctx.fillStyle = colors[(i * 3) % colors.length];
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(12,18,46,0.8)';
    ctx.fillStyle = colors[(i * 3) % colors.length];
    ctx.fill();
  }

  canvas.refresh();
}
