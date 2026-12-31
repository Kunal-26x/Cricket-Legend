# Cricket Legends: Rise of the Underdog

A small 2D anime cricket game built with **Phaser 3** and **JavaScript** (Vite).
You are the underdog batsman. The bowler runs in, delivers with speed, length
and line variation, and you time your swing to score runs.

Web-first: the game runs in any modern browser and is ready to be wrapped for
Android later (Capacitor or any WebView wrapper). All art is drawn in code, so
there are no copyrighted images.

## Run it

```bash
npm install
npm run dev      # local dev server at http://localhost:3000
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## How to play

- **SPACE** or **tap / click** to swing the bat.
- Time the swing so the bat meets the ball. Press too early or too late and you
  miss or edge it.
- 12 balls per innings, 3 outs. After the innings ends, press SPACE or tap to
  bat again.

### Results

| Timing | Result |
| --- | --- |
| Perfect | **SIX!** (6 runs) |
| Very good | **FOUR!** (4 runs) |
| Good | 1 or 2 runs |
| Poor | **EDGE** (1 run, or caught behind = OUT) |
| No contact | **MISS** (dot ball), or **OUT! Bowled** if the ball is straight and full |

## What is in this build

- Side-on ground scene: bright anime sky, striped awning roof, crowd stands,
  floodlights, mowed outfield stripes, boundary rope, pitch strip, crease lines
  and stumps with bails.
- Animated batsman (idle bob, backlift, downswing, follow-through) and a bowler
  with a run-up and bowling arm.
- Ball physics in a 2D plane (distance along the pitch + height): the ball is
  released from the hand, pitches on the strip, bounces, and reacts to the bat.
- Timing-based batting, runs, outs, result text, HUD and a full ball-by-ball loop.

## Project structure

```
index.html                 page shell (game canvas mount)
vite.config.js             Vite config (relative base for wrapping in Android)
src/
  main.js                  Phaser game config
  scenes/
    GameScene.js           game loop, input, scoring, HUD
  game/
    constants.js           layout and tuning values
    delivery.js            delivery generator + swing timing results
    swing.js               bat swing angle curve and contact timing
    textures.js            procedural ball and crowd textures
    field.js               stadium, field, pitch and stumps drawing
  objects/
    Batsman.js             anime batsman (graphics + swing animation)
    Bowler.js              bowler run-up and arm animation
    Ball.js                ball flight, bounce and shadow
```

## Tuning the game

Open `src/game/constants.js`:

- `DELIVERY.minTime` / `DELIVERY.maxTime`: ball speed range (seconds to the bat).
- `DELIVERY.minPitchX` / `DELIVERY.maxPitchX`: short ball to full ball range.
- `TIMING.six`, `four`, `runs`, `edge`: swing timing windows in seconds.
- `MAX_BALLS`, `MAX_OUTS`: innings length.

## Wrapping for Android later (not done yet)

The build uses relative asset paths (`base: './'`), so it can be copied into an
Android WebView shell:

```bash
npm run build
npx cap add android     # after installing @capacitor/cli and @capacitor/core
npx cap sync android
npx cap open android
```

A landscape orientation lock in the Android manifest is recommended.

## Roadmap ideas

- More shot directions (leg side / off side) with lofted and ground shots
- Fielders and catches, run-outs, strike rotation
- Bowler types and difficulty levels
- Sprite frames or a small texture atlas for richer animation
- Sound effects and music
- Career mode: "Rise of the Underdog" story, upgrades, tournaments

## Credits

Built by Kunal (`Kunal-26x`) with Phaser 3 and Vite. All visuals are procedural.
