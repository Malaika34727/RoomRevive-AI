import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import logo from "../assets/logo.png";
import "./Navbar.css";

const sections = [
  { id: "home", label: "Home" },
  { id: "how-it-works", label: "How It Works" },
  { id: "features", label: "Features" },
  { id: "about", label: "About" },
];

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("home");

  const isHomePage =
    location.pathname === "/home" || location.pathname === "/";

  useEffect(() => {
    if (!isHomePage) {
      return undefined;
    }

    const sectionElements = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean);

    if (sectionElements.length === 0) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top -
              b.boundingClientRect.top
          );

        if (visibleSections.length > 0) {
          setActiveSection(
            visibleSections[0].target.id
          );
        }
      },
      {
        root: null,
        rootMargin: "-25% 0px -55% 0px",
        threshold: 0,
      }
    );

    sectionElements.forEach((section) => {
      observer.observe(section);
    });

    return () => {
      observer.disconnect();
    };
  }, [isHomePage]);

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();

    if (!isHomePage) {
      navigate("/home");

      setTimeout(() => {
        const section =
          document.getElementById(sectionId);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);

      return;
    }

    const section =
      document.getElementById(sectionId);

    if (section) {
      setActiveSection(sectionId);

      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* Logo */}
        <Link
          to="/home"
          className="navbar-logo-link"
          onClick={(event) =>
            handleNavClick(event, "home")
          }
        >
          <img
            src={logo}
            alt="RoomRevive AI"
            className="navbar-logo"
          />
        </Link>

        {/* Navigation */}
        <nav className="navbar-links">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`navbar-link ${
                isHomePage &&
                activeSection === section.id
                  ? "active"
                  : ""
              }`}
              onClick={(event) =>
                handleNavClick(
                  event,
                  section.id
                )
              }
            >
              {section.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="navbar-actions">

          {/* Login */}
          <Link
            to="/auth?mode=login"
            className="navbar-login"
          >
            Login
          </Link>

          {/* Get Started */}
          <Link
            to="/auth?mode=signup"
            className="navbar-get-started"
          >
            Get Started
            <ArrowRight size={15} />
          </Link>

        </div>

      </div>
    </header>
  );
}

export default Navbar;