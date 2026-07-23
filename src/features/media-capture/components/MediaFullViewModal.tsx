import { getObjectUrl } from "../lib/objectUrlCache";
import type { CapturedMedia } from "../types";
import styles from "./MediaFullViewModal.module.css";

interface MediaFullViewModalProps {
  media: CapturedMedia;
  onClose: () => void;
}

export function MediaFullViewModal({ media, onClose }: MediaFullViewModalProps) {
  const objectUrl = getObjectUrl(media.blob);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.content} onClick={(event) => event.stopPropagation()}>
        <button type="button" className={styles.closeButton} aria-label="Close" onClick={onClose}>
          ×
        </button>
        {media.kind === "photo" ? (
          <img src={objectUrl} alt="Full size capture" className={styles.media} />
        ) : (
          <video src={objectUrl} controls autoPlay className={styles.media} />
        )}
      </div>
    </div>
  );
}
