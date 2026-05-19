import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";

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
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="subpage-hero subpage-hero-lay section">
        <img className="hero-lay-bg" src="/assets/lay.webp" alt="" aria-hidden="true" />
        <div className="copy hero-lay-copy" data-reveal>
          <p className="eyebrow">PERSÖNLICH. DISKRET. FAIR.</p>
          <h1>
            Goldankauf
            <br />
            zum <i>Marktpreis.</i>
          </h1>
          <span className="rule" />
          <p className="body-text">
            Wir kaufen Gold, Silber, Münzen und Luxusuhren — persönlich, diskret
            und zum tagesaktuellen Marktpreis.
          </p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <h2>
            Gold verkaufen.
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

        <div className="content-block altgold-block has-figure" data-reveal>
          <p className="eyebrow">WAS WIR ANKAUFEN</p>
          <div className="altgold-figure-row">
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
              <button>GOLDANKAUF ANFRAGEN</button>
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
