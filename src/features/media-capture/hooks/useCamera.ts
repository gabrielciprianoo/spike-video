import { useEffect, useState } from "react";
import type { CaptureMode } from "../types";

export type FacingMode = "environment" | "user";

interface UseCameraResult {
  stream: MediaStream | null;
  error: Error | null;
}

export function useCamera(mode: CaptureMode, facingMode: FacingMode): UseCameraResult {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    navigator.mediaDevices
      .getUserMedia({
        video:
          mode === "video"
            ? { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
            : { facingMode },
        audio: mode === "video",
      })
      .then((mediaStream) => {
        if (cancelled) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }
        setStream(mediaStream);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error("Unable to access the camera"));
        }
      });

    return () => {
      cancelled = true;
      setStream((current) => {
        current?.getTracks().forEach((track) => track.stop());
        return null;
      });
    };
  }, [mode, facingMode]);

  return { stream, error };
}
