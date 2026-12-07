import { getReviewGroups } from "../../domain/selectors";
import { useBundleState, useCatalog } from "../../state";
import { REVIEW_HEADING_ID } from "./review-panel.constants";
import type { ReviewPanelView, ReviewRowView } from "./review-panel.types";

/** Review groups in catalog order (empty ones omitted), each line tagged plan or product (R-02). */
export function useReviewPanel(): ReviewPanelView {
  const catalog = useCatalog();
  const state = useBundleState();

  const groups = getReviewGroups(catalog, state).map((group) => ({
    id: group.id,
    title: group.title,
    rows: group.lines.map((line): ReviewRowView => ({
      key: line.key,
      kind: line.billing === "monthly" ? "plan" : "product",
      line,
    })),
  }));

  return { headingId: REVIEW_HEADING_ID, groups };
}
