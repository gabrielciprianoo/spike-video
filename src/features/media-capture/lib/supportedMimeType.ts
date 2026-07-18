const CANDIDATE_VIDEO_MIME_TYPES = [
  "video/mp4;codecs=avc1,mp4a.40.2",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "video/mp4",
];

export function getSupportedVideoMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") {
    return null;
  }
  return CANDIDATE_VIDEO_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}
