import { useEffect, useState } from "react";
import type { CaptureMode } from "../types";

interface UseCameraResult {
  stream: MediaStream | null;
  error: Error | null;
}

function requestCamera(mode: CaptureMode): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return Promise.reject(
      new Error(
        "InsecureContext: camera access requires HTTPS or localhost. Open this page over localhost or a trusted HTTPS URL.",
      ),
    );
  }
  return navigator.mediaDevices.getUserMedia({
    video:
      mode === "video"
        ? { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }
        : { facingMode: "environment" },
    audio: mode === "video",
  });
}

export function useCamera(mode: CaptureMode): UseCameraResult {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    requestCamera(mode)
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
  }, [mode]);

  return { stream, error };
}
