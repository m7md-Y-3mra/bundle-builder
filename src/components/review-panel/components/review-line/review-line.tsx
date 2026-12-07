import clsx from "clsx";
import { Price } from "../../../price";
import { QuantityStepper } from "../../../quantity-stepper";
import styles from "./review-line.module.css";
import { useReviewLine } from "./use-review-line";
import type { ReviewLineProps } from "./review-line.types";

export function ReviewLine(props: ReviewLineProps) {
  const view = useReviewLine(props);

  return (
    <li className={styles.root}>
      <div className={styles.main}>
        <span className={clsx(styles.thumb, view.thumbClass)}>
          <img src={view.image.src} alt={view.image.alt} />
        </span>
        <p className={styles.name}>{view.name}</p>
        <QuantityStepper
          variant="review"
          quantity={view.quantity}
          canIncrease={view.canIncrease}
          canDecrease={view.canDecrease}
          increaseLabel={view.increaseLabel}
          decreaseLabel={view.decreaseLabel}
          onIncrease={view.increase}
          onDecrease={view.decrease}
        />
      </div>
      <Price
        variant="review"
        price={view.price}
        compareAtPrice={view.compareAtPrice}
        billing={view.billing}
      />
    </li>
  );
}
