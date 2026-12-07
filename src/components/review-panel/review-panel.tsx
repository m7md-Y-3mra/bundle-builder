import { PlanRow } from "./components/plan-row";
import { ReviewGroup } from "./components/review-group";
import { ReviewLine } from "./components/review-line";
import { ShippingRow } from "./components/shipping-row";
import { Summary } from "./components/summary";
import { REVIEW_INTRO_TEXT } from "./review-panel.constants";
import styles from "./review-panel.module.css";
import { useReviewPanel } from "./use-review-panel";

export function ReviewPanel() {
  const { headingId, groups } = useReviewPanel();

  return (
    <aside className={styles.root} aria-labelledby={headingId}>
      <p className={styles.label}>Review</p>
      <div className={styles.body}>
        <div className={styles.intro}>
          <h2 id={headingId} tabIndex={-1} className={styles.title}>
            Your security system
          </h2>
          <p className={styles.text}>{REVIEW_INTRO_TEXT}</p>
        </div>
        <div className={styles.groups}>
          {groups.map((group) => (
            <ReviewGroup key={group.id} title={group.title}>
              {group.rows.map((row) =>
                row.kind === "plan" ? (
                  <PlanRow key={row.key} line={row.line} />
                ) : (
                  <ReviewLine key={row.key} line={row.line} />
                ),
              )}
            </ReviewGroup>
          ))}
          <ShippingRow />
        </div>
        <Summary />
      </div>
    </aside>
  );
}
