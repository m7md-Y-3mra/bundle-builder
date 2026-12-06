import { useId } from "react";
import { CARET_DOWN_SRC, CARET_UP_SRC } from "./step.constants";
import type { StepProps, StepView } from "./step.types";

export function useStep({
  step,
  open,
}: Pick<StepProps, "step" | "open">): StepView {
  const base = `${useId()}-${step.id}`;

  return {
    labelId: `${base}-label`,
    titleId: `${base}-title`,
    statusId: `${base}-status`,
    regionId: `${base}-region`,
    caretSrc: open ? CARET_UP_SRC : CARET_DOWN_SRC,
  };
}
