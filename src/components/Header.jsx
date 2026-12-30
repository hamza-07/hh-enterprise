import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { DEV_CREDIT, asset } from "../lib/site";
import { MenuIcon, MoonIcon, SunIcon } from "./Icons";

const NAV = [
  ["Services", "/services/"],
  ["Industries", "/industries/"],
  ["Guides", "/guides/"],
  ["About", "/about/"],
  ["Contact", "/contact/"],
];

export default function Header() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const dark = theme === "dark";
  return (
    <>
    {/* Not sticky: it scrolls away with the page and the header below takes the top. */}
    <div className="dev-bar">
      <div className="wrap">
        <p>
          <span className="dev-bar-long">Designed and developed</span><span className="dev-bar-short">Developed</span> by {DEV_CREDIT.name}.{" "}
          <a href={DEV_CREDIT.href} target="_blank" rel="noopener noreferrer">Click here to contact</a>
        </p>
      </div>
    </div>
    <header className="site-header">
      <div className="wrap header-in">
        <Link className="brand" to="/" aria-label="HH Enterprise home">
          <img src={asset("img/hhe-mark.png")} alt="" width="42" height="44" />
          <span className="brand-text">
            <strong>HH Enterprise</strong>
            <span>Packaging, Karachi</span>
          </span>
        </Link>
        <nav className={`nav${open ? " is-open" : ""}`} id="site-nav" aria-label="Main">
          {NAV.map(([label, to]) => (
            <NavLink key={to} to={to} aria-current={pathname.startsWith(to) ? "page" : undefined}>{label}</NavLink>
          ))}
          <Link className="nav-cta" to="/contact/#quote">Get a quote</Link>
        </nav>
        <div className="header-actions">
          <Link className="btn btn--primary header-cta" to="/contact/#quote">Get a quote</Link>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggle}
            aria-pressed={dark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button className="menu-btn" type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="site-nav" aria-label="Menu">
            <MenuIcon />
          </button>
        </div>
      </div>
    </header>
    </>
  );
}
