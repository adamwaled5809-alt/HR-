# NEXORA — 25-second motion graphics advertisement

A procedural motion-graphics composition built with HTML5 Canvas, JavaScript, CSS, GSAP, and Three.js. All visuals are generated in code; no static image assets are used.

## Run

```bash
npm install
npm run dev
```

The playback interface includes Play/Pause, Restart, timeline seeking, current timestamp, and video export.

## Browser export

`Export video` uses `canvas.captureStream()` and `MediaRecorder`. It downloads MP4 when the browser supports H.264 recording, otherwise WebM. Real-time capture quality depends on the device's rendering performance.

## Exact 25-second master

```bash
npx playwright install chromium
npm run render:frames
```

This renders 750 deterministic frames and uses FFmpeg to create `artifacts/nexora-25s.mp4`.

Verified master:

- H.264 MP4
- 1920×1080
- 30 FPS
- 750 frames
- 25.000000 seconds

## Additional checks

```bash
npm run build
npm run render
```

`npm run render` captures inspection frames and tests the browser's real-time MediaRecorder export.
