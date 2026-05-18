import Reveal from "./Reveal";
import Header from "./components/Header";
import Footer from "./components/Footer";
import OreoScrollAnimation from "./components/OreoScrollAnimation";

const collections = [
  { title: "RINGE", image: "/assets/ref-card-necklace.png" },
  { title: "TRAURINGE", image: "/assets/ref-card-eternity.png" },
  { title: "OHRRINGE", image: "/assets/earrings.png" },
  { title: "ANHÄNGER", image: "/assets/ref-card-bracelet.png" }
];

export default function Home() {
  return (
    <main className="shell">
      <Reveal />
      <Header />

      <aside className="left-rail" aria-hidden="true">
        <span className="active" />
        <span />
        <span />
        <span />
      </aside>

      <div className="hero-scroll-wrap">
        <section className="hero section">
          <OreoScrollAnimation />

          <div className="hero-copy copy" data-reveal>
            <p className="eyebrow">FAMILIENGEFÜHRT SEIT 1965</p>
            <h1>Meisterhafte<br /><i>Juwelierkunst</i><br />mit Tradition.</h1>
            <span className="rule" />
            <p className="body-text">
              Im Herzen von Wiesbaden — für Schmuck, Uhren, Trauringe,
              Sonderanfertigungen und diskreten Goldankauf auf höchstem Niveau.
            </p>
            <a className="link-line" href="/shop">KOLLEKTIONEN ENTDECKEN</a>
          </div>

          <div className="hero-visual" aria-hidden="true" />

          <div className="hero-side">
            <div className="hero-index">
              <strong>01</strong>
              <span>02</span>
              <span>03</span>
              <span>04</span>
              <span>05</span>
              <span>06</span>
            </div>

            <div className="hero-info">
              <b>SEIT 1965</b>
              <p>Goldschmiedetradition<br />in Wiesbaden,<br />eigene Werkstatt.</p>
              <a href="/goldankauf"><button className="circle-btn" aria-label="Mehr anzeigen">+</button></a>
            </div>
          </div>

          <div className="hero-arrow">⌄</div>
        </section>
      </div>

      <section className="atelier section">
        <div className="atelier-copy copy" data-reveal>
          <p className="eyebrow">EIGENE WERKSTATT. ECHTES HANDWERK.</p>
          <h2>Direkt beim<br /><i>Goldschmied.</i></h2>
          <p className="body-text">
            Aufpolieren, Löten, Gravieren, Steine fassen, Ringe weiten —
            in unserer eigenen Werkstatt. Keine Weitergabe, kein Auftrag
            ohne Ihre Zustimmung. Kostenlose Ersteinschätzung vor Ort.
          </p>
          <a className="link-line" href="/reparaturen">UNSERE LEISTUNGEN</a>

          <div className="feature-strip">
            <div><span>⚒</span><b>HANDGEFERTIGT</b><small>in eigener Werkstatt</small></div>
            <div><span>❋</span><b>SONDERANFERTIGUNG</b><small>nach Ihren Wünschen</small></div>
            <div><span>◈</span><b>QUALITÄTSANSPRUCH</b><small>seit drei Generationen</small></div>
          </div>
        </div>

        <div className="atelier-media">
          <img className="craft-photo" src="/assets/atelier.png" alt="Goldschmied im Atelier" />
          <div className="atelier-badge">
            <span>JUWELIER BENJAMIN</span>
            <b>SEIT<br />1965</b>
            <span>WIESBADEN</span>
          </div>
        </div>
      </section>

      <section className="collections section">
        <div className="collections-top" data-reveal>
          <div className="copy">
            <p className="eyebrow">SCHMUCK & UHREN</p>
            <h2>Handgefertigt.<br /><i>Kuratiert.</i></h2>
          </div>
          <a className="link-line small-top-link" href="/shop">ZUM GESAMTEN SHOP</a>
        </div>

        <div className="cards" data-reveal>
          {collections.map((item) => (
            <article className="card" key={item.title}>
              <div className="card-image">
                <img src={item.image} alt={item.title} />
              </div>
              <h3><span>{item.title}</span></h3>
              <a href="/shop">Entdecken  ›</a>
            </article>
          ))}
        </div>
      </section>

      <section className="movement section">
        <div className="movement-copy copy" data-reveal>
          <p className="eyebrow">PERSÖNLICH. DISKRET.<br />FAIRE PREISE.</p>
          <h2>Goldankauf<br />zum <i>Marktpreis.</i></h2>
          <p className="body-text">
            Wir kaufen Gold, Silber, Münzen und Luxusuhren — diskret,
            mit persönlicher Bewertung statt anonymer Pauschale.
          </p>
          <a className="link-line plus" href="/goldankauf">GOLDANKAUF ANFRAGEN</a>
        </div>

        <div className="movement-media" />

        <div className="movement-features" data-reveal>
          <div><span>◐</span><div><b>PERSÖNLICHE BEWERTUNG</b><small>statt Pauschale.</small></div></div>
          <div><span>✦</span><div><b>TAGESAKTUELLER PREIS</b><small>fair und transparent.</small></div></div>
          <div><span>✺</span><div><b>DISKRET & VERTRAUENSWÜRDIG</b><small>seit 1965.</small></div></div>
        </div>
      </section>

      <section className="bespoke section tight">
        <div className="bespoke-image">
          <img src="/assets/store-interior.png" alt="Juwelier Benjamin – Verkaufsraum im Herzen von Wiesbaden" />
        </div>
        <div className="bespoke-copy" data-reveal>
          <div className="seal">B</div>
          <p className="eyebrow">SONDERANFERTIGUNG</p>
          <h2>Ihr Wunschstück. Nach Maß gefertigt.</h2>
          <p className="body-text">
            Individuelle Trauringe und Juwelen, gefertigt nach Ihren Wünschen.
            Persönliche Beratung, Edelmaterialien, Maßanfertigung —
            Stücke, die es sonst nirgends gibt.
          </p>
          <a href="/kontakt"><button>BERATUNG VEREINBAREN</button></a>
        </div>
      </section>

      <section className="salons section tight">
        <div className="salons-copy copy" data-reveal>
          <p className="eyebrow">WIR SIND FÜR SIE DA</p>
          <h2>Im Herzen von Wiesbaden.</h2>
          <p className="body-text">
            Besuchen Sie uns in der Langgasse 26 oder vereinbaren Sie einen
            persönlichen Termin. Wir nehmen uns Zeit für Sie.
          </p>
          <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
        </div>

        <div className="salon-grid" data-reveal>
          <article className="salon-card">
            <img src="/assets/salon-munich.png" alt="Juwelier Benjamin Wiesbaden" />
            <div className="salon-text">
              <h3>IM HERZEN VON WIESBADEN</h3>
              <p>Langgasse 26<br />65183 Wiesbaden</p>
              <a href="/standorte">ZUM STANDORT  ›</a>
            </div>
          </article>
          <article className="salon-card">
            <div className="salon-text" style={{ padding: "32px 24px" }}>
              <h3>SPEZIALGEBIETE</h3>
              <p>
                Trauringe<br />
                Sonderanfertigungen<br />
                Goldankauf<br />
                Reparaturen
              </p>
            </div>
          </article>
          <article className="salon-card">
            <div className="salon-text" style={{ padding: "32px 24px" }}>
              <h3>UNSER VERSPRECHEN</h3>
              <p>
                Familiengeführt seit 1965<br />
                Eigene Werkstatt<br />
                Persönliche Beratung<br />
                Diskreter Service
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="map section">
        <div className="map-copy copy" data-reveal>
          <p className="eyebrow">SO FINDEN SIE UNS</p>
          <h2>Langgasse 26.<br /><i>Im Herzen von Wiesbaden.</i></h2>
          <p className="body-text">
            Im Herzen von Wiesbaden — wenige Schritte vom Marktplatz
            und der Marktkirche entfernt. Wir freuen uns auf Ihren Besuch.
          </p>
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
      </section>

      <Footer />
    </main>
  );
}
