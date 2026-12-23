import { useSyncExternalStore } from "react";
import { Toaster } from "sonner";
import { currentTheme, watchTheme } from "~/lib/theme";
import type { ThemeName } from "~/modules/rainbow";

function subscribe(onChange: () => void) {
  return watchTheme(document.documentElement, onChange);
}

function pageTheme(): ThemeName {
  return currentTheme(document.documentElement);
}

// The server cannot know the Theme: the choice stays in the Person's browser.
function serverTheme(): ThemeName {
  return "light";
}

/** Shows every toast in the Theme of the page, and follows a switch. */
export function ThemeToaster() {
  const theme = useSyncExternalStore(subscribe, pageTheme, serverTheme);
  return (
    <Toaster theme={theme} position="bottom-right" richColors closeButton />
  );
}
