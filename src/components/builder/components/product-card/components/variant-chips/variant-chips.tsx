import clsx from "clsx";
import styles from "./variant-chips.module.css";
import { useVariantChips } from "./use-variant-chips";
import type { VariantChipsProps } from "./variant-chips.types";

export function VariantChips(props: VariantChipsProps) {
  const { groupLabel } = useVariantChips(props);

  return (
    <div className={styles.root} role="group" aria-label={groupLabel}>
      {props.chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className={clsx(styles.chip, chip.pressed && styles.pressed)}
          aria-pressed={chip.pressed}
          onClick={() => props.onSelect(chip.id)}
        >
          <img
            className={styles.thumb}
            src={chip.swatch.src}
            alt=""
            style={{ width: chip.swatch.width, height: chip.swatch.height }}
          />
          {chip.label}
        </button>
      ))}
    </div>
  );
}
