import type { ThemeName } from "~/modules/rainbow";

/** The Theme the page shows now, read from the `dark` class on its root. */
export function currentTheme(root: HTMLElement): ThemeName {
  return root.classList.contains("dark") ? "dark" : "light";
}

/**
 * Calls `onChange` when the class of the page's root changes, which is how
 * every Theme switch reaches the page. Returns a function that stops watching.
 */
export function watchTheme(
  root: HTMLElement,
  onChange: () => void
): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
