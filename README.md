# The Lantern Road

**[Walk the road](https://charu-dev73.github.io/Lantern_Road/)** (headphones on, full screen, scroll slowly)

[![A stone bridge over a moonlit pond, with two glowing figures sharing an umbrella](preview.jpg)](https://charu-dev73.github.io/Lantern_Road/)

> Who would you walk all night to see again?

A small interactive story that runs in the browser. You write a name on a lantern, and a boat carries you through a moonlit garden to someone who has been waiting for you.

It takes a few minutes. The name you type is never saved or sent anywhere, and it is gone when you close the page.

## Things to notice

- Touch the water.
- Look up at the bridge.
- Count the teacups. Then look at them again.
- Someone at the pavilion is missing something that everything else has.

## The world

The garden is inspired by Song dynasty China (960–1279): a stone arch bridge, a pavilion with stacked wooden *dougong* brackets, lotus, and goldfish instead of koi, because the koi we know today were bred later, in Japan. The rest is fantasy.

## How it works

It is plain HTML, CSS and JavaScript with [three.js](https://threejs.org), and no build step. There are no 3D model files: every object is generated in code.

| File | What it does |
| --- | --- |
| `water.js` | Reflections, depth and ripples |
| `garden.js` | The bridge, pavilion, plants, fish and sky |
| `film.js` | Mist, moonlight, focus, colour and the ending |
| `story.js` | The boat and the person who is waiting |
| `memories.js` | The figures made of light |
| `heart.js` | The name and the lantern |
| `sound.js` | Music and water |
| `main.js` | The journey itself |
| `kit.js` | Shared helpers |

To run it on your own computer:

```bash
git clone https://github.com/charu-dev73/Lantern_Road.git
cd Lantern_Road
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, but the music won't play.

It needs a browser with WebGL2. It is graphics-heavy, so it lowers its own quality on slower devices.

## Credits

The melody is original, played on free instrument recordings. See [CREDITS.md](CREDITS.md).
