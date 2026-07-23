const EXTENSION_BY_MIME_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "video/webm": "webm",
  "video/mp4": "mp4",
};

export function extensionFromMimeType(mimeType: string): string {
  const baseType = mimeType.split(";")[0].trim();
  return EXTENSION_BY_MIME_TYPE[baseType] ?? baseType.split("/")[1] ?? "bin";
}
