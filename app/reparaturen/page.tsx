import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";
import SignetRing from "../components/SignetRing";

export const metadata = {
  title: "Reparaturen – Juwelier Benjamin",
  description: "Professionelle Schmuck- und Uhrenreparaturen in eigener Werkstatt."
};

const services = [
  "Aufpolieren von Silberschmuck",
  "Gold & Silber reinigen",
  "Löten – Gold & Silber",
  "Ringe weiten oder verkleinern",
  "Gravurarbeiten",
  "Steine fassen",
  "Uhrenreparaturen"
];

export default function ReparaturenPage() {
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="signet-track" data-signet-track>
        <div className="signet-pin">
          <div className="signet-grid">
            <div className="copy" data-reveal>
              <p className="eyebrow">REPARATUREN</p>
              <h1>Eigene Werkstatt.<br /><i>Echtes Handwerk.</i></h1>
              <span className="rule" />
              <p className="body-text">
                Professionelle Schmuck- und Uhrenreparaturen in eigener
                Werkstatt — mit Sorgfalt und Qualitätsanspruch. In-House,
                keine Weitergabe, direkt beim Goldschmied.
              </p>
            </div>
            <div className="signet-stage">
              <SignetRing />
            </div>
          </div>
          <div className="signet-scroll-hint" aria-hidden="true">
            <span>SCROLLEN</span>
            <i />
          </div>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <p className="eyebrow">UNSERE LEISTUNGEN</p>
          <ul className="cat-list">
            {services.map((s) => (
              <li key={s}><span>{s}</span></li>
            ))}
          </ul>
        </div>

        <div className="content-block" data-reveal>
          <h2>Kostenlose<br /><i>Ersteinschätzung.</i></h2>
          <p className="body-text">
            Bringen Sie Ihr Stück vorbei — wir begutachten es vor Ort und
            erläutern Ihnen unsere Empfehlung. Kein Auftrag ohne Ihre
            Zustimmung.
          </p>
        </div>

        <div className="content-block consultation" data-reveal>
          <h2>Reparatur <i>anfragen.</i></h2>
          <p className="body-text">
            Im Herzen von Wiesbaden, Langgasse 26 — wir freuen uns auf Sie.
          </p>
          <div className="cta-row">
            <a href="/kontakt"><button>REPARATUR ANFRAGEN</button></a>
            <a className="link-line" href="/shop">KOLLEKTION ENTDECKEN</a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
