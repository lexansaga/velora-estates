"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { X, MoveRight } from "lucide-react";
import { ThemeSwitch, routes } from "./theme";

export default function Header({ children }: { children?: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) menu.current?.querySelector("a")?.focus();
  }, [open]);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [path]);
  if (path === "/" && !children) return null;
  return (
    <header
      id="top"
      tabIndex={-1}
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
        {children ?? <ThemeSwitch icon />}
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
          {children && (
            <>
              <a href="#residence" onClick={() => setOpen(false)}>
                Skip to residence
              </a>
              <a href="#properties" onClick={() => setOpen(false)}>
                Selected homes
              </a>
            </>
          )}
          {routes.map(([text, href]) => {
            return (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={href === "/viewing" ? "under" : ""}
              >
                {text}
                {href === "/viewing" && <MoveRight />}
              </Link>
            );
          })}
          {open && <ThemeSwitch />}
        </nav>
      </div>
    </header>
  );
}
