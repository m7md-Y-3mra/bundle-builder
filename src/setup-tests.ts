import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";

// jsdom has no layout or media queries. Stub only what is missing, and only
// in DOM environments (some test files run with `@vitest-environment node`).
if (typeof Element !== "undefined") {
  const proto: Partial<Element> = Element.prototype;
  if (proto.scrollIntoView === undefined) {
    proto.scrollIntoView = vi.fn();
  }
}

if (typeof window !== "undefined") {
  const win: Partial<Window> = window;
  if (win.matchMedia === undefined) {
    win.matchMedia = vi.fn((query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }
}

// The bundle provider reads the saved system from localStorage, so saved data
// must not leak from one test into the next.
if (typeof window !== "undefined") {
  beforeEach(() => {
    window.localStorage.clear();
  });
}
