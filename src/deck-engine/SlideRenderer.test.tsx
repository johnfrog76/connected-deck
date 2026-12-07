import { render, screen } from "@testing-library/react";
import { SlideRenderer } from "./SlideRenderer";
import type { Slide } from "../decks/types";

// Issue 32: on a phone the copy column is narrower than some single words at
// title size, and a long one lost its last letters to the panel's edge. The
// stacked layout breaks a word that cannot fit its line; the side-by-side
// layout carries no such rule, so desktop titles render exactly as before.

// The stacked art band measures itself (ScaledContent); jsdom has no
// ResizeObserver, so a do-nothing one stands in.
beforeAll(() => {
  class Stub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.assign(globalThis, { ResizeObserver: Stub });
});

const slide: Slide = {
  id: "s1",
  content: <div>art</div>,
  copy: <h2>Next Time on Something.exe…</h2>,
};

describe("SlideRenderer — a word longer than the copy column", () => {
  it("stacked (phone): the copy's wrapper breaks a word that cannot fit", () => {
    render(
      <SlideRenderer
        slide={slide}
        slideIndex={0}
        isFullscreen={false}
        stacked
      />,
    );
    const wrapper = screen.getByRole("heading").parentElement as HTMLElement;
    expect(wrapper.style.overflowWrap).toBe("break-word");
  });

  it("side by side (desktop): nothing above the copy sets overflow-wrap", () => {
    render(<SlideRenderer slide={slide} slideIndex={0} isFullscreen={false} />);
    let el: HTMLElement | null = screen.getByRole("heading");
    while (el) {
      expect(el.style.overflowWrap).toBe("");
      el = el.parentElement;
    }
  });
});
