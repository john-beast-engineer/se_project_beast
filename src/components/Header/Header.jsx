import { NavLink } from "react-router-dom";
import { useContext, useEffect, useRef, useState } from "react";
import { CurrentUserContext } from "../../contexts/CurrentUserContext.js";
import { BRAND } from "../../config/brand.js";
import "./Header.css";

function Header({
  isLoggedIn,
  onLoginClick,
  onRegisterClick,
  onLogout,
  onProfileClick,
  isAdmin,
  unreadMessages = 0,
}) {
  const currentUser = useContext(CurrentUserContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  /* Close on an outside click or Escape. A menu that can only be shut
     by hitting the same button again is the kind of thing that reads
     as broken on a phone, where there is no cursor to show that the
     rest of the screen is still live. */
  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  const choose = (action) => {
    setIsMenuOpen(false);
    action();
  };

  return (
    <header className="header">
      <div className="header__container">
        <NavLink to="/" className="header__logo">
          <img
            className="header__logo-image"
            src={BRAND.logo.image}
            alt={BRAND.logo.alt}
          />
          {BRAND.logo.wordmark && (
            <span className="header__wordmark">{BRAND.logo.wordmark}</span>
          )}
        </NavLink>

        <div className="header__auth">
          {isLoggedIn ? (
            <div className="header__menu-wrap" ref={menuRef}>
              <span className="header__username">{currentUser.name}</span>

              <button
                type="button"
                className="header__menu-btn"
                aria-label={unreadMessages > 0 ? `Menu, ${unreadMessages} unread` : "Menu"}
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen((open) => !open)}
              >
                <span className="header__menu-bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                {/* A count hidden inside a closed menu is a count
                    nobody sees, so the button carries a dot too. */}
                {unreadMessages > 0 && (
                  <span className="header__menu-dot" aria-hidden="true" />
                )}
              </button>

              {isMenuOpen && (
                <div className="header__menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="header__menu-item"
                    onClick={() => choose(onProfileClick)}
                  >
                    Profile
                  </button>
                  <NavLink
                    to="/messages"
                    role="menuitem"
                    className="header__menu-item"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Messages
                    {unreadMessages > 0 && (
                      <span className="header__badge">{unreadMessages}</span>
                    )}
                  </NavLink>
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      role="menuitem"
                      className="header__menu-item"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Clients
                    </NavLink>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    className="header__menu-item"
                    onClick={() => choose(onLogout)}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                className="header__auth-btn"
                onClick={onLoginClick}
              >
                Log In
              </button>
              <button
                type="button"
                className="header__auth-btn"
                onClick={onRegisterClick}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
