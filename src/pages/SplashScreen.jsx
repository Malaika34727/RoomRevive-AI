import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SplashScreen.css";

import logo from "../assets/logo.png";

function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home", { replace: true });
    }, 3500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <main className="splash-screen">

      {/* Background Decorative Elements */}
      <div className="splash-glow splash-glow-one"></div>
      <div className="splash-glow splash-glow-two"></div>

      <div className="splash-circle splash-circle-one"></div>
      <div className="splash-circle splash-circle-two"></div>

      {/* Main Content */}
      <section className="splash-content">

        <div className="splash-brand">

          {/* Logo */}
          <div className="splash-logo-container">
            <div className="splash-logo-ring splash-logo-ring-one"></div>
            <div className="splash-logo-ring splash-logo-ring-two"></div>

            <div className="splash-logo">
              <img
                src={logo}
                alt="RoomRevive AI"
              />
            </div>
          </div>

          {/* Brand Name */}
          <div className="splash-brand-name">
            <h1>
              RoomRevive <span>AI</span>
            </h1>

            <div className="splash-line">
              <span></span>
              <i></i>
              <span></span>
            </div>

            <p>
              Your Space. Reimagined.
            </p>
          </div>

        </div>

        {/* Loading */}
        <div className="splash-loading">

          <div className="splash-loading-track">
            <div className="splash-loading-progress"></div>
          </div>

          <span>Creating your design experience</span>

        </div>

      </section>

      {/* Bottom Branding */}
      <div className="splash-footer">

        <span>DESIGN</span>

        <i></i>

        <span>INSPIRE</span>

        <i></i>

        <span>REVIVE</span>

      </div>

    </main>
  );
}

export default SplashScreen;