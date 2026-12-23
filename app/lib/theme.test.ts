import { afterEach, describe, expect, it, vi } from "vitest";
import { currentTheme, watchTheme } from "./theme";

/**
 * A page root for tests that run without a DOM. Its `MutationObserver` reports
 * attribute changes as a browser does, but synchronously.
 */
function fakePage(...initialClasses: string[]) {
  const classes = new Set(initialClasses);
  const root = {
    classList: { contains: (name: string) => classes.has(name) },
  } as unknown as HTMLElement;

  const observers = new Map<
    FakeMutationObserver,
    { target: Node; options: MutationObserverInit }
  >();

  class FakeMutationObserver {
    readonly notify: () => void;

    constructor(notify: () => void) {
      this.notify = notify;
    }

    observe(target: Node, options: MutationObserverInit) {
      observers.set(this, { target, options });
    }

    disconnect() {
      observers.delete(this);
    }
  }

  function changeAttribute(name: string) {
    for (const [observer, { target, options }] of observers) {
      const isWatched =
        options.attributes && (options.attributeFilter?.includes(name) ?? true);
      if (target === root && isWatched) observer.notify();
    }
  }

  function setDark(isDark: boolean) {
    if (isDark) classes.add("dark");
    else classes.delete("dark");
    changeAttribute("class");
  }

  return {
    root,
    MutationObserver: FakeMutationObserver,
    setDark,
    changeAttribute,
  };
}

describe("currentTheme", () => {
  it("is dark when the page is dark", () => {
    const { root } = fakePage("dark");
    expect(currentTheme(root)).toBe("dark");
  });

  it("is light when the page is not dark", () => {
    const { root } = fakePage();
    expect(currentTheme(root)).toBe("light");
  });

  it("ignores the other classes on the page", () => {
    expect(currentTheme(fakePage("antialiased").root)).toBe("light");
    expect(currentTheme(fakePage("antialiased", "dark").root)).toBe("dark");
  });
});

describe("watchTheme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function watchedPage() {
    const page = fakePage();
    vi.stubGlobal("MutationObserver", page.MutationObserver);
    const seen: string[] = [];
    const stop = watchTheme(page.root, () => {
      seen.push(currentTheme(page.root));
    });
    return { page, seen, stop };
  }

  it("reports each switch while the page is open", () => {
    const { page, seen } = watchedPage();
    expect(seen).toEqual([]);

    page.setDark(true);
    page.setDark(false);

    expect(seen).toEqual(["dark", "light"]);
  });

  it("ignores changes to the page that cannot switch the Theme", () => {
    const { page, seen } = watchedPage();

    page.changeAttribute("style");

    expect(seen).toEqual([]);
  });

  it("stops reporting once it is no longer needed", () => {
    const { page, seen, stop } = watchedPage();

    page.setDark(true);
    stop();
    page.setDark(false);

    expect(seen).toEqual(["dark"]);
  });
});
