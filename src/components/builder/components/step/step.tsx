import clsx from "clsx";
import styles from "./step.module.css";
import { useStep } from "./use-step";
import type { StepProps } from "./step.types";

export function Step({
  step,
  index,
  total,
  open,
  selectedCount,
  headerRef,
  onToggle,
  onNext,
  onCollapseEnd,
  children,
}: StepProps) {
  const view = useStep({ step, open, onCollapseEnd });

  return (
    <section className={clsx(styles.root, open && styles.open)}>
      <p id={view.labelId} className={styles.label}>
        Step {index} of {total}
      </p>
      <div className={styles.panel}>
        <h2 className={styles.h2}>
          <button
            ref={headerRef}
            type="button"
            className={styles.header}
            aria-expanded={open}
            aria-controls={view.regionId}
            aria-labelledby={view.titleId}
            aria-describedby={`${view.labelId} ${view.statusId}`}
            onClick={onToggle}
          >
            <span className={styles.heading}>
              <span className={styles.icon}>
                <img
                  src={step.icon.src}
                  alt=""
                  style={{ width: step.icon.width, height: step.icon.height }}
                />
              </span>
              <span id={view.titleId} className={styles.title}>
                {step.title}
              </span>
            </span>
            <span id={view.statusId} className={styles.status}>
              {open && (
                <>
                  <span>{selectedCount}</span>
                  {" selected"}
                </>
              )}
              <img src={view.caretSrc} alt="" width={12} height={12} />
            </span>
          </button>
        </h2>
        <div
          className={styles.content}
          onTransitionEnd={view.onContentTransitionEnd}
        >
          <div
            id={view.regionId}
            role="region"
            aria-labelledby={view.titleId}
            inert={!open}
            className={styles.region}
          >
            <div className={styles.body}>
              {children}
              <button type="button" className={styles.next} onClick={onNext}>
                {step.nextLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
