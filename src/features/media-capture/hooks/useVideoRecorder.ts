import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { CapturedMedia } from "../types";
import { getSupportedVideoMimeType } from "../lib/supportedMimeType";
import { generateThumbnail } from "../lib/generateThumbnail";

const VIDEO_BITS_PER_SECOND = 2_500_000;
export const MAX_RECORDING_SECONDS = 30;

interface UseVideoRecorderResult {
  isRecording: boolean;
  elapsedSeconds: number;
  startRecording: () => void;
  stopRecording: () => void;
}

export function useVideoRecorder(
  stream: MediaStream | null,
  videoRef: RefObject<HTMLVideoElement | null>,
  onRecorded: (media: CapturedMedia) => void,
): UseVideoRecorderResult {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const elapsedRef = useRef(0);
  const intervalRef = useRef<number | null>(null);
  const thumbnailPromiseRef = useRef<Promise<string> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    recorderRef.current?.stop();
  }, []);

  const captureFirstFrame = useCallback((): Promise<string> => {
    const video = videoRef.current;
    if (!video) {
      return Promise.resolve("");
    }

    const capture = () => generateThumbnail(video, video.videoWidth, video.videoHeight);

    if (video.readyState >= video.HAVE_CURRENT_DATA) {
      return capture();
    }

    return new Promise((resolve) => {
      const handleLoadedData = () => {
        video.removeEventListener("loadeddata", handleLoadedData);
        resolve(capture());
      };
      video.addEventListener("loadeddata", handleLoadedData, { once: true });
    });
  }, [videoRef]);

  const startRecording = useCallback(() => {
    if (!stream || recorderRef.current) {
      return;
    }

    const mimeType = getSupportedVideoMimeType();
    const options: MediaRecorderOptions = { videoBitsPerSecond: VIDEO_BITS_PER_SECOND };
    if (mimeType) {
      options.mimeType = mimeType;
    }
    const recorder = new MediaRecorder(stream, options);
    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      clearTimer();
      const { width, height } = stream.getVideoTracks()[0]?.getSettings() ?? {};
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      const thumbnailUrl = (await thumbnailPromiseRef.current) ?? "";
      onRecorded({
        kind: "video",
        blob,
        mimeType: recorder.mimeType,
        sizeBytes: blob.size,
        width: width ?? 0,
        height: height ?? 0,
        durationSeconds: elapsedRef.current,
        thumbnailUrl,
        capturedAt: new Date().toISOString(),
      });
      recorderRef.current = null;
      setIsRecording(false);
      setElapsedSeconds(0);
      elapsedRef.current = 0;
    };

    recorder.start();
    recorderRef.current = recorder;
    thumbnailPromiseRef.current = captureFirstFrame();
    elapsedRef.current = 0;
    setIsRecording(true);
    setElapsedSeconds(0);

    intervalRef.current = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
      if (elapsedRef.current >= MAX_RECORDING_SECONDS) {
        stopRecording();
      }
    }, 1000);
  }, [stream, onRecorded, clearTimer, stopRecording, captureFirstFrame]);

  useEffect(() => clearTimer, [clearTimer]);

  return { isRecording, elapsedSeconds, startRecording, stopRecording };
}
