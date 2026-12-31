import { WIDTH, HEIGHT, FIELD } from './constants';

const OUTLINE = 0x16204a;

// Draw the whole static stadium: sky, stands with crowd, roof, field stripes,
// boundary rope and the pitch strip.
export function buildStadium(scene) {
  const g = scene.add.graphics().setDepth(0);

  drawSky(g);
  drawStands(scene, g);
  drawField(g);
  drawBoundary(g);
  drawPitch(g);
}

function drawSky(g) {
  // bright daytime sky
  g.fillGradientStyle(0x25b6ff, 0x25b6ff, 0xc9f4ff, 0xc9f4ff, 1);
  g.fillRect(0, 0, WIDTH, 150);

  // sun
  g.fillStyle(0xfff2a8, 0.35);
  g.fillCircle(810, 62, 78);
  g.fillStyle(0xffe066, 0.85);
  g.fillCircle(810, 62, 48);
  g.fillStyle(0xfff9d6, 1);
  g.fillCircle(810, 62, 36);

  // clouds
  cloud(g, 120, 70, 1.1);
  cloud(g, 430, 46, 0.8);
  cloud(g, 620, 92, 0.9);
  cloud(g, 940, 40, 0.7);
}

function cloud(g, x, y, s) {
  g.fillStyle(0xffffff, 0.93);
  g.fillCircle(x, y, 20 * s);
  g.fillCircle(x + 26 * s, y - 9 * s, 26 * s);
  g.fillCircle(x + 56 * s, y + 1 * s, 19 * s);
  g.fillRoundedRect(x - 18 * s, y - 2 * s, 94 * s, 24 * s, 12 * s);
}

function drawStands(scene, g) {
  // dark back wall behind the crowd
  g.fillStyle(0x1c2a66, 1);
  g.fillRect(0, 118, WIDTH, FIELD.horizonY - 118 + 4);

  // crowd texture
  scene.add.image(0, 164, 'crowd').setOrigin(0, 0).setDepth(1);

  // front wall of the stands, right above the grass
  g.fillStyle(0x131f52, 1);
  g.fillRect(0, FIELD.horizonY - 10, WIDTH, 12);
  g.lineStyle(3, OUTLINE, 1);
  g.lineBetween(0, FIELD.horizonY - 10, WIDTH, FIELD.horizonY - 10);
  g.fillStyle(0xffd21f, 0.9);
  g.fillRect(0, FIELD.horizonY - 6, WIDTH, 3);

  // floodlight towers
  floodlight(g, 46, 50);
  floodlight(g, 914, 50);

  // striped awning roof with scalloped edge
  const seg = 48;
  for (let i = 0; i < WIDTH / seg + 1; i++) {
    const color = i % 2 === 0 ? 0xff4d5e : 0xfff1d6;
    g.fillStyle(color, 1);
    g.fillRect(i * seg, 118, seg, 34);
    g.fillCircle(i * seg + seg / 2, 152, seg / 2);
  }
  g.lineStyle(3.5, OUTLINE, 1);
  g.strokeRect(0, 118, WIDTH, 34);
  g.lineStyle(2, 0xb3283a, 0.6);
  for (let i = 0; i <= WIDTH / seg; i++) {
    g.lineBetween(i * seg, 118, i * seg, 152);
  }
}

function floodlight(g, x, y) {
  g.fillStyle(0x2c3a7a, 1);
  g.fillRect(x - 4, y + 16, 8, 96);
  g.fillStyle(0x1a2554, 1);
  g.fillRoundedRect(x - 30, y - 14, 60, 34, 6);
  g.lineStyle(3, OUTLINE, 1);
  g.strokeRoundedRect(x - 30, y - 14, 60, 34, 6);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      g.fillStyle(0xfff6b0, 1);
      g.fillCircle(x - 20 + c * 13.5, y - 5 + r * 13, 4.2);
    }
  }
}

function drawField(g) {
  const top = FIELD.horizonY;
  const bottom = HEIGHT;

  // base green
  g.fillGradientStyle(0x43c463, 0x43c463, 0x2f9f47, 0x2f9f47, 1);
  g.fillRect(0, top, WIDTH, bottom - top);

  // mowed stripes in perspective (wider at the bottom of the screen)
  for (let i = 0; i < 16; i += 2) {
    const t0 = i * 60;
    const t1 = t0 + 60;
    const b0 = 480 + (t0 - 480) * 1.7;
    const b1 = 480 + (t1 - 480) * 1.7;
    g.fillStyle(0x3ab458, 1);
    g.fillPoints(
      [
        { x: t0, y: top },
        { x: t1, y: top },
        { x: b1, y: bottom },
        { x: b0, y: bottom },
      ],
      true
    );
  }

  // soft shadow under the stands
  g.fillStyle(0x0c2a1c, 0.28);
  g.fillRect(0, top, WIDTH, 14);

  // a couple of fielders on the outfield (small, far away)
  fielder(g, 300, 352, 0x19c3ff);
  fielder(g, 590, 340, 0xff9f43);
  fielder(g, 150, 384, 0xff5a8a);
  fielder(g, 760, 366, 0x7cff6b);
}

function fielder(g, x, y, color) {
  g.fillStyle(0x0c2a1c, 0.25);
  g.fillEllipse(x, y + 1, 24, 7);
  g.lineStyle(2.5, OUTLINE, 1);
  g.fillStyle(color, 1);
  g.fillRoundedRect(x - 8, y - 22, 16, 20, 6);
  g.strokeRoundedRect(x - 8, y - 22, 16, 20, 6);
  g.fillStyle(0xffd9b3, 1);
  g.fillCircle(x, y - 28, 6.5);
  g.strokeCircle(x, y - 28, 6.5);
}

function drawBoundary(g) {
  // white boundary rope across the outfield
  g.lineStyle(6, 0x0c2a1c, 0.22);
  g.lineBetween(0, 331, WIDTH, 331);
  g.lineStyle(4, 0xffffff, 0.95);
  g.lineBetween(0, 327, WIDTH, 327);

  // small boundary markers
  for (let x = 40; x < WIDTH; x += 96) {
    g.fillStyle(0xffd21f, 1);
    g.fillCircle(x, 327, 4);
  }
}

function drawPitch(g) {
  const left = FIELD.pitchLeft;
  const right = FIELD.pitchRight;
  const top = FIELD.pitchTop;
  const bottom = FIELD.pitchBottom;
  const w = right - left;
  const h = bottom - top;

  // shadow under the strip
  g.fillStyle(0x0c2a1c, 0.3);
  g.fillRoundedRect(left + 2, top + 6, w, h, 8);

  // base and top surface
  g.lineStyle(3, 0x7a5a2e, 1);
  g.fillStyle(0xd6b477, 1);
  g.fillRoundedRect(left, top, w, h, 8);
  g.strokeRoundedRect(left, top, w, h, 8);
  g.fillStyle(0xf1dcaa, 1);
  g.fillRoundedRect(left + 6, top + 3, w - 12, h - 12, 5);

  // worn patch where the ball pitches
  g.fillStyle(0xc9a763, 0.4);
  g.fillEllipse(600, FIELD.groundY, 210, 16);

  // crease lines
  g.lineStyle(3, 0xffffff, 0.95);
  for (const x of [178, 762, FIELD.stumpsX]) {
    g.lineBetween(x, top + 4, x, top + h - 14);
  }
  // return creases (short marks)
  for (const x of [178, 762]) {
    g.lineBetween(x - 10, bottom - 10, x + 10, bottom - 10);
  }
}

// Create a set of stumps. Returns the graphics and the bails container so the
// scene can knock the bails off when the batsman is bowled.
export function createStumps(scene, x, baseY, height, withBails) {
  const g = scene.add.graphics().setDepth(6);
  const w = Math.max(3, height * 0.075);
  const gap = height * 0.16;
  const topY = baseY - height;

  g.lineStyle(2.5, 0x5c421f, 1);
  for (const dx of [-gap, 0, gap]) {
    g.fillStyle(0xf6e0ae, 1);
    g.fillRoundedRect(x + dx - w / 2, topY, w, height, 1.5);
    g.strokeRoundedRect(x + dx - w / 2, topY, w, height, 1.5);
  }

  let bails = null;
  if (withBails) {
    bails = scene.add.container(x, topY - 1).setDepth(7);
    const bg = scene.add.graphics();
    bg.lineStyle(2, 0x5c421f, 1);
    bg.fillStyle(0xfff0c4, 1);
    bg.fillRoundedRect(-gap - 3, -2, gap, 4, 2);
    bg.strokeRoundedRect(-gap - 3, -2, gap, 4, 2);
    bg.fillRoundedRect(3, -2, gap, 4, 2);
    bg.strokeRoundedRect(3, -2, gap, 4, 2);
    bails.add(bg);
  }

  return { g, bails, homeY: topY - 1, homeX: x };
}
