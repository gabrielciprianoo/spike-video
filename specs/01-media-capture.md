# SPEC 01 — Mobile Photo/Video Capture and Optimization

> **Status:** Implemented
> **Depends on:** (none, first spec of the project)
> **Date:** 2026-07-18
> **Objective:** Capture a photo or a video (max 30s) from the phone's camera via the browser, optimize it client-side (resize/compression for photos, controlled resolution/bitrate for video), and show a preview before simulating the S3 upload.

## Scope

**In:**

- Screen with a single state machine (`idle` → `capturing` → `preview` → `done`) rendered from one main component, no router.
- Mode selector (Photo / Video) shown before starting capture.
- Live camera preview using `getUserMedia`, back camera only (`facingMode: "environment"`).
- Photo capture: draw current video frame to a `<canvas>`, resize proportionally to a 1920px max side, re-encode as JPEG quality ~0.8.
- Video capture: `MediaRecorder` with audio, resolution constrained to 720p and `videoBitsPerSecond` ~2.5 Mbps at capture time (no post-recording transcode). MIME type auto-detected via `MediaRecorder.isTypeSupported`.
- Hard 30s recording cap: recording stops automatically at 30s.
- Visible countdown during recording: numeric `mm:ss` timer + progress bar, both turning into a warning color in the last 5s.
- Preview screen after capture: renders the processed photo/video, shows resulting file size, and offers "Save" / "Discard & retry".
- "Save" button shows a visual alert/banner stating this is where the S3 upload would happen (no real upload).
- Styling: CSS Modules per component (`Component.module.css`), no CSS-in-JS, no UI library.
- Folder structure: feature-based architecture — code organized under `src/features/<feature-name>/` (components, hooks, lib, styles colocated), not grouped by type at the root.
- Camera permission denied / no camera available: clear error screen with instructions to enable camera access.
- Mobile-first responsive layout, usable on desktop with a webcam for development.

**Out of scope (for future specs):**

- Real S3 upload (or any backend/network call).
- Video transcoding/re-encoding after capture (e.g. ffmpeg.wasm).
- Photo/video editing (cropping, trimming, filters, choosing a cover frame).
- Multi-file / gallery selection (picking existing media from the device library).
- Front/back camera switch (back camera only for this spike).
- Authentication, user accounts, or any persistence between sessions.
- Automated tests.

## Data model

```ts
// src/features/media-capture/types.ts

type CaptureMode = "photo" | "video";

type FlowState =
  | "idle"        // mode selected, camera not yet requested
  | "capturing"   // live preview / recording in progress
  | "processing"  // resizing photo or finalizing video blob
  | "preview"     // showing optimized result, waiting for Save/Discard
  | "error";      // permission denied / no camera available

interface CapturedMedia {
  kind: CaptureMode;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  durationSeconds?: number; // video only
}
```

Conventions:

- `CapturedMedia` always holds the **optimized** result (post-resize for photo, post-capture-constraints for video) — the raw/unprocessed blob is never kept in state.
- `sizeBytes` comes from `blob.size`, shown in the preview screen (e.g. "2.4 MB").
- No data is persisted between sessions; `FlowState` and `CapturedMedia` live only in component state and are lost on reload.

## Implementation plan

1. Scaffold `src/features/media-capture/` with `types.ts` (from Data model) and a `MediaCaptureFlow.tsx` that renders only the Photo/Video `ModeSelector`, wired into `App.tsx`. Runnable: app loads and shows the mode selector.
2. Add `hooks/useCamera.ts` (`getUserMedia`, `facingMode: "environment"`, exposes stream/error) and `components/CameraView.tsx` for the live preview. On permission denied/no camera, render `components/PermissionError.tsx` instead. Runnable: picking a mode shows the live camera feed or a clear error screen.
3. Add `lib/capturePhoto.ts` (canvas draw of current frame, resize to 1920px max side, encode JPEG ~0.8) and wire a capture button in `CameraView` for photo mode, producing a `CapturedMedia` and moving `FlowState` to `preview`.
4. Add `components/PreviewScreen.tsx`: renders the photo, shows `sizeBytes`, and "Save" / "Discard & retry" actions. Discard returns to `capturing`; Save shows a banner stating this is where the S3 upload would happen. Runnable: full photo flow works end-to-end.
5. Add `lib/supportedMimeType.ts` (`MediaRecorder.isTypeSupported` detection) and `hooks/useVideoRecorder.ts` (`MediaRecorder` with audio, 720p constraints, ~2.5 Mbps, start/stop, returns the resulting `CapturedMedia`). Wire a record button in `CameraView` for video mode. Runnable: video mode records and reaches `preview` (manual stop only, no cap yet).
6. Add `components/RecordingTimer.tsx` (mm:ss + progress bar, warning color in the last 5s) and enforce the hard 30s auto-stop inside `useVideoRecorder`. Runnable: recording auto-stops at 30s with a clearly visible countdown.
7. Styling pass: convert all components to CSS Modules (`Component.module.css`), apply mobile-first responsive layout, verify usability both on a real phone and desktop webcam.

## Acceptance criteria

- [ ] App loads with no console errors and shows a Photo/Video mode selector.
- [ ] Selecting a mode requests camera permission and shows a live preview from the back camera.
- [ ] Denying camera permission (or no camera available) shows an error screen with instructions, not a blank/broken UI.
- [ ] Taking a photo produces a JPEG whose longer side is ≤ 1920px.
- [ ] Recording a video and letting it run to the end auto-stops exactly at 30s.
- [ ] During recording, a visible mm:ss timer and progress bar are shown, both changing to a warning color in the last 5 seconds.
- [ ] Recorded video resolution is constrained to 720p and its `videoBitsPerSecond` is set to ~2.5 Mbps at capture time.
- [ ] After capture (photo or video), the preview screen shows the resulting file and its size in a human-readable format (e.g. "2.4 MB").
- [ ] "Discard & retry" on the preview screen returns to the camera view without navigating away from the app.
- [ ] "Save" on the preview screen shows a visible banner/alert stating this is where the S3 upload would occur, and performs no network call.
- [ ] All styling is implemented with CSS Modules, no CSS-in-JS or UI library present in `package.json`.
- [ ] Code is organized under `src/features/media-capture/`, not grouped by type at `src/` root.
- [ ] The flow is usable on a real mobile device (portrait viewport) and on desktop with a webcam.

## Decisions

- **Yes:** `getUserMedia` + `MediaRecorder` for capture. Gives real control over the 30s cap and a custom preview UI, which a native `<input capture>` picker doesn't allow.
- **No:** `<input type="file" capture>`. Simpler but no control over recording duration or in-page preview before saving.
- **Yes:** Hard auto-stop at 30s, with a clearly visible mm:ss timer + progress bar that turns warning-colored in the last 5s. User must never be surprised by the cutoff.
- **No:** Manual-stop-only with a soft warning. Risk of user losing content if they don't stop in time.
- **Yes:** Video optimization via capture-time constraints (720p, ~2.5 Mbps) instead of post-recording transcode. `ffmpeg.wasm`-style transcoding is heavy (multi-MB WASM payload) and slow on mobile — not worth it for a spike.
- **No:** Client-side video transcoding after capture. Deferred indefinitely unless a future spec specifically needs it.
- **Yes:** Photo optimization via Canvas resize (1920px max side) + JPEG re-encode (quality ~0.8). Cheap, synchronous-enough, no dependency needed.
- **Yes:** MIME type auto-detection via `MediaRecorder.isTypeSupported` rather than forcing one format. Required for the recording to work at all across iOS Safari (mp4/h264) and Chrome/Android (webm).
- **Yes:** Video recorded with audio. Matches the intended use case (testimonial/review-style clips), and it's one extra `getUserMedia` constraint, not extra work.
- **Yes:** Back camera only, no front/back switch. A switch button was implemented and tested on a real device, but requesting the front camera reliably failed there (permission/hardware quirk); the back camera alone is sufficient for the spike's goal (capture, optimize, preview), so the feature was cut rather than debugged further.
- **No:** Front/back camera switch. Cut mid-implementation after real-device testing; not essential to prove the capture/optimize/preview flow.
- **Yes:** "Save" only shows a visual banner ("this is where S3 upload would happen"), no real network call. Real upload is explicitly out of scope for this spike.
- **Yes:** CSS Modules per component, no CSS-in-JS, no UI library. Keeps styling scoped without adding a runtime dependency.
- **Yes:** Feature-based folder structure (`src/features/media-capture/...`). Keeps capture logic, hooks, and styles colocated instead of scattering them by file type — easier to delete/replace as a unit once the spike concludes.
- **Yes:** Single component with local state machine (`idle → capturing → preview → error`), no router. The flow is one logical screen; a router would be overhead for this spike.
- **No:** Automated tests. Explicitly out of scope — this is a manual-verification spike.

## Risks

| Risk                                                                 | Mitigation                                                                                          |
| --------------------------------------------------------------------| ----------------------------------------------------------------------------------------------------|
| `getUserMedia` requires a secure context (HTTPS or localhost)        | Documented in README; use HTTPS/tunnel when testing on a real phone against the dev server.          |
| iOS Safari has limited/inconsistent `MediaRecorder` MIME support     | MIME type chosen at runtime via `MediaRecorder.isTypeSupported`, not hardcoded.                       |
| Browsers don't always honor `videoBitsPerSecond` exactly             | Treated as a best-effort target; actual file size is shown to the user in the preview, not asserted. |
| User denies camera permission mid-session (after first grant)        | `useCamera` surfaces the error state again; UI falls back to `PermissionError` screen.                |

## What is **not** in this spec

- Real S3 upload or any backend/network call.
- Video transcoding/re-encoding after capture (e.g. ffmpeg.wasm).
- Photo/video editing (cropping, trimming, filters, cover-frame selection).
- Multi-file / gallery selection from the device library.
- Front/back camera switch (back camera only for this spike).
- Authentication, user accounts, or persistence between sessions.
- Automated tests.

Each one of those, if it lands, goes in its own spec.
