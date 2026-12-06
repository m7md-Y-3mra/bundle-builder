import clsx from "clsx";
import styles from "./quantity-stepper.module.css";
import {
  ICON_MINUS_ACTIVE,
  ICON_MINUS_MUTED,
  ICON_PLUS,
} from "./quantity-stepper.constants";
import { useQuantityStepper } from "./use-quantity-stepper";
import type { QuantityStepperProps } from "./quantity-stepper.types";

export function QuantityStepper(props: QuantityStepperProps) {
  const { minusMuted, plusMuted } = useQuantityStepper(props);

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={clsx(styles.btn, minusMuted && styles.muted)}
        aria-label={props.decreaseLabel}
        disabled={!props.canDecrease}
        onClick={props.onDecrease}
      >
        <img
          className={styles.iconActive}
          src={ICON_MINUS_ACTIVE}
          alt=""
          width={8}
          height={1.6}
        />
        <img
          className={styles.iconMuted}
          src={ICON_MINUS_MUTED}
          alt=""
          width={8}
          height={1.6}
        />
      </button>
      <span className={styles.value} aria-live="polite">
        {props.quantity}
      </span>
      <button
        type="button"
        className={clsx(styles.btn, styles.plus, plusMuted && styles.muted)}
        aria-label={props.increaseLabel}
        disabled={!props.canIncrease}
        onClick={props.onIncrease}
      >
        <img src={ICON_PLUS} alt="" width={8} height={8} />
      </button>
    </div>
  );
}
