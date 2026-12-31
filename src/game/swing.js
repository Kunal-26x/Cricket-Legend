import { SWING } from './constants';

// Bat angle (degrees) at a point in the swing. s = 0 is the start of the
// swing, s = 1 is the end of the follow-through.
export function batAngleAt(s) {
  if (s <= 0) return SWING.idle;
  if (s < SWING.backlift) {
    return SWING.idle + (SWING.top - SWING.idle) * (s / SWING.backlift);
  }
  const u = (s - SWING.backlift) / (1 - SWING.backlift);
  const ease = 1 - (1 - u) * (1 - u); // fast through the ball, slows at the end
  return SWING.top + (SWING.end - SWING.top) * ease;
}

// Work out at which fraction of the swing the bat passes the contact angle.
const reach = (SWING.top - SWING.contact) / (SWING.top - SWING.end);
export const SWING_CONTACT_AT =
  SWING.backlift + (1 - SWING.backlift) * (1 - Math.sqrt(1 - reach));

// Seconds between pressing swing and the bat reaching the ball.
export const SWING_DELAY = SWING.duration * SWING_CONTACT_AT;
