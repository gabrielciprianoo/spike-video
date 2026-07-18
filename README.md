# spike-video

Technical spike to validate capturing photos/videos from a mobile device's browser, optimizing them client-side (resize/compression), and previewing the result before upload.

This is an exploratory project, not production code. Features are scoped and tracked as specs in [`specs/`](./specs).

## Stack

- React 19 + TypeScript
- Vite 8
- No backend, no persistence — everything runs client-side in this spike

## Getting started

```bash
pnpm install
pnpm dev
```

Camera capture APIs (`getUserMedia`) require either `localhost` or HTTPS. To test on a real phone during development, expose the Vite dev server over HTTPS/tunnel or use `--host` with a trusted local certificate.

Other scripts:

```bash
pnpm build     # type-check + production build
pnpm lint      # eslint
pnpm preview   # preview the production build
```

## Spec-driven workflow

Features are defined in [`specs/`](./specs) before being implemented. Each spec describes scope, data model, implementation plan, and acceptance criteria. See `specs/01-*.md` for the first one (mobile photo/video capture and optimization).

For AI coding agents working in this repo, see [`AGENTS.md`](./AGENTS.md).
