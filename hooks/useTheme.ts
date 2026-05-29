"use client";

import { useCallback, useEffect, useState } from "react";

import { STORAGE_KEYS, readStorage, writeStorage } from "@/lib/storage";

export type ThemeMode = "light" | "dark";

function applyTheme(theme: ThemeMode) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initialTheme = readStorage<ThemeMode>(STORAGE_KEYS.theme, "light");
    applyTheme(initialTheme);
    setTheme(initialTheme);
    setMounted(true);
  }, []);

  const updateTheme = useCallback((nextTheme: ThemeMode) => {
    applyTheme(nextTheme);
    setTheme(nextTheme);
    writeStorage(STORAGE_KEYS.theme, nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    updateTheme(theme === "dark" ? "light" : "dark");
  }, [theme, updateTheme]);

  return {
    theme,
    mounted,
    toggleTheme,
    setTheme: updateTheme
  };
}
