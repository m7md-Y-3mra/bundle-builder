export type ShippingRowView = {
  /** Accessible name of the section. */
  label: string;
  /** Decorative icon from `settings.shipping.icon`, rendered with `alt=""`. */
  iconSrc: string;
  title: string;
  /** Price in cents (0 → "FREE"). */
  price: number;
  /** Compare-at price in cents. */
  compareAtPrice: number;
};
