// Shared size, layout and tuning values for the game.
// All positions are in the 960 x 540 design space.

export const WIDTH = 960;
export const HEIGHT = 540;

export const FIELD = {
  horizonY: 300, // where the outfield meets the stands
  groundY: 452, // height 0 of the ball, on the pitch
  pitchLeft: 56,
  pitchTop: 430,
  pitchBottom: 473,
  pitchRight: 912,
};

export const DELIVERY = {
  releaseX: 200, // where the ball leaves the bowler's hand
  releaseH: 86, // release height above the ground
  targetX: 734, // where the bat meets the ball
  stumpsX: 806, // batsman's stumps
  gravity: 600, // px / s^2, "game time" is slowed so the ball is readable
  minPitchX: 500, // short ball (pitches early)
  maxPitchX: 690, // full ball (pitches late)
  minTime: 0.88, // fastest ball: seconds from release to the bat
  maxTime: 1.02, // slowest ball
};

// Bat swing timeline. Angles are degrees, clockwise from "bat pointing up".
// 0.0 - 0.14  backlift up to the top of the swing
// 0.14 - 1.0  downswing through the ball, then follow-through
export const SWING = {
  duration: 0.24, // seconds for the full swing
  backlift: 0.14, // fraction of the swing used for the backlift
  idle: 48,
  top: 70,
  contact: -105, // bat is horizontal-ish, blade at ball height
  end: -150,
};

// Timing window around perfect contact, in seconds (absolute error).
export const TIMING = {
  six: 0.045,
  four: 0.1,
  runs: 0.19,
  edge: 0.3,
};

export const MAX_OUTS = 3;
export const MAX_BALLS = 12;
