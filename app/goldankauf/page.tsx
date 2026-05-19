"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";

const PreciousBar = dynamic(() => import("../components/PreciousBar"), {
  ssr: false,
  loading: () => <div className="precious-bar-stage" aria-hidden />
});

const goldCategories = [
  "Gold (333 – 999 Legierungen)",
  "Silber (Besteck, Schmuck, Barren)",
  "Münzen (Gold-, Silber-, Sammlermünzen)",
  "Luxusuhren (Gebraucht & Vintage)",
  "Schmuckstücke",
  "Silberbesteck",
  "Edelsteine"
];

export default function GoldankaufPage() {
  const [mode, setMode] = useState<"gold" | "silver">("gold");
  const isSilver = mode === "silver";

  const headlineMetal = isSilver ? "Silberankauf" : "Goldankauf";
  const subEyebrow = isSilver ? "PERSÖNLICH. DISKRET. FAIR." : "PERSÖNLICH. DISKRET. FAIR.";
  const introBody = isSilver
    ? "Wir kaufen Silber, Silberbesteck und Sterling-Schmuck — persönlich, diskret und zum tagesaktuellen Marktpreis."
    : "Wir kaufen Gold, Silber, Münzen und Luxusuhren — persönlich, diskret und zum tagesaktuellen Marktpreis.";

  return (
    <main className={`shell subpage${isSilver ? " silver-mode" : ""}`}>
      <Reveal />
      <Header />

      <section className="subpage-hero section">
        <div className="bar-stage-wrap">
          <PreciousBar mode={mode} onToggle={() => setMode((prev) => (prev === "silver" ? "gold" : "silver"))} />
          <div className="bar-stage-hint">
            <small>KLICKEN, UM ZU WECHSELN</small>
            <strong>{isSilver ? "AG · 999.0" : "AU · 999.9"}</strong>
          </div>
        </div>

        <div className="copy" data-reveal>
          <img
            className="metal-emblem"
            src={isSilver ? "/assets/silbi.png" : "/assets/goldi.png"}
            alt={isSilver ? "Juwelier Benjamin Silber Emblem" : "Juwelier Benjamin Gold Emblem"}
          />
          <p className="eyebrow">{subEyebrow}</p>
          <h1>
            {headlineMetal}
            <br />
            zum <i>Marktpreis.</i>
          </h1>
          <span className="rule" />
          <p className="body-text">{introBody}</p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <h2>
            {isSilver ? "Silber verkaufen." : "Gold verkaufen."}
            <br />
            <i>Mit Vertrauen.</i>
          </h2>
          <p className="body-text">
            Die persönliche Bewertung Ihres Stücks ist uns wichtig — gerade bei
            Münzen und Schmuck mit Edelsteinen kommen standardisierte
            Pauschalschätzungen schnell an ihre Grenzen. Bei uns sehen Sie den
            Goldschmied, der Ihre Stücke begutachtet.
          </p>
        </div>

        <div className={`content-block altgold-block${isSilver ? "" : " has-figure"}`} data-reveal>
          <p className="eyebrow">WAS WIR ANKAUFEN</p>
          <div className="altgold-figure-row">
            {!isSilver && (
              <figure className="altgold-figure">
                <img
                  src="/assets/altgold.webp"
                  alt="Altgold-Konvolut — Ketten, Münzen, Anhänger und Ringe, wie wir sie täglich ankaufen"
                  width={1448}
                  height={1086}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>Altgold-Konvolut · Ankaufstand 2026</figcaption>
              </figure>
            )}
            <ul className="cat-list">
              {goldCategories.map((c) => (
                <li key={c}>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="three-up" data-reveal>
          <div>
            <span>◐</span>
            <b>PERSÖNLICHE BEWERTUNG</b>
            <small>Ihr Stück, Ihr Wert — bewertet vom Goldschmied selbst.</small>
          </div>
          <div>
            <span>✦</span>
            <b>FAIRE MARKTPREISE</b>
            <small>Tagesaktuelle Notierungen, transparent erläutert.</small>
          </div>
          <div>
            <span>✺</span>
            <b>DISKRET &amp; VERTRAUENSWÜRDIG</b>
            <small>Familiengeführtes Haus seit 1965.</small>
          </div>
        </div>

        <div className="content-block consultation" data-reveal>
          <h2>
            Vereinbaren Sie einen
            <br />
            <i>Termin.</i>
          </h2>
          <p className="body-text">
            Juwelier Benjamin — Langgasse 26, 65183 Wiesbaden.
          </p>
          <div className="cta-row">
            <a href="/kontakt">
              <button>{isSilver ? "SILBERANKAUF ANFRAGEN" : "GOLDANKAUF ANFRAGEN"}</button>
            </a>
            <a className="link-line" href="/standorte">
              STANDORT ANSEHEN
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
