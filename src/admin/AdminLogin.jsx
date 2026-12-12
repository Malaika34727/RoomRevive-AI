import { useEffect, useState } from "react";

import {
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import logo from "../assets/logo.png";


import "./AdminLogin.css";


/* =========================================
   TEMPORARY ADMIN CREDENTIALS
========================================= */

const ADMIN_EMAIL = "admin@roomrevive.ai";

const ADMIN_PASSWORD = "RoomRevive@123";


/* =========================================
   TOAST FLAG KEYS
========================================= */

const ADMIN_LOGIN_SUCCESS_KEY =
  "roomReviveAdminLoginSuccess";

const ADMIN_LOGOUT_SUCCESS_KEY =
  "roomReviveAdminLogoutSuccess";


function AdminLogin() {

  const navigate = useNavigate();


  /* =========================================
     STATE
  ========================================== */

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");

  const [isLoading, setIsLoading] =
    useState(false);


  /* =========================================
     LOGOUT SUCCESS TOAST

     The flag is only READ when the state is
     created (safe in React Strict Mode). It is
     removed in the effect below, so refreshing
     the page does not show the toast again.
  ========================================== */

  const [logoutToast, setLogoutToast] =
    useState(
      () =>
        localStorage.getItem(
          ADMIN_LOGOUT_SUCCESS_KEY
        ) || ""
    );


  useEffect(() => {

    if (!logoutToast) {
      return;
    }

    localStorage.removeItem(
      ADMIN_LOGOUT_SUCCESS_KEY
    );

    const hideToastTimer = setTimeout(() => {
      setLogoutToast("");
    }, 3000);

    return () => {
      clearTimeout(hideToastTimer);
    };

  }, [logoutToast]);


  /* =========================================
     LOGIN
  ========================================== */

  const handleSubmit = (event) => {

    event.preventDefault();

    setError("");


    const cleanEmail =
      email.trim().toLowerCase();


    if (!cleanEmail || !password) {

      setError(
        "Please enter your email and password."
      );

      return;
    }


    setIsLoading(true);


    /*
      Temporary frontend authentication.

      Later this will connect to the backend.
    */

    setTimeout(() => {

      if (
        cleanEmail === ADMIN_EMAIL &&
        password === ADMIN_PASSWORD
      ) {

        localStorage.setItem(
          "roomReviveAdminAuth",
          "true"
        );

        localStorage.setItem(
          "roomReviveAdminName",
          "RoomRevive Admin"
        );

        /*
          One-time flag. AdminDashboard reads
          it, shows the toast, then removes it.
        */

        localStorage.setItem(
          ADMIN_LOGIN_SUCCESS_KEY,
          "Admin login successful!"
        );

        navigate("/admin/dashboard");

      } else {

        setError(
          "Invalid admin email or password."
        );

        setIsLoading(false);
      }

    }, 600);
  };


  return (
    <main className="admin-login-page">


      {/* =====================================
          LOGOUT SUCCESS TOAST
      ====================================== */}

      {logoutToast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 2000,
            width: "min(360px, calc(100vw - 32px))",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "13px 14px",
            background: "#fffaf5",
            border: "1px solid rgba(214, 170, 74, 0.45)",
            borderRadius: "14px",
            boxShadow: "0 14px 35px rgba(74, 35, 39, 0.16)",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "30px",
              height: "30px",
              minWidth: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "var(--burgundy-700, #6b2d33)",
              color: "var(--gold-400, #ddb65e)",
            }}
          >
            <Check size={16} strokeWidth={2.5} />
          </div>

          <p
            style={{
              flex: 1,
              minWidth: 0,
              margin: 0,
              color: "var(--burgundy-900, #3b1a1e)",
              fontSize: "14px",
              fontWeight: 700,
              lineHeight: 1.4,
            }}
          >
            {logoutToast}
          </p>

          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setLogoutToast("")}
            style={{
              width: "26px",
              height: "26px",
              minWidth: "26px",
              padding: 0,
              border: "none",
              background: "transparent",
              color: "var(--burgundy-600, #89343d)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              borderRadius: "50%",
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}


      {/* =====================================
          LEFT VISUAL
      ====================================== */}

      <section className="admin-login-visual">


        {/* =================================
            ROOM IMAGE
        ================================== */}

        <img
          src="/images/admin-room.jpg"
          alt="Luxury interior room"
          className="admin-room-image"
        />


        {/* =================================
            IMAGE OVERLAY
        ================================== */}

        <div className="admin-room-overlay" />


        {/* =================================
            DECORATIVE GLOWS
        ================================== */}

        <div className="admin-visual-glow admin-visual-glow-one" />

        <div className="admin-visual-glow admin-visual-glow-two" />


        {/* =================================
            DECORATIVE CIRCLES
        ================================== */}

        <div className="admin-visual-ring admin-visual-ring-one" />

        <div className="admin-visual-ring admin-visual-ring-two" />


        {/* =================================
            CONTENT
        ================================== */}

        <div className="admin-visual-content">


          {/* ===============================
              LOGO
          ================================ */}

          <div className="admin-logo-orbit">

            <div className="admin-logo-circle">

              <img
                src={logo}
                alt="RoomRevive"
              />

            </div>

          </div>


          {/* ===============================
              TEXT
          ================================ */}

          <div className="admin-visual-text">

            <span className="admin-visual-eyebrow">
              ROOMREVIVE
            </span>


            <h1>
              Design.
              <br />
              Transform.
              <br />
              Revive.
            </h1>


            <p>
              Bring beautiful spaces to life
              with intelligent interior design.
            </p>

          </div>


          {/* ===============================
              BADGE
          ================================ */}

          <div className="admin-visual-badge">

            <Sparkles size={15} />

            <span>
              Administration Portal
            </span>

          </div>

        </div>

      </section>


      {/* =====================================
          RIGHT LOGIN SECTION
      ====================================== */}

      <section className="admin-login-section">


        <div className="admin-login-card">


          {/* ===================================
              HEADER
          ==================================== */}

          <div className="admin-login-header">


            <div className="admin-login-icon">

              <ShieldCheck size={24} />

            </div>


            <span className="admin-login-label">
              ADMINISTRATION
            </span>


            <h2>
              Welcome Back
            </h2>


            <p>
              Sign in to manage your
              RoomRevive platform.
            </p>

          </div>


          {/* ===================================
              FORM
          ==================================== */}

          <form
            className="admin-login-form"
            onSubmit={handleSubmit}
          >


            {/* ===============================
                EMAIL
            ================================ */}

            <div className="admin-form-group">

              <label htmlFor="admin-email">
                Admin Email
              </label>


              <div className="admin-input-wrapper">

                <Mail
                  size={18}
                  className="admin-input-icon"
                />


                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter admin email"
                  autoComplete="username"
                />

              </div>

            </div>


            {/* ===============================
                PASSWORD
            ================================ */}

            <div className="admin-form-group">

              <label htmlFor="admin-password">
                Password
              </label>


              <div className="admin-input-wrapper">

                <LockKeyhole
                  size={18}
                  className="admin-input-icon"
                />


                <input
                  id="admin-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                />


                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >

                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}

                </button>

              </div>

            </div>


            {/* ===============================
                ERROR
            ================================ */}

            {error && (

              <div className="admin-login-error">
                {error}
              </div>

            )}


            {/* ===============================
                LOGIN BUTTON
            ================================ */}

            <button
              type="submit"
              className="admin-login-button"
              disabled={isLoading}
            >

              {isLoading
                ? "Signing in..."
                : "Sign In"
              }

            </button>


          </form>


          {/* ===================================
              FOOTER
          ==================================== */}

          <div className="admin-login-footer">

            <LockKeyhole size={13} />

            <span>
              Restricted administrator access
            </span>

          </div>


        </div>


      </section>

    </main>
  );
}


export default AdminLogin;