"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "HOME" },
  { href: "/geschichte", label: "GESCHICHTE" },
  { href: "/shop", label: "SHOP" },
  { href: "/goldankauf", label: "GOLDANKAUF" },
  { href: "/reparaturen", label: "REPARATUREN" },
  { href: "/standorte", label: "STANDORTE" },
  { href: "/kontakt", label: "KONTAKT" }
];

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        document.body.style.overflow = prev;
        window.removeEventListener("keydown", onKey);
      };
    }
  }, [open]);

  return (
    <>
      <header className={`site-header ${open ? "is-menu-open" : ""}`}>
        <nav className="nav nav-left">
          <a href="/geschichte">GESCHICHTE</a>
          <a href="/shop">SHOP</a>
          <a href="/goldankauf">GOLDANKAUF</a>
          <a href="/reparaturen">REPARATUREN</a>
        </nav>

        <a className="brand" href="/">
          <span className="star">✦</span>
          <strong>JUWELIER BENJAMIN</strong>
          <em>SEIT 1965</em>
        </a>

        <nav className="nav nav-right">
          <a href="/standorte">STANDORTE</a>
          <a href="/kontakt">KONTAKT</a>
          <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
        </nav>

        <button
          type="button"
          className={`burger ${open ? "is-open" : ""}`}
          aria-label={open ? "Menü schließen" : "Menü öffnen"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu ${open ? "is-open" : ""}`}
        aria-hidden={!open}
      >
        <div className="mobile-menu-inner">
          <button
            type="button"
            className="mobile-menu-close"
            aria-label="Menü schließen"
            onClick={() => setOpen(false)}
          >
            <span />
            <span />
          </button>
          <span className="mobile-menu-eyebrow">JUWELIER BENJAMIN</span>
          <span className="mobile-menu-rule" />
          <nav className="mobile-menu-nav">
            {links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: `${0.06 + i * 0.05}s` }}
              >
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <span className="label">{l.label}</span>
              </a>
            ))}
          </nav>

          <a
            className="mobile-menu-cta"
            href="/kontakt"
            onClick={() => setOpen(false)}
          >
            <button>TERMIN VEREINBAREN</button>
          </a>

          <div className="mobile-menu-footer">
            <span>LANGGASSE 26</span>
            <span>65183 WIESBADEN</span>
            <span>SEIT 1965</span>
          </div>
        </div>
      </div>
    </>
  );
}
