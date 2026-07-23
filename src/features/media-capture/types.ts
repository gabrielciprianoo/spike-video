export type CaptureMode = "photo" | "video";

export type FlowState =
  | "idle" // mode selected, camera not yet requested
  | "capturing" // live preview / recording in progress
  | "processing" // resizing photo or finalizing video blob
  | "preview" // showing optimized result, waiting for Save/Discard
  | "error"; // permission denied / no camera available

export interface CapturedMedia {
  kind: CaptureMode;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  durationSeconds?: number; // video only
  thumbnailUrl?: string; // object URL, proportional resize to 300px width, generated at capture time
  capturedAt?: string; // ISO timestamp, set when capture finishes (photo ready or video stopped)
}
