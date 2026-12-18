"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { Contrast } from "lucide-react";
export const routes = [
  ["Collection", "/collection"],
  ["Agents", "/agents"],
  ["About Velora", "/about"],
  ["Private viewing", "/viewing"],
];
const Theme = createContext({ light: false, toggle: () => {} });
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [light, setLight] = useState(false);
  useEffect(
    () => setLight(document.documentElement.dataset.theme === "light"),
    [],
  );
  function toggle() {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setLight(!light);
    try {
      localStorage.setItem("velora-theme", next);
    } catch {
      /* Preference remains in memory. */
    }
  }
  return <Theme.Provider value={{ light, toggle }}>{children}</Theme.Provider>;
}
export function ThemeSwitch({ icon = false }) {
  const { light, toggle } = useContext(Theme);
  const label = `Use ${light ? "dark" : "light"} theme`;
  return (
    <button
      className={icon ? "theme icon" : "text-left"}
      onClick={toggle}
      aria-label={label}
    >
      {icon ? <Contrast size={21} /> : label}
    </button>
  );
}
