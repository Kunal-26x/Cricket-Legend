import Phaser from 'phaser';

export const RUNUP_MS = 500; // run-up time
export const RELEASE_MS = 160; // time for the bowling arm to come over

const OUT = 0x1a2148;
const START_X = 34;
const CREASE_X = 164;

// The bowler: a small anime figure who runs in from the left and bowls.
// The arm is a separate graphics object that rotates around the shoulder.
export class Bowler {
  constructor(scene, y) {
    this.scene = scene;
    this.baseY = y;
    this.x = START_X;
    this.phase = 'idle';
    this.runStart = 0;

    this.container = scene.add.container(START_X, y).setDepth(9);

    const body = scene.add.graphics();
    drawBowler(body);
    this.container.add(body);

    const armG = scene.add.graphics();
    drawArm(armG);
    this.arm = scene.add.container(6, -72, [armG]);
    this.container.add(this.arm);

    this.reset();
  }

  reset() {
    this.phase = 'idle';
    this.x = START_X;
    this.container.setPosition(START_X, this.baseY);
    this.arm.setRotation(Phaser.Math.DegToRad(-150));
  }

  startRun(time) {
    this.phase = 'run';
    this.runStart = time;
  }

  update(time) {
    if (this.phase === 'run') {
      const u = (time - this.runStart) / RUNUP_MS;
      if (u < 1) {
        this.x = START_X + (CREASE_X - START_X) * u;
        const hop = Math.abs(Math.sin(u * Math.PI * 4)) * 7;
        this.container.setPosition(this.x, this.baseY - hop);
        this.arm.setRotation(Phaser.Math.DegToRad(-150));
        return;
      }
      this.phase = 'release';
      this.releaseStart = this.runStart + RUNUP_MS;
    }

    if (this.phase === 'release') {
      const v = (time - this.releaseStart) / RELEASE_MS;
      // keep still, let the arm come over
      this.container.setPosition(CREASE_X, this.baseY);
      const angle = Phaser.Math.Clamp(-150 + 215 * v, -150, 65);
      this.arm.setRotation(Phaser.Math.DegToRad(angle));
      if (v >= 1) this.phase = 'done';
    }
  }
}

function drawBowler(g) {
  // legs
  g.lineStyle(3, OUT, 1);
  g.fillStyle(0x2b2f8f, 1);
  g.fillRoundedRect(-13, -46, 12, 44, 4);
  g.strokeRoundedRect(-13, -46, 12, 44, 4);
  g.fillRoundedRect(1, -46, 12, 44, 4);
  g.strokeRoundedRect(1, -46, 12, 44, 4);

  // shoes
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(-16, -7, 19, 9, 4);
  g.strokeRoundedRect(-16, -7, 19, 9, 4);
  g.fillRoundedRect(-1, -7, 19, 9, 4);
  g.strokeRoundedRect(-1, -7, 19, 9, 4);

  // torso (hot pink jersey)
  g.fillStyle(0xff4fa3, 1);
  g.fillRoundedRect(-16, -84, 32, 42, 9);
  g.strokeRoundedRect(-16, -84, 32, 42, 9);
  g.fillStyle(0xffd21f, 1);
  g.fillRect(-4, -82, 8, 38);

  // head
  g.fillStyle(0xffd9b3, 1);
  g.fillCircle(3, -98, 13);
  g.strokeCircle(3, -98, 13);

  // purple hair spikes
  const hair = [
    { x: -9, y: -99 },
    { x: -19, y: -112 },
    { x: -7, y: -109 },
    { x: -5, y: -123 },
    { x: 3, y: -110 },
    { x: 14, y: -121 },
    { x: 12, y: -106 },
    { x: 9, y: -97 },
    { x: -2, y: -93 },
  ];
  g.fillStyle(0x6c3cff, 1);
  g.fillPoints(hair, true);
  g.lineStyle(3, OUT, 1);
  g.strokePoints(hair, true);

  // eye
  g.fillStyle(OUT, 1);
  g.fillEllipse(10, -99, 3, 5);

  // cyan headband
  g.fillStyle(0x19c3ff, 1);
  g.fillPoints(
    [
      { x: -11, y: -106 },
      { x: 16, y: -102 },
      { x: 16, y: -96 },
      { x: -11, y: -100 },
    ],
    true
  );
  g.lineStyle(2.4, OUT, 1);
  g.strokePoints(
    [
      { x: -11, y: -106 },
      { x: 16, y: -102 },
      { x: 16, y: -96 },
      { x: -11, y: -100 },
    ],
    true
  );
}

// Arm points to the right (+x) at rotation 0.
function drawArm(g) {
  g.lineStyle(12, OUT, 1);
  g.lineBetween(0, 0, 24, 0);
  g.lineStyle(7, 0xff4fa3, 1);
  g.lineBetween(0, 0, 19, 0);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(25, 0, 5.5);
  g.lineStyle(2.6, OUT, 1);
  g.strokeCircle(25, 0, 5.5);
}
