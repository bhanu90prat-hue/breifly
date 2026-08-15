import { useSyncExternalStore } from "react";
import { getStoredTheme } from "../lib/theme.js";

function subscribe(callback) {
  window.addEventListener("briefly:theme", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("briefly:theme", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return getStoredTheme();
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, () => "dark");
}
