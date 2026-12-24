# The Lantern Road

An interactive 3D story that runs in the browser, set in a moonlit garden inspired by Chinese fantasy.

**Live site:** https://charu-dev73.github.io/Lantern_Road/

## Overview

The visitor writes a name on a lantern and travels by boat through a water garden to a pavilion where someone is waiting. Scrolling controls the journey, and the final scene is interactive.

The name is never saved or sent anywhere. It is gone when the page is closed.

## Features

- Real-time water with reflections, depth, and ripples that respond to the cursor
- Scroll-controlled camera with depth of field, volumetric mist, and film-style colour grading
- Scenery and characters generated entirely in code, with no 3D model files
- Original music that responds to the story, with a mute control
- Layouts for desktop and mobile, with automatic quality adjustment on slower devices

## Built with

- HTML, CSS, and JavaScript
- [three.js](https://threejs.org) and custom GLSL shaders
- Web Audio API

There is no build step.

## Run locally

```bash
git clone https://github.com/charu-dev73/Lantern_Road.git
cd Lantern_Road
python3 -m http.server 8000
```

Open http://localhost:8000 in a browser that supports WebGL2.

## Project structure

| File | Purpose |
| --- | --- |
| `main.js` | Scene setup, camera path, and render loop |
| `water.js` | Water shader, reflections, and ripples |
| `garden.js` | Architecture, plants, fish, and sky |
| `story.js` | Boat and pavilion character |
| `memories.js` | Animated light figures |
| `heart.js` | Name input and lantern interaction |
| `film.js` | Post-processing and sky lanterns |
| `sound.js` | Music and ambient audio |
| `kit.js` | Shared helpers |

## Credits

The music is an original composition using recorded instrument samples. See [CREDITS.md](CREDITS.md) for licences.
