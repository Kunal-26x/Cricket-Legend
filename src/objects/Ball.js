import Phaser from 'phaser';
import { FIELD, DELIVERY } from '../game/constants';

// The ball moves in a 2D plane: x along the pitch and h = height above the
// ground. Screen position is (x, groundY - h). A shadow stays on the ground.
export class Ball {
  constructor(scene) {
    this.scene = scene;
    this.sprite = scene.add.image(0, 0, 'ball').setDepth(12).setVisible(false);
    this.glow = scene.add.circle(0, 0, 17, 0xfff2a8, 0.35).setDepth(11).setVisible(false);
    this.shadow = scene.add.ellipse(0, 0, 20, 7, 0x000000, 0.3).setDepth(8).setVisible(false);
    this.active = false;
    this.x = 0;
    this.h = 0;
    this.vx = 0;
    this.vy = 0;
    this.pitched = true;
    this.lineOffset = 0;
    this.bounceVy = 0;
  }

  // Start a new delivery from the bowler's hand.
  launch(delivery) {
    this.scene.tweens.killTweensOf([this.sprite, this.shadow, this.glow]);
    this.active = true;
    this.pitched = false;
    this.x = DELIVERY.releaseX;
    this.h = DELIVERY.releaseH;
    this.vx = delivery.vx;
    this.vy = delivery.vy0;
    this.bounceVy = delivery.bounceVy;
    this.lineOffset = delivery.lineOffset;
    this.sprite.setVisible(true).setAlpha(1).setScale(0.92).setRotation(0);
    this.glow.setVisible(true).setAlpha(0.35);
    this.shadow.setVisible(true).setAlpha(0.3);
    this.draw();
  }

  // The bat has connected: send the ball away with a new speed.
  hit(vx, vy) {
    this.pitched = true;
    this.vx = vx;
    this.vy = vy;
    this.lineOffset = 0;
  }

  fadeOut(delay = 0, duration = 200) {
    this.scene.time.delayedCall(delay, () => {
      if (!this.active) return;
      this.scene.tweens.add({
        targets: [this.sprite, this.shadow, this.glow],
        alpha: 0,
        duration,
        onComplete: () => this.hide(),
      });
    });
  }

  hide() {
    this.active = false;
    this.vx = 0;
    this.vy = 0;
    this.sprite.setVisible(false);
    this.glow.setVisible(false);
    this.shadow.setVisible(false);
  }

  update(dt) {
    if (!this.active) return;

    this.x += this.vx * dt;
    this.h += this.vy * dt;
    this.vy -= DELIVERY.gravity * dt;
    this.sprite.rotation += (this.vx / 500) * dt * 5;

    if (this.h <= 0) {
      this.h = 0;
      if (!this.pitched) {
        // first bounce off the pitch
        this.pitched = true;
        this.vy = this.bounceVy;
        this.vx *= 0.98;
      } else if (this.vy < -70) {
        // bounce again, losing energy
        this.vy = -this.vy * 0.45;
        this.vx *= 0.9;
      } else {
        // rolling along the ground
        this.vy = 0;
        this.vx *= Math.pow(0.25, dt);
        if (Math.abs(this.vx) < 12) this.vx = 0;
      }
    }

    if (this.x < -40 || this.x > 1000) {
      this.hide();
      return;
    }

    this.draw();
  }

  draw() {
    const baseY = FIELD.groundY + this.lineOffset;
    const y = baseY - this.h;

    this.sprite.setPosition(this.x, y);
    this.glow.setPosition(this.x, y);

    const shrink = Phaser.Math.Clamp(1 - this.h / 320, 0.35, 1);
    this.shadow.setPosition(this.x, baseY + 3).setScale(shrink).setAlpha(0.3 * shrink);

    const onScreen = this.x > -30 && this.x < 990;
    this.sprite.setVisible(onScreen);
    this.glow.setVisible(onScreen);
    this.shadow.setVisible(onScreen);
  }
}
