import Phaser from 'phaser';
import { SWING } from '../game/constants';
import { batAngleAt } from '../game/swing';

const OUT = 0x1a2148;
const HANDS_X = 12;
const HANDS_Y = -56;

// A stylised anime batsman drawn with Phaser graphics.
// Faces left (towards the bowler). The bat is a separate container so it can
// rotate around the hands for the backlift, downswing and follow-through.
export class Batsman {
  constructor(scene, x, y) {
    this.scene = scene;
    this.baseY = y;
    this.swinging = false;
    this.swingStart = 0;
    this.swingEnd = 0;

    this.container = scene.add.container(x, y).setDepth(10);

    const body = scene.add.graphics();
    drawBody(body);
    this.container.add(body);

    const batG = scene.add.graphics();
    drawBat(batG);
    this.bat = scene.add.container(HANDS_X, HANDS_Y, [batG]);
    this.container.add(this.bat);

    this.bat.setRotation(Phaser.Math.DegToRad(SWING.idle));
  }

  // Start a swing. Returns false if a swing is already in progress.
  swing(time) {
    if (this.swinging) return false;
    this.swinging = true;
    this.swingStart = time;
    this.swingEnd = time + SWING.duration * 1000;
    return true;
  }

  reset() {
    this.swinging = false;
    this.bat.setRotation(Phaser.Math.DegToRad(SWING.idle));
  }

  update(time) {
    // gentle idle bob so the batsman never feels frozen
    this.container.y = this.baseY + Math.sin(time * 0.003) * 2;

    if (!this.swinging) {
      const idleAngle = SWING.idle + Math.sin(time * 0.0025) * 5;
      this.bat.setRotation(Phaser.Math.DegToRad(idleAngle));
      return;
    }

    const s = (time - this.swingStart) / (SWING.duration * 1000);
    let angle;

    if (s < 1) {
      angle = batAngleAt(s);
    } else {
      const since = time - this.swingEnd;
      if (since < 110) {
        angle = SWING.end;
      } else if (since < 400) {
        const k = (since - 110) / 290;
        const smooth = k * k * (3 - 2 * k);
        angle = SWING.end + (SWING.idle - SWING.end) * smooth;
      } else {
        this.swinging = false;
        angle = SWING.idle;
      }
    }

    this.bat.setRotation(Phaser.Math.DegToRad(angle));
  }
}

function drawBody(g) {
  // ---- legs and batting pads ----
  g.lineStyle(3, OUT, 1);
  g.fillStyle(0xfff6e0, 1);
  g.fillRoundedRect(-15, -52, 16, 48, 5);
  g.strokeRoundedRect(-15, -52, 16, 48, 5);
  g.fillRoundedRect(1, -52, 16, 48, 5);
  g.strokeRoundedRect(1, -52, 16, 48, 5);

  g.lineStyle(2, 0xd9c7a3, 1);
  g.lineBetween(-13, -34, -1, -34);
  g.lineBetween(3, -34, 15, -34);
  g.lineBetween(-13, -19, -1, -19);
  g.lineBetween(3, -19, 15, -19);

  // shoes
  g.lineStyle(3, OUT, 1);
  g.fillStyle(0xff3b4f, 1);
  g.fillRoundedRect(-21, -7, 23, 9, 4);
  g.strokeRoundedRect(-21, -7, 23, 9, 4);
  g.fillRoundedRect(-3, -7, 23, 9, 4);
  g.strokeRoundedRect(-3, -7, 23, 9, 4);

  // ---- shorts ----
  g.fillStyle(0x19c3ff, 1);
  g.fillRoundedRect(-20, -59, 40, 15, 5);
  g.strokeRoundedRect(-20, -59, 40, 15, 5);

  // ---- torso (bright yellow jersey) ----
  g.fillStyle(0xffd21f, 1);
  g.beginPath();
  g.moveTo(-19, -96);
  g.lineTo(15, -99);
  g.lineTo(21, -56);
  g.lineTo(-22, -56);
  g.closePath();
  g.fillPath();
  g.strokePath();

  // jersey stripe
  g.fillStyle(0xff7a1f, 1);
  g.fillPoints(
    [
      { x: -9, y: -96 },
      { x: 1, y: -97 },
      { x: 4, y: -57 },
      { x: -6, y: -57 },
    ],
    true
  );

  // ---- arms (back arm, then front arm) ----
  g.lineStyle(13, OUT, 1);
  g.lineBetween(-4, -84, HANDS_X, HANDS_Y);
  g.lineStyle(8, 0xffb400, 1);
  g.lineBetween(-4, -84, HANDS_X, HANDS_Y);

  g.lineStyle(13, OUT, 1);
  g.lineBetween(-14, -86, 9, -59);
  g.lineStyle(8, 0xffd21f, 1);
  g.lineBetween(-14, -86, 9, -59);

  // shoulder guard
  g.lineStyle(3, OUT, 1);
  g.fillStyle(0x19c3ff, 1);
  g.fillRoundedRect(-25, -99, 19, 16, 6);
  g.strokeRoundedRect(-25, -99, 19, 16, 6);

  // gloves
  g.fillStyle(0xffffff, 1);
  g.fillCircle(HANDS_X, HANDS_Y, 7.5);
  g.strokeCircle(HANDS_X, HANDS_Y, 7.5);

  // ---- head ----
  g.fillStyle(0xffd9b3, 1);
  g.fillCircle(-2, -108, 16);
  g.strokeCircle(-2, -108, 16);

  // ear
  g.fillStyle(0xffd9b3, 1);
  g.fillCircle(11, -106, 4);
  g.strokeCircle(11, -106, 4);

  // eyes and mouth (focused look, facing left)
  g.fillStyle(OUT, 1);
  g.fillEllipse(-13, -107, 3.4, 6.5);
  g.fillEllipse(-6, -107, 3.4, 6.5);
  g.lineStyle(2.4, OUT, 1);
  g.lineBetween(-16, -113, -10, -111);
  g.lineBetween(-9, -111, -3, -113);
  g.lineStyle(2, 0x8a4a3a, 1);
  g.lineBetween(-12, -99, -6, -99);

  // ---- spiky anime hair ----
  const hair = [
    { x: -21, y: -110 },
    { x: -32, y: -121 },
    { x: -17, y: -123 },
    { x: -19, y: -138 },
    { x: -6, y: -125 },
    { x: 0, y: -143 },
    { x: 7, y: -125 },
    { x: 17, y: -139 },
    { x: 15, y: -121 },
    { x: 29, y: -129 },
    { x: 21, y: -108 },
    { x: 11, y: -99 },
    { x: 6, y: -112 },
    { x: -4, y: -118 },
    { x: -14, y: -117 },
  ];
  g.fillStyle(0x2b2f7a, 1);
  g.fillPoints(hair, true);
  g.lineStyle(3, OUT, 1);
  g.strokePoints(hair, true);

  // hair shine
  g.lineStyle(3, 0x6b7bff, 0.9);
  g.lineBetween(-9, -128, -2, -134);
  g.lineBetween(4, -128, 9, -134);

  // ---- red headband with trailing tails ----
  g.lineStyle(2.6, OUT, 1);
  g.fillStyle(0xff3b4f, 1);
  g.fillPoints(
    [
      { x: 20, y: -112 },
      { x: 46, y: -126 },
      { x: 40, y: -106 },
    ],
    true
  );
  g.strokePoints(
    [
      { x: 20, y: -112 },
      { x: 46, y: -126 },
      { x: 40, y: -106 },
    ],
    true
  );
  g.fillPoints(
    [
      { x: 20, y: -108 },
      { x: 44, y: -96 },
      { x: 32, y: -100 },
    ],
    true
  );
  g.strokePoints(
    [
      { x: 20, y: -108 },
      { x: 44, y: -96 },
      { x: 32, y: -100 },
    ],
    true
  );

  g.fillPoints(
    [
      { x: -19, y: -116 },
      { x: 20, y: -113 },
      { x: 20, y: -105 },
      { x: -19, y: -108 },
    ],
    true
  );
  g.strokePoints(
    [
      { x: -19, y: -116 },
      { x: 20, y: -113 },
      { x: 20, y: -105 },
      { x: -19, y: -108 },
    ],
    true
  );
}

// Bat drawn pointing "up" from the hands. The container rotates it.
function drawBat(g) {
  g.lineStyle(3, OUT, 1);
  g.fillStyle(0x8b4a2b, 1);
  g.fillRoundedRect(-3, -19, 6, 21, 2);
  g.strokeRoundedRect(-3, -19, 6, 21, 2);

  g.fillStyle(0xfff3c9, 1);
  g.fillRoundedRect(-7.5, -66, 15, 49, 4);
  g.strokeRoundedRect(-7.5, -66, 15, 49, 4);

  // bright brand stripe
  g.fillStyle(0xff7a1f, 1);
  g.fillRect(-4, -61, 8, 11);
  g.fillStyle(0x19c3ff, 1);
  g.fillRect(-4, -48, 8, 4);

  // grip tape
  g.lineStyle(2, 0xffffff, 0.95);
  g.lineBetween(-3, -16, 3, -16);
  g.lineBetween(-3, -11, 3, -11);
  g.lineBetween(-3, -6, 3, -6);
}
