---
name: add-component
description: Use when creating a new React component or a private child component in this repo. Creates the folder with markup, hook, types, CSS module, index and test, following docs/structure.md.
---

# Add a component

## 1. Decide where it goes
- Used by one parent only → `<parent>/components/<name>/`.
- Used by two or more components → `src/components/<name>/`.
- Name is kebab-case (`review-line`). The exported component is PascalCase (`ReviewLine`).

## 2. Find the design values first
- Open `docs/reference/index.html` (desktop) and find the matching BEM block, e.g. `.review-item`.
- Copy its CSS rules into the module, renaming `.block__element` → `.element` and
  `.block--modifier` → `.modifier`. Replace raw values with tokens from `src/styles/tokens.css`.
- Check `page-2.html` (tablet, ≤1195px; its ≤1024px rules apply to the whole range, D-31) and `page-3.html` (≤768px) for responsive differences.

## 3. Create the files

```
<name>/
├── <name>.tsx            # markup only
├── use-<name>.ts         # logic: reads useBundleState(), uses selectors, returns handlers + view data
├── <name>.types.ts       # Props type (+ local types)
├── <name>.module.css
├── <name>.constants.ts   # only if there are constants
├── <name>.test.tsx       # if the component has behavior
└── index.ts              # export { Name } from "./<name>";
```

Templates:

```tsx
// <name>.tsx
import clsx from "clsx";
import styles from "./<name>.module.css";
import { use<Name> } from "./use-<name>";
import type { <Name>Props } from "./<name>.types";

export function <Name>(props: <Name>Props) {
  const view = use<Name>(props);
  return <div className={clsx(styles.root)}>{/* markup only */}</div>;
}
```

```ts
// use-<name>.ts
import { useBundleState, useBundleDispatch } from "@/state";
import type { <Name>Props } from "./<name>.types";

export function use<Name>(props: <Name>Props) {
  const state = useBundleState();
  const dispatch = useBundleDispatch();
  // derive with selectors from "@/domain/selectors" — never compute totals here by hand
  return {};
}
```

## 4. Check before finishing
- [ ] No product names, prices or product-id checks in the component (data comes from props/selectors).
- [ ] No hard-coded colors or font sizes; tokens only.
- [ ] Buttons are `<button type="button">` with `aria-label` when they have no visible text.
- [ ] Test names start with the requirement id when they test one (`"R19: …"`).
- [ ] `npm run lint && npm run typecheck && npm test` pass.
