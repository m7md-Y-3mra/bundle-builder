import type { ReviewLine } from "../../domain/selectors";

/** "plan" when the line is billed monthly (research R-02), else "product". */
export type ReviewRowKind = "product" | "plan";

export type ReviewRowView = {
  key: string;
  kind: ReviewRowKind;
  line: ReviewLine;
};

export type ReviewGroupRowsView = {
  id: string;
  title: string;
  rows: ReviewRowView[];
};

export type ReviewPanelView = {
  headingId: string;
  groups: ReviewGroupRowsView[];
};
