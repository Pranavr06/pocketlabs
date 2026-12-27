export type ThemeMode = "dark" | "light";

const FAVORITES_KEY = "pocketlab:favorites";
const RECENTS_KEY = "pocketlab:recents";
const THEME_KEY = "pocketlab:theme";

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "light" ? "light" : "dark";
}

export function setStoredTheme(theme: ThemeMode): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_KEY, theme);
}

export function getFavoriteSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteSlug(slug: string): string[] {
  const current = getFavoriteSlugs();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  }
  return next;
}

export function getRecentSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function recordRecentSlug(slug: string): string[] {
  const current = getRecentSlugs().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, 6);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
  }
  return next;
}
