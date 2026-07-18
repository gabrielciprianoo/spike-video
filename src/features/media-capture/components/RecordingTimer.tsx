import { MAX_RECORDING_SECONDS } from "../hooks/useVideoRecorder";
import styles from "./RecordingTimer.module.css";

const WARNING_THRESHOLD_SECONDS = 5;

interface RecordingTimerProps {
  elapsedSeconds: number;
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function RecordingTimer({ elapsedSeconds }: RecordingTimerProps) {
  const remaining = MAX_RECORDING_SECONDS - elapsedSeconds;
  const isWarning = remaining <= WARNING_THRESHOLD_SECONDS;
  const progress = Math.min(1, elapsedSeconds / MAX_RECORDING_SECONDS);

  return (
    <div className={styles.container}>
      <span className={isWarning ? styles.timeWarning : styles.time}>
        {formatTime(elapsedSeconds)}
      </span>
      <div className={styles.progressTrack}>
        <div
          className={isWarning ? styles.progressFillWarning : styles.progressFill}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
