import type { Product } from "../../../../../shared/catalog-schema";
import styles from "./review-line.module.css";

/** Thumbnail box modifier per catalog `thumbLayout` (D-28, research R-08). */
export const THUMB_LAYOUT_CLASS: Record<Product["thumbLayout"], string> = {
  fill: styles.fill,
  cover: styles.cover,
  "inset-12": styles["inset-12"],
  "inset-8": styles["inset-8"],
};
