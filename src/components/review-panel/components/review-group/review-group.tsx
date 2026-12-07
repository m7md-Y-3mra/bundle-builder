import styles from "./review-group.module.css";
import type { ReviewGroupProps } from "./review-group.types";
import { useReviewGroup } from "./use-review-group";

export function ReviewGroup({ title, children }: ReviewGroupProps) {
  const view = useReviewGroup({ title });

  return (
    <section aria-label={view.title} className={styles.root}>
      <h3 className={styles.title}>{view.title}</h3>
      <ul className={styles.list}>{children}</ul>
    </section>
  );
}
