import { Price } from "../../../price";
import styles from "./shipping-row.module.css";
import { useShippingRow } from "./use-shipping-row";

export function ShippingRow() {
  const view = useShippingRow();

  return (
    <section aria-label={view.label} className={styles.root}>
      <div className={styles.item}>
        <div className={styles.main}>
          <span className={styles.thumb}>
            <img src={view.iconSrc} alt="" width={29} height={29} />
          </span>
          <p className={styles.name}>{view.title}</p>
        </div>
        <Price
          variant="review"
          price={view.price}
          compareAtPrice={view.compareAtPrice}
          billing="once"
        />
      </div>
    </section>
  );
}
