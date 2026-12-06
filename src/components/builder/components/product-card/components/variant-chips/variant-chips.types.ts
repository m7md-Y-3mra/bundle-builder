export type VariantChip = {
  id: string;
  label: string;
  /** Drawn thumbnail size; the parent applies the 22×22 default (D-23). */
  swatch: { src: string; width: number; height: number };
  pressed: boolean;
};

export type VariantChipsProps = {
  productTitle: string;
  chips: VariantChip[];
  onSelect: (variantId: string) => void;
};

export type VariantChipsView = {
  groupLabel: string;
};
