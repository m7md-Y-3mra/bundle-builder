import type { ReactNode, Ref, TransitionEvent } from "react";
import type { Step as CatalogStep } from "../../../../../shared/catalog-schema";

export type StepProps = {
  /** Catalog step (title, icon {src, width, height}, nextLabel). */
  step: CatalogStep;
  /** 1-based position in the catalog. */
  index: number;
  /** catalog.steps.length */
  total: number;
  open: boolean;
  /** Distinct products in the step with total qty > 0 (D-05). */
  selectedCount: number;
  headerRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  onNext: () => void;
  /** transitionend of the closed region wrapper (grid-template-rows): the collapse is over. */
  onCollapseEnd: () => void;
  /** The card grid. */
  children: ReactNode;
};

export type StepView = {
  labelId: string;
  titleId: string;
  statusId: string;
  /** "Step X of Y", plus "N selected" when open (FR-010). */
  describedBy: string;
  regionId: string;
  caretSrc: string;
  /** Calls onCollapseEnd when the closed wrapper's grid-template-rows transition ends. */
  onContentTransitionEnd: (event: TransitionEvent<HTMLDivElement>) => void;
};
