"use client";

import { useEffect, useState } from "react";

/** Reads a design token from :root so charts follow light/dark switching. */
export function cssVar(name: string): string {
  if (typeof window === "undefined") return "#6366f1";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Reacts to the `dark` class on <html> (toggled by the theme switcher) so
 * canvas charts — which bake colors in when painted — re-create on theme
 * flips without any prop drilling from server components.
 */
export function useDocumentTheme(): string {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const read = () =>
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}
