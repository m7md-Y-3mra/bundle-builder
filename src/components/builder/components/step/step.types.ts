import type { ReactNode, Ref } from "react";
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
  /** transitionend of the region wrapper (grid-template-rows); wired with the animation (US3). */
  onCollapseEnd: () => void;
  /** The card grid. */
  children: ReactNode;
};

export type StepView = {
  labelId: string;
  titleId: string;
  statusId: string;
  regionId: string;
  caretSrc: string;
};
