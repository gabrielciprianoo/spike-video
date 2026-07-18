import { useState } from "react";
import { ModeSelector } from "./components/ModeSelector";
import { CameraView } from "./components/CameraView";
import type { CaptureMode, CapturedMedia } from "./types";
import styles from "./MediaCaptureFlow.module.css";

export function MediaCaptureFlow() {
  const [captureMode, setCaptureMode] = useState<CaptureMode | null>(null);
  const [capturedMedia, setCapturedMedia] = useState<CapturedMedia | null>(null);

  if (captureMode === null) {
    return <ModeSelector onSelect={setCaptureMode} />;
  }

  if (capturedMedia === null) {
    return <CameraView mode={captureMode} onCapture={setCapturedMedia} />;
  }

  const sizeKb = (capturedMedia.sizeBytes / 1024).toFixed(1);
  return (
    <div className={styles.placeholder}>
      Captured {capturedMedia.kind}: {capturedMedia.width}x{capturedMedia.height}, {sizeKb} KB.
      Preview screen coming in the next step.
    </div>
  );
}
