import Header from "../components/Header";
import Footer from "../components/Footer";
import Reveal from "../Reveal";

export const metadata = {
  title: "Shop – Juwelier Benjamin",
  description: "Schmuck & Uhren — handgefertigte Schmuckstücke, Luxusuhren und Trauringe."
};

const categories = [
  { name: "Ringe", count: 28 },
  { name: "Trauringe", count: 7 },
  { name: "Ohrringe", count: 15 },
  { name: "Anhänger", count: 10 },
  { name: "Armbänder", count: 6 },
  { name: "Halsketten", count: 8 },
  { name: "Uhren", count: 6 }
];

const highlights = [
  { name: "Solitärring 0,55 ct Brillant Weißgold", price: "1.390,00 €", tag: "EXKLUSIV" },
  { name: "Solitärring 1,01 ct Princess Gelbgold", price: "1.990,00 €", tag: "EXKLUSIV" },
  { name: "Solitärring 2,03 ct Princess Weißgold", price: "3.590,00 €", tag: "EXKLUSIV" },
  { name: "Trauring „Wiesbaden 1\" Weißgold", price: "890,00 €" },
  { name: "Diamant-Ohrstecker 1,16 ct Weißgold", price: "2.299,00 €", tag: "EXKLUSIV" },
  { name: "Brillantanhänger 0,76 ct Weißgold", price: "1.649,00 €", tag: "EXKLUSIV" },
  { name: "Tahitiperlen Collier mit Brillanten", price: "1.399,00 €" },
  { name: "Cartier Solo Ronde Stahl", price: "1.990,00 €", tag: "SALE" },
  { name: "IWC Pilot Mark XV Automatik", price: "3.900,00 €", tag: "EXKLUSIV" }
];

export default function ShopPage() {
  return (
    <main className="shell subpage">
      <Reveal />
      <Header />

      <section className="subpage-hero section">
        <div className="copy" data-reveal>
          <p className="eyebrow">UNSER SORTIMENT</p>
          <h1>Schmuck<br /><i>& Uhren.</i></h1>
          <span className="rule" />
          <p className="body-text">
            Handgefertigte Schmuckstücke, Luxusuhren und Trauringe — jedes Stück
            ein Meisterwerk mit Geschichte.
          </p>
        </div>
      </section>

      <section className="content-section section">
        <div className="content-block" data-reveal>
          <p className="eyebrow">KATEGORIEN</p>
          <ul className="cat-list">
            {categories.map((c) => (
              <li key={c.name}><span>{c.name}</span><em>{c.count}</em></li>
            ))}
          </ul>
        </div>

        <div className="content-block" data-reveal>
          <h2>Ausgewählte<br /><i>Highlights.</i></h2>
          <div className="product-grid">
            {highlights.map((p) => (
              <article className="product-card" key={p.name}>
                <h3>{p.name}</h3>
                <div className="product-meta">
                  <span className="price">{p.price}</span>
                  {p.tag && <em className="tag">{p.tag}</em>}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="content-block consultation" data-reveal>
          <h2>Nicht das Richtige gefunden?<br /><i>Wir fertigen es für Sie.</i></h2>
          <p className="body-text">
            Sonderanfertigungen nach Ihren Wünschen — in Gold, Silber oder Platin.
            Wiesbadener Altstadt, Langgasse 26.
          </p>
          <div className="cta-row">
            <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
            <a className="link-line" href="/standorte">STANDORT ANSEHEN</a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
