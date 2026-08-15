export const THEME_KEY = "briefly-theme";

export function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "light" ? "#fafafa" : "#0a0a0b";
}

export function setTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage unavailable; theme applies for this session only
  }
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent("briefly:theme", { detail: theme }));
}

export function toggleTheme() {
  setTheme(getStoredTheme() === "light" ? "dark" : "light");
}

export function initTheme() {
  applyTheme(getStoredTheme());
  window.addEventListener("storage", (e) => {
    if (e.key === THEME_KEY) applyTheme(e.newValue === "light" ? "light" : "dark");
  });
}
