import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import {
  catalogSchema,
  type Catalog,
} from "../../../../../shared/catalog-schema";
import { STORAGE_KEY } from "../../../../domain/persistence";
import {
  BundleProvider,
  CatalogProvider,
  useBundleDispatch,
} from "../../../../state";
import { Summary } from "./index";

const catalog = catalogSchema.parse(catalogJson);

function renderSummary(source: Catalog = catalog) {
  return render(
    <CatalogProvider catalog={source}>
      <BundleProvider>
        <Summary />
      </BundleProvider>
    </CatalogProvider>,
  );
}

/** Catalog clone with `compareAtPrice` removed from every product; shipping keeps its own. */
function catalogWithoutProductCompareAt(): Catalog {
  const raw = structuredClone(catalogJson) as {
    products: Array<Record<string, unknown>>;
  };
  for (const product of raw.products) {
    delete product.compareAtPrice;
  }
  return catalogSchema.parse(raw);
}

/** Test-only control: +1 White Cam v4 through the real dispatch. */
function AddCamV4() {
  const dispatch = useBundleDispatch();
  return (
    <button
      type="button"
      onClick={() => {
        dispatch({
          type: "changeQuantity",
          productId: "wyze-cam-v4",
          variantId: "white",
          delta: 1,
        });
      }}
    >
      add
    </button>
  );
}

/** The summary root: the Save button's parent (its name changes while a result shows). */
function getSummaryRoot(): HTMLElement {
  const root = screen.getByRole("button", {
    name: /^(Save my system for later|Saved ✓|Couldn’t save)$/,
  }).parentElement;
  if (!root) throw new Error("No summary root");
  return root;
}

/** The hidden status region that announces the save result. */
function saveStatus(): HTMLElement | null {
  return getSummaryRoot().querySelector<HTMLElement>(
    'p.visually-hidden[role="status"]',
  );
}

/** The visible status region under the Checkout button (D-29). */
function checkoutMessage(): HTMLElement | null {
  return getSummaryRoot().querySelector<HTMLElement>(
    'p[role="status"]:not(.visually-hidden)',
  );
}

function storedJson(): unknown {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) throw new Error("Nothing saved");
  return JSON.parse(raw);
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/**
 * Fake timers + user-event (research R-08). RTL's `asyncWrapper` (around every
 * user-event call) waits on a `setTimeout(0)` and only advances it when a
 * global `jest` exists; with Vitest `globals: false` that timer never fires
 * under fake timers and every call hangs. The `jest` stub lets RTL advance it.
 */
function fakeTimerUser() {
  vi.useFakeTimers();
  vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime });
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Summary", () => {
  it("SC-004: first load shows financing, struck pre-discount total, total, savings, badge and both buttons", () => {
    const { container } = renderSummary();

    expect(screen.getByText("as low as $16.66/mo")).toBeInTheDocument();
    expect(container.querySelector("s")).toHaveTextContent("$260.79");
    expect(screen.getByText("$209.87")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Congrats! You’re saving $50.92 on your security bundle!",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "100% Wyze satisfaction guarantee badge",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Checkout" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save my system for later" }),
    ).toBeInTheDocument();
  });

  it("FR-019: savings ≤ 0 hides the savings sentence and the struck total", () => {
    const { container } = renderSummary(catalogWithoutProductCompareAt());

    expect(container.querySelector("s")).toBeNull();
    expect(screen.queryByText(/Congrats/)).toBeNull();
    expect(screen.getByText("$209.87")).toBeInTheDocument();
  });
});

describe("Save my system for later", () => {
  const SAVE = "Save my system for later";

  it("R21: Save writes the bundle to localStorage", async () => {
    const user = fakeTimerUser();
    renderSummary();

    await user.click(screen.getByRole("button", { name: SAVE }));

    const stored = storedJson() as Record<string, unknown>;
    expect(stored.version).toBe(1);
    expect(typeof stored.savedAt).toBe("string");
    expect(stored.quantities).toEqual(catalog.seed.quantities);
    expect(stored.activeVariants).toEqual(catalog.seed.activeVariants);
  });

  it("FR-004: Saved ✓ shows for 2 seconds, then the label returns", async () => {
    const user = fakeTimerUser();
    renderSummary();
    expect(saveStatus()).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: SAVE }));
    expect(screen.getByRole("button", { name: "Saved ✓" })).toBeInTheDocument();
    expect(saveStatus()).toHaveTextContent("Saved ✓");

    advance(1999);
    expect(screen.getByRole("button", { name: "Saved ✓" })).toBeInTheDocument();
    expect(saveStatus()).toHaveTextContent("Saved ✓");

    advance(1);
    expect(screen.getByRole("button", { name: SAVE })).toBeInTheDocument();
    expect(saveStatus()).toBeEmptyDOMElement();
  });

  it("FR-006: a second Save restarts the 2 seconds", async () => {
    const user = fakeTimerUser();
    renderSummary();

    await user.click(screen.getByRole("button", { name: SAVE }));
    advance(1500);
    await user.click(screen.getByRole("button", { name: "Saved ✓" }));
    advance(1500);
    expect(screen.getByRole("button", { name: "Saved ✓" })).toBeInTheDocument();

    advance(500);
    expect(screen.getByRole("button", { name: SAVE })).toBeInTheDocument();
  });

  it("FR-004: a bundle change does not end Saved ✓ early", async () => {
    const user = fakeTimerUser();
    render(
      <CatalogProvider catalog={catalog}>
        <BundleProvider>
          <Summary />
          <AddCamV4 />
        </BundleProvider>
      </CatalogProvider>,
    );

    await user.click(screen.getByRole("button", { name: SAVE }));
    advance(1000);
    await user.click(screen.getByRole("button", { name: "add" }));
    expect(screen.getByRole("button", { name: "Saved ✓" })).toBeInTheDocument();

    advance(1000);
    expect(screen.getByRole("button", { name: SAVE })).toBeInTheDocument();
    const stored = storedJson() as { quantities: Record<string, number> };
    expect(stored.quantities["wyze-cam-v4:white"]).toBe(1);
  });

  it("FR-008: a failed save shows Couldn’t save for 2 seconds and keeps the old saved data", async () => {
    const user = fakeTimerUser();
    localStorage.setItem(STORAGE_KEY, "old");
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("full", "QuotaExceededError");
      });
    renderSummary();

    await user.click(screen.getByRole("button", { name: SAVE }));
    expect(
      screen.getByRole("button", { name: "Couldn’t save" }),
    ).toBeInTheDocument();
    expect(saveStatus()).toHaveTextContent("Couldn’t save");
    expect(screen.queryByText("Saved ✓")).not.toBeInTheDocument();

    advance(2000);
    expect(screen.getByRole("button", { name: SAVE })).toBeInTheDocument();

    setItem.mockRestore();
    expect(localStorage.getItem(STORAGE_KEY)).toBe("old");
  });

  it("FR-007: focus stays on the Save link", async () => {
    const user = fakeTimerUser();
    renderSummary();
    screen.getByRole("button", { name: SAVE }).focus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Saved ✓" })).toHaveFocus();

    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Saved ✓" })).toHaveFocus();
  });

  it("FR-008a: unmount clears the message timers", async () => {
    const user = fakeTimerUser();
    const { unmount } = renderSummary();
    expect(vi.getTimerCount()).toBe(0);

    await user.click(screen.getByRole("button", { name: SAVE }));
    await user.click(screen.getByRole("button", { name: "Checkout" }));
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it("FR-005: the save result is in a status region present from the first render", async () => {
    const user = fakeTimerUser();
    renderSummary();
    expect(saveStatus()).toBeInTheDocument();
    expect(saveStatus()).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: SAVE }));

    expect(saveStatus()).toHaveTextContent("Saved ✓");
    expect(saveStatus()).not.toHaveAttribute("aria-live");
  });
});

describe("Keyboard and announcements", () => {
  const SAVE = "Save my system for later";

  it("FR-007: Space on Save saves, announces and keeps focus", async () => {
    const user = fakeTimerUser();
    renderSummary();
    screen.getByRole("button", { name: SAVE }).focus();

    await user.keyboard(" ");

    const stored = storedJson() as Record<string, unknown>;
    expect(stored.quantities).toEqual(catalog.seed.quantities);
    expect(saveStatus()).toHaveTextContent("Saved ✓");
    expect(screen.getByRole("button", { name: "Saved ✓" })).toHaveFocus();
  });

  it("FR-005: a repeat Save mounts a new announcement", async () => {
    const user = fakeTimerUser();
    renderSummary();

    await user.click(screen.getByRole("button", { name: SAVE }));
    const first = saveStatus()?.firstElementChild;
    expect(first).toHaveTextContent("Saved ✓");

    await user.click(screen.getByRole("button", { name: "Saved ✓" }));

    const second = saveStatus()?.firstElementChild;
    expect(second).toBeInstanceOf(HTMLElement);
    expect(second).not.toBe(first);
    expect(second).toHaveTextContent("Saved ✓");
  });

  it("FR-008: a failed save keeps focus on the link", async () => {
    const user = fakeTimerUser();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    renderSummary();
    screen.getByRole("button", { name: SAVE }).focus();

    await user.keyboard("{Enter}");

    expect(screen.getByRole("button", { name: "Couldn’t save" })).toHaveFocus();
  });
});

describe("Checkout", () => {
  const CHECKOUT = "Checkout";
  const MESSAGE = "Checkout isn’t available in this demo.";

  it("R20: Checkout shows a confirmation and changes nothing", async () => {
    const user = fakeTimerUser();
    renderSummary();
    const href = window.location.href;
    const total = screen.getByText("$209.87").textContent;
    expect(checkoutMessage()).toBeInTheDocument();
    expect(checkoutMessage()).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: CHECKOUT }));

    expect(checkoutMessage()).toHaveTextContent(MESSAGE);
    expect(window.location.href).toBe(href);
    expect(screen.getByText("$209.87").textContent).toBe(total);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Save my system for later" }),
    ).toBeInTheDocument();
  });

  it("FR-015: the message hides after 4 seconds", async () => {
    const user = fakeTimerUser();
    renderSummary();

    await user.click(screen.getByRole("button", { name: CHECKOUT }));
    advance(3999);
    expect(checkoutMessage()).toHaveTextContent(MESSAGE);

    advance(1);
    expect(checkoutMessage()).toBeInTheDocument();
    expect(checkoutMessage()).toBeEmptyDOMElement();
  });

  it("FR-017: a second Checkout restarts the 4 seconds", async () => {
    const user = fakeTimerUser();
    renderSummary();

    await user.click(screen.getByRole("button", { name: CHECKOUT }));
    advance(3000);
    await user.click(screen.getByRole("button", { name: CHECKOUT }));
    advance(3000);
    expect(checkoutMessage()).toHaveTextContent(MESSAGE);
    expect(screen.getAllByText(MESSAGE)).toHaveLength(1);

    advance(1000);
    expect(checkoutMessage()).toBeEmptyDOMElement();
  });

  it("FR-016: focus stays on Checkout", async () => {
    const user = fakeTimerUser();
    renderSummary();
    screen.getByRole("button", { name: CHECKOUT }).focus();

    await user.keyboard("{Enter}");

    expect(checkoutMessage()).toHaveTextContent(MESSAGE);
    expect(screen.getByRole("button", { name: CHECKOUT })).toHaveFocus();
  });
});
