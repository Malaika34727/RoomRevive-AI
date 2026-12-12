import { useEffect, useRef, useState } from "react";

import {
  Check,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import gsap from "gsap";

import logo from "../assets/logo.png";

import "./Auth.css";


/* =========================================================
   STORAGE KEYS
========================================================= */

const USERS_KEY = "roomReviveUsers";

const CURRENT_USER_KEY =
  "roomReviveCurrentUser";

const LOGIN_SUCCESS_KEY =
  "roomReviveLoginSuccess";

const LOGOUT_SUCCESS_KEY =
  "roomReviveLogoutSuccess";

const RESET_EMAIL_KEY =
  "roomRevivePasswordResetEmail";

const RESET_OTP_KEY =
  "roomRevivePasswordResetOtp";

const RESET_EXPIRY_KEY =
  "roomRevivePasswordResetExpires";

const USERS_UPDATED_EVENT =
  "roomReviveUsersUpdated";


/* =========================================================
   STORAGE HELPERS
========================================================= */

const getSavedUsers = () => {
  try {
    const savedUsers =
      localStorage.getItem(USERS_KEY);

    if (!savedUsers) {
      return [];
    }

    const parsedUsers =
      JSON.parse(savedUsers);

    return Array.isArray(parsedUsers)
      ? parsedUsers
      : [];
  } catch {
    return [];
  }
};


const saveUsers = (users) => {
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify(users)
  );
};


const saveCurrentUser = (user) => {
  localStorage.setItem(
    CURRENT_USER_KEY,
    JSON.stringify(user)
  );
};


/* =========================================================
   EMAIL VALIDATION
========================================================= */

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    email
  );
};


/* =========================================================
   AUTH PAGE
========================================================= */

function Auth() {
  const location = useLocation();

  const navigate = useNavigate();


  /* =======================================================
     URL MODES
  ======================================================= */

  const searchParams =
    new URLSearchParams(
      location.search
    );

  const authMode =
    searchParams.get("mode") ||
    "login";

  const resetSuccess =
    searchParams.get("reset") ===
    "success";


  const isSignup =
    authMode === "signup";

  const isForgot =
    authMode === "forgot";

  const isOtp =
    authMode === "otp";

  const isReset =
    authMode === "reset";

  const isLogin =
    authMode === "login" ||
    (
      !isSignup &&
      !isForgot &&
      !isOtp &&
      !isReset
    );


  /* =======================================================
     FORM STATE
  ======================================================= */

  const [formData, setFormData] =
    useState({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      remember: false,
      terms: false,
    });


  const [errors, setErrors] =
    useState({});


  const [otp, setOtp] =
    useState("");


  const [resetPassword, setResetPassword] =
    useState("");


  const [
    resetConfirmPassword,
    setResetConfirmPassword,
  ] = useState("");


  /* =======================================================
     PASSWORD VISIBILITY
  ======================================================= */

  const [
    showLoginPassword,
    setShowLoginPassword,
  ] = useState(false);


  const [
    showSignupPassword,
    setShowSignupPassword,
  ] = useState(false);


  const [
    showSignupConfirmPassword,
    setShowSignupConfirmPassword,
  ] = useState(false);


  const [
    showResetPassword,
    setShowResetPassword,
  ] = useState(false);


  const [
    showResetConfirmPassword,
    setShowResetConfirmPassword,
  ] = useState(false);


  /* =======================================================
     REFS
  ======================================================= */

  const submitButtonRef =
    useRef(null);


  const backHomeRef =
    useRef(null);


  const switchButtonRef =
    useRef(null);


  const signupNavigationTimerRef =
    useRef(null);


  const createAccountToastTimerRef =
    useRef(null);


  const logoutSuccessToastTimerRef =
    useRef(null);


  /* =======================================================
     LOGOUT SUCCESS TOAST

     The sessionStorage flag is only READ when the
     state is created (safe in React Strict Mode).
     The flag is consumed in the effect below, and
     state is only changed inside the 3-second timer
     callback, so there is no synchronous setState
     in the effect body.
  ======================================================= */

  const [
    logoutSuccessToast,
    setLogoutSuccessToast,
  ] = useState(
    () =>
      sessionStorage.getItem(
        LOGOUT_SUCCESS_KEY
      ) === "true"
  );


  useEffect(() => {
    if (!logoutSuccessToast) {
      return;
    }

    /* Consume the one-time flag so a
       refresh does not show it again */

    sessionStorage.removeItem(
      LOGOUT_SUCCESS_KEY
    );

    /* Hide toast after 3 seconds */

    logoutSuccessToastTimerRef.current =
      setTimeout(() => {
        setLogoutSuccessToast(false);
      }, 3000);

    return () => {
      if (
        logoutSuccessToastTimerRef.current
      ) {
        clearTimeout(
          logoutSuccessToastTimerRef.current
        );
      }
    };
  }, [logoutSuccessToast]);


  /* =======================================================
     CREATE ACCOUNT TOAST
  ======================================================= */

  const [
    createAccountToast,
    setCreateAccountToast,
  ] = useState(false);


  const showCreateAccountToast = () => {
    if (
      createAccountToastTimerRef.current
    ) {
      clearTimeout(
        createAccountToastTimerRef.current
      );
    }

    setCreateAccountToast(true);

    createAccountToastTimerRef.current =
      setTimeout(() => {
        setCreateAccountToast(false);
      }, 3000);
  };


  /* =======================================================
     CLEANUP TIMERS
  ======================================================= */

  useEffect(() => {
    return () => {
      if (
        createAccountToastTimerRef.current
      ) {
        clearTimeout(
          createAccountToastTimerRef.current
        );
      }

      if (
        signupNavigationTimerRef.current
      ) {
        clearTimeout(
          signupNavigationTimerRef.current
        );
      }

      if (
        logoutSuccessToastTimerRef.current
      ) {
        clearTimeout(
          logoutSuccessToastTimerRef.current
        );
      }
    };
  }, []);


  /* =======================================================
     FORM INPUT HANDLER
  ======================================================= */

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setFormData((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));


    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }


    if (errors.general) {
      setErrors((previous) => ({
        ...previous,
        general: "",
      }));
    }
  };


  /* =======================================================
     LOGIN
  ======================================================= */

  const handleLogin = (event) => {
    event.preventDefault();

    const email =
      formData.email.trim();

    const password =
      formData.password;

    const newErrors = {};


    if (!email) {
      newErrors.email =
        "Email is required.";
    } else if (!isValidEmail(email)) {
      newErrors.email =
        "Please enter a valid email address.";
    }


    if (!password) {
      newErrors.password =
        "Password is required.";
    }


    if (
      Object.keys(newErrors).length > 0
    ) {
      setErrors(newErrors);
      return;
    }


    const users =
      getSavedUsers();

    const existingUserIndex =
      users.findIndex(
        (user) =>
          user.email?.toLowerCase() ===
          email.toLowerCase()
      );


    if (existingUserIndex === -1) {
      setErrors({
        email:
          "No account found with this email.",
      });

      return;
    }


    const existingUser =
      users[existingUserIndex];


    if (
      existingUser.password !==
      password
    ) {
      setErrors({
        password:
          "Incorrect password.",
      });

      return;
    }


    /* =====================================================
       UPDATE USER LOGIN STATUS

       Successful login = Active.
       lastActive is updated every time
       the user successfully logs in.
    ===================================================== */

    const updatedUsers = [
      ...users,
    ];

    updatedUsers[existingUserIndex] = {
      ...existingUser,

      role:
        existingUser.role ||
        "User",

      status: "Active",

      joined:
        existingUser.joined ||
        null,

      lastActive:
        new Date().toISOString(),

      adminDisabled:
        existingUser.adminDisabled ??
        false,
    };


    saveUsers(updatedUsers);


    /* =====================================================
       NOTIFY MANAGE USERS
    ===================================================== */

    window.dispatchEvent(
      new Event(
        USERS_UPDATED_EVENT
      )
    );


    /* =====================================================
       SAVE CURRENT USER
    ===================================================== */

    saveCurrentUser({
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
    });


    /* =====================================================
       LOGIN SUCCESS TOAST FLAG
    ===================================================== */

    sessionStorage.setItem(
      LOGIN_SUCCESS_KEY,
      "true"
    );


    setErrors({});


    /* =====================================================
       GO TO DASHBOARD
    ===================================================== */

    navigate("/dashboard");
  };


  /* =======================================================
     SIGNUP
  ======================================================= */

  const handleSignup = (event) => {
    event.preventDefault();

    const name =
      formData.name.trim();

    const email =
      formData.email.trim();

    const password =
      formData.password;

    const confirmPassword =
      formData.confirmPassword;

    const newErrors = {};


    if (!name) {
      newErrors.name =
        "Full name is required.";
    } else if (name.length < 2) {
      newErrors.name =
        "Please enter a valid name.";
    }


    if (!email) {
      newErrors.email =
        "Email is required.";
    } else if (!isValidEmail(email)) {
      newErrors.email =
        "Please enter a valid email address.";
    }


    if (!password) {
      newErrors.password =
        "Password is required.";
    } else if (password.length < 6) {
      newErrors.password =
        "Password must be at least 6 characters.";
    }


    if (!confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password.";
    } else if (
      password !== confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }


    if (!formData.terms) {
      newErrors.terms =
        "Please accept the terms and conditions.";
    }


    if (
      Object.keys(newErrors).length > 0
    ) {
      setErrors(newErrors);
      return;
    }


    const users =
      getSavedUsers();


    const existingUser =
      users.find(
        (user) =>
          user.email?.toLowerCase() ===
          email.toLowerCase()
      );


    if (existingUser) {
      setErrors({
        email:
          "An account with this email already exists.",
      });

      return;
    }


    /* =====================================================
       CREATE USER

       The signup flow immediately logs the user in
       by saving roomReviveCurrentUser and sending
       them to the dashboard.

       Therefore the newly created user must be
       Active immediately.

       lastActive is also set because the user is
       considered active from the moment signup
       completes successfully.
    ===================================================== */

    const currentTime =
      new Date().toISOString();


    const newUser = {
      id:
        Date.now().toString(),

      name,

      email,

      password,

      role: "User",

      /* IMPORTANT:
         Signup automatically logs the user in. */
      status: "Active",

      adminDisabled: false,

      joined:
        currentTime,

      /* User is active immediately after signup. */
      lastActive:
        currentTime,
    };


    const updatedUsers = [
      ...users,
      newUser,
    ];


    saveUsers(updatedUsers);


    /* =====================================================
       NOTIFY MANAGE USERS
    ===================================================== */

    window.dispatchEvent(
      new Event(
        USERS_UPDATED_EVENT
      )
    );


    /* =====================================================
       SAVE CURRENT USER

       This confirms that signup has also created
       the active session.
    ===================================================== */

    saveCurrentUser({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    });


    setErrors({});

    showCreateAccountToast();


    /* =====================================================
       GO TO DASHBOARD
    ===================================================== */

    signupNavigationTimerRef.current =
      setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
  };


  /* =======================================================
     FORGOT PASSWORD
  ======================================================= */

  const handleForgotPassword = (
    event
  ) => {
    event.preventDefault();

    const email =
      formData.email.trim();

    const newErrors = {};


    if (!email) {
      newErrors.email =
        "Email is required.";
    } else if (!isValidEmail(email)) {
      newErrors.email =
        "Please enter a valid email address.";
    }


    if (
      Object.keys(newErrors).length > 0
    ) {
      setErrors(newErrors);
      return;
    }


    const users =
      getSavedUsers();


    const existingUser =
      users.find(
        (user) =>
          user.email?.toLowerCase() ===
          email.toLowerCase()
      );


    if (!existingUser) {
      setErrors({
        email:
          "No account found with this email.",
      });

      return;
    }


    /* TEMPORARY FRONTEND OTP */

    const generatedOtp =
      Math.floor(
        100000 +
          Math.random() *
            900000
      ).toString();


    const expiryTime =
      Date.now() +
      5 * 60 * 1000;


    sessionStorage.setItem(
      RESET_EMAIL_KEY,
      email
    );


    sessionStorage.setItem(
      RESET_OTP_KEY,
      generatedOtp
    );


    sessionStorage.setItem(
      RESET_EXPIRY_KEY,
      expiryTime.toString()
    );


    setErrors({});

    setOtp("");


    navigate(
      "/auth?mode=otp"
    );
  };


  /* =======================================================
     OTP VERIFICATION
  ======================================================= */

  const handleVerifyOtp = (
    event
  ) => {
    event.preventDefault();

    const enteredOtp =
      otp.trim();

    const storedOtp =
      sessionStorage.getItem(
        RESET_OTP_KEY
      );

    const storedEmail =
      sessionStorage.getItem(
        RESET_EMAIL_KEY
      );

    const storedExpiry =
      sessionStorage.getItem(
        RESET_EXPIRY_KEY
      );


    const newErrors = {};


    if (
      !storedOtp ||
      !storedEmail ||
      !storedExpiry
    ) {
      newErrors.otp =
        "Your reset session has expired. Please try again.";
    }


    if (!enteredOtp) {
      newErrors.otp =
        "Please enter the 6-digit OTP.";
    }


    if (
      enteredOtp &&
      !/^\d{6}$/.test(
        enteredOtp
      )
    ) {
      newErrors.otp =
        "OTP must contain exactly 6 digits.";
    }


    if (
      storedOtp &&
      enteredOtp &&
      enteredOtp !== storedOtp
    ) {
      newErrors.otp =
        "Invalid OTP. Please try again.";
    }


    if (
      storedExpiry &&
      Date.now() >
        Number(storedExpiry)
    ) {
      newErrors.otp =
        "This OTP has expired. Please request a new one.";
    }


    if (
      Object.keys(newErrors).length > 0
    ) {
      setErrors(newErrors);
      return;
    }


    setErrors({});

    navigate(
      "/auth?mode=reset"
    );
  };


  /* =======================================================
     RESET PASSWORD
  ======================================================= */

  const handleResetPassword = (
    event
  ) => {
    event.preventDefault();

    const storedEmail =
      sessionStorage.getItem(
        RESET_EMAIL_KEY
      );

    const storedOtp =
      sessionStorage.getItem(
        RESET_OTP_KEY
      );

    const storedExpiry =
      sessionStorage.getItem(
        RESET_EXPIRY_KEY
      );


    const newErrors = {};


    if (
      !storedEmail ||
      !storedOtp ||
      !storedExpiry
    ) {
      newErrors.resetPassword =
        "Your reset session has expired. Please start again.";
    }


    if (
      storedExpiry &&
      Date.now() >
        Number(storedExpiry)
    ) {
      newErrors.resetPassword =
        "Your reset session has expired. Please start again.";
    }


    if (!resetPassword) {
      newErrors.resetPassword =
        "New password is required.";
    } else if (
      resetPassword.length < 6
    ) {
      newErrors.resetPassword =
        "Password must be at least 6 characters.";
    }


    if (!resetConfirmPassword) {
      newErrors.resetConfirmPassword =
        "Please confirm your new password.";
    } else if (
      resetPassword !==
      resetConfirmPassword
    ) {
      newErrors.resetConfirmPassword =
        "Passwords do not match.";
    }


    if (
      Object.keys(newErrors).length > 0
    ) {
      setErrors(newErrors);
      return;
    }


    const users =
      getSavedUsers();


    const userIndex =
      users.findIndex(
        (user) =>
          user.email?.toLowerCase() ===
          storedEmail.toLowerCase()
      );


    if (userIndex === -1) {
      setErrors({
        resetPassword:
          "Account could not be found.",
      });

      return;
    }


    const updatedUsers = [
      ...users,
    ];


    updatedUsers[userIndex] = {
      ...updatedUsers[userIndex],
      password:
        resetPassword,
    };


    saveUsers(updatedUsers);


    /* =====================================================
       NOTIFY MANAGE USERS
    ===================================================== */

    window.dispatchEvent(
      new Event(
        USERS_UPDATED_EVENT
      )
    );


    sessionStorage.removeItem(
      RESET_EMAIL_KEY
    );

    sessionStorage.removeItem(
      RESET_OTP_KEY
    );

    sessionStorage.removeItem(
      RESET_EXPIRY_KEY
    );


    setErrors({});

    setResetPassword("");

    setResetConfirmPassword("");


    navigate(
      "/auth?mode=login&reset=success"
    );
  };


  /* =======================================================
     RESET FORM
  ======================================================= */

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      remember: false,
      terms: false,
    });

    setErrors({});

    setOtp("");

    setResetPassword("");

    setResetConfirmPassword("");

    setShowLoginPassword(false);

    setShowSignupPassword(false);

    setShowSignupConfirmPassword(false);

    setShowResetPassword(false);

    setShowResetConfirmPassword(false);
  };


  /* =======================================================
     SWITCH LOGIN / SIGNUP
  ======================================================= */

  const switchMode = () => {
    resetForm();

    if (isSignup) {
      navigate(
        "/auth?mode=login"
      );
    } else {
      navigate(
        "/auth?mode=signup"
      );
    }
  };


  /* =======================================================
     GO TO LOGIN
  ======================================================= */

  const goToLogin = () => {
    resetForm();

    sessionStorage.removeItem(
      RESET_EMAIL_KEY
    );

    sessionStorage.removeItem(
      RESET_OTP_KEY
    );

    sessionStorage.removeItem(
      RESET_EXPIRY_KEY
    );

    navigate(
      "/auth?mode=login"
    );
  };


  /* =======================================================
     GSAP ANIMATIONS
  ======================================================= */

  useEffect(() => {
    const ctx =
      gsap.context(() => {
        if (
          submitButtonRef.current
        ) {
          gsap.fromTo(
            submitButtonRef.current,
            {
              opacity: 0,
              y: 10,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
            }
          );
        }


        if (
          backHomeRef.current
        ) {
          gsap.fromTo(
            backHomeRef.current,
            {
              opacity: 0,
              x: -10,
            },
            {
              opacity: 1,
              x: 0,
              duration: 0.5,
              delay: 0.15,
              ease: "power2.out",
            }
          );
        }


        if (
          switchButtonRef.current
        ) {
          gsap.fromTo(
            switchButtonRef.current,
            {
              opacity: 0,
              y: 8,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              delay: 0.2,
              ease: "power2.out",
            }
          );
        }
      });


    return () => {
      ctx.revert();
    };
  }, [authMode]);


  /* =======================================================
     SUBMIT HANDLER
  ======================================================= */

  const handleSubmit = (
    event
  ) => {
    if (isLogin) {
      handleLogin(event);
      return;
    }

    if (isSignup) {
      handleSignup(event);
      return;
    }

    if (isForgot) {
      handleForgotPassword(event);
      return;
    }

    if (isOtp) {
      handleVerifyOtp(event);
      return;
    }

    if (isReset) {
      handleResetPassword(event);
    }
  };


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="auth-page">


      {/* =================================================
          CREATE ACCOUNT SUCCESS TOAST
      ================================================= */}

      {createAccountToast && (
        <div
          className="auth-create-account-toast"
          role="status"
          aria-live="polite"
        >
          <div className="auth-create-account-toast-icon">
            <Check
              size={16}
              strokeWidth={2.5}
            />
          </div>


          <div className="auth-create-account-toast-content">
            <p className="auth-create-account-toast-title">
              Account created successfully!
            </p>

            <p className="auth-create-account-toast-message">
              Your RoomRevive account was created successfully.
            </p>
          </div>


          <button
            type="button"
            className="auth-create-account-toast-close"
            aria-label="Close notification"
            onClick={() => {
              setCreateAccountToast(false);


              if (
                createAccountToastTimerRef.current
              ) {
                clearTimeout(
                  createAccountToastTimerRef.current
                );
              }


              if (
                signupNavigationTimerRef.current
              ) {
                clearTimeout(
                  signupNavigationTimerRef.current
                );
              }


              navigate("/dashboard");
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}


      {/* =================================================
          LOGOUT SUCCESS TOAST
      ================================================= */}

      {logoutSuccessToast && (
        <div
          className="auth-create-account-toast"
          role="status"
          aria-live="polite"
        >
          <div className="auth-create-account-toast-icon">
            <Check
              size={16}
              strokeWidth={2.5}
            />
          </div>

          <div className="auth-create-account-toast-content">
            <p className="auth-create-account-toast-title">
              Logout successful!
            </p>

            <p className="auth-create-account-toast-message">
              You have been logged out successfully.
            </p>
          </div>

          <button
            type="button"
            className="auth-create-account-toast-close"
            aria-label="Close notification"
            onClick={() => {
              setLogoutSuccessToast(false);

              if (
                logoutSuccessToastTimerRef.current
              ) {
                clearTimeout(
                  logoutSuccessToastTimerRef.current
                );
              }
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}


      {/* =================================================
          LEFT VISUAL
      ================================================= */}

      <div className="auth-visual">

        <div className="auth-visual-overlay" />

        <div className="auth-visual-content">

          <Link
            to="/"
            className="auth-logo-link"
          >
            <img
              src={logo}
              alt="RoomRevive"
              className="auth-logo"
            />
          </Link>


          <div className="auth-visual-text">

            <span className="auth-eyebrow">
              ROOMREVIVE AI
            </span>

            <h1>
              Reimagine
              <br />
              your space.
            </h1>

            <p>
              Transform ordinary rooms into
              beautiful, personalized spaces
              with intelligent design.
            </p>

          </div>

        </div>

      </div>


      {/* =================================================
          RIGHT FORM SECTION
      ================================================= */}

      <div className="auth-form-section">

        <div className="auth-form-container">


          {/* =================================================
              LOGIN
          ================================================= */}

          {isLogin && (
            <div className="auth-form-wrapper">

              <div className="auth-heading">

                <span className="auth-small-label">
                  Account access
                </span>

                <h2>
                  Sign in to
                  <br />
                  <span>RoomRevive</span>
                </h2>

                <p>
                  Enter your credentials to
                  continue your journey.
                </p>

              </div>


              {resetSuccess && (
                <div className="auth-success-message">
                  Your password has been reset
                  successfully. You can now
                  sign in.
                </div>
              )}


              <form
                className="auth-form"
                onSubmit={handleSubmit}
                noValidate
              >

                {/* EMAIL */}

                <div
                  className={`auth-field ${
                    errors.email
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="login-email">
                    Email address
                  </label>

                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    value={
                      formData.email
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                  />

                  {errors.email && (
                    <span className="auth-error-text">
                      {errors.email}
                    </span>
                  )}
                </div>


                {/* PASSWORD */}

                <div
                  className={`auth-field ${
                    errors.password
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="login-password">
                    Password
                  </label>

                  <div className="auth-password-wrapper">

                    <input
                      id="login-password"
                      name="password"
                      type={
                        showLoginPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        formData.password
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      aria-label={
                        showLoginPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowLoginPassword(
                          (previous) =>
                            !previous
                        )
                      }
                    >
                      {showLoginPassword ? (
                        <EyeOff
                          size={17}
                        />
                      ) : (
                        <Eye
                          size={17}
                        />
                      )}
                    </button>

                  </div>

                  {errors.password && (
                    <span className="auth-error-text">
                      {errors.password}
                    </span>
                  )}
                </div>


                {/* OPTIONS */}

                <div className="auth-options-row">

                  <label className="auth-checkbox-label">

                    <input
                      type="checkbox"
                      name="remember"
                      checked={
                        formData.remember
                      }
                      onChange={
                        handleChange
                      }
                    />

                    <span>
                      Remember me
                    </span>

                  </label>


                  <button
                    type="button"
                    className="auth-text-button"
                    onClick={() => {
                      resetForm();

                      navigate(
                        "/auth?mode=forgot"
                      );
                    }}
                  >
                    Forgot password?
                  </button>

                </div>


                {/* SUBMIT */}

                <button
                  ref={submitButtonRef}
                  type="submit"
                  className="auth-submit-button"
                >
                  <span>
                    Sign in
                  </span>

                  <ArrowRight
                    size={17}
                  />
                </button>

              </form>


              {/* SWITCH */}

              <div
                ref={switchButtonRef}
                className="auth-switch"
              >
                <span>
                  Don't have an account?
                </span>

                <button
                  type="button"
                  onClick={switchMode}
                >
                  Create account
                </button>
              </div>

            </div>
          )}


          {/* =================================================
              SIGNUP
          ================================================= */}

          {isSignup && (
            <div className="auth-form-wrapper">

              <div className="auth-heading">

                <span className="auth-small-label">
                  Get started
                </span>

                <h2>
                  Create your
                  <br />
                  <span>RoomRevive</span>
                  account
                </h2>

                <p>
                  Start creating spaces that
                  feel like you.
                </p>

              </div>


              <form
                className="auth-form"
                onSubmit={handleSubmit}
                noValidate
              >

                {/* NAME */}

                <div
                  className={`auth-field ${
                    errors.name
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="signup-name">
                    Full name
                  </label>

                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    value={
                      formData.name
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Your full name"
                    autoComplete="name"
                  />

                  {errors.name && (
                    <span className="auth-error-text">
                      {errors.name}
                    </span>
                  )}
                </div>


                {/* EMAIL */}

                <div
                  className={`auth-field ${
                    errors.email
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="signup-email">
                    Email address
                  </label>

                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    value={
                      formData.email
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                  />

                  {errors.email && (
                    <span className="auth-error-text">
                      {errors.email}
                    </span>
                  )}
                </div>


                {/* PASSWORD */}

                <div
                  className={`auth-field ${
                    errors.password
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="signup-password">
                    Password
                  </label>

                  <div className="auth-password-wrapper">

                    <input
                      id="signup-password"
                      name="password"
                      type={
                        showSignupPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        formData.password
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      aria-label={
                        showSignupPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowSignupPassword(
                          (previous) =>
                            !previous
                        )
                      }
                    >
                      {showSignupPassword ? (
                        <EyeOff
                          size={17}
                        />
                      ) : (
                        <Eye
                          size={17}
                        />
                      )}
                    </button>

                  </div>

                  {errors.password && (
                    <span className="auth-error-text">
                      {errors.password}
                    </span>
                  )}
                </div>


                {/* CONFIRM PASSWORD */}

                <div
                  className={`auth-field ${
                    errors.confirmPassword
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="signup-confirm-password">
                    Confirm password
                  </label>

                  <div className="auth-password-wrapper">

                    <input
                      id="signup-confirm-password"
                      name="confirmPassword"
                      type={
                        showSignupConfirmPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        formData.confirmPassword
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      aria-label={
                        showSignupConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowSignupConfirmPassword(
                          (previous) =>
                            !previous
                        )
                      }
                    >
                      {showSignupConfirmPassword ? (
                        <EyeOff
                          size={17}
                        />
                      ) : (
                        <Eye
                          size={17}
                        />
                      )}
                    </button>

                  </div>

                  {errors.confirmPassword && (
                    <span className="auth-error-text">
                      {
                        errors.confirmPassword
                      }
                    </span>
                  )}
                </div>


                {/* =================================================
                    TERMS & CONDITIONS
                ================================================= */}

                <div
                  className={`auth-terms-area ${
                    errors.terms
                      ? "auth-field-error"
                      : ""
                  }`}
                >

                  <label className="auth-terms">

                    <input
                      type="checkbox"
                      name="terms"
                      checked={
                        formData.terms
                      }
                      onChange={
                        handleChange
                      }
                    />

                    <span className="auth-custom-checkbox">
                      {formData.terms && (
                        <Check
                          size={12}
                          strokeWidth={3}
                        />
                      )}
                    </span>

                    <span>
                      I agree to the{" "}
                      <Link to="/terms">
                        terms and conditions
                      </Link>
                      .
                    </span>

                  </label>


                  {errors.terms && (
                    <span className="auth-terms-error">
                      {errors.terms}
                    </span>
                  )}

                </div>


                {/* SUBMIT */}

                <button
                  ref={submitButtonRef}
                  type="submit"
                  className="auth-submit-button"
                >
                  <span>
                    Create account
                  </span>

                  <ArrowRight
                    size={17}
                  />
                </button>

              </form>


              {/* SWITCH */}

              <div
                ref={switchButtonRef}
                className="auth-switch"
              >
                <span>
                  Already have an account?
                </span>

                <button
                  type="button"
                  onClick={switchMode}
                >
                  Sign in
                </button>
              </div>

            </div>
          )}


          {/* =================================================
              FORGOT PASSWORD
          ================================================= */}

          {isForgot && (
            <div className="auth-form-wrapper">

              <div className="auth-heading">

                <span className="auth-small-label">
                  Password recovery
                </span>

                <h2>
                  Forgot your
                  <br />
                  <span>password?</span>
                </h2>

                <p>
                  Enter your registered email
                  address and we'll help you
                  reset your password.
                </p>

              </div>


              <form
                className="auth-form"
                onSubmit={handleSubmit}
                noValidate
              >

                <div
                  className={`auth-field ${
                    errors.email
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="forgot-email">
                    Email address
                  </label>

                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    value={
                      formData.email
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                  />

                  {errors.email && (
                    <span className="auth-error-text">
                      {errors.email}
                    </span>
                  )}
                </div>


                <button
                  ref={submitButtonRef}
                  type="submit"
                  className="auth-submit-button"
                >
                  <span>
                    Continue
                  </span>

                  <ArrowRight
                    size={17}
                  />
                </button>

              </form>


              <div
                ref={switchButtonRef}
                className="auth-switch"
              >
                <span>
                  Remember your password?
                </span>

                <button
                  type="button"
                  onClick={goToLogin}
                >
                  Back to sign in
                </button>
              </div>

            </div>
          )}


          {/* =================================================
              OTP
          ================================================= */}

          {isOtp && (
            <div className="auth-form-wrapper">

              <div className="auth-heading">

                <span className="auth-small-label">
                  Verification
                </span>

                <h2>
                  Verify your
                  <br />
                  <span>email</span>
                </h2>

                <p>
                  Enter the 6-digit OTP sent
                  to your registered email.
                </p>

              </div>


              <form
                className="auth-form"
                onSubmit={handleSubmit}
                noValidate
              >

                <div
                  className={`auth-field ${
                    errors.otp
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="otp">
                    Verification code
                  </label>

                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => {
                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ""
                        );

                      setOtp(value);

                      if (errors.otp) {
                        setErrors(
                          (previous) => ({
                            ...previous,
                            otp: "",
                          })
                        );
                      }
                    }}
                    placeholder="Enter 6-digit code"
                    autoComplete="one-time-code"
                  />

                  {errors.otp && (
                    <span className="auth-error-text">
                      {errors.otp}
                    </span>
                  )}
                </div>


                <button
                  ref={submitButtonRef}
                  type="submit"
                  className="auth-submit-button"
                >
                  <span>
                    Verify code
                  </span>

                  <ArrowRight
                    size={17}
                  />
                </button>

              </form>


              <div
                ref={switchButtonRef}
                className="auth-switch"
              >
                <span>
                  Want to start again?
                </span>

                <button
                  type="button"
                  onClick={goToLogin}
                >
                  Back to sign in
                </button>
              </div>

            </div>
          )}


          {/* =================================================
              RESET PASSWORD
          ================================================= */}

          {isReset && (
            <div className="auth-form-wrapper">

              <div className="auth-heading">

                <span className="auth-small-label">
                  New password
                </span>

                <h2>
                  Reset your
                  <br />
                  <span>password</span>
                </h2>

                <p>
                  Create a new password for
                  your RoomRevive account.
                </p>

              </div>


              <form
                className="auth-form"
                onSubmit={handleSubmit}
                noValidate
              >

                {/* NEW PASSWORD */}

                <div
                  className={`auth-field ${
                    errors.resetPassword
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="reset-password">
                    New password
                  </label>

                  <div className="auth-password-wrapper">

                    <input
                      id="reset-password"
                      type={
                        showResetPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        resetPassword
                      }
                      onChange={(event) => {
                        setResetPassword(
                          event.target.value
                        );

                        if (
                          errors.resetPassword
                        ) {
                          setErrors(
                            (previous) => ({
                              ...previous,
                              resetPassword:
                                "",
                            })
                          );
                        }
                      }}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      aria-label={
                        showResetPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowResetPassword(
                          (previous) =>
                            !previous
                        )
                      }
                    >
                      {showResetPassword ? (
                        <EyeOff
                          size={17}
                        />
                      ) : (
                        <Eye
                          size={17}
                        />
                      )}
                    </button>

                  </div>

                  {errors.resetPassword && (
                    <span className="auth-error-text">
                      {
                        errors.resetPassword
                      }
                    </span>
                  )}
                </div>


                {/* CONFIRM PASSWORD */}

                <div
                  className={`auth-field ${
                    errors.resetConfirmPassword
                      ? "auth-field-error"
                      : ""
                  }`}
                >
                  <label htmlFor="reset-confirm-password">
                    Confirm new password
                  </label>

                  <div className="auth-password-wrapper">

                    <input
                      id="reset-confirm-password"
                      type={
                        showResetConfirmPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        resetConfirmPassword
                      }
                      onChange={(event) => {
                        setResetConfirmPassword(
                          event.target.value
                        );

                        if (
                          errors.resetConfirmPassword
                        ) {
                          setErrors(
                            (previous) => ({
                              ...previous,
                              resetConfirmPassword:
                                "",
                            })
                          );
                        }
                      }}
                      placeholder="Repeat your new password"
                      autoComplete="new-password"
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      aria-label={
                        showResetConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      onClick={() =>
                        setShowResetConfirmPassword(
                          (previous) =>
                            !previous
                        )
                      }
                    >
                      {showResetConfirmPassword ? (
                        <EyeOff
                          size={17}
                        />
                      ) : (
                        <Eye
                          size={17}
                        />
                      )}
                    </button>

                  </div>

                  {errors.resetConfirmPassword && (
                    <span className="auth-error-text">
                      {
                        errors.resetConfirmPassword
                      }
                    </span>
                  )}
                </div>


                <button
                  ref={submitButtonRef}
                  type="submit"
                  className="auth-submit-button"
                >
                  <span>
                    Reset password
                  </span>

                  <ArrowRight
                    size={17}
                  />
                </button>

              </form>


              <div
                ref={switchButtonRef}
                className="auth-switch"
              >
                <span>
                  Remember your password?
                </span>

                <button
                  type="button"
                  onClick={goToLogin}
                >
                  Back to sign in
                </button>
              </div>

            </div>
          )}


          {/* =================================================
              BACK TO HOME — BOTTOM CENTER
          ================================================= */}

          <div className="auth-back-home-wrapper">

            <Link
              to="/"
              ref={backHomeRef}
              className="auth-back-home"
            >
              <ArrowLeft
                size={15}
                className="auth-back-home-icon"
              />

              <span>
                Back to home
              </span>
            </Link>

          </div>


        </div>

      </div>

    </div>
  );
}


export default Auth;