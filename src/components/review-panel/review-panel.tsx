import styles from "./review-panel.module.css";
import { useReviewPanel } from "./use-review-panel";

export function ReviewPanel() {
  const { headingId } = useReviewPanel();

  return (
    <aside className={styles.root} aria-labelledby={headingId}>
      <p className={styles.label}>Review</p>
      <div className={styles.body}>
        <div className={styles.intro}>
          <h2 id={headingId} tabIndex={-1} className={styles.title}>
            Your security system
          </h2>
        </div>
      </div>
    </aside>
  );
}
