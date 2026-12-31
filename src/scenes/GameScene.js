import Phaser from 'phaser';
import { WIDTH, HEIGHT, FIELD, DELIVERY, MAX_OUTS, MAX_BALLS } from '../game/constants';
import { createTextures } from '../game/textures';
import { buildStadium, createStumps } from '../game/field';
import { createDelivery, resolveSwing } from '../game/delivery';
import { SWING_DELAY } from '../game/swing';
import { Batsman } from '../objects/Batsman';
import { Bowler, RUNUP_MS } from '../objects/Bowler';
import { Ball } from '../objects/Ball';

const READY_TIME = 0.9; // seconds of "get ready" before the bowler runs in
const RELEASE_AT = (RUNUP_MS + 100) / 1000; // run-up + arm release = ball leaves the hand
const RESULT_TIME = 1.9; // seconds a result stays on screen

const FONT = 'Impact, "Arial Black", "Trebuchet MS", sans-serif';

// How the ball leaves the bat for each kind of shot.
const SHOTS = {
  six: { vx: -560, vy: 560 },
  four: { vx: -720, vy: 250 },
  runs: { vx: -360, vy: 220 },
  edge: { vx: 120, vy: 330 },
  caught: { vx: 60, vy: 360 },
};

const RESULT_COLORS = {
  six: '#ffd21f',
  four: '#35d6ff',
  runs: '#ffffff',
  edge: '#ff9f43',
  caught: '#ff3b4f',
  bowled: '#ff3b4f',
  miss: '#dfe6ff',
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    this.cameras.main.setBackgroundColor('#0b1026');

    createTextures(this);
    buildStadium(this);

    // stumps at both ends
    this.stumps = createStumps(this, DELIVERY.stumpsX, FIELD.groundY + 2, 46, true);
    createStumps(this, 180, FIELD.groundY - 4, 28, false);

    this.batsman = new Batsman(this, 752, FIELD.groundY + 2);
    this.bowler = new Bowler(this, FIELD.groundY - 8);
    this.ball = new Ball(this);

    this.buildHud();
    this.bindInput();

    this.state = 'idle';
    this.startInnings();
  }

  // ---------------------------------------------------------------- HUD ----

  buildHud() {
    const panel = this.add
      .rectangle(18, 16, 312, 76, 0x0c1433, 0.8)
      .setOrigin(0, 0)
      .setStrokeStyle(3, 0xffd21f)
      .setDepth(30);

    this.runsText = this.add
      .text(34, 22, 'RUNS 0', { fontFamily: FONT, fontSize: '34px', color: '#ffd21f', stroke: '#0a0f2b', strokeThickness: 6 })
      .setDepth(31);
    this.ballsText = this.add
      .text(34, 62, '', { fontFamily: FONT, fontSize: '21px', color: '#ffffff', stroke: '#0a0f2b', strokeThickness: 5 })
      .setDepth(31);

    this.add
      .text(WIDTH - 22, 18, 'CRICKET LEGENDS', { fontFamily: FONT, fontSize: '34px', color: '#ffffff', stroke: '#0a0f2b', strokeThickness: 7 })
      .setOrigin(1, 0)
      .setDepth(31);
    this.add
      .text(WIDTH - 22, 54, 'Rise of the Underdog', { fontFamily: FONT, fontSize: '22px', color: '#ffd21f', stroke: '#0a0f2b', strokeThickness: 6 })
      .setOrigin(1, 0)
      .setDepth(31);

    this.hintText = this.add
      .text(WIDTH / 2, HEIGHT - 14, 'SPACE / TAP to swing  -  time it well for a SIX', {
        fontFamily: FONT,
        fontSize: '22px',
        color: '#ffffff',
        stroke: '#0a0f2b',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 1)
      .setDepth(31);

    // dark banner behind the result text so it stays readable over the crowd
    this.resultBanner = this.add.graphics().setDepth(31).setAlpha(0);
    this.subText = this.add
      .text(WIDTH / 2, 232, '', { fontFamily: FONT, fontSize: '28px', color: '#ffffff', stroke: '#0a0f2b', strokeThickness: 6 })
      .setOrigin(0.5)
      .setDepth(32)
      .setAlpha(0);

    this.resultText = this.add
      .text(WIDTH / 2, 160, '', { fontFamily: FONT, fontSize: '92px', color: '#ffffff', stroke: '#0a0f2b', strokeThickness: 12 })
      .setOrigin(0.5)
      .setDepth(32)
      .setAlpha(0);

    // "innings over" overlay
    this.overlay = this.add.container(0, 0).setDepth(40).setVisible(false);
    const dim = this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x070b1f, 0.74).setOrigin(0);
    const overTitle = this.add
      .text(WIDTH / 2, 190, 'INNINGS OVER', { fontFamily: FONT, fontSize: '80px', color: '#ffd21f', stroke: '#0a0f2b', strokeThickness: 12 })
      .setOrigin(0.5);
    this.overScore = this.add
      .text(WIDTH / 2, 274, '', { fontFamily: FONT, fontSize: '38px', color: '#ffffff', stroke: '#0a0f2b', strokeThickness: 7 })
      .setOrigin(0.5);
    const overAgain = this.add
      .text(WIDTH / 2, 350, 'SPACE / TAP to bat again', { fontFamily: FONT, fontSize: '28px', color: '#35d6ff', stroke: '#0a0f2b', strokeThickness: 6 })
      .setOrigin(0.5);
    this.overlay.add([dim, overTitle, this.overScore, overAgain]);
  }

  updateHud() {
    this.runsText.setText(`RUNS ${this.runs}`);
    const ball = Math.min(this.ballsBowled + 1, MAX_BALLS);
    this.ballsText.setText(`BALL ${ball}/${MAX_BALLS}   OUTS ${this.outs}/${MAX_OUTS}`);
  }

  // -------------------------------------------------------------- INPUT ----

  bindInput() {
    this.input.keyboard.addCapture('SPACE');
    this.input.keyboard.on('keydown-SPACE', (event) => {
      if (event.repeat) return;
      this.handleSwing(this.time.now);
    });
    this.input.on('pointerdown', () => this.handleSwing(this.time.now));
  }

  handleSwing(time) {
    if (this.state === 'gameover') {
      this.startInnings();
      return;
    }
    if (this.state !== 'delivery' || this.swingUsed) return;
    if (!this.ball.active) return;
    if (!this.batsman.swing(time)) return;

    this.swingUsed = true;

    // Time until the ball reaches the bat, compared with how long the swing
    // takes to get there. Negative = early, positive = late.
    const timeToContact = (DELIVERY.targetX - this.ball.x) / this.ball.vx;
    const error = SWING_DELAY - timeToContact;
    const outcome = resolveSwing(error);

    if (outcome) {
      if (this.ball.x >= DELIVERY.targetX) {
        this.applyContact(outcome);
      } else {
        this.pending = outcome; // applied when the ball reaches the bat
      }
    }
    // No outcome = a swing and a miss. The ball keeps going and the miss is
    // judged when it reaches the stumps.
  }

  // ----------------------------------------------------------- GAME LOOP ----

  startInnings() {
    this.runs = 0;
    this.outs = 0;
    this.ballsBowled = 0;
    this.overlay.setVisible(false);
    this.nextBall();
  }

  nextBall() {
    if (this.outs >= MAX_OUTS || this.ballsBowled >= MAX_BALLS) {
      this.endInnings();
      return;
    }

    this.state = 'ready';
    this.stateTime = 0;
    this.pending = null;
    this.spoken = false;
    this.swingUsed = false;
    this.delivery = null;

    this.restoreBails();
    this.batsman.reset();
    this.bowler.reset();
    this.ball.hide();
    this.hideResult();
    this.updateHud();
  }

  hideResult() {
    this.tweens.killTweensOf([this.resultText, this.subText, this.resultBanner]);
    this.resultText.setAlpha(0);
    this.subText.setAlpha(0);
    this.resultBanner.setAlpha(0);
  }

  endInnings() {
    this.state = 'gameover';
    this.ball.hide();
    this.hideResult();
    this.overScore.setText(`${this.runs} runs  -  ${this.outs} out${this.outs === 1 ? '' : 's'} from ${this.ballsBowled} balls`);
    this.overlay.setVisible(true);
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.033);
    this.stateTime += dt;

    this.batsman.update(time);
    this.bowler.update(time);

    switch (this.state) {
      case 'ready':
        if (this.stateTime >= READY_TIME) {
          this.state = 'runup';
          this.stateTime = 0;
          this.bowler.startRun(time);
        }
        break;

      case 'runup':
        if (this.stateTime >= RELEASE_AT) {
          this.releaseBall();
        }
        break;

      case 'delivery':
        this.ball.update(dt);
        this.checkDelivery();
        break;

      case 'result':
        this.ball.update(dt);
        if (this.stateTime >= RESULT_TIME) {
          this.ballsBowled += 1;
          this.nextBall();
        }
        break;

      default:
        break;
    }
  }

  releaseBall() {
    this.delivery = createDelivery();
    this.ball.launch(this.delivery);
    this.state = 'delivery';
    this.stateTime = 0;
  }

  checkDelivery() {
    if (!this.ball.active) return;

    if (this.pending && this.ball.x >= DELIVERY.targetX) {
      this.applyContact(this.pending);
      return;
    }

    if (this.ball.x >= DELIVERY.stumpsX) {
      this.resolveBeaten();
    }
  }

  // The ball reached the bat and the player made contact.
  applyContact(outcome) {
    this.pending = null;
    const shot = SHOTS[outcome.type] || SHOTS.runs;
    this.ball.hit(shot.vx, shot.vy);
    this.finishBall(outcome);
  }

  // The ball got past the bat (no swing, or a swing and a miss).
  resolveBeaten() {
    const d = this.delivery;
    const bowled = d.straight && d.heightAtBat <= 42;

    if (bowled) {
      this.knockBails();
      this.ball.fadeOut(120, 180);
      this.finishBall({ type: 'bowled', runs: 0, out: true, label: 'OUT!', detail: 'Bowled' });
    } else {
      this.ball.fadeOut(160, 180);
      this.finishBall({ type: 'miss', runs: 0, label: 'MISS', detail: 'Dot ball' });
    }
  }

  finishBall(outcome) {
    this.state = 'result';
    this.stateTime = 0;

    this.runs += outcome.runs || 0;
    if (outcome.out) this.outs += 1;
    this.updateHud();
    this.showResult(outcome);
  }

  showResult(outcome) {
    const color = RESULT_COLORS[outcome.type] || '#ffffff';

    // redraw the banner with a border in the result color
    const stroke = Phaser.Display.Color.HexStringToColor(color).color;
    this.resultBanner.clear();
    this.resultBanner.fillStyle(0x0a0f2b, 0.8);
    this.resultBanner.fillRoundedRect(WIDTH / 2 - 300, 98, 600, 164, 28);
    this.resultBanner.lineStyle(5, stroke, 1);
    this.resultBanner.strokeRoundedRect(WIDTH / 2 - 300, 98, 600, 164, 28);
    this.resultBanner.setAlpha(1);

    this.resultText.setText(outcome.label).setColor(color).setAlpha(1).setScale(0.35);
    this.subText.setText(outcome.detail || '').setAlpha(1).setScale(0.8);
    this.tweens.killTweensOf([this.resultText, this.subText, this.resultBanner]);

    this.tweens.add({
      targets: this.resultText,
      scale: 1,
      duration: 280,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: this.subText,
      scale: 1,
      duration: 220,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: [this.resultText, this.subText, this.resultBanner],
      alpha: 0,
      delay: 1150,
      duration: 380,
    });

    if (outcome.type === 'six') {
      this.cameras.main.shake(200, 0.008);
    } else if (outcome.out) {
      this.cameras.main.shake(160, 0.005);
    }
  }

  knockBails() {
    const bails = this.stumps.bails;
    if (!bails) return;
    this.tweens.killTweensOf(bails);
    bails.setAlpha(1);
    this.tweens.add({
      targets: bails,
      y: bails.y - 46,
      x: bails.x + 60,
      angle: 540,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
    });
  }

  restoreBails() {
    const bails = this.stumps.bails;
    if (!bails) return;
    this.tweens.killTweensOf(bails);
    bails.setPosition(this.stumps.homeX, this.stumps.homeY).setAngle(0).setAlpha(1);
  }
}
