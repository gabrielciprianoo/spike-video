import type { CaptureMode } from "../types";
import styles from "./ModeSelector.module.css";

interface ModeSelectorProps {
  onSelect: (mode: CaptureMode) => void;
}

export function ModeSelector({ onSelect }: ModeSelectorProps) {
  return (
    <div className={styles.container}>
      <p className={styles.title}>What do you want to capture?</p>
      <div className={styles.options}>
        <button
          type="button"
          className={styles.option}
          onClick={() => onSelect("photo")}
        >
          Photo
        </button>
        <button
          type="button"
          className={styles.option}
          onClick={() => onSelect("video")}
        >
          Video
        </button>
      </div>
    </div>
  );
}
