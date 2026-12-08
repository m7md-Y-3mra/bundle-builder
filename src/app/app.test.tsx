import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import catalogJson from "../../data/catalog.json";
import { catalogSchema } from "../../shared/catalog-schema";
import { fetchCatalog } from "../api";
import { STORAGE_KEY } from "../domain/persistence";
import { App } from "./index";

vi.mock("../api", () => ({ fetchCatalog: vi.fn() }));

const catalog = catalogSchema.parse(catalogJson);

afterEach(() => {
  cleanup();
  vi.mocked(fetchCatalog).mockReset();
});

describe("App", () => {
  it("D-13: shows the loading status while the catalog is pending", () => {
    vi.mocked(fetchCatalog).mockReturnValue(new Promise(() => {}));

    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your security system…",
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("D-13: shows the error alert when loading the catalog fails", async () => {
    vi.mocked(fetchCatalog).mockRejectedValue(new Error("network"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't load the products. Please reload the page.",
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("D-13: shows the error alert when the catalog data is invalid", async () => {
    vi.mocked(fetchCatalog).mockReturnValue(catalogSchema.parseAsync({}));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't load the products. Please reload the page.",
    );
    expect(screen.queryByRole("main")).not.toBeInTheDocument();
  });

  it("D-13: renders the builder and review panel inside main once the catalog loads", async () => {
    vi.mocked(fetchCatalog).mockResolvedValue(catalog);

    render(<App />);

    const main = await screen.findByRole("main");
    expect(
      within(main).getByRole("button", { name: "Choose your cameras" }),
    ).toBeInTheDocument();
    expect(
      within(main).getByRole("heading", {
        level: 2,
        name: "Your security system",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Loading your security system…"),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("D-33: one page heading from the catalog", async () => {
    vi.mocked(fetchCatalog).mockResolvedValue(catalog);

    render(<App />);

    const main = await screen.findByRole("main");
    const headings = within(main).getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName("Let’s get started!");

    cleanup();
    vi.mocked(fetchCatalog).mockResolvedValue({
      ...catalog,
      settings: { ...catalog.settings, pageTitle: "Hello" },
    });

    render(<App />);

    const nextMain = await screen.findByRole("main");
    const nextHeadings = within(nextMain).getAllByRole("heading", { level: 1 });
    expect(nextHeadings).toHaveLength(1);
    expect(nextHeadings[0]).toHaveAccessibleName("Hello");
  });
});

// Full-page re-mount tests take ~2 s alone and near 5 s under a loaded parallel
// run; 15 s gives CI headroom without changing any assertion.
describe("persistence", { timeout: 15_000 }, () => {
  type User = ReturnType<typeof userEvent.setup>;

  async function renderApp() {
    const view = render(<App />);
    await screen.findByRole("main");
    return view;
  }

  function getAside() {
    return screen.getByRole("complementary", { name: "Your security system" });
  }

  /** The card in a step whose h3 is the given product title. */
  function getCard(stepIndex: number, title: string) {
    const step = catalog.steps[stepIndex];
    if (!step) throw new Error(`No step at ${stepIndex}`);
    const card = within(screen.getByRole("region", { name: step.title }))
      .getAllByRole("article")
      .find(
        (article) =>
          within(article).queryByRole("heading", { level: 3, name: title }) !==
          null,
      );
    if (!card) throw new Error(`No card "${title}" in step ${stepIndex}`);
    return card;
  }

  /** The card stepper's value (the only live region in the card). */
  function cardQuantity(card: HTMLElement) {
    return card.querySelector('[aria-live="polite"]')?.textContent;
  }

  /** The review line whose name is exactly `name`, or undefined. */
  function findLine(aside: HTMLElement, name: string) {
    return within(aside)
      .queryAllByRole("listitem")
      .find((item) => item.querySelector("p")?.textContent === name);
  }

  function getLine(aside: HTMLElement, name: string) {
    const line = findLine(aside, name);
    if (!line) throw new Error(`No review line "${name}"`);
    return line;
  }

  function lineQuantity(line: HTMLElement) {
    return line.querySelector("[aria-live]")?.textContent;
  }

  function getSaveButton() {
    return within(getAside()).getByRole("button", {
      name: "Save my system for later",
    });
  }

  /** The summary root: the Save button is its direct child. */
  function getSummary() {
    const summary = getSaveButton().parentElement;
    if (!summary) throw new Error("No summary");
    return summary;
  }

  async function clickSave(user: User) {
    await user.click(getSaveButton());
  }

  /** The total shown right after the struck pre-discount total. */
  function total() {
    return getSummary().querySelector("s + span")?.textContent;
  }

  function expectChipPressed(card: HTMLElement, label: string) {
    expect(within(card).getByRole("button", { name: label })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }

  /** Seed: Cam v4 starts with White active. */
  async function increaseCamV4(user: User) {
    await user.click(
      within(getCard(0, "Wyze Cam v4")).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    );
  }

  async function choosePanV3Black(user: User) {
    await user.click(
      within(getCard(0, "Wyze Cam Pan v3")).getByRole("button", {
        name: "Black",
      }),
    );
  }

  function storeSaved(value: unknown) {
    localStorage.setItem(
      STORAGE_KEY,
      typeof value === "string" ? value : JSON.stringify(value),
    );
  }

  function payload(overrides: Record<string, unknown> = {}) {
    return {
      version: 1,
      savedAt: "2026-12-07T10:00:00.000Z",
      quantities: { "wyze-sense-hub:default": 1 },
      activeVariants: {},
      ...overrides,
    };
  }

  /** The first-load seed: Cam v4 1, Pan v3 2, $209.87, no error. */
  function expectSeed() {
    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("1");
    expect(cardQuantity(getCard(0, "Wyze Cam Pan v3"))).toBe("2");
    expect(total()).toBe("$209.87");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  }

  beforeEach(() => {
    vi.mocked(fetchCatalog).mockResolvedValue(catalog);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("R22: saved quantities and active variants are restored after re-mount", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await user.click(
      within(getCard(0, "Wyze Cam v4")).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    );
    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("2");
    await user.click(
      within(getCard(0, "Wyze Cam Pan v3")).getByRole("button", {
        name: "Black",
      }),
    );
    const decreaseMicroSd = () =>
      user.click(
        within(getAside()).getByRole("button", {
          name: "Decrease Wyze MicroSD Card (256GB) quantity",
        }),
      );
    await decreaseMicroSd();
    await decreaseMicroSd();
    const savedTotal = total();
    expect(savedTotal).toMatch(/^\$\d/);
    await clickSave(user);

    unmount();
    await renderApp();

    const camV4 = getCard(0, "Wyze Cam v4");
    expectChipPressed(camV4, "White");
    expect(cardQuantity(camV4)).toBe("2");
    const panV3 = getCard(0, "Wyze Cam Pan v3");
    expectChipPressed(panV3, "Black");
    expect(cardQuantity(panV3)).toBe("0");
    const aside = getAside();
    expect(lineQuantity(getLine(aside, "Wyze Cam Pan v3"))).toBe("2");
    expect(findLine(aside, "Wyze MicroSD Card (256GB)")).toBeUndefined();
    expect(total()).toBe(savedTotal);
  });

  it("R22: an active variant with 0 units is restored", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await user.click(
      within(getCard(0, "Wyze Cam Floodlight v2")).getByRole("button", {
        name: "Black",
      }),
    );
    await clickSave(user);

    unmount();
    await renderApp();

    const floodlight = getCard(0, "Wyze Cam Floodlight v2");
    expectChipPressed(floodlight, "Black");
    expect(cardQuantity(floodlight)).toBe("0");
  });

  it("R22: two colors of one camera are restored as two lines", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await user.click(
      within(getCard(0, "Wyze Cam v4")).getByRole("button", { name: "Black" }),
    );
    const increaseBlack = () =>
      user.click(
        within(getCard(0, "Wyze Cam v4")).getByRole("button", {
          name: "Increase Wyze Cam v4 Black quantity",
        }),
      );
    await increaseBlack();
    await increaseBlack();
    await clickSave(user);

    unmount();
    await renderApp();

    const aside = getAside();
    expect(lineQuantity(getLine(aside, "Wyze Cam v4 (White)"))).toBe("1");
    expect(lineQuantity(getLine(aside, "Wyze Cam v4 (Black)"))).toBe("2");
    const camV4 = getCard(0, "Wyze Cam v4");
    expectChipPressed(camV4, "Black");
    expect(cardQuantity(camV4)).toBe("2");
  });

  it("FR-013: step 1 is open after a restore", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await user.click(screen.getByRole("button", { name: "Choose your plan" }));
    expect(
      screen.getByRole("button", { name: "Choose your plan" }),
    ).toHaveAttribute("aria-expanded", "true");
    await clickSave(user);

    unmount();
    await renderApp();

    const [first, ...rest] = catalog.steps;
    if (!first) throw new Error("No steps");
    expect(rest).toHaveLength(3);
    expect(screen.getByRole("button", { name: first.title })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    for (const step of rest) {
      expect(screen.getByRole("button", { name: step.title })).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    }
  });

  it("FR-014a: a restore shows no notice", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await clickSave(user);

    unmount();
    await renderApp();

    expect(getSaveButton()).toBeInTheDocument();
    const statuses = getSummary().querySelectorAll('[role="status"]');
    expect(statuses.length).toBeGreaterThan(0);
    for (const status of statuses) {
      expect(status.textContent).toBe("");
    }
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("R21: changes without Save are not restored", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await increaseCamV4(user);
    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("2");
    await choosePanV3Black(user);
    expectChipPressed(getCard(0, "Wyze Cam Pan v3"), "Black");

    unmount();
    await renderApp();

    const camV4 = getCard(0, "Wyze Cam v4");
    expectChipPressed(camV4, "White");
    expect(cardQuantity(camV4)).toBe("1");
    const panV3 = getCard(0, "Wyze Cam Pan v3");
    expectChipPressed(panV3, "White");
    expect(cardQuantity(panV3)).toBe("2");
    expect(total()).toBe("$209.87");
  });

  it("R21: changes after a Save are not restored; the saved system is", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await increaseCamV4(user);
    await clickSave(user);
    await increaseCamV4(user);
    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("3");

    unmount();
    await renderApp();

    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("2");
  });

  it("FR-003: a newer Save replaces the older one", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderApp();

    await increaseCamV4(user);
    await clickSave(user);
    await increaseCamV4(user);
    // The first Save shows "Saved ✓" for 2 s and the button stays clickable;
    // match either label so the click works whether or not the flash ended.
    await user.click(
      within(getAside()).getByRole("button", {
        name: /^(Save my system for later|Saved ✓)$/,
      }),
    );

    unmount();
    await renderApp();

    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("3");
  });

  it("FR-002: only the Save link saves", async () => {
    const user = userEvent.setup();
    await renderApp();

    await increaseCamV4(user);
    await choosePanV3Black(user);
    await user.click(screen.getByRole("button", { name: "Choose your plan" }));
    await user.click(
      within(getAside()).getByRole("button", { name: "Checkout" }),
    );

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("R22: invalid saved data loads the seed", async () => {
    storeSaved("{broken");
    await renderApp();
    expectSeed();

    cleanup();
    storeSaved(payload({ version: 2 }));
    await renderApp();
    expectSeed();
  });

  it("R22: unknown ids load the seed", async () => {
    storeSaved(payload({ quantities: { "no-such-product:default": 1 } }));
    await renderApp();

    expectSeed();
  });

  it("R22: over-cap loads at the cap", async () => {
    storeSaved(
      payload({
        quantities: { "wyze-cam-v4:white": 12, "wyze-sense-hub:default": 1 },
        activeVariants: { "wyze-cam-v4": "white" },
      }),
    );
    await renderApp();

    const camV4 = getCard(0, "Wyze Cam v4");
    expect(cardQuantity(camV4)).toBe(
      String(catalog.settings.maxQuantityPerLine),
    );
    expect(
      within(camV4).getByRole("button", {
        name: "Increase Wyze Cam v4 White quantity",
      }),
    ).toBeDisabled();
  });

  it("R22: an all-zero saved bundle loads as zeros", async () => {
    storeSaved(payload());
    await renderApp();

    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("0");
    expect(cardQuantity(getCard(0, "Wyze Cam Pan v3"))).toBe("0");
    const aside = getAside();
    for (const name of ["Cameras", "Accessories", "Plan"]) {
      expect(
        within(aside).queryByRole("region", { name }),
      ).not.toBeInTheDocument();
    }
    const sensors = within(aside).getByRole("region", { name: "Sensors" });
    expect(lineQuantity(getLine(sensors, "Wyze Sense Hub (Required)"))).toBe(
      "1",
    );
    expect(total()).not.toBe("$209.87");
  });

  it("R22: a product added after saving loads as 0", async () => {
    storeSaved(
      payload({
        quantities: catalog.seed.quantities,
        activeVariants: catalog.seed.activeVariants,
      }),
    );
    const json = structuredClone(catalogJson);
    const floodlight = json.products.find(
      ({ id }) => id === "wyze-cam-floodlight-v2",
    );
    if (!floodlight) throw new Error("No Floodlight v2 in the catalog");
    json.products.push({
      ...structuredClone(floodlight),
      id: "test-cam",
      title: "Test Cam",
    });
    vi.mocked(fetchCatalog).mockResolvedValue(catalogSchema.parse(json));
    await renderApp();

    expect(cardQuantity(getCard(0, "Test Cam"))).toBe("0");
    expect(cardQuantity(getCard(0, "Wyze Cam v4"))).toBe("1");
    expect(cardQuantity(getCard(0, "Wyze Cam Pan v3"))).toBe("2");
  });

  it("R22: unreadable storage loads the seed", async () => {
    const getItem = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });
    await renderApp();

    expect(getItem).toHaveBeenCalled();
    expectSeed();
  });
});
