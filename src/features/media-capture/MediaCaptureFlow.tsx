import { useState } from "react";
import { ModeSelector } from "./components/ModeSelector";
import type { CaptureMode } from "./types";
import styles from "./MediaCaptureFlow.module.css";

export function MediaCaptureFlow() {
  const [captureMode, setCaptureMode] = useState<CaptureMode | null>(null);

  if (captureMode === null) {
    return <ModeSelector onSelect={setCaptureMode} />;
  }

  return (
    <div className={styles.placeholder}>
      Mode selected: {captureMode}. Camera view coming in the next step.
    </div>
  );
}
