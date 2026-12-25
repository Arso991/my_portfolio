// Turning the model by hand, all the way round.
import { clamp, lerp } from "./math";

const TAU = Math.PI * 2;
const MAX_TIP = 1.25;

interface Hand {
  x: number;
  y: number;
  time: number;
  width: number;
  touch: boolean;
  way: 1 | -1;
}

export class Turn {
  /** Angles added to the pose: around, and forwards or backwards. */
  spin = 0;
  tip = 0;
  /** 1 at rest: the labels only show then. */
  still = 1;
  /** 1 while turned: the model keeps one size that fits every angle. */
  loose = 0;

  private hand: Hand | null = null;
  private home = false;
  private spinSpeed = 0;
  private tipSpeed = 0;

  get held() {
    return this.hand !== null;
  }

  /** `width`: the distance that makes a full turn. `reversed`: the model is seen from behind. */
  grab(x: number, y: number, now: number, opts: { width: number; touch: boolean; reversed: boolean }) {
    this.hand = { x, y, time: now, width: opts.width, touch: opts.touch, way: opts.reversed ? -1 : 1 };
    this.home = false;
    this.spinSpeed = this.tipSpeed = 0;
  }

  drag(x: number, y: number, now: number) {
    const { hand } = this;
    if (!hand) return;
    const dt = Math.max(1, now - hand.time);
    const around = ((x - hand.x) / hand.width) * TAU * hand.way;
    const over = hand.touch ? 0 : ((y - hand.y) / hand.width) * 3.4;
    this.spin += around;
    this.tip = clamp(this.tip + over, -MAX_TIP, MAX_TIP);
    this.spinSpeed = lerp(this.spinSpeed, around / dt, 0.5);
    this.tipSpeed = lerp(this.tipSpeed, over / dt, 0.5);
    Object.assign(hand, { x, y, time: now });
  }

  release(now: number) {
    if (this.hand && now - this.hand.time > 80) this.spinSpeed = this.tipSpeed = 0;
    this.hand = null;
  }

  goHome() {
    this.home = this.spin !== 0 || this.tip !== 0;
  }

  /** Moves on by dt milliseconds. True while something still moves. */
  step(dt: number, reducedMotion: boolean): boolean {
    const seconds = dt / 1000;
    if (this.home) {
      const front = Math.round(this.spin / TAU) * TAU;
      const pull = reducedMotion ? 1 : 1 - Math.pow(0.004, seconds);
      this.spin = lerp(this.spin, front, pull);
      this.tip = lerp(this.tip, 0, pull);
      if (Math.abs(this.spin - front) + Math.abs(this.tip) < 0.004) {
        this.spin = this.tip = this.spinSpeed = this.tipSpeed = 0;
        this.home = false;
      }
    } else if (!this.hand) {
      if (reducedMotion) this.spinSpeed = this.tipSpeed = 0;
      this.spin += this.spinSpeed * dt;
      this.tip = clamp(this.tip + this.tipSpeed * dt, -MAX_TIP, MAX_TIP);
      const friction = Math.pow(0.09, seconds);
      this.spinSpeed *= friction;
      this.tipSpeed *= friction * friction;
      if (Math.abs(this.spinSpeed) < 2e-5) this.spinSpeed = 0;
      if (Math.abs(this.tipSpeed) < 2e-5) this.tipSpeed = 0;
    }

    const off = Math.abs(this.spin - Math.round(this.spin / TAU) * TAU) + Math.abs(this.tip);
    const looseGoal = this.hand || off > 0.03 ? 1 : 0;
    const stillGoal = this.hand || this.home || Math.abs(this.spinSpeed) > 1.5e-4 ? 0 : 1;
    this.loose = approach(this.loose, looseGoal, 1 - Math.pow(0.01, seconds));
    this.still = approach(this.still, stillGoal, 1 - Math.pow(0.0004, seconds));

    return (
      this.held ||
      this.home ||
      this.spinSpeed !== 0 ||
      this.tipSpeed !== 0 ||
      this.loose !== looseGoal ||
      this.still !== stillGoal
    );
  }
}

/** Gets there for good: without the last jump the picture would be drawn again for ever. */
const approach = (from: number, to: number, t: number) => {
  const next = lerp(from, to, t);
  return Math.abs(next - to) < 0.002 ? to : next;
};
