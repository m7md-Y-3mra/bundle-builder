import { Price } from "../../../price";
import styles from "./plan-row.module.css";
import type { PlanRowProps } from "./plan-row.types";
import { usePlanRow } from "./use-plan-row";

export function PlanRow(props: PlanRowProps) {
  const view = usePlanRow(props);

  return (
    <li>
      <div className={styles.root}>
        <p className={styles.name}>
          <img src={view.iconSrc} alt="" className={styles.icon} />
          {view.titleStart}
          {view.accent && <span className={styles.accent}>{view.accent}</span>}
        </p>
        <Price
          variant="review"
          price={view.price}
          compareAtPrice={view.compareAtPrice}
          billing={view.billing}
        />
      </div>
    </li>
  );
}
