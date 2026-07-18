# AGENTS.md

Context and conventions for AI coding agents (Claude Code, Codex, Gemini CLI, etc.) working in this repo.

## What this project is

`spike-video` is a technical spike: capture a photo or a short video (max 30s) from a mobile device's camera in the browser, optimize it client-side, and preview it before a (simulated) upload to S3. No backend, no real S3 upload in this spike — that's explicitly deferred.

## Stack

- React 19 + TypeScript, built with Vite 8
- Package manager: `pnpm`
- No routing library by default — flows are modeled as local state machines in a single component unless a spec says otherwise
- No backend/persistence layer in this spike

## Commands

```bash
pnpm dev      # start dev server
pnpm build    # tsc -b + vite build
pnpm lint     # eslint
pnpm preview  # preview production build
```

## Spec-driven workflow

This repo uses a spec-first workflow via Claude Code skills:

- `specs/NN-slug.md` — one file per feature, numbered sequentially. Each has a `Status` (Draft → In review → Approved → Implemented), scope (in/out), data model, a numbered implementation plan, and boolean acceptance criteria.
- `/spec` — guided, question-driven process to produce a new spec. Does not write code.
- `/spec-impl NN-slug` — implements an **Approved** spec.

**Before implementing a feature, check `specs/` for an approved spec covering it.** If no spec exists for non-trivial work, prefer creating one first rather than improvising scope.

## Conventions

- Specs and their filenames are written in English.
- Camera/media processing code stays dependency-light; only add a library when it clearly simplifies work the platform APIs (`MediaRecorder`, Canvas, `getUserMedia`) don't cover well.
- This is a spike: prefer the simplest implementation that proves the concept over production-grade abstractions, unless a spec says otherwise.
