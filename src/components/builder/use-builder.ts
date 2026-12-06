import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getStepSelectedCount } from "../../domain/selectors";
import { useBundleState, useCatalog } from "../../state";
import { REVIEW_HEADING_ID } from "../review-panel";
import { ACCORDION_DURATION_MS } from "./builder.constants";
import type { BuilderStepView, BuilderView } from "./builder.types";

/** Next → header (or review column) to the top; header click → only if it is off screen. */
type ScrollMode = "start" | "nearest-if-outside";

/** A scroll waiting for the closing step's collapse (research R-04). */
type PendingScroll = {
  target: Element;
  mode: ScrollMode;
  behavior: ScrollBehavior;
  /** The step whose collapse moves the target; null = nothing collapses, scroll at once. */
  closingStepId: string | null;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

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

function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function isOutsideViewport(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return rect.top < 0 || rect.bottom > window.innerHeight;
}

function runScroll({ target, mode, behavior }: PendingScroll): void {
  if (mode === "start") {
    target.scrollIntoView({ block: "start", behavior });
  } else if (isOutsideViewport(target)) {
    target.scrollIntoView({ block: "nearest", behavior });
  }
}

export function useBuilder(): BuilderView {
  const catalog = useCatalog();
  const state = useBundleState();
  // R4: step 1 open on load; UI-only, never saved (research R-02, D-06, D-09).
  const [openStepId, setOpenStepId] = useState<string | null>(
    catalog.steps[0]?.id ?? null,
  );
  const headers = useRef(new Map<string, HTMLButtonElement>());
  const pending = useRef<PendingScroll | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function clearTimer() {
    clearTimeout(timer.current);
    timer.current = undefined;
  }

  function flushPending() {
    clearTimer();
    const scroll = pending.current;
    pending.current = null;
    if (scroll) runScroll(scroll);
  }

  /** Opens `nextId` (or closes all) and queues a scroll to `target` after the collapse. */
  function open(
    nextId: string | null,
    target: Element | null | undefined,
    mode: ScrollMode,
  ) {
    clearTimer();
    pending.current = null;
    const reduced = prefersReducedMotion();
    if (target) {
      pending.current = {
        target,
        mode,
        behavior: reduced ? "auto" : "smooth",
        closingStepId: reduced ? null : openStepId,
      };
      if (!reduced && openStepId !== null) {
        // Fallback when transitionend never comes (interrupted or no layout change).
        timer.current = setTimeout(flushPending, ACCORDION_DURATION_MS + 50);
      }
    }
    setOpenStepId(nextId);
  }

  // Nothing collapses (reduced motion or no step was open): scroll once the new layout is in.
  useLayoutEffect(() => {
    if (pending.current?.closingStepId === null) flushPending();
  });

  useEffect(() => clearTimer, []);

  function toggle(stepId: string) {
    if (stepId === openStepId) {
      open(null, null, "start");
      return;
    }
    // A header click keeps focus on the header (D-06).
    open(stepId, headers.current.get(stepId), "nearest-if-outside");
  }

  function next(stepId: string) {
    const index = catalog.steps.findIndex((step) => step.id === stepId);
    const following = catalog.steps[index + 1];
    if (following) {
      const header = headers.current.get(following.id);
      header?.focus({ preventScroll: true });
      open(following.id, header, "start");
      return;
    }
    // Last step: close it and go to the review panel (D-07).
    const heading = document.getElementById(REVIEW_HEADING_ID);
    heading?.focus({ preventScroll: true });
    open(null, heading?.closest("aside") ?? heading, "start");
  }

  function collapseEnd(stepId: string) {
    if (pending.current?.closingStepId === stepId) flushPending();
  }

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
    onToggle: toggle,
    onNext: next,
    onCollapseEnd: collapseEnd,
    headerRef: (stepId) => (element) => {
      if (element) headers.current.set(stepId, element);
      return () => {
        headers.current.delete(stepId);
      };
    },
  };
}
