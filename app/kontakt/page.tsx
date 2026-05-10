import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";

export const metadata = {
  title: "Kontakt – Juwelier Benjamin",
  description: "Persönliche Beratung. Sprechen Sie uns an — diskret, vertrauenswürdig."
};

export default function KontaktPage() {
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="subpage-hero section">
        <div className="copy" data-reveal>
          <p className="eyebrow">PERSÖNLICHE BERATUNG</p>
          <h1>Wir freuen<br /><i>uns auf Sie.</i></h1>
          <span className="rule" />
          <p className="body-text">
            Kommen Sie direkt in unsere Filiale oder vereinbaren Sie einen
            Beratungstermin. Persönlich, diskret, vertrauenswürdig.
          </p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <h2>Kontakt &<br /><i>Beratung.</i></h2>
          <p className="body-text">
            Ob Goldankauf, Beratungsgespräch oder Reparaturanfrage —
            sprechen Sie uns an.
          </p>
        </div>

        <form className="contact-form" data-reveal action="#" method="post">
          <label className="field">
            <span>Anliegen *</span>
            <select name="anliegen" required defaultValue="">
              <option value="" disabled>Bitte wählen</option>
              <option>Goldankauf</option>
              <option>Schmuckberatung</option>
              <option>Trauringe & Sonderanfertigung</option>
              <option>Uhren</option>
              <option>Reparatur</option>
              <option>Allgemeine Anfrage</option>
            </select>
          </label>
          <div className="field-row">
            <label className="field">
              <span>Name *</span>
              <input type="text" name="name" required />
            </label>
            <label className="field">
              <span>E-Mail *</span>
              <input type="email" name="email" required />
            </label>
          </div>
          <label className="field">
            <span>Telefon</span>
            <input type="tel" name="telefon" />
          </label>
          <label className="field">
            <span>Nachricht *</span>
            <textarea name="message" rows={5} required />
          </label>
          <p className="form-note">
            Mit dem Absenden stimmen Sie der Verarbeitung Ihrer Daten gemäß
            unserer Datenschutzerklärung zu.
          </p>
          <button type="submit">NACHRICHT SENDEN</button>
        </form>

        <div className="content-block" data-reveal>
          <p className="eyebrow">UNSER STANDORT</p>
          <h2>Wiesbaden — <i>Langgasse 26.</i></h2>
          <p className="body-text">
            Trauringe · Sonderanfertigungen · Goldankauf<br />
            65183 Wiesbaden, Altstadt
          </p>
          <a className="link-line" href="/standorte">STANDORT ANSEHEN</a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
