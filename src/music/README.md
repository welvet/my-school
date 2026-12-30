# Моя школа: music

Cheerful, simple background music in three moods: `building`, `day`, `evening`. 84 short stems plus 3 star phrases, mixed at random so it does not become one loop.

```js
import { STEMS } from "./stems.js";     // about 23 MB of base64, one string per stem
import { createMusic } from "./music.js";

const music = createMusic({ stems: STEMS, volume: 0.5, mood: "building" });
music.start();            // must come from a click or key press
music.setMood("day");     // crosses over by itself in about 3 seconds
music.star();             // short happy phrase, on the beat; does nothing while the music is off
music.setVolume(0.3);     // 0 to 1
music.stop();             // fades out over 1 second
```

`demo.html` is everything in one file and opens by double click.

## Behaviour

- Importing does nothing. The AudioContext is made by the first `start()`.
- `start()` and `stop()` can be called twice, or right after each other.
- A stem is decoded about 5 seconds before it plays and let go afterwards. Usually 2 to 4 stems are in memory, about 10 MB each, twice that around a change.
- The music pauses while the tab is hidden and continues when it is shown.
- `createMusic({ onSection })` is called with what was just chosen, useful for debugging.

To put it in one HTML file: paste `stems.js` and `music.js` into script blocks. Without modules, remove the word `export`.

## How it chooses

- One section is 8 bars: 23 s building, 18 s day, 27 s evening.
- A section uses one of three chord rows (`path`, `garden`, `window`), never the same one twice running. Only stems of the same row and mood may play together. Ticks go with every row.
- Layers: soft pad, accompaniment, tune, and wooden ticks (day only). About a third of sections have no tune, so there is room to think.
- Nine tunes, the same nine in every mood. All are played before any repeats. Sometimes only half a tune is played. A name ending in `2` is the same tune on another instrument, used only after the first has been heard.
- Building and evening sometimes rest in silence for 5 to 14 seconds. That is intended.
- Fade lengths are random. All chances and ranges are in `RULES` at the top of `music.js`. If the tunes come too often, lower `tune`.

## Sound chain

All layers go into one compressor (threshold -26, ratio 2), then a limiter, then the volume. Keep the game's own sounds out of this chain.
