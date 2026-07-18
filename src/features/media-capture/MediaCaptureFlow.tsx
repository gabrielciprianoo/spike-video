import { useState } from "react";
import { ModeSelector } from "./components/ModeSelector";
import { CameraView } from "./components/CameraView";
import type { CaptureMode } from "./types";

export function MediaCaptureFlow() {
  const [captureMode, setCaptureMode] = useState<CaptureMode | null>(null);

  if (captureMode === null) {
    return <ModeSelector onSelect={setCaptureMode} />;
  }

  return <CameraView mode={captureMode} />;
}
