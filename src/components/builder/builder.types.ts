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
  /** Wired with the accordion (US3). */
  onToggle: (stepId: string) => void;
  /** Wired with the accordion (US3). */
  onNext: (stepId: string) => void;
};
