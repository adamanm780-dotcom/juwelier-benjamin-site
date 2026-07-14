export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <div className="footer-logo">
          <span className="star">✦</span>
          <div>
            <strong>JUWELIER BENJAMIN</strong>
            <em>SEIT 1995</em>
          </div>
        </div>
        <p className="body-text">
          Familiengeführtes Juwelierhaus mit Tradition seit 1995. Gold, Silber,
          Juwelen, Trauringe und Uhren — höchste Qualität, persönliche Beratung.
        </p>
        <div className="socials">
          <a
            href="https://www.instagram.com/juwelier.benjamin"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Juwelier Benjamin auf Instagram"
            className="social-link"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span>Instagram</span>
          </a>
        </div>
      </div>

      <div className="footer-col">
        <h4>LEISTUNGEN</h4>
        <a href="/goldankauf">Goldankauf</a>
        <a href="/shop">Schmuck & Juwelen</a>
        <a href="/shop">Trauringe</a>
        <a href="/shop">Uhren & Luxusuhren</a>
        <a href="/reparaturen">Reparaturen</a>
      </div>

      <div className="footer-col">
        <h4>STANDORTE</h4>
        <a href="/standorte">Wiesbaden – Langgasse</a>
      </div>

      <div className="footer-col">
        <h4>UNTERNEHMEN</h4>
        <a href="/geschichte">Geschichte</a>
        <a href="/kontakt">Kontakt</a>
        <a href="/impressum">Impressum</a>
        <a href="/datenschutz">Datenschutz</a>
      </div>

      <div className="footer-col">
        <h4>BESUCHEN SIE UNS</h4>
        <p className="contact">
          Langgasse 26<br />
          65183 Wiesbaden<br />
          Eigene Werkstatt<br />
          Persönliche Beratung
        </p>
        <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
      </div>

      <small className="legal">
        © 2026 Juwelier Benjamin. Alle Rechte vorbehalten. &nbsp;&nbsp;|&nbsp;&nbsp; Impressum &nbsp;&nbsp;|&nbsp;&nbsp; Datenschutz
      </small>

      <a
        href="https://yourflowstate.de/"
        rel="noopener"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        Webdesign &amp; Entwicklung – yourflowstate
      </a>
    </footer>
  );
}
