# Mizan Gel: promo video

The demo video, made in code with [Remotion](https://www.remotion.dev) (React).
About 2 minutes (121 s), 1920x1080, 30 fps, with a voiceover, music and sound effects.

The phone screens in `public/screens/` are real screenshots of the app, filled with
an example farm and example gel results. They are labelled as examples in the video.
The gel itself is still a prototype being tested.

## Run it

```bash
npm install
npm run studio   # preview and edit in the browser
npm run render   # writes out/mizan-gel-glass.mp4
```

`npm run render:classic` renders the first, silent version (`out/mizan-gel.mp4`).

## Sound

All audio was made with ElevenLabs:

- Voice: "Tobi" (model eleven_v4). The script is in `audio-src/voiceover-script.txt`.
- Music: one 2-minute instrumental track, kept quiet under the voice.
- Sound effects: button press, swish, riser, tap, pop.

The files used in the video are in `public/audio/`. `audio-src/words-take-a.json` holds the
word timings of the main voiceover (`words-shop.json` and `words-next.json` cover the newer clips).
The captions and the animations are timed from them.

## Layout

- `src/MizanGlass.tsx`: the video. It places the scenes, the voice, the music and the sound effects.
- `src/glass/timeline.ts`: one shared timeline: scene times, captions, sound cues, light colour
- `src/glass/scenes.tsx`: the 15 scenes
- `src/glass/kit.tsx`: glass cards, the moving light, camera, phone, cursor, captions, charts
- `src/MizanGel.tsx`, `src/scenes/`, `src/components.tsx`: the first, silent version
- `src/theme.ts`: colours and fonts
