# Botanical Point-Lines Studio

An interactive procedural botanical art experience. The original seven custom flower scenes remain the visual foundation; the application shell is built with Vite and the renderer uses custom WebGL.

## Development

Requirements: Node.js 20.19+.

```bash
npm install
npm run dev
```

## Verification

```bash
npm test
npm run build
npm run preview
```

The test suite exercises the botanical metadata, adaptive-quality selection, deterministic vertex thinning, and all seven procedural scene builders.

## Interaction

- Drag with one pointer to rotate.
- Pinch with two pointers or scroll to zoom.
- Select a specimen from the bottom navigation, or use the arrow keys.
- Space toggles animation pause.
- The viewer toolbar provides previous, pause, camera reset, and fullscreen controls.
- Choose Auto, Low, Balanced, or High rendering quality. Auto mode samples frame times and adjusts geometry density and device-pixel ratio with a cooldown to avoid oscillation.
- Export the current specimen frame as a PNG from the viewer toolbar; capture is requested after the next completed draw so it works with the non-preserved WebGL drawing buffer.

## Architecture

- `src/main.js`: Vite application entry.
- `src/engine.js`: WebGL context, shader program, buffers, animation loop, input handling, and adaptive quality governor.
- `src/geometry-generator.js`: deterministic, testable procedural flower geometry generation.
- `src/geometry-worker.js`: module Worker that runs scene generation away from the main UI thread and transfers typed-array buffers.
- `src/quality.js`: quality tiers, device-aware initial selection, adaptive tier decisions, and deterministic vertex thinning.
- `src/ui.js`: presentation controls and specimen metadata.
- `src/data/flowers.js`: botanical display catalog.
- `src/styles.css`: responsive studio presentation.
- `tests/`: Node.js built-in tests, including all seven scene generators.

The original `botanical-point-lines.html` remains preserved on this branch as a reference.

## Performance and limitations

Scene construction and geometry thinning now run in a Web Worker. The resulting typed arrays are transferred to the main thread and uploaded to reusable WebGL buffers. Auto quality can reduce geometry density and pixel ratio under sustained slow frame delivery.

The adaptive governor uses requestAnimationFrame frame intervals as a practical heuristic; it is not a GPU timer or a formal benchmark. Browser/device profiling is still required before stating device-specific FPS targets. Context restoration currently reloads the page rather than restoring the exact camera and scene state.
