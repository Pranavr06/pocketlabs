export type ThemeMode = "dark" | "light";

const FAVORITES_KEY = "pocketlabs:favorites";
const RECENTS_KEY = "pocketlabs:recents";
const RECENT_SEARCHES_KEY = "pocketlabs:recent-searches";
const THEME_KEY = "pocketlabs:theme";
const EXPENSES_KEY = "pocketlabs:student-expenses";

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "dark" ? "dark" : "light";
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

export function clearFavorites(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(FAVORITES_KEY);
  }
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

export function clearRecentSlugs(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(RECENTS_KEY);
  }
}

export function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) return getRecentSearches();
  const current = getRecentSearches().filter(
    (q) => q.toLowerCase() !== trimmed.toLowerCase()
  );
  const next = [trimmed, ...current].slice(0, 6);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  }
  return next;
}

export function removeRecentSearch(query: string): string[] {
  const next = getRecentSearches().filter((q) => q !== query);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  }
}

export function clearStudentExpenses(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(EXPENSES_KEY);
  }
}

export function clearAllPocketLabsData(): void {
  clearFavorites();
  clearRecentSlugs();
  clearRecentSearches();
  clearStudentExpenses();
}
