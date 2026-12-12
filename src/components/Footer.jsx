import {
  ArrowUpRight,
  Mail,
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import logo from "../assets/logo.png";

import "./Footer.css";

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage =
    location.pathname === "/home" ||
    location.pathname === "/";

  /* =========================================
     SCROLL TO HOME SECTION
  ========================================== */

  const scrollToSection = (sectionId) => {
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
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <footer className="footer">

      {/* =========================================
          FOOTER TOP
      ========================================== */}

      <div className="footer-top-wrapper">

        <div className="footer-container">

          <div className="footer-top">

            {/* =====================================
                BRAND
            ====================================== */}

            <div className="footer-brand">

              <Link
                to="/home"
                className="footer-logo-link"
                aria-label="RoomRevive AI Home"
              >
                <img
                  src={logo}
                  alt="RoomRevive AI"
                  className="footer-logo"
                />
              </Link>

              <p>
                Reimagine your space with intelligent design
                recommendations tailored to your style,
                preferences, and room.
              </p>

              {/* EMAIL */}

              <div className="footer-socials">

                <a
                  href="mailto:hello@roomreviveai.com"
                  aria-label="Email"
                  className="footer-social-link"
                >
                  <Mail size={18} />
                </a>

              </div>

            </div>


            {/* =====================================
                EXPLORE + DISCOVER
            ====================================== */}

            <div className="footer-navigation">

              {/* EXPLORE */}

              <div className="footer-column">

                <h3>
                  Explore
                </h3>

                <div className="footer-links-row">

                  <button
                    type="button"
                    onClick={() =>
                      scrollToSection("home")
                    }
                  >
                    Home
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      scrollToSection(
                        "how-it-works"
                      )
                    }
                  >
                    How It Works
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      scrollToSection("features")
                    }
                  >
                    Features
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      scrollToSection("about")
                    }
                  >
                    About
                  </button>

                </div>

              </div>


              {/* DISCOVER */}

              <div className="footer-column">

                <h3>
                  Discover
                </h3>

                <div className="footer-links-row">

                  <Link to="/auth?mode=signup">
                    Get Started
                  </Link>

                  <Link to="/auth?mode=login">
                    Login
                  </Link>

                  <Link to="/auth?mode=signup">
                    Create Account
                  </Link>

                  <Link to="/auth?mode=login">
                    Sign In
                  </Link>

                </div>

              </div>

            </div>


            {/* =====================================
                CTA
            ====================================== */}

            <div className="footer-cta">

              <span className="footer-small-label">
                READY TO REDESIGN?
              </span>

              <h3>
                Create a space
                <span> you love.</span>
              </h3>

              <Link
                to="/auth?mode=signup"
                className="footer-cta-button"
              >
                Start Designing
                <ArrowUpRight size={17} />
              </Link>

            </div>

          </div>

        </div>

      </div>


      {/* =========================================
          FOOTER BOTTOM
      ========================================== */}

      <div className="footer-bottom-wrapper">

        <div className="footer-container">

          <div className="footer-bottom">

            <p>
              © {new Date().getFullYear()} RoomRevive AI.
              All rights reserved.
            </p>

            <div className="footer-bottom-links">

              <Link to="/home">
                Privacy
              </Link>

              <Link to="/home">
                Terms
              </Link>

            </div>

          </div>

        </div>

      </div>

    </footer>
  );
}

export default Footer;