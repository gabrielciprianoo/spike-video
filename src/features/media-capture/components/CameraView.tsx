import { useEffect, useRef } from "react";
import { useCamera } from "../hooks/useCamera";
import type { CaptureMode } from "../types";
import { PermissionError } from "./PermissionError";
import styles from "./CameraView.module.css";

interface CameraViewProps {
  mode: CaptureMode;
}

export function CameraView({ mode }: CameraViewProps) {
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

  return (
    <div className={styles.container}>
      <video ref={videoRef} className={styles.video} autoPlay playsInline muted />
    </div>
  );
}
