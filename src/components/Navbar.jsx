import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { portfolio } from "../data/portfolio";

const sections = [
  ["Home", "home"],
  ["About", "about"],
  ["Skills", "skills-experience"],
  ["Projects", "projects"],
  ["Hobbies", "hobbies"],
  ["Contact", "contact"],
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const sectionHref = (section) => pathname === "/" ? `#${section}` : `/#${section}`;

  return (
    <header className="public-header">
      <nav className="public-nav" aria-label="Main navigation">
        <Link className="public-brand" to="/" aria-label={`${portfolio.identity.name} home`} onClick={() => setMenuOpen(false)}>
         Portfolio
        </Link>
        <div className={`public-nav-links${menuOpen ? " is-open" : ""}`} id="main-navigation">
          {sections.map(([label, section]) => (
            <a key={section} href={sectionHref(section)} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <a href={sectionHref("videos")} onClick={() => setMenuOpen(false)}>Videos</a>
        </div>
        <div className="public-nav-actions">
          <a className="public-button public-button-blue" href={sectionHref("contact")} onClick={() => setMenuOpen(false)}>Let’s Talk <span aria-hidden="true">↗</span></a>
          <button
            className={`public-menu-toggle${menuOpen ? " is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>
    </header>
  );
}
