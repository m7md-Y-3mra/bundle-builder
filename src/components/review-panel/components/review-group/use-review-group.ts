import type { ReviewGroupProps } from "./review-group.types";

/** No logic: kept so every component has its hook (add-component skill). */
export function useReviewGroup({ title }: Pick<ReviewGroupProps, "title">) {
  return { title };
}
