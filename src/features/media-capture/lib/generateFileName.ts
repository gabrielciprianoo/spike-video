import type { CaptureMode } from "../types";

export function generateFileName(kind: CaptureMode, capturedAt: string): string {
  const timestamp = capturedAt.slice(0, 19).replace(/:/g, "-");
  return `${kind}-${timestamp}`;
}
