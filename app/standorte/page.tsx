import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";

export const metadata = {
  title: "Standorte – Juwelier Benjamin",
  description: "Juwelier Benjamin im Herzen von Wiesbaden — Langgasse 26."
};

export default function StandortePage() {
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="subpage-hero section">
        <div className="copy" data-reveal>
          <p className="eyebrow">UNSER STANDORT</p>
          <h1>Im Herzen<br /><i>von Wiesbaden.</i></h1>
          <span className="rule" />
          <p className="body-text">
            Mitten im Herzen Wiesbadens — wenige Schritte vom Marktplatz
            und der Marktkirche entfernt.
          </p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <h2>Juwelier Benjamin<br /><i>im Herzen von Wiesbaden.</i></h2>
          <p className="body-text">
            Langgasse 26<br />
            65183 Wiesbaden<br /><br />
            Spezialgebiete: Trauringe, handgefertigte Einzelstücke und Goldankauf.
          </p>
          <div className="cta-row">
            <a className="link-line" href="https://www.google.com/maps?q=Langgasse+26,+65183+Wiesbaden" target="_blank" rel="noreferrer">ROUTE PLANEN</a>
          </div>
        </div>

        <div className="map-frame" data-reveal>
          <iframe
            title="Juwelier Benjamin – Langgasse 26, Wiesbaden"
            src="https://www.google.com/maps?q=Langgasse+26,+65183+Wiesbaden&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="content-block consultation" data-reveal>
          <h2>Vereinbaren Sie<br /><i>Ihren Termin.</i></h2>
          <p className="body-text">
            Persönlich, diskret, vertrauenswürdig — wir nehmen uns Zeit für Sie.
          </p>
          <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
