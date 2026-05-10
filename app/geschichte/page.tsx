import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";

export const metadata = {
  title: "Geschichte – Juwelier Benjamin",
  description: "Familiengeschichte aus Leidenschaft. Von den Anfängen bis zu den Filialen in Wiesbaden und Mainz."
};

export default function GeschichtePage() {
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="subpage-hero section">
        <div className="copy" data-reveal>
          <p className="eyebrow">GESCHICHTE & TRADITION</p>
          <h1>Eine Familiengeschichte<br /><i>aus Leidenschaft.</i></h1>
          <span className="rule" />
          <p className="body-text">
            Von den Anfängen im Ausland bis zu unseren Wurzeln in Wiesbaden und Mainz —
            seit 1965 widmet sich die Familie Benjamin der Goldschmiedekunst und dem
            Handel mit hochwertigem Schmuck.
          </p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <h2>Drei Generationen.<br /><i>Ein Versprechen.</i></h2>
          <p className="body-text">
            Was 1965 als kleine Goldschmiede begann, ist heute ein etabliertes
            Juwelierhaus mit eigener Werkstatt in der Wiesbadener Altstadt.
            Geblieben ist das Bekenntnis zu echtem Handwerk, persönlicher Beratung
            und langfristigen Kundenbeziehungen.
          </p>
        </div>

        <div className="stats-grid" data-reveal>
          <div className="stat"><strong>1965</strong><span>Handwerk seit</span></div>
          <div className="stat"><strong>60+</strong><span>Jahre Tradition</span></div>
          <div className="stat"><strong>100%</strong><span>Familiengeführt</span></div>
          <div className="stat"><strong>1</strong><span>Standort Wiesbaden</span></div>
        </div>

        <div className="content-block" data-reveal>
          <h2>Werte, die <i>bestehen.</i></h2>
          <p className="body-text">
            Höchste Qualität. Persönliche Beratung. Diskretion und Vertrauen.
            Diese Werte tragen wir seit über sechzig Jahren — und sie sind heute
            wichtiger denn je.
          </p>
          <a className="link-line" href="/kontakt">KONTAKTIEREN SIE UNS</a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
