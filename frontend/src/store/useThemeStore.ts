import { create } from "zustand";
import { THEMES, type Theme } from "../constants";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const getInitialTheme = (): Theme => {
  const saved = localStorage.getItem("chat-theme");
  if (saved && (THEMES as readonly string[]).includes(saved)) {
    return saved as Theme;
  }
  return "light";
};

export const useThemeStore = create<ThemeState>((set) => ({
  theme: getInitialTheme(),
  setTheme: (theme) => {
    localStorage.setItem("chat-theme", theme);
    set({ theme });
  },
}));
