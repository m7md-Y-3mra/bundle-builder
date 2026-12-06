import { REVIEW_HEADING_ID } from "./review-panel.constants";
import type { ReviewPanelView } from "./review-panel.types";

/** Shell only; review lines and summary come in Phase 003. */
export function useReviewPanel(): ReviewPanelView {
  return { headingId: REVIEW_HEADING_ID };
}
