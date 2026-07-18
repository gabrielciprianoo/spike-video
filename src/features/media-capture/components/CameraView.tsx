import { useEffect, useRef } from "react";
import { useCamera } from "../hooks/useCamera";
import { capturePhoto } from "../lib/capturePhoto";
import type { CaptureMode, CapturedMedia } from "../types";
import { PermissionError } from "./PermissionError";
import styles from "./CameraView.module.css";

interface CameraViewProps {
  mode: CaptureMode;
  onCapture: (media: CapturedMedia) => void;
}

export function CameraView({ mode, onCapture }: CameraViewProps) {
  const { stream, error } = useCamera(mode, "environment");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  if (error) {
    return <PermissionError error={error} />;
  }

  async function handleCapturePhoto() {
    if (!videoRef.current) return;
    const media = await capturePhoto(videoRef.current);
    onCapture(media);
  }

  return (
    <div className={styles.container}>
      <video ref={videoRef} className={styles.video} autoPlay playsInline muted />
      {mode === "photo" && (
        <button
          type="button"
          className={styles.captureButton}
          aria-label="Take photo"
          onClick={handleCapturePhoto}
        />
      )}
    </div>
  );
}
