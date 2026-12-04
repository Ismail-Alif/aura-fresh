import { writable } from "svelte/store";

function normalizePath(path) {
  if (!path) return "/";
  const clean = path.split("?")[0].split("#")[0];
  if (clean.length > 1 && clean.endsWith("/")) {
    return clean.slice(0, -1);
  }
  return clean || "/";
}

const initialPath =
  typeof window !== "undefined" ? normalizePath(window.location.pathname) : "/";

export const currentPath = writable(initialPath);

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    currentPath.set(normalizePath(window.location.pathname));
  });
}

export function navigate(to, { replace = false } = {}) {
  if (typeof window === "undefined") return;
  const target = normalizePath(to);
  if (replace) {
    window.history.replaceState({}, "", to);
  } else {
    window.history.pushState({}, "", to);
  }
  currentPath.set(target);
  window.scrollTo({ top: 0, behavior: "auto" });
}
