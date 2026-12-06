import type { RefCallback } from "react";
import type { Step } from "../../../shared/catalog-schema";

/** One catalog step as the builder draws it (data-model §2). */
export type BuilderStepView = {
  step: Step;
  /** 1-based position in the catalog. */
  index: number;
  /** catalog.steps.length */
  total: number;
  open: boolean;
  /** Distinct products in the step with total qty > 0 (D-05). */
  selectedCount: number;
  /** Product ids in rows of two, catalog order (research R-07). */
  pairs: string[][];
  /** An odd last product, drawn alone at single width; undefined when the count is even. */
  single: string | undefined;
};

export type BuilderView = {
  steps: BuilderStepView[];
  /** Header click: opens the step, or closes it when it is the open one (D-06). */
  onToggle: (stepId: string) => void;
  /** Opens the following step and focuses its header; the last step goes to the review (D-06, D-07). */
  onNext: (stepId: string) => void;
  /** The step's region finished collapsing; runs a scroll waiting for it (research R-04). */
  onCollapseEnd: (stepId: string) => void;
  /** Ref for the step's header button, used to focus and scroll it. */
  headerRef: (stepId: string) => RefCallback<HTMLButtonElement>;
};
