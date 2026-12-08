import { useId, type TransitionEvent } from "react";
import { CARET_DOWN_SRC, CARET_UP_SRC } from "./step.constants";
import type { StepProps, StepView } from "./step.types";

export function useStep({
  step,
  open,
  onCollapseEnd,
}: Pick<StepProps, "step" | "open" | "onCollapseEnd">): StepView {
  const base = `${useId()}-${step.id}`;
  const labelId = `${base}-label`;
  const statusId = `${base}-status`;

  return {
    labelId,
    titleId: `${base}-title`,
    statusId,
    // D-04: the count is read on every step and at every width (on collapsed steps above the
    // phone it is only hidden visually).
    describedBy: `${labelId} ${statusId}`,
    regionId: `${base}-region`,
    caretSrc: open ? CARET_UP_SRC : CARET_DOWN_SRC,
    // Only the wrapper's own row animation ends a collapse; card and button transitions bubble.
    onContentTransitionEnd: (event: TransitionEvent<HTMLDivElement>) => {
      if (
        !open &&
        event.target === event.currentTarget &&
        event.propertyName === "grid-template-rows"
      ) {
        onCollapseEnd();
      }
    },
  };
}
