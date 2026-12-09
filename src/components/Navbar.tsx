import { useState } from 'react';

interface NavbarProps {
  visible: boolean;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  logoSlotRef: React.RefObject<HTMLSpanElement>;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  visible,
  activeSection,
  onNavigate,
  logoSlotRef,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`site-nav site-nav--scrolled ${
        visible ? 'site-nav--visible' : 'site-nav--hidden'
      }`}
      aria-hidden={!visible}
    >
      <div className="site-nav__inner">
        <button
          type="button"
          className="site-nav__brand"
          onClick={() => handleLink('home')}
          tabIndex={visible ? 0 : -1}
          aria-label="Return to top"
        >
          <span className="site-nav__logo-slot" ref={logoSlotRef} />
        </button>

        <nav className="site-nav__links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              tabIndex={visible ? 0 : -1}
              className={`site-nav__link ${
                activeSection === item.id ? 'is-active' : ''
              }`}
              onClick={() => handleLink(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          tabIndex={visible ? 0 : -1}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span />
          <span />
        </button>
      </div>

      {visible && mobileOpen && (
        <nav className="site-nav__mobile" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`site-nav__mobile-link ${
                activeSection === item.id ? 'is-active' : ''
              }`}
              onClick={() => handleLink(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
