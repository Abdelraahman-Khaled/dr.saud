'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpLeft, ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { routes } from '@/lib/routes';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';
import { useMenu } from './MenuContext';

const HOVER_CLOSE_DELAY = 150;

function isDesktop() {
  return window.matchMedia('(min-width:801px) and (hover:hover)').matches;
}

export default function Header({ lang, dict, procedures }) {
  const pathname = usePathname();
  const { open: menuOpen, setOpen: setMenuOpen } = useMenu();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const menuToggle = useRef(null);
  const closeTimer = useRef(null);
  const hoverOpenedAt = useRef(0);

  // Close the procedures dropdown after navigating to another page.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setDropdownOpen(false);
  }

  // While a menu is open, Escape or a click outside closes it.
  useEffect(() => {
    if (!menuOpen && !dropdownOpen) return;
    function onKeyDown(event) {
      if (event.key !== 'Escape') return;
      setDropdownOpen(false);
      if (menuOpen) {
        setMenuOpen(false);
        menuToggle.current?.focus();
      }
    }
    function onPointerDown(event) {
      const inside = menuOpen ? event.target.closest('header') : event.target.closest('.dropdown');
      if (!inside) {
        setMenuOpen(false);
        setDropdownOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, dropdownOpen, setMenuOpen]);

  function closeMenus() {
    setMenuOpen(false);
    setDropdownOpen(false);
  }

  // On desktop the procedures dropdown also opens on hover and keyboard focus.
  function hoverDropdown(open) {
    clearTimeout(closeTimer.current);
    if (!isDesktop()) return;
    if (open) {
      if (!dropdownOpen) hoverOpenedAt.current = Date.now();
      setDropdownOpen(true);
    } else {
      closeTimer.current = setTimeout(() => setDropdownOpen(false), HOVER_CLOSE_DELAY);
    }
  }

  // A click right after hovering keeps the dropdown open instead of toggling it closed again.
  function toggleDropdown() {
    clearTimeout(closeTimer.current);
    setDropdownOpen(Date.now() - hoverOpenedAt.current < 600 ? true : !dropdownOpen);
  }

  const isHome = pathname.replace(/\/$/, '') === `/${lang}`;

  return (
    <header>
      <div className="container nav">
        <Link className="logo" href={routes.home(lang)} aria-label={dict.header.homeLabel} onClick={closeMenus}>
          <Logo common={dict.common} preload />
        </Link>
        <button
          ref={menuToggle}
          aria-controls="primary-navigation"
          className="mobile-toggle"
          aria-label={dict.header.menu}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuOpen(!menuOpen);
            setDropdownOpen(false);
          }}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav id="primary-navigation" className={menuOpen ? 'opened' : undefined} aria-label={dict.header.navigation}>
          <Link onClick={closeMenus} className={isHome ? 'active' : undefined} href={routes.home(lang)}>
            {dict.nav.home}
          </Link>
          <Link onClick={closeMenus} href={routes.about(lang)}>
            {dict.nav.about}
          </Link>
          <div
            className={`dropdown${dropdownOpen ? ' open' : ''}`}
            onMouseEnter={() => hoverDropdown(true)}
            onMouseLeave={() => hoverDropdown(false)}
            onFocus={() => hoverDropdown(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) hoverDropdown(false);
            }}
          >
            <div className="dropdown-heading">
              <Link href={routes.procedures(lang)} onClick={closeMenus}>
                {dict.nav.procedures}
              </Link>
              <button
                aria-label={dict.header.showProcedures}
                aria-expanded={dropdownOpen}
                aria-controls="procedures-menu"
                onClick={toggleDropdown}
                onKeyDown={(event) => event.key === 'Escape' && setDropdownOpen(false)}
              >
                <ChevronDown size={13} />
              </button>
            </div>
            {dropdownOpen && (
              <div className="dropdown-menu" id="procedures-menu">
                {procedures.map((procedure) => (
                  <Link key={procedure.slug} href={routes.procedure(lang, procedure.slug)} onClick={closeMenus}>
                    {procedure.title}
                    <ArrowUpLeft size={14} />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link onClick={closeMenus} href={routes.articles(lang)}>
            {dict.nav.articles}
          </Link>
          <Link onClick={closeMenus} href={routes.faq(lang)}>
            {dict.nav.faq}
          </Link>
          <Link onClick={closeMenus} href={routes.contact(lang)}>
            {dict.nav.contact}
          </Link>
          <LanguageSwitcher lang={lang} label={dict.header.switchLanguage} />
          <WhatsAppButton whatsapp={dict.whatsapp} className="nav-menu-contact">
            {dict.header.askAppointment}
          </WhatsAppButton>
        </nav>
        <WhatsAppButton whatsapp={dict.whatsapp} className="nav-cta">
          {dict.header.book}
        </WhatsAppButton>
      </div>
    </header>
  );
}
