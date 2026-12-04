import { afterEach, vi } from "vitest";
import { cleanupDataTables } from "./helpers";

// jsdom lacks APIs that Vuetify uses.
// Observers are kept so tests can simulate a resize (see `resizeTo` in tests/helpers.ts).
class ResizeObserverStub {
  static instances = new Set<ResizeObserverStub>();
  targets = new Set<Element>();

  constructor(public callback: ResizeObserverCallback) {}

  observe(target: Element) {
    this.targets.add(target);
    ResizeObserverStub.instances.add(this);
  }

  unobserve(target: Element) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();
    ResizeObserverStub.instances.delete(this);
  }
}
globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
(globalThis as { __resizeObservers?: Set<ResizeObserverStub> }).__resizeObservers = ResizeObserverStub.instances;

if (!window.visualViewport) {
  // Vuetify positions menus relative to the visual viewport
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: Object.assign(new EventTarget(), {
      width: 1280,
      height: 800,
      offsetLeft: 0,
      offsetTop: 0,
      pageLeft: 0,
      pageTop: 0,
      scale: 1,
    }),
  });
}

if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

afterEach(() => {
  cleanupDataTables();
  localStorage.clear();
});
