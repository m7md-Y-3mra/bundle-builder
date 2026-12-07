import type { ReactNode } from "react";

export type ReviewGroupProps = {
  /** Group title (from the catalog's review groups); also the section's accessible name. */
  title: string;
  /** The group's rows (`<li>` elements). */
  children: ReactNode;
};
