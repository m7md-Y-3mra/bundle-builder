import styles from "./builder.module.css";
import { ProductCard } from "./components/product-card";
import { Step } from "./components/step";
import { useBuilder } from "./use-builder";

export function Builder() {
  const { steps, onToggle, onNext, onCollapseEnd, headerRef } = useBuilder();

  return (
    <div className={styles.root}>
      {steps.map(
        ({ step, index, total, open, selectedCount, pairs, single }) => (
          <Step
            key={step.id}
            step={step}
            index={index}
            total={total}
            open={open}
            selectedCount={selectedCount}
            headerRef={headerRef(step.id)}
            onToggle={() => onToggle(step.id)}
            onNext={() => onNext(step.id)}
            onCollapseEnd={() => onCollapseEnd(step.id)}
          >
            {/* One grid per step: pair rows, then the lone card as the last child (research R-04;
              reference lines 885–1026). */}
            {(pairs.length > 0 || single !== undefined) && (
              <div className={styles.grid}>
                {pairs.map((pair) => (
                  <div key={pair.join()} className={styles.row}>
                    {pair.map((productId) => (
                      <ProductCard key={productId} productId={productId} />
                    ))}
                  </div>
                ))}
                {single !== undefined && (
                  <div className={styles.single}>
                    <ProductCard productId={single} />
                  </div>
                )}
              </div>
            )}
          </Step>
        ),
      )}
    </div>
  );
}
