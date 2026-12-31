import { DELIVERY, TIMING } from './constants';

// Build one delivery: speed, length (where it pitches), line (lateral offset)
// and the vertical speeds that make it pitch at pitchX and arrive at the bat
// at a hittable height.
export function createDelivery(rand = Math.random) {
  const { releaseX, releaseH, targetX, gravity, minPitchX, maxPitchX, minTime, maxTime } = DELIVERY;

  const time = minTime + rand() * (maxTime - minTime); // release -> bat
  const pitchX = minPitchX + rand() * (maxPitchX - minPitchX);
  const line = rand() * 2 - 1; // -1 .. 1, 0 is straight at the stumps

  const vx = (targetX - releaseX) / time;

  // Time from release to the pitch point.
  const tPitch = (pitchX - releaseX) / vx;
  // Vertical speed at release (up is positive) so the ball reaches the ground
  // exactly at tPitch.
  const vy0 = (0.5 * gravity * tPitch * tPitch - releaseH) / tPitch;

  // After pitching, the ball must reach the bat at this height.
  const heightAtBat = 30 + rand() * 16;
  const tBat = (targetX - pitchX) / vx;
  const bounceVy = (heightAtBat + 0.5 * gravity * tBat * tBat) / tBat;

  return {
    time,
    pitchX,
    line,
    lineOffset: line * 7, // small screen shift for depth (seen from the side)
    heightAtBat,
    straight: Math.abs(line) < 0.55,
    vx,
    vy0,
    bounceVy,
    pitchTime: tPitch,
  };
}

// Turn the timing error (press time minus ideal press time, in seconds) into a
// shot result. Returns null when there is no bat contact at all.
//   negative error = swung early, positive = swung late.
export function resolveSwing(error, rand = Math.random) {
  const e = Math.abs(error);

  if (e <= TIMING.six) {
    return { type: 'six', runs: 6, label: 'SIX!', detail: 'Middle of the bat!' };
  }
  if (e <= TIMING.four) {
    return { type: 'four', runs: 4, label: 'FOUR!', detail: 'Timed through the gap' };
  }
  if (e <= TIMING.runs) {
    const runs = rand() < 0.35 ? 2 : 1;
    return { type: 'runs', runs, label: runs === 2 ? '2 RUNS' : '1 RUN', detail: error < 0 ? 'A bit early' : 'A bit late' };
  }
  if (e <= TIMING.edge) {
    if (rand() < 0.3) {
      return { type: 'caught', runs: 0, out: true, label: 'OUT!', detail: 'Caught behind' };
    }
    return { type: 'edge', runs: 1, label: 'EDGE', detail: 'Lucky! 1 run' };
  }
  return null;
}
