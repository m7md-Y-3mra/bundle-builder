import styles from "./summary.module.css";
import { useSummary } from "./use-summary";

export function Summary() {
  const view = useSummary();

  return (
    <div className={styles.root}>
      <div className={styles.card}>
        <div className={styles.totals}>
          <img
            className={styles.badge}
            src={view.badgeSrc}
            alt={view.badgeAlt}
            width={78}
            height={78}
          />
          <div className={styles.pricing}>
            <p className={styles.pill}>{view.financingText}</p>
            <p className={styles.prices}>
              {view.preDiscountText !== undefined && (
                <s className={styles.old}>{view.preDiscountText}</s>
              )}
              <span className={styles.new}>{view.totalText}</span>
            </p>
          </div>
        </div>
        <div className={styles.checkout}>
          {view.savingsText !== undefined && (
            <p className={styles.savings}>{view.savingsText}</p>
          )}
          <div>
            <button
              type="button"
              className={styles.primary}
              onClick={view.onCheckout}
            >
              {view.checkoutLabel}
            </button>
            <p className={styles.message} role="status">
              {view.checkoutMessage && (
                <span key={view.checkoutMessage.key}>
                  {view.checkoutMessage.text}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
      <button type="button" className={styles.save} onClick={view.onSave}>
        {view.saveLabel}
      </button>
      <p className="visually-hidden" role="status">
        {view.saveStatus && (
          <span key={view.saveStatus.key}>{view.saveStatus.text}</span>
        )}
      </p>
    </div>
  );
}
