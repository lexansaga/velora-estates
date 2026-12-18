"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Contrast, X, MoveRight } from "lucide-react";

export default function Header() {
  const path = usePathname();
  const [light, setLight] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) menu.current?.querySelector("a")?.focus();
  }, [open]);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(
    () => setLight(document.documentElement.dataset.theme === "light"),
    [],
  );
  useEffect(() => setOpen(false), [path]);
  function theme() {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setLight(!light);
    try {
      localStorage.setItem("velora-theme", next);
    } catch {
      /* Storage is optional in private browsing. */
    }
  }
  return (
    <header
      className={`${path === "/" ? "overlay" : ""} ${open ? "expanded" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="bar wrap flex items-center justify-between">
        <Link
          href="/"
          aria-label="Velora Estates, home"
          className="brand"
          onClick={() => setOpen(false)}
        />
        <button
          className="theme icon"
          onClick={theme}
          aria-label={`Use ${light ? "dark" : "light"} theme`}
        >
          <Contrast size={21} />
        </button>
        <button
          ref={toggle}
          className="menu icon"
          aria-controls="links"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <span />}
        </button>
        <nav ref={menu} id="links" aria-label="Main">
          {["Collection", "About", "Private viewing"].map((text, i) => {
            const href = ["/collection", "/about", "/viewing"][i];
            return (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={i === 2 ? "under" : ""}
              >
                {text}
                {i === 2 && <MoveRight />}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
