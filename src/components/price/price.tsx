import clsx from "clsx";
import styles from "./price.module.css";
import { usePrice } from "./use-price";
import type { PriceProps } from "./price.types";

export function Price(props: PriceProps) {
  const { oldText, newText } = usePrice(props);

  return (
    <p
      className={clsx(
        styles.root,
        props.layout === "stacked" && styles.stacked,
      )}
    >
      {oldText !== undefined && <s className={styles.old}>{oldText}</s>}
      <span className={styles.new}>{newText}</span>
    </p>
  );
}
