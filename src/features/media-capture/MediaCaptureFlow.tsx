import { useState } from "react";
import { ModeSelector } from "./components/ModeSelector";
import { CameraView } from "./components/CameraView";
import { PreviewScreen } from "./components/PreviewScreen";
import type { CaptureMode, CapturedMedia } from "./types";

export function MediaCaptureFlow() {
  const [captureMode, setCaptureMode] = useState<CaptureMode | null>(null);
  const [capturedMedia, setCapturedMedia] = useState<CapturedMedia | null>(null);

  if (captureMode === null) {
    return <ModeSelector onSelect={setCaptureMode} />;
  }

  if (capturedMedia === null) {
    return <CameraView mode={captureMode} onCapture={setCapturedMedia} />;
  }

  return (
    <PreviewScreen media={capturedMedia} onDiscard={() => setCapturedMedia(null)} />
  );
}
