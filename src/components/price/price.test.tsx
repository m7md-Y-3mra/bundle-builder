import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Price } from "./index";
import styles from "./price.module.css";

afterEach(() => {
  cleanup();
});

describe("Price", () => {
  it("compare-at renders inside <s> before the price", () => {
    const { container } = render(
      <Price
        price={2798}
        compareAtPrice={3598}
        billing="once"
        layout="stacked"
      />,
    );

    const root = container.firstElementChild;
    expect(root?.tagName).toBe("P");
    expect(root).toHaveClass(styles.root, styles.stacked);

    const old = root?.firstElementChild;
    expect(old?.tagName).toBe("S");
    expect(old).toHaveTextContent("$35.98");
    expect(old).toHaveClass(styles.old);

    const current = old?.nextElementSibling;
    expect(current?.tagName).toBe("SPAN");
    expect(current).toHaveTextContent("$27.98");
    expect(current).toHaveClass(styles.new);
  });

  it("no <s> without compareAtPrice", () => {
    const { container } = render(
      <Price price={6998} billing="once" layout="stacked" />,
    );

    expect(container.querySelector("s")).not.toBeInTheDocument();
    expect(screen.getByText("$69.98")).toHaveClass(styles.new);
  });

  it('monthly shows "$12.99/mo" struck and "$9.99/mo"', () => {
    const { container } = render(
      <Price
        price={999}
        compareAtPrice={1299}
        billing="monthly"
        layout="stacked"
      />,
    );

    expect(container.querySelector("s")).toHaveTextContent("$12.99/mo");
    expect(screen.getByText("$9.99/mo")).toHaveClass(styles.new);
  });

  it('price 0 shows "FREE"', () => {
    render(<Price price={0} billing="once" layout="stacked" />);

    expect(screen.getByText("FREE")).toHaveClass(styles.new);
  });
});
