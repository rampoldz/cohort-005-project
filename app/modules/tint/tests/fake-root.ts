import type { TintTarget } from "../index";

export function fakeRoot() {
  const properties = new Map<string, string>();
  const root = {
    dataset: {} as DOMStringMap,
    style: {
      setProperty(name: string, value: string) {
        properties.set(name, value);
      },
      removeProperty(name: string) {
        properties.delete(name);
        return "";
      },
    },
  } satisfies TintTarget;
  return { root, properties };
}

/** Runs a head script against `items` as localStorage, or a blocked one. */
export function runInHead(
  script: string,
  items: Record<string, string> | "blocked"
) {
  const { root, properties } = fakeRoot();
  let refused = false;
  const localStorage = {
    getItem(key: string) {
      if (items === "blocked") {
        refused = true;
        throw new Error("SecurityError");
      }
      return items[key] ?? null;
    },
  };
  // oxlint-disable-next-line no-new-func -- runs the head script as a browser would
  new Function("localStorage", "document", script)(localStorage, {
    documentElement: root,
  });
  return { root, properties, refused };
}
