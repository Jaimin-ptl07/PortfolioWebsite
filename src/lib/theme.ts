export type ThemeChoice = "light" | "dark" | "system";

const BG = { light: "#f4f5f6", dark: "#15171a" } as const;

export function effectiveTheme(): "light" | "dark" {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apply(choice: ThemeChoice) {
  const root = document.documentElement;
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  if (choice === "system") {
    delete root.dataset.theme;
    try {
      localStorage.removeItem("theme");
    } catch {}
    metas.forEach((m) => m.setAttribute("content", m.media.includes("dark") ? BG.dark : BG.light));
    return;
  }
  root.dataset.theme = choice;
  try {
    localStorage.setItem("theme", choice);
  } catch {}
  metas.forEach((m) => m.setAttribute("content", BG[choice]));
}

/**
 * Switches theme. Where the View Transitions API exists and motion is
 * welcome, the new theme opens in a circle from `origin` (the toggle).
 */
export function setTheme(choice: ThemeChoice, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) {
    apply(choice);
    return;
  }
  root.style.setProperty("--theme-x", `${origin?.x ?? window.innerWidth}px`);
  root.style.setProperty("--theme-y", `${origin?.y ?? 0}px`);
  root.dataset.themeSwitching = "";
  const transition = document.startViewTransition(() => apply(choice));
  transition.finished.finally(() => {
    delete root.dataset.themeSwitching;
  });
}
