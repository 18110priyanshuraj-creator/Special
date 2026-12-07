# Botanical Point-Lines Studio

An interactive procedural botanical art experience built with custom WebGL and a lightweight Vite application shell.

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

## Interaction

- Drag with one pointer to rotate the specimen.
- Pinch with two pointers or scroll to zoom.
- Use the flower selector or arrow keys to navigate.
- Space toggles animation pause.
- The viewer toolbar provides previous, pause, camera reset and fullscreen controls.

## Architecture

- `src/engine.js`: migrated procedural WebGL scene generator and renderer.
- `src/ui.js`: presentation controls and specimen metadata.
- `src/data/flowers.js`: botanical display catalog.
- `src/styles.css`: responsive studio presentation.
- `tests/`: Node.js built-in test suite.

The original `botanical-point-lines.html` is retained on this branch as a reference while the modular application is developed.

## Scope and limitations

The first migration phase preserves the existing procedural geometry. Geometry generation still runs on the main thread; worker-based generation, adaptive quality tiers, richer lighting, and broader device testing remain subsequent engineering phases. WebGL context restoration currently recovers by reloading the page, which reinitializes the renderer rather than preserving the active camera state.
