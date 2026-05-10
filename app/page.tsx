import ScrollRing from "./ScrollRing";
import GoldLine from "./GoldLine";
import Reveal from "./Reveal";
import HeroParallax from "./HeroParallax";
import Header from "./components/Header";
import Footer from "./components/Footer";

const collections = [
  { title: "RINGE", image: "/assets/ref-card-necklace.png" },
  { title: "TRAURINGE", image: "/assets/ref-card-eternity.png" },
  { title: "OHRRINGE", image: "/assets/earrings.png" },
  { title: "ANHÄNGER", image: "/assets/ref-card-bracelet.png" }
];

const stats = [
  { value: "1965", label: "Handwerk seit" },
  { value: "60+", label: "Jahre Tradition" },
  { value: "100%", label: "Familiengeführt" },
  { value: "1", label: "Standort Wiesbaden" }
];

export default function Home() {
  return (
    <main className="shell">
      <Reveal />
      <HeroParallax />
      <ScrollRing />
      <Header />

      <aside className="left-rail" aria-hidden="true">
        <span className="active" />
        <span />
        <span />
        <span />
        <div className="scroll-note">
          <div className="mouse"><i /></div>
          <small>SCROLLEN, UM<br />UNSERE WELT<br />ZU ERLEBEN</small>
        </div>
      </aside>

      <GoldLine />

      <section className="hero section">
        <div className="hero-layer hero-layer-sky" data-parallax="0.25" aria-hidden="true">
          <video
            src="/assets/video/hindi.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        </div>
        <div className="hero-layer hero-layer-mountains" data-parallax="0.55" aria-hidden="true" />
        <div className="hero-layer hero-layer-cliffs" data-parallax="0.95" aria-hidden="true" />
        <div className="hero-layer hero-layer-column" data-parallax="1.4" aria-hidden="true" />

        <div className="hero-shard shard-1a" data-parallax="0.7" aria-hidden="true" />
        <div className="hero-shard shard-1b" data-parallax="1.6" aria-hidden="true" />
        <div className="hero-shard shard-2a" data-parallax="1.1" aria-hidden="true" />
        <div className="hero-shard shard-2b" data-parallax="0.5" aria-hidden="true" />
        <div className="hero-shard shard-3a" data-parallax="1.8" aria-hidden="true" />
        <div className="hero-shard shard-3b" data-parallax="0.85" aria-hidden="true" />
        <div className="hero-shard shard-3c" data-parallax="1.3" aria-hidden="true" />

        <div className="hero-copy copy" data-reveal>
          <p className="eyebrow">FAMILIENGEFÜHRT SEIT 1965</p>
          <h1>Meisterhafte<br /><i>Juwelierkunst</i><br />mit Tradition.</h1>
          <span className="rule" />
          <p className="body-text">
            In der Wiesbadener Altstadt — für Schmuck, Uhren, Trauringe,
            Sonderanfertigungen und diskreten Goldankauf auf höchstem Niveau.
          </p>
          <a className="link-line" href="/shop">KOLLEKTIONEN ENTDECKEN</a>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit" />
        </div>

        <div className="ring-anchor ring-anchor-1" data-ring-anchor="1" aria-hidden="true" />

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
          <div className="ring-anchor ring-anchor-2" data-ring-anchor="2" aria-hidden="true" />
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

        <div className="ring-anchor ring-anchor-3" data-ring-anchor="3" aria-hidden="true" />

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
            Wir kaufen Gold, Silber, Platin, Münzen und Luxusuhren — diskret,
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
        <div className="ring-anchor ring-anchor-4" data-ring-anchor="4" aria-hidden="true" />
        <div className="bespoke-image">
          <img src="/assets/store-interior.png" alt="Juwelier Benjamin – Verkaufsraum in der Wiesbadener Altstadt" />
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
          <h2>Wiesbadener Altstadt.</h2>
          <p className="body-text">
            Besuchen Sie uns in der Langgasse 26 oder vereinbaren Sie einen
            persönlichen Termin. Wir nehmen uns Zeit für Sie.
          </p>
          <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
        </div>

        <div className="salon-grid" data-reveal>
          <article className="salon-card">
            <img src="/assets/salon-munich.png" alt="Wiesbaden Altstadt" />
            <div className="salon-text">
              <h3>WIESBADEN ALTSTADT</h3>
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
          <h2>Langgasse 26.<br /><i>Wiesbadener Altstadt.</i></h2>
          <p className="body-text">
            Mitten in der Wiesbadener Altstadt — wenige Schritte vom Marktplatz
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
