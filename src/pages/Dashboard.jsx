import { useEffect, useState } from "react";

import {
  ArrowRight,
  Bookmark,
  Check,
  Clock3,
  ImagePlus,
  Palette,
  Sparkles,
  X,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./Dashboard.css";


/* =========================================
   STORAGE KEYS
========================================= */

const CURRENT_USER_KEY =
  "roomReviveCurrentUser";

const SAVED_DESIGNS_KEY =
  "roomReviveSavedDesigns";

const LOGIN_SUCCESS_KEY =
  "roomReviveLoginSuccess";


/* =========================================
   GET CURRENT USER
========================================= */

function getCurrentUser() {
  try {
    const savedUser =
      localStorage.getItem(
        CURRENT_USER_KEY
      );

    if (!savedUser) {
      return null;
    }

    const currentUser =
      JSON.parse(savedUser);

    if (
      !currentUser ||
      typeof currentUser !== "object"
    ) {
      return null;
    }

    return currentUser;
  } catch {
    return null;
  }
}


/* =========================================
   GET SAVED DESIGNS
========================================= */

function getSavedDesigns() {
  try {
    const saved =
      localStorage.getItem(
        SAVED_DESIGNS_KEY
      );

    if (!saved) {
      return [];
    }

    const parsed =
      JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return [];
  }
}


/* =========================================
   GET ROOM KEY
========================================= */

function getRoomKey(design) {
  if (!design) {
    return "";
  }

  const room =
    design?.room ||
    design?.selectedRoom ||
    null;

  if (room?.id) {
    return String(room.id)
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-");
  }

  if (room?.name) {
    return String(room.name)
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-");
  }

  if (design?.roomName) {
    return String(design.roomName)
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-");
  }

  return "";
}


/* =========================================
   GET ROOM FALLBACK IMAGE
========================================= */

function getRoomFallbackImage(design) {
  const roomKey =
    getRoomKey(design);

  const fallbackImages = {
    bedroom: "/images/bedroom.png",

    "living-room":
      "/images/living-room.png",

    kitchen:
      "/images/kitchen.png",

    "dining-room":
      "/images/dining-room.png",

    "home-office":
      "/images/home-office.png",

    bathroom:
      "/images/bathroom.png",
  };

  return (
    fallbackImages[roomKey] ||
    "/images/modern-living-room.png"
  );
}


/* =========================================
   GET IMAGE VALUE

   Supports:

   - string
   - preview
   - url
   - src
   - imageUrl
   - generatedImage
========================================= */

function getImageValue(image) {
  if (!image) {
    return "";
  }

  if (typeof image === "string") {
    return image.trim();
  }

  if (typeof image === "object") {
    return (
      image?.preview ||
      image?.url ||
      image?.src ||
      image?.imageUrl ||
      image?.generatedImage ||
      ""
    );
  }

  return "";
}


/* =========================================
   GET IMAGE FROM LOCAL STORAGE KEY
========================================= */

function getImageFromStorageKey(storageKey) {
  if (
    !storageKey ||
    typeof storageKey !== "string"
  ) {
    return "";
  }

  try {
    const storedImage =
      localStorage.getItem(storageKey);

    if (!storedImage) {
      return "";
    }

    if (
      storedImage.startsWith(
        "data:image"
      ) ||
      storedImage.startsWith(
        "http://"
      ) ||
      storedImage.startsWith(
        "https://"
      ) ||
      storedImage.startsWith("blob:")
    ) {
      return storedImage;
    }

    const parsedImage =
      JSON.parse(storedImage);

    return getImageValue(
      parsedImage
    );
  } catch (error) {
    console.error(
      "Storage image error:",
      error
    );

    return "";
  }
}


/* =========================================
   GET SAVED IMAGE KEY
========================================= */

function getSavedImageKey(design) {
  if (!design) {
    return "";
  }

  if (
    typeof design?.savedImageKey ===
      "string" &&
    design.savedImageKey.trim()
  ) {
    return design.savedImageKey.trim();
  }

  if (
    typeof design?.uploadedImageKey ===
      "string" &&
    design.uploadedImageKey.trim()
  ) {
    return design.uploadedImageKey.trim();
  }

  if (
    typeof design?.imageKey ===
      "string" &&
    design.imageKey.trim()
  ) {
    return design.imageKey.trim();
  }

  if (
    typeof design?.uploadKey ===
      "string" &&
    design.uploadKey.trim()
  ) {
    return design.uploadKey.trim();
  }

  return "";
}


/* =========================================
   GET SAVED DESIGN IMAGE
========================================= */

function getSavedDesignImage(design) {
  if (!design) {
    return "";
  }

  const savedImageKey =
    getSavedImageKey(design);

  if (savedImageKey) {
    const savedImage =
      getImageFromStorageKey(
        savedImageKey
      );

    if (savedImage) {
      return savedImage;
    }
  }

  const roomKey =
    getRoomKey(design);

  if (roomKey) {
    const roomUploadKey =
      `roomReviveUploadedImage_${roomKey}`;

    const roomImage =
      getImageFromStorageKey(
        roomUploadKey
      );

    if (roomImage) {
      return roomImage;
    }
  }

  const directSavedImage =
    getImageValue(
      design?.savedImage
    );

  if (directSavedImage) {
    return directSavedImage;
  }

  const directImageObject =
    getImageValue(
      design?.image
    );

  if (
    directImageObject &&
    (
      directImageObject.startsWith(
        "data:image"
      ) ||
      directImageObject.startsWith(
        "http://"
      ) ||
      directImageObject.startsWith(
        "https://"
      ) ||
      directImageObject.startsWith(
        "blob:"
      )
    )
  ) {
    return directImageObject;
  }

  return "";
}


/* =========================================
   GET UPLOADED ROOM IMAGE
========================================= */

function getUploadedRoomImage(design) {
  const roomKey =
    getRoomKey(design);

  if (!roomKey) {
    return "";
  }

  const uploadKey =
    `roomReviveUploadedImage_${roomKey}`;

  const roomImage =
    getImageFromStorageKey(
      uploadKey
    );

  if (roomImage) {
    return roomImage;
  }

  return "";
}


/* =========================================
   GET DESIGN IMAGE

   PRIORITY:

   1. Generated image
   2. Result image
   3. Design image
   4. Image URL
   5. Exact saved image
   6. Direct image
   7. Room image
   8. Uploaded room image
   9. Room fallback
========================================= */

function getDesignImage(design) {
  if (!design) {
    return "/images/modern-living-room.png";
  }

  const generatedImage =
    getImageValue(
      design.generatedImage
    );

  if (generatedImage) {
    return generatedImage;
  }

  const resultImage =
    getImageValue(
      design.resultImage
    );

  if (resultImage) {
    return resultImage;
  }

  const designImage =
    getImageValue(
      design.designImage
    );

  if (designImage) {
    return designImage;
  }

  const imageUrl =
    getImageValue(
      design.imageUrl
    );

  if (imageUrl) {
    return imageUrl;
  }

  const savedDesignImage =
    getSavedDesignImage(
      design
    );

  if (savedDesignImage) {
    return savedDesignImage;
  }

  const directImage =
    getImageValue(
      design.image
    );

  if (directImage) {
    return directImage;
  }

  const roomImage =
    getImageValue(
      design.roomImage
    );

  if (roomImage) {
    return roomImage;
  }

  const uploadedImage =
    getUploadedRoomImage(
      design
    );

  if (uploadedImage) {
    return uploadedImage;
  }

  return getRoomFallbackImage(
    design
  );
}


/* =========================================
   GET ROOM NAME
========================================= */

function getRoomName(design) {
  return (
    design?.room?.name ||
    design?.roomName ||
    design?.selectedRoom?.name ||
    "Room Design"
  );
}


/* =========================================
   GET STYLE NAME
========================================= */

function getStyleName(design) {
  return (
    design?.preferences?.style ||
    design?.style ||
    "Personalized Style"
  );
}


/* =========================================
   FORMAT DATE
========================================= */

function formatDate(dateValue) {
  if (!dateValue) {
    return "Recently saved";
  }

  try {
    const date =
      new Date(dateValue);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "Recently saved";
    }

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  } catch {
    return "Recently saved";
  }
}


/* =========================================
   DASHBOARD
========================================= */

function Dashboard() {

  const navigate =
    useNavigate();


  /* =========================================
     CURRENT USER
  ========================================== */

  const [
    currentUser,
    setCurrentUser,
  ] = useState(
    getCurrentUser
  );


  /* =========================================
     SAVED DESIGNS
  ========================================== */

  const [
    savedDesigns,
    setSavedDesigns,
  ] = useState(
    getSavedDesigns
  );


  /* =========================================
     LOGIN SUCCESS TOAST

     The flag is only READ here (safe in
     React Strict Mode). It is removed later
     inside the effect below.
  ========================================== */

  const [
    loginSuccessToast,
    setLoginSuccessToast,
  ] = useState(
    () =>
      sessionStorage.getItem(
        LOGIN_SUCCESS_KEY
      ) === "true"
  );


  /* =========================================
     AUTH CHECK
  ========================================== */

  useEffect(() => {

    const checkCurrentUser = () => {

      const user =
        getCurrentUser();

      if (!user) {
        navigate(
          "/auth?mode=login",
          {
            replace: true,
          }
        );

        return;
      }

      setCurrentUser(user);

    };


    checkCurrentUser();


    window.addEventListener(
      "storage",
      checkCurrentUser
    );


    window.addEventListener(
      "roomReviveAuthUpdated",
      checkCurrentUser
    );


    return () => {

      window.removeEventListener(
        "storage",
        checkCurrentUser
      );


      window.removeEventListener(
        "roomReviveAuthUpdated",
        checkCurrentUser
      );

    };

  }, [navigate]);


  /* =========================================
     LOGIN SUCCESS TOAST HANDLER

     FIXED:
     - The toast state is initialised from
       sessionStorage (no setState in effect
       body).
     - The flag is consumed here, and the
       state is only changed inside the
       3-second timer callback.
     - Works in React Strict Mode because
       the toast state already holds `true`
       when the effect re-runs.
  ========================================== */

  useEffect(() => {

    if (!loginSuccessToast) {
      return;
    }


    /* Remove so refresh does not
       show the toast again */

    sessionStorage.removeItem(
      LOGIN_SUCCESS_KEY
    );


    /* Hide toast after 3 seconds */

    const hideToastTimer =
      setTimeout(() => {
        setLoginSuccessToast(false);
      }, 3000);


    return () => {

      clearTimeout(
        hideToastTimer
      );

    };

  }, [loginSuccessToast]);


  /* =========================================
     LOAD SAVED DESIGNS
  ========================================== */

  useEffect(() => {

    const loadSavedDesigns = () => {

      setSavedDesigns(
        getSavedDesigns()
      );

    };


    loadSavedDesigns();


    window.addEventListener(
      "roomReviveSavedDesignsUpdated",
      loadSavedDesigns
    );


    window.addEventListener(
      "storage",
      loadSavedDesigns
    );


    document.addEventListener(
      "visibilitychange",
      loadSavedDesigns
    );


    window.addEventListener(
      "pageshow",
      loadSavedDesigns
    );


    return () => {

      window.removeEventListener(
        "roomReviveSavedDesignsUpdated",
        loadSavedDesigns
      );


      window.removeEventListener(
        "storage",
        loadSavedDesigns
      );


      document.removeEventListener(
        "visibilitychange",
        loadSavedDesigns
      );


      window.removeEventListener(
        "pageshow",
        loadSavedDesigns
      );

    };

  }, []);


  /* =========================================
     USER NAME
  ========================================== */

  const userName =
    currentUser?.name ||
    "there";


  /* =========================================
     RECENT DESIGNS
  ========================================== */

  const recentDesigns =
    [...savedDesigns]
      .reverse()
      .slice(0, 3);


  /* =========================================
     DO NOT RENDER DASHBOARD
     WHILE AUTH CHECK IS RUNNING
  ========================================== */

  if (!currentUser) {
    return null;
  }


  return (

    <div className="dashboard-page">


      {/* =========================================
          LOGIN SUCCESS TOAST
      ========================================== */}

      {loginSuccessToast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 9999,
            width:
              "min(390px, calc(100vw - 48px))",
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            padding: "15px 16px",
            background: "#fffaf5",
            border:
              "1px solid rgba(166, 124, 60, 0.35)",
            borderRadius: "14px",
            boxShadow:
              "0 14px 35px rgba(43, 29, 22, 0.14)",
            boxSizing: "border-box",
          }}
        >

          {/* SUCCESS ICON */}

          <div
            style={{
              width: "30px",
              height: "30px",
              minWidth: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "#6f4e37",
              color: "#fffaf5",
            }}
          >
            <Check
              size={16}
              strokeWidth={2.5}
            />
          </div>


          {/* MESSAGE */}

          <div
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >

            <p
              style={{
                margin: 0,
                color: "#2b1d16",
                fontSize: "14px",
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              Login successful!
            </p>


            <p
              style={{
                margin: "3px 0 0",
                color: "#6f4e37",
                fontSize: "12px",
                lineHeight: 1.5,
              }}
            >
              Welcome back to RoomRevive.
            </p>

          </div>


          {/* CLOSE */}

          <button
            type="button"
            aria-label="Close notification"
            onClick={() => {
              setLoginSuccessToast(false);
            }}
            style={{
              width: "26px",
              height: "26px",
              minWidth: "26px",
              padding: 0,
              border: "none",
              background: "transparent",
              color: "#6f4e37",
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


      {/* =========================================
          SIDEBAR
      ========================================== */}

      <Sidebar />


      {/* =========================================
          MAIN CONTENT
      ========================================== */}

      <main className="dashboard-main">


        {/* =======================================
            HEADER
        ======================================== */}

        <header className="dashboard-header">

          <div className="dashboard-header-text">

            <span className="dashboard-eyebrow">
              YOUR DESIGN SPACE
            </span>


            <h1>
              Welcome back, {userName}.
            </h1>


            <p>
              Turn your room into a space you
              truly love.
            </p>

          </div>


          {/* CREATE DESIGN */}

          <Link
            to="/room-selection"
            className="dashboard-action-button"
          >

            <Sparkles size={16} />

            <span>
              Create Design
            </span>

            <ArrowRight size={15} />

          </Link>

        </header>


        {/* =======================================
            QUICK STATS
        ======================================== */}

        <section className="dashboard-stats">


          {/* DESIGNS CREATED */}

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon">
              <Palette size={18} />
            </div>


            <div>

              <span className="dashboard-stat-label">
                Designs Created
              </span>


              <strong>
                {savedDesigns.length}
              </strong>

            </div>

          </div>


          {/* SAVED DESIGNS */}

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon">
              <Bookmark size={18} />
            </div>


            <div>

              <span className="dashboard-stat-label">
                Saved Designs
              </span>


              <strong>
                {savedDesigns.length}
              </strong>

            </div>

          </div>


          {/* RECENT ACTIVITY */}

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon">
              <Clock3 size={18} />
            </div>


            <div>

              <span className="dashboard-stat-label">
                Recent Activity
              </span>


              <strong>
                {savedDesigns.length > 0
                  ? "Active"
                  : "New"}
              </strong>

            </div>

          </div>

        </section>


        {/* =======================================
            CREATE DESIGN CARD
        ======================================== */}

        <section className="dashboard-create-card">


          <div className="dashboard-create-content">

            <span className="dashboard-card-label">
              START SOMETHING NEW
            </span>


            <h2>
              Ready to revive your room?
            </h2>


            <p>
              Upload a photo of your room, choose
              your preferred style and colors, and
              let RoomRevive AI create personalized
              design recommendations for you.
            </p>


            {/* START DESIGNING */}

            <Link
              to="/room-selection"
              className="dashboard-action-button"
            >

              <Sparkles size={16} />

              <span>
                Start Designing
              </span>

              <ArrowRight size={15} />

            </Link>

          </div>


          {/* VISUAL */}

          <div className="dashboard-create-visual">

            <div className="dashboard-visual-circle">

              <ImagePlus size={34} />

            </div>


            <span>
              Your room.
            </span>


            <strong>
              Reimagined.
            </strong>

          </div>

        </section>


        {/* =======================================
            RECENT DESIGNS
        ======================================== */}

        <section className="dashboard-section">


          <div className="dashboard-section-header">

            <div>

              <span className="dashboard-section-label">
                YOUR WORK
              </span>


              <h2>
                Recent Designs
              </h2>

            </div>


            <Link
              to="/saved-designs"
              className="dashboard-view-link"
            >

              <span>
                View all
              </span>

              <ArrowRight size={14} />

            </Link>

          </div>


          {/* =====================================
              RECENT DESIGN CARDS
          ====================================== */}

          {recentDesigns.length > 0 ? (

            <div className="dashboard-design-grid">

              {recentDesigns.map(
                (design, index) => {

                  const image =
                    getDesignImage(
                      design
                    );


                  const roomName =
                    getRoomName(
                      design
                    );


                  const styleName =
                    getStyleName(
                      design
                    );


                  const savedDate =
                    formatDate(
                      design?.savedAt ||
                      design?.createdAt ||
                      design?.generatedAt
                    );


                  return (

                    <article
                      className="dashboard-design-card"
                      key={
                        design?.id ||
                        design?.savedAt ||
                        `design-${index}`
                      }
                    >

                      {/* IMAGE */}

                      <div className="dashboard-design-image">

                        <img
                          src={image}
                          alt={`${roomName} design`}
                          onError={(event) => {

                            const fallback =
                              getRoomFallbackImage(
                                design
                              );

                            const fallbackUrl =
                              new URL(
                                fallback,
                                window.location.origin
                              ).href;


                            if (
                              event.currentTarget.src !==
                              fallbackUrl
                            ) {
                              event.currentTarget.src =
                                fallback;
                            }

                          }}
                        />


                        <div className="dashboard-design-bookmark">

                          <Bookmark size={15} />

                        </div>

                      </div>


                      {/* CONTENT */}

                      <div className="dashboard-design-content">

                        <span className="dashboard-design-room">
                          {roomName}
                        </span>


                        <h3>
                          {styleName}
                        </h3>


                        <div className="dashboard-design-meta">

                          <Clock3 size={13} />

                          <span>
                            {savedDate}
                          </span>

                        </div>


                        {/* VIEW DESIGN */}

                        <Link
                          to="/saved-designs"
                          className="dashboard-action-button dashboard-card-button"
                        >

                          <span>
                            View Design
                          </span>

                          <ArrowRight size={14} />

                        </Link>

                      </div>

                    </article>

                  );

                }
              )}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="dashboard-empty-card">


              <div className="dashboard-empty-icon">

                <ImagePlus size={24} />

              </div>


              <div className="dashboard-empty-content">

                <h3>
                  No designs yet
                </h3>


                <p>
                  Your generated room designs will
                  appear here once you create your
                  first design.
                </p>

              </div>


              <Link
                to="/room-selection"
                className="dashboard-action-button"
              >

                <span>
                  Create your first design
                </span>

                <ArrowRight size={14} />

              </Link>

            </div>

          )}

        </section>


        {/* =======================================
            SAVED DESIGNS
        ======================================== */}

        <section
          className="
            dashboard-section
            dashboard-saved-section
          "
        >


          <div className="dashboard-section-header">

            <div>

              <span className="dashboard-section-label">
                COLLECTION
              </span>


              <h2>
                Saved Designs
              </h2>

            </div>


            <Link
              to="/saved-designs"
              className="dashboard-view-link"
            >

              <span>
                View all
              </span>

              <ArrowRight size={14} />

            </Link>

          </div>


          {/* =====================================
              SAVED DESIGN LIST
          ====================================== */}

          {savedDesigns.length > 0 ? (

            <div className="dashboard-saved-list">

              {savedDesigns
                .slice()
                .reverse()
                .map(
                  (design, index) => {

                    const image =
                      getDesignImage(
                        design
                      );


                    const roomName =
                      getRoomName(
                        design
                      );


                    const styleName =
                      getStyleName(
                        design
                      );


                    return (

                      <Link
                        to="/saved-designs"
                        className="dashboard-saved-card"
                        key={
                          design?.id ||
                          design?.savedAt ||
                          `saved-${index}`
                        }
                      >

                        <div className="dashboard-saved-image">

                          <img
                            src={image}
                            alt={`${roomName} saved design`}
                            onError={(event) => {

                              const fallback =
                                getRoomFallbackImage(
                                  design
                                );

                              const fallbackUrl =
                                new URL(
                                  fallback,
                                  window.location.origin
                                ).href;


                              if (
                                event.currentTarget.src !==
                                fallbackUrl
                              ) {
                                event.currentTarget.src =
                                  fallback;
                              }

                            }}
                          />

                        </div>


                        <div className="dashboard-saved-info">

                          <span>
                            {roomName}
                          </span>


                          <strong>
                            {styleName}
                          </strong>

                        </div>


                        <div className="dashboard-saved-arrow">

                          <ArrowRight size={15} />

                        </div>

                      </Link>

                    );

                  }
                )}

            </div>

          ) : (

            <div className="dashboard-saved-empty">

              <Bookmark size={22} />

              <p>
                Save your favorite AI-generated
                designs to find them here later.
              </p>

            </div>

          )}

        </section>


      </main>

    </div>

  );
}


/* =========================================
   EXPORT
========================================= */

export default Dashboard;