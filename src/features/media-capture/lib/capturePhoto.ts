import type { CapturedMedia } from "../types";
import { generateThumbnail } from "./generateThumbnail";

const MAX_DIMENSION = 1920;
const JPEG_QUALITY = 0.8;

export async function capturePhoto(video: HTMLVideoElement): Promise<CapturedMedia> {
  const { videoWidth, videoHeight } = video;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(videoWidth, videoHeight));
  const width = Math.round(videoWidth * scale);
  const height = Math.round(videoHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D context is not available");
  }
  context.drawImage(video, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
  );
  if (!blob) {
    throw new Error("Failed to encode photo");
  }

  const thumbnailUrl = await generateThumbnail(canvas, width, height);
  const capturedAt = new Date().toISOString();

  return {
    kind: "photo",
    blob,
    mimeType: "image/jpeg",
    sizeBytes: blob.size,
    width,
    height,
    thumbnailUrl,
    capturedAt,
  };
}
