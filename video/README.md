# Mizan Gel: promo video

The demo animation, made in code with [Remotion](https://www.remotion.dev) (React).
About 90 seconds, 1920x1080, 30 fps. No music is included.

The phone screens in `public/screens/` are real screenshots of the app, filled with
an example farm and example gel results. They are labelled as examples in the video.
The gel itself is still a prototype being tested.

## Run it

```bash
npm install
npm run studio   # preview and edit in the browser
npm run render   # writes out/mizan-gel.mp4
```

## Layout

- `src/MizanGel.tsx`: the order of scenes and the transitions between them
- `src/scenes/Story.tsx`: the problem (sand, salt, the gel idea, the salt problem)
- `src/scenes/Product.tsx`: the app (features, water flow, testers, ending)
- `src/components.tsx`: shared pieces (background, phone mockup, animated words)
- `src/theme.ts`: colours and fonts
