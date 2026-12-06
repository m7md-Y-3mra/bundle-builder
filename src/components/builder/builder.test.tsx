import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from "vitest";
import catalogJson from "../../../data/catalog.json";
import { catalogSchema } from "../../../shared/catalog-schema";
import { BundleProvider, CatalogProvider } from "../../state";
import { ReviewPanel } from "../review-panel";
import { ACCORDION_DURATION_MS } from "./builder.constants";
import styles from "./builder.module.css";
import { Builder } from "./index";

const catalog = catalogSchema.parse(catalogJson);

function renderBuilder() {
  render(
    <CatalogProvider catalog={catalog}>
      <BundleProvider>
        <Builder />
        <ReviewPanel />
      </BundleProvider>
    </CatalogProvider>,
  );
}

/** Step headers: the h2s that hold a button (the review heading has none). */
function getHeaders() {
  return screen
    .getAllByRole("heading", { level: 2 })
    .flatMap((heading) => within(heading).queryAllByRole("button"));
}

function getHeader(stepIndex: number) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  return screen.getByRole("button", { name: step.title });
}

function getNext(stepIndex: number) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  return screen.getByRole("button", { name: step.nextLabel });
}

function getExpanded() {
  return getHeaders().filter(
    (header) => header.getAttribute("aria-expanded") === "true",
  );
}

function getStepRegion(stepIndex: number) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  return screen.getByRole("region", { name: step.title });
}

/** Window properties replaced by a test; put back in afterEach. */
const windowStubs = new Map<string, PropertyDescriptor | undefined>();

function stubWindow(key: "matchMedia" | "innerHeight", value: unknown) {
  if (!windowStubs.has(key)) {
    windowStubs.set(key, Object.getOwnPropertyDescriptor(window, key));
  }
  Object.defineProperty(window, key, {
    configurable: true,
    writable: true,
    value,
  });
}

function restoreWindow() {
  windowStubs.forEach((descriptor, key) => {
    if (descriptor) {
      Object.defineProperty(window, key, descriptor);
    } else {
      Reflect.deleteProperty(window, key);
    }
  });
  windowStubs.clear();
}

function stubReducedMotion() {
  stubWindow(
    "matchMedia",
    vi.fn((query: string): MediaQueryList => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function stubRect(element: Element, top: number, bottom: number) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    top,
    bottom,
    left: 0,
    right: 0,
    width: 0,
    height: bottom - top,
    x: 0,
    y: top,
    toJSON: () => ({}),
  });
}

let scrollSpy: MockInstance<Element["scrollIntoView"]>;

beforeEach(() => {
  scrollSpy = vi.spyOn(Element.prototype, "scrollIntoView");
  scrollSpy.mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  restoreWindow();
});

describe("Builder", () => {
  it("R4: step 1 is open on load and opening a step closes the others", async () => {
    const user = userEvent.setup();
    renderBuilder();

    const expanded = getExpanded();
    expect(expanded).toHaveLength(1);
    expect(expanded[0]).toHaveAccessibleName("Choose your cameras");

    await user.click(getHeader(2));

    expect(getHeader(2)).toHaveAttribute("aria-expanded", "true");
    expect(getHeader(0)).toHaveAttribute("aria-expanded", "false");
    expect(getExpanded()).toHaveLength(1);
  });

  it("R4: clicking the open step's header closes it", async () => {
    const user = userEvent.setup();
    renderBuilder();

    await user.click(getHeader(0));

    const headers = getHeaders();
    expect(headers).toHaveLength(catalog.steps.length);
    headers.forEach((header) => {
      expect(header).toHaveAttribute("aria-expanded", "false");
    });
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it("collapsed regions are inert and the open one is not", async () => {
    const user = userEvent.setup();
    renderBuilder();

    expect(getStepRegion(0)).not.toHaveAttribute("inert");
    for (let i = 1; i < catalog.steps.length; i += 1) {
      expect(getStepRegion(i)).toHaveAttribute("inert");
    }

    await user.click(getHeader(1));

    expect(getStepRegion(0)).toHaveAttribute("inert");
    expect(getStepRegion(1)).not.toHaveAttribute("inert");
  });

  it("R5: Next opens the following step and focuses its header", async () => {
    const user = userEvent.setup();
    renderBuilder();

    await user.click(getNext(0));

    expect(getHeader(1)).toHaveAttribute("aria-expanded", "true");
    expect(getHeader(0)).toHaveAttribute("aria-expanded", "false");
    expect(getExpanded()).toHaveLength(1);
    expect(document.activeElement).toBe(getHeader(1));
  });

  it("R5: Next on the last step focuses the review heading", async () => {
    const user = userEvent.setup();
    renderBuilder();
    const last = catalog.steps.length - 1;

    await user.click(getHeader(last));
    await user.click(getNext(last));

    getHeaders().forEach((header) => {
      expect(header).toHaveAttribute("aria-expanded", "false");
    });
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { level: 2, name: "Your security system" }),
    );
  });

  it("with reduced motion, Next scrolls the opened header to the top at once", async () => {
    stubReducedMotion();
    const user = userEvent.setup();
    renderBuilder();

    await user.click(getNext(0));

    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledWith({
      block: "start",
      behavior: "auto",
    });
    expect(scrollSpy.mock.contexts[0]).toBe(getHeader(1));
  });

  it("with reduced motion, the last step's Next scrolls the review column", async () => {
    stubReducedMotion();
    const user = userEvent.setup();
    renderBuilder();
    const last = catalog.steps.length - 1;

    await user.click(getHeader(last));
    scrollSpy.mockClear();
    await user.click(getNext(last));

    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledWith({
      block: "start",
      behavior: "auto",
    });
    expect(scrollSpy.mock.contexts[0]).toBe(
      screen.getByRole("complementary", { name: "Your security system" }),
    );
  });

  it("FR-006a: a header opened outside the viewport scrolls into view", async () => {
    stubReducedMotion();
    stubWindow("innerHeight", 800);
    const user = userEvent.setup();
    renderBuilder();
    const header = getHeader(2);
    stubRect(header, 2000, 2030);

    await user.click(header);

    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledWith({
      block: "nearest",
      behavior: "auto",
    });
    expect(scrollSpy.mock.contexts[0]).toBe(header);
    expect(header).toHaveFocus();
  });

  it("FR-006a: a header opened inside the viewport does not scroll", async () => {
    stubReducedMotion();
    stubWindow("innerHeight", 800);
    const user = userEvent.setup();
    renderBuilder();
    const header = getHeader(2);
    stubRect(header, 100, 130);

    await user.click(header);

    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(scrollSpy).not.toHaveBeenCalled();
    expect(header).toHaveFocus();
  });

  // Fake-timer cases click with fireEvent: Testing Library's async wrapper waits on a real
  // setTimeout(0) and only advances fake timers under Jest, so user-event would hang here.
  it("without reduced motion, Next scrolls smoothly after the collapse fallback", () => {
    vi.useFakeTimers();
    renderBuilder();

    fireEvent.click(getNext(0));
    expect(document.activeElement).toBe(getHeader(1));

    act(() => {
      vi.advanceTimersByTime(ACCORDION_DURATION_MS + 49);
    });
    expect(scrollSpy).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledWith({
      block: "start",
      behavior: "smooth",
    });
    expect(scrollSpy.mock.contexts[0]).toBe(getHeader(1));
  });

  it("without reduced motion, the closing step's transitionend runs the scroll once", () => {
    vi.useFakeTimers();
    renderBuilder();

    fireEvent.click(getNext(0));
    expect(scrollSpy).not.toHaveBeenCalled();

    const wrapper = getStepRegion(0).parentElement;
    if (!wrapper) throw new Error("No region wrapper");
    fireEvent.transitionEnd(wrapper, { propertyName: "grid-template-rows" });
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy.mock.contexts[0]).toBe(getHeader(1));

    act(() => {
      vi.advanceTimersByTime(ACCORDION_DURATION_MS + 50);
    });
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it("opening a step when none is open scrolls at once", () => {
    vi.useFakeTimers();
    stubWindow("innerHeight", 800);
    renderBuilder();

    fireEvent.click(getHeader(0));
    const header = getHeader(2);
    stubRect(header, 2000, 2030);
    fireEvent.click(header);

    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledWith({
      block: "nearest",
      behavior: "smooth",
    });
  });

  it("unmounting clears the pending scroll", () => {
    vi.useFakeTimers();
    renderBuilder();

    fireEvent.click(getNext(0));
    cleanup();
    act(() => {
      vi.advanceTimersByTime(ACCORDION_DURATION_MS + 50);
    });

    // A timer left running would scroll the detached header.
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it("4 headers in catalog order with labels Step 1 of 4 … Step 4 of 4", () => {
    renderBuilder();

    const total = catalog.steps.length;
    const headers = getHeaders();
    expect(headers).toHaveLength(total);
    headers.forEach((header, i) => {
      expect(header).toHaveAccessibleName(catalog.steps[i]?.title);
      expect(header).toHaveAccessibleDescription(
        new RegExp(`^Step ${i + 1} of ${total}`),
      );
    });
    for (let i = 1; i <= total; i += 1) {
      expect(screen.getByText(`Step ${i} of ${total}`)).toBeInTheDocument();
    }
  });

  it("step 1 shows 5 articles", () => {
    renderBuilder();

    expect(within(getStepRegion(0)).getAllByRole("article")).toHaveLength(5);
  });

  it("step 1 rows: 2 + 2 + 1 with the last card in the single-width wrapper", () => {
    renderBuilder();

    const region = getStepRegion(0);
    const grid = region.querySelector(`.${styles.grid}`);
    expect(grid).not.toBe(null);

    const rows = Array.from(grid?.querySelectorAll(`.${styles.row}`) ?? []).map(
      (row) => within(row as HTMLElement).getAllByRole("article").length,
    );
    expect(rows).toEqual([2, 2]);

    const singles = region.querySelectorAll(`.${styles.single}`);
    expect(singles).toHaveLength(1);
    const single = singles[0] as HTMLElement;
    expect(grid?.contains(single)).toBe(false);
    expect(within(single).getAllByRole("article")).toHaveLength(1);
    const lastProduct = catalog.products
      .filter((product) => product.stepId === catalog.steps[0]?.id)
      .at(-1);
    expect(
      within(single).getByRole("heading", { level: 3 }),
    ).toHaveAccessibleName(lastProduct?.title);
  });
});
