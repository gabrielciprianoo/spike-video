import { useCallback, useRef, useState } from "react";
import type { CapturedMedia } from "../types";
import { getSupportedVideoMimeType } from "../lib/supportedMimeType";

const VIDEO_BITS_PER_SECOND = 2_500_000;

interface UseVideoRecorderResult {
  isRecording: boolean;
  startRecording: () => void;
  stopRecording: () => void;
}

export function useVideoRecorder(
  stream: MediaStream | null,
  onRecorded: (media: CapturedMedia) => void,
): UseVideoRecorderResult {
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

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

    recorder.onstop = () => {
      const { width, height } = stream.getVideoTracks()[0]?.getSettings() ?? {};
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      onRecorded({
        kind: "video",
        blob,
        mimeType: recorder.mimeType,
        sizeBytes: blob.size,
        width: width ?? 0,
        height: height ?? 0,
      });
      recorderRef.current = null;
      setIsRecording(false);
    };

    recorder.start();
    recorderRef.current = recorder;
    setIsRecording(true);
  }, [stream, onRecorded]);

  const stopRecording = useCallback(() => {
    recorderRef.current?.stop();
  }, []);

  return { isRecording, startRecording, stopRecording };
}
