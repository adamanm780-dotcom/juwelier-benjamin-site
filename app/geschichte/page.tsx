import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";
import Timeline from "../components/Timeline";

export const metadata = {
  title: "Geschichte – Juwelier Benjamin",
  description: "Familiengeschichte aus Leidenschaft. Von den Anfängen bis zu unserer Werkstatt in der Wiesbadener Altstadt."
};

export default function GeschichtePage() {
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="subpage-hero section geschichte-hero">
        <div className="emblem-wrap" data-reveal>
          <img
            src="/assets/jb-emblem.png"
            alt="Juwelier Benjamin Wappen"
            className="jb-emblem"
          />
        </div>
        <div className="copy" data-reveal>
          <p className="eyebrow">GESCHICHTE & TRADITION</p>
          <h1>Eine Familiengeschichte<br /><i>aus Leidenschaft.</i></h1>
          <span className="rule" />
          <p className="body-text">
            Von den Anfängen 1965 bis heute — die Familie Benjamin widmet sich
            seit drei Generationen der Goldschmiedekunst und dem Handel mit
            hochwertigem Schmuck in der Wiesbadener Altstadt.
          </p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <h2>Drei Generationen.<br /><i>Ein Versprechen.</i></h2>
          <p className="body-text">
            Was 1965 als Familientradition im Gold- und Silberhandwerk begann
            und 1995 mit der ersten deutschen Filiale in Wiesbaden Wurzeln schlug,
            ist heute ein etabliertes Juwelierhaus mit eigener Werkstatt in der
            Wiesbadener Altstadt. Geblieben ist das Bekenntnis zu echtem Handwerk,
            persönlicher Beratung und langfristigen Kundenbeziehungen.
          </p>
        </div>

        <div className="stats-grid" data-reveal>
          <div className="stat"><strong>1965</strong><span>Handwerk seit</span></div>
          <div className="stat"><strong>60+</strong><span>Jahre Tradition</span></div>
          <div className="stat"><strong>100%</strong><span>Familiengeführt</span></div>
          <div className="stat"><strong>1</strong><span>Standort Wiesbaden</span></div>
        </div>

        <div className="content-block timeline-intro" data-reveal>
          <p className="eyebrow">UNSER WEG</p>
          <h2>Sechs Jahrzehnte.<br /><i>Eine Linie.</i></h2>
          <p className="body-text">
            Stationen aus über sechzig Jahren Goldschmiedetradition.
          </p>
        </div>

        <Timeline />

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
