import { useState } from "react";
import type { CapturedMedia } from "../types";
import { formatBytes } from "../lib/formatBytes";
import { extensionFromMimeType } from "../lib/extensionFromMimeType";
import { generateFileName } from "../lib/generateFileName";
import { MediaFullViewModal } from "./MediaFullViewModal";
import styles from "./CaptureDetails.module.css";

interface CaptureDetailsProps {
  media: CapturedMedia;
  onDiscard: () => void;
}

export function CaptureDetails({ media, onDiscard }: CaptureDetailsProps) {
  const capturedAt = media.capturedAt ?? new Date().toISOString();
  const [fileName, setFileName] = useState(() => generateFileName(media.kind, capturedAt));
  const [saved, setSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const extension = extensionFromMimeType(media.mimeType);
  const thumbnailUrl = media.thumbnailUrl ?? "";

  return (
    <div className={styles.container}>
      <div className={styles.thumbnailWrapper}>
        <button
          type="button"
          className={styles.thumbnailButton}
          aria-label="View full size"
          onClick={() => setIsModalOpen(true)}
        >
          <img src={thumbnailUrl} alt="Capture thumbnail" className={styles.thumbnail} />
        </button>
      </div>

      <div className={styles.fileNameRow}>
        <input
          type="text"
          value={fileName}
          onChange={(event) => setFileName(event.target.value)}
          className={styles.fileNameInput}
          aria-label="File name"
        />
        <span className={styles.extension}>.{extension}</span>
      </div>

      <dl className={styles.metadata}>
        <div className={styles.metadataRow}>
          <dt>Type</dt>
          <dd>{media.kind}</dd>
        </div>
        <div className={styles.metadataRow}>
          <dt>File name</dt>
          <dd>
            {fileName}.{extension}
          </dd>
        </div>
        <div className={styles.metadataRow}>
          <dt>Dimensions</dt>
          <dd>
            {media.width}×{media.height}
          </dd>
        </div>
        <div className={styles.metadataRow}>
          <dt>Size</dt>
          <dd>{formatBytes(media.sizeBytes)}</dd>
        </div>
        {media.kind === "video" && (
          <div className={styles.metadataRow}>
            <dt>Duration</dt>
            <dd>{media.durationSeconds ?? 0}s</dd>
          </div>
        )}
        <div className={styles.metadataRow}>
          <dt>Captured at</dt>
          <dd>{new Date(capturedAt).toLocaleString()}</dd>
        </div>
        <div className={styles.metadataRow}>
          <dt>MIME type</dt>
          <dd>{media.mimeType}</dd>
        </div>
      </dl>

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

      {isModalOpen && (
        <MediaFullViewModal media={media} onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
}
