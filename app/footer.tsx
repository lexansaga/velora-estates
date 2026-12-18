"use client";
import { useRef } from "react";
import Link from "next/link";
import { homes } from "./residences";
import { routes, ThemeSwitch } from "./theme";
function Policy({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button onClick={() => panel.current?.showModal()}>{name}</button>
      <dialog className="sheet" ref={panel} aria-label={name}>
        <h2>{name}</h2>
        <p className="my-6">{children}</p>
        <button className="cta" onClick={() => panel.current?.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}
export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link
              href="/"
              className="brand"
              aria-label="Velora Estates, home"
            />
            <p className="muted mt-5">
              Fictional portfolio
              <br />
              Architectural visualizations
            </p>
          </div>
          <div>
            <p className="label">Explore</p>
            {routes.map(([text, url]) => (
              <Link key={url} href={url}>
                {text}
              </Link>
            ))}
          </div>
          <div>
            <p className="label">Residences</p>
            {homes.map((home) => (
              <Link key={home.slug} href={`/collection/${home.slug}`}>
                {home.name}
              </Link>
            ))}
          </div>
          <div>
            <p className="label">Preferences</p>
            <ThemeSwitch />
            <Policy name="Accessibility">
              Use Tab to reach controls, then the arrow keys inside each
              carousel. Escape closes menus and dialogs. Your device’s reduced
              motion setting removes transitions. The theme switch changes
              contrast without leaving this page.
            </Policy>
            <Policy name="Privacy">
              Use sample details only. The viewing preview stays in this tab and
              is discarded on close. Only your chosen theme is saved in local
              storage. Collection filters appear in the URL and may remain in
              your browsing history.
            </Policy>
          </div>
        </div>
        <div className="legal flex items-center justify-between">
          <span>© Velora Estates</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
