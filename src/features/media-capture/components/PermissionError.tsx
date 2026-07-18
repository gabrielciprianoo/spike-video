import styles from "./PermissionError.module.css";

interface PermissionErrorProps {
  error: Error;
}

export function PermissionError({ error }: PermissionErrorProps) {
  return (
    <div className={styles.container}>
      <p className={styles.title}>Camera access needed</p>
      <p className={styles.message}>
        {error.name === "NotAllowedError"
          ? "Camera permission was denied. Enable camera access for this site in your browser settings, then reload the page."
          : "We couldn't access a camera on this device. Make sure a camera is connected and not in use by another app, then reload the page."}
      </p>
      <button
        type="button"
        className={styles.retry}
        onClick={() => window.location.reload()}
      >
        Try again
      </button>
    </div>
  );
}
