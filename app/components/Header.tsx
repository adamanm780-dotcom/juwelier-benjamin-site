export default function Header() {
  return (
    <header className="site-header">
      <nav className="nav nav-left">
        <a href="/geschichte">GESCHICHTE</a>
        <a href="/shop">SHOP</a>
        <a href="/goldankauf">GOLDANKAUF</a>
        <a href="/reparaturen">REPARATUREN</a>
      </nav>

      <a className="brand" href="/">
        <span className="star">✦</span>
        <strong>JUWELIER BENJAMIN</strong>
        <em>SEIT 1965</em>
      </a>

      <nav className="nav nav-right">
        <a href="/standorte">STANDORTE</a>
        <a href="/kontakt">KONTAKT</a>
        <a href="/kontakt"><button>TERMIN VEREINBAREN</button></a>
      </nav>
    </header>
  );
}
