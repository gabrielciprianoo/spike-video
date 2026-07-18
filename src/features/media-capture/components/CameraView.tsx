import { useEffect, useRef } from "react";
import { useCamera } from "../hooks/useCamera";
import { useVideoRecorder } from "../hooks/useVideoRecorder";
import { capturePhoto } from "../lib/capturePhoto";
import type { CaptureMode, CapturedMedia } from "../types";
import { PermissionError } from "./PermissionError";
import { RecordingTimer } from "./RecordingTimer";
import styles from "./CameraView.module.css";

interface CameraViewProps {
  mode: CaptureMode;
  onCapture: (media: CapturedMedia) => void;
}

export function CameraView({ mode, onCapture }: CameraViewProps) {
  const { stream, error } = useCamera(mode, "environment");
  const videoRef = useRef<HTMLVideoElement>(null);
  const { isRecording, elapsedSeconds, startRecording, stopRecording } = useVideoRecorder(
    stream,
    onCapture,
  );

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
      {mode === "video" && isRecording && <RecordingTimer elapsedSeconds={elapsedSeconds} />}
      {mode === "photo" && (
        <button
          type="button"
          className={styles.captureButton}
          aria-label="Take photo"
          onClick={handleCapturePhoto}
        />
      )}
      {mode === "video" && (
        <button
          type="button"
          className={isRecording ? styles.recordButtonActive : styles.recordButton}
          aria-label={isRecording ? "Stop recording" : "Start recording"}
          onClick={isRecording ? stopRecording : startRecording}
        />
      )}
    </div>
  );
}
