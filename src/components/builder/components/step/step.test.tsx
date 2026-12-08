import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import catalogJson from "../../../../../data/catalog.json";
import { catalogSchema } from "../../../../../shared/catalog-schema";
import { Step } from "./index";
import styles from "./step.module.css";

const catalog = catalogSchema.parse(catalogJson);
const total = catalog.steps.length;

function renderStep(stepIndex: number, open: boolean) {
  const step = catalog.steps[stepIndex];
  if (!step) throw new Error(`No step at ${stepIndex}`);
  const onToggle = vi.fn();
  const onNext = vi.fn();
  const onCollapseEnd = vi.fn();
  const { container } = render(
    <Step
      step={step}
      index={stepIndex + 1}
      total={total}
      open={open}
      selectedCount={2}
      headerRef={() => {}}
      onToggle={onToggle}
      onNext={onNext}
      onCollapseEnd={onCollapseEnd}
    >
      <p>Step content</p>
    </Step>,
  );
  const heading = screen.getByRole("heading", { level: 2 });
  const header = within(heading).getByRole("button", { name: step.title });
  return { step, container, header, onToggle, onNext, onCollapseEnd };
}

afterEach(() => {
  cleanup();
});

describe("Step", () => {
  it("open step shows label, icon, title, selected count and the up caret", () => {
    const { step, container, header } = renderStep(0, true);

    expect(screen.getByText("Step 1 of 4")).toHaveClass(styles.label);
    expect(container.querySelector("section")).toHaveClass(styles.open);

    const icon = container.querySelector(`img[src="${step.icon.src}"]`);
    expect(icon).toHaveAttribute("alt", "");
    expect(icon).toHaveStyle({
      width: `${step.icon.width}px`,
      height: `${step.icon.height}px`,
    });

    expect(within(header).getByText(step.title)).toBeInTheDocument();
    // "2" sits in its own span (reference markup), so match the header's text, not one node.
    expect(header).toHaveTextContent(/2\sselected/);
    expect(
      header.querySelector('img[src="/assets/icon-caret-up.svg"]'),
    ).toHaveAttribute("alt", "");
    expect(header.querySelector('img[src="/assets/icon-caret-down.svg"]')).toBe(
      null,
    );

    expect(header).toHaveAttribute("type", "button");
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(header).toHaveAccessibleDescription(/^Step 1 of 4\s2\sselected$/);
  });

  it("D-04: a collapsed step renders its count and is described by it", () => {
    const { container, header } = renderStep(1, false);

    expect(screen.getByText("Step 2 of 4")).toBeInTheDocument();
    expect(container.querySelector("section")).not.toHaveClass(styles.open);
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(
      header.querySelector('img[src="/assets/icon-caret-down.svg"]'),
    ).toHaveAttribute("alt", "");
    expect(header.querySelector('img[src="/assets/icon-caret-up.svg"]')).toBe(
      null,
    );
    // renderStep passes selectedCount 2; the space is U+00A0.
    expect(header.textContent).toContain("2\u00a0selected");
    expect(header).toHaveAccessibleDescription("Step 2 of 4 2\u00a0selected");
  });

  it("the header controls a region named by the step title, inert while collapsed", () => {
    const { step, header } = renderStep(1, false);

    const region = screen.getByRole("region", { name: step.title });
    expect(header).toHaveAttribute("aria-controls", region.id);
    expect(region).toHaveAttribute("inert");
  });

  it("open region renders its children and the Next button", () => {
    const { step } = renderStep(0, true);

    const region = screen.getByRole("region", { name: step.title });
    expect(region).not.toHaveAttribute("inert");
    expect(within(region).getByText("Step content")).toBeInTheDocument();
    expect(
      within(region).getByRole("button", { name: step.nextLabel }),
    ).toHaveAttribute("type", "button");
  });

  it("header click calls onToggle and Next calls onNext", async () => {
    const user = userEvent.setup();
    const { step, header, onToggle, onNext } = renderStep(0, true);

    await user.click(header);
    expect(onToggle).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: step.nextLabel }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("onCollapseEnd fires on the closed wrapper's grid-template-rows transitionend only", () => {
    const { step, onCollapseEnd } = renderStep(1, false);
    const region = screen.getByRole("region", { name: step.title });
    const wrapper = region.parentElement;
    if (!wrapper) throw new Error("No region wrapper");

    // Bubbled from content, or another property: ignored.
    fireEvent.transitionEnd(region, { propertyName: "grid-template-rows" });
    fireEvent.transitionEnd(wrapper, { propertyName: "opacity" });
    expect(onCollapseEnd).not.toHaveBeenCalled();

    fireEvent.transitionEnd(wrapper, { propertyName: "grid-template-rows" });
    expect(onCollapseEnd).toHaveBeenCalledTimes(1);
  });

  it("onCollapseEnd does not fire while the step is open", () => {
    const { step, onCollapseEnd } = renderStep(0, true);
    const wrapper = screen.getByRole("region", {
      name: step.title,
    }).parentElement;
    if (!wrapper) throw new Error("No region wrapper");

    fireEvent.transitionEnd(wrapper, { propertyName: "grid-template-rows" });
    expect(onCollapseEnd).not.toHaveBeenCalled();
  });
});
