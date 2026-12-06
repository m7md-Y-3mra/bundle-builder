import { useState } from "react";
import { getStepSelectedCount } from "../../domain/selectors";
import { useBundleState, useCatalog } from "../../state";
import type { BuilderStepView, BuilderView } from "./builder.types";

/** Rows of two in catalog order; an odd last product is drawn alone (research R-07). */
function toLayout(
  productIds: string[],
): Pick<BuilderStepView, "pairs" | "single"> {
  const pairs: string[][] = [];
  for (let i = 0; i + 1 < productIds.length; i += 2) {
    pairs.push(productIds.slice(i, i + 2));
  }
  const single =
    productIds.length % 2 === 1 ? productIds[productIds.length - 1] : undefined;
  return { pairs, single };
}

export function useBuilder(): BuilderView {
  const catalog = useCatalog();
  const state = useBundleState();
  // R4: step 1 open on load; UI-only, never saved (research R-02, D-06, D-09).
  const [openStepId] = useState<string | null>(catalog.steps[0]?.id ?? null);

  const total = catalog.steps.length;
  const steps = catalog.steps.map((step, i) => ({
    step,
    index: i + 1,
    total,
    open: step.id === openStepId,
    selectedCount: getStepSelectedCount(catalog, state, step.id),
    ...toLayout(
      catalog.products
        .filter((product) => product.stepId === step.id)
        .map((product) => product.id),
    ),
  }));

  return {
    steps,
    // Toggling and Next are wired with the accordion (US3).
    onToggle: () => {},
    onNext: () => {},
  };
}
