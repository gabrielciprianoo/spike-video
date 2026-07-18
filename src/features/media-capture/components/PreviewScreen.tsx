import { useEffect, useMemo, useState } from "react";
import type { CapturedMedia } from "../types";
import { formatBytes } from "../lib/formatBytes";
import styles from "./PreviewScreen.module.css";

interface PreviewScreenProps {
  media: CapturedMedia;
  onDiscard: () => void;
}

export function PreviewScreen({ media, onDiscard }: PreviewScreenProps) {
  const [saved, setSaved] = useState(false);
  const objectUrl = useMemo(() => URL.createObjectURL(media.blob), [media.blob]);

  useEffect(() => {
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  return (
    <div className={styles.container}>
      <div className={styles.mediaWrapper}>
        {media.kind === "photo" ? (
          <img src={objectUrl} alt="Captured preview" className={styles.media} />
        ) : (
          <video src={objectUrl} controls className={styles.media} />
        )}
      </div>
      <p className={styles.size}>{formatBytes(media.sizeBytes)}</p>
      {saved ? (
        <p className={styles.banner}>This is where the upload to S3 would happen.</p>
      ) : (
        <div className={styles.actions}>
          <button type="button" className={styles.discard} onClick={onDiscard}>
            Discard &amp; retry
          </button>
          <button type="button" className={styles.save} onClick={() => setSaved(true)}>
            Save
          </button>
        </div>
      )}
    </div>
  );
}
