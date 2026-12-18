import type { Metadata } from "next";
import "@fontsource/baskervville/latin-400.css";
import "@fontsource/baskervville/latin-400-italic.css";
import "@fontsource-variable/inter/index.css";
import "./globals.css";
import Header from "./header";

export const metadata: Metadata = {
  title: { default: "Velora Estates", template: "%s — Velora Estates" },
  description:
    "Explore a fictional collection of private residences in Greece, Switzerland and Spain.",
  icons: { icon: "/brand/mark-on-dark.svg" },
};
const init = `try{if(localStorage.getItem('velora-theme')==='light') document.documentElement.dataset.theme='light'}catch{}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer className="wrap muted">
          Fictional portfolio · architectural visualizations
        </footer>
      </body>
    </html>
  );
}
