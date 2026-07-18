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
          : error.message.startsWith("InsecureContext:")
            ? "This page needs to be loaded over HTTPS (or localhost) for the browser to allow camera access. Ask whoever is running the dev server to expose it over HTTPS."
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
