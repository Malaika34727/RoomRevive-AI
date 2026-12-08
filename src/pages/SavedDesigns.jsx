
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Sparkles,
  Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./SavedDesigns.css";


/* =========================================
   HELPERS
========================================= */

function getStoredJSON(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);

    if (!value) {
      return fallback;
    }

    const parsed = JSON.parse(value);

    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}


/* =========================================
   FORMAT DATE
========================================= */

function formatDate(dateValue) {
  if (!dateValue) {
    return "Recently saved";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Recently saved";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}


/* =========================================
   GET PREFERENCE NAME

   No fake fallback values.
========================================= */

function getPreferenceName(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value.trim();
  }

  return (
    value?.label ||
    value?.name ||
    ""
  );
}


/* =========================================
   GET IMAGE VALUE

   Supports:
   - string image
   - { preview }
   - { url }
   - { src }
========================================= */

function getImageValue(image) {
  if (!image) {
    return null;
  }

  if (typeof image === "string") {
    return image;
  }

  return (
    image?.preview ||
    image?.url ||
    image?.src ||
    null
  );
}


/* =========================================
   GET GENERATED DESIGN IMAGE

   IMPORTANT:

   Only actual generated/result image
   fields are allowed here.

   We intentionally DO NOT use:

   - savedImageKey
   - uploadedImageKey
   - imageReferenceKey
   - uploaded room image
   - dummy room image fallback

   Those belong to the user's input/reference
   image, not the generated AI result.
========================================= */

function getGeneratedDesignImage(design) {
  return (
    getImageValue(
      design?.generatedImage
    ) ||
    getImageValue(
      design?.resultImage
    ) ||
    getImageValue(
      design?.designImage
    ) ||
    (
      typeof design?.imageUrl === "string"
        ? design.imageUrl
        : null
    ) ||
    getImageValue(
      design?.image
    )
  );
}


/* =========================================
   COMPONENT
========================================= */

function SavedDesigns() {
  const navigate = useNavigate();


  /* =========================================
     SAVED DESIGNS
  ========================================= */

  const savedDesigns = getStoredJSON(
    "roomReviveSavedDesigns",
    []
  );


  /* =========================================
     VIEW DESIGN
  ========================================= */

  function handleViewDesign(design) {
    /*
      Remember that Design Details was opened
      from Saved Designs.

      DesignDetails.jsx will use this value
      for the Back button.
    */

    localStorage.setItem(
      "roomReviveDesignDetailsSource",
      "saved"
    );


    /* =========================================
       STORE SELECTED ROOM
    ========================================= */

    if (design?.room) {
      localStorage.setItem(
        "roomReviveSelectedRoom",
        JSON.stringify(design.room)
      );
    }


    /* =========================================
       STORE PREFERENCES
    ========================================= */

    localStorage.setItem(
      "roomReviveDesignPreferences",
      JSON.stringify(
        design?.preferences || {}
      )
    );


    /* =========================================
       STORE CURRENT SAVED DESIGN
    ========================================= */

    localStorage.setItem(
      "roomReviveSavedDesignDetails",
      JSON.stringify(design)
    );


    /* =========================================
       OPEN DESIGN DETAILS
    ========================================= */

    navigate("/design-details");
  }


  /* =========================================
     DELETE DESIGN
  ========================================= */

  function handleDeleteDesign(designId) {
    const currentDesigns = getStoredJSON(
      "roomReviveSavedDesigns",
      []
    );

    const updatedDesigns =
      currentDesigns.filter(
        (design) =>
          design.id !== designId
      );

    localStorage.setItem(
      "roomReviveSavedDesigns",
      JSON.stringify(updatedDesigns)
    );

    /*
      IMPORTANT:

      Do NOT delete savedImageKey or its
      referenced image here.

      Another saved design may still use
      the same image reference.
    */

    window.location.reload();
  }


  /* =========================================
     CREATE NEW DESIGN
  ========================================= */

  function handleCreateDesign() {
    navigate("/room-selection");
  }


  /* =========================================
     EMPTY STATE
  ========================================= */

  if (savedDesigns.length === 0) {
    return (
      <div className="saved-designs-page">

        <Sidebar />

        <main className="saved-designs-main">

          <div className="saved-designs-header">

            <div className="saved-designs-header-text">

              <span className="saved-designs-eyebrow">
                YOUR COLLECTION
              </span>

              <h1>
                Saved Designs
              </h1>

              <p>
                Your favorite room concepts will appear
                here when you save them.
              </p>

            </div>

          </div>


          <section className="saved-designs-empty">

            <div className="saved-designs-empty-icon">
              <Bookmark size={30} />
            </div>

            <h2>
              No saved designs yet
            </h2>

            <p>
              Create your first AI-powered room design
              and save it here for later.
            </p>

            <button
              type="button"
              className="saved-designs-create-btn"
              onClick={handleCreateDesign}
            >
              <Sparkles size={17} />

              <span>
                Create New Design
              </span>
            </button>

          </section>

        </main>

      </div>
    );
  }


  /* =========================================
     MAIN PAGE
  ========================================= */

  return (
    <div className="saved-designs-page">

      <Sidebar />


      <main className="saved-designs-main">


        {/* =====================================
            HEADER
        ===================================== */}

        <header className="saved-designs-header">

          <div className="saved-designs-header-text">

            <span className="saved-designs-eyebrow">
              YOUR COLLECTION
            </span>

            <h1>
              Saved Designs
            </h1>

            <p>
              Keep your favorite AI room concepts
              organized and ready to explore.
            </p>

          </div>


          <button
            type="button"
            className="saved-designs-new-btn"
            onClick={handleCreateDesign}
          >
            <Sparkles size={17} />

            <span>
              Create New Design
            </span>
          </button>

        </header>


        {/* =====================================
            SUMMARY
        ===================================== */}

        <div className="saved-designs-summary">

          <div className="saved-designs-count">

            <Bookmark size={17} />

            <span>
              {savedDesigns.length}{" "}
              {savedDesigns.length === 1
                ? "Saved Design"
                : "Saved Designs"}
            </span>

          </div>

        </div>


        {/* =====================================
            DESIGN GRID
        ===================================== */}

        <section className="saved-designs-grid">

          {savedDesigns.map((design) => {

            const roomName =
              design?.room?.name ||
              design?.roomName ||
              "Your Room";


            /* =================================
               ACTUAL USER PREFERENCES
            ================================= */

            const styleName =
              getPreferenceName(
                design?.preferences?.style ||
                design?.style
              );


            const paletteName =
              getPreferenceName(
                design?.preferences?.colorPalette ||
                design?.preferences?.palette ||
                design?.palette
              );


            /* =================================
               ACTUAL GENERATED IMAGE ONLY
            ================================= */

            const image =
              getGeneratedDesignImage(
                design
              );


            /* =================================
               SUMMARY

               Use real data only.
            ================================= */

            const summary =
              design?.summary ||
              design?.description ||
              "";


            return (
              <article
                className="saved-design-card"
                key={design.id}
              >


                {/* =================================
                    IMAGE
                ================================= */}

                <div className="saved-design-image-wrapper">

                  {image ? (
                    <>
                      <img
                        src={image}
                        alt={`${roomName} saved design`}
                        className="saved-design-image"
                      />

                      <div className="saved-design-ai-badge">

                        <Sparkles size={13} />

                        AI Design

                      </div>
                    </>
                  ) : (
                    <div
                      className="saved-design-image saved-design-image-placeholder"
                      role="img"
                      aria-label={`${roomName} generated design placeholder`}
                    >
                      <Sparkles size={28} />

                      <span>
                        AI Design Coming Soon
                      </span>
                    </div>
                  )}


                  <button
                    type="button"
                    className="saved-design-delete"
                    onClick={() =>
                      handleDeleteDesign(
                        design.id
                      )
                    }
                    aria-label={`Delete ${roomName} design`}
                    title="Delete design"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>


                {/* =================================
                    CONTENT
                ================================= */}

                <div className="saved-design-content">

                  <div className="saved-design-title-row">

                    <div>

                      <span className="saved-design-label">
                        ROOM DESIGN
                      </span>

                      <h2>
                        {roomName}
                      </h2>

                    </div>

                  </div>


                  {/* =================================
                      TAGS

                      Only show real preferences.
                  ================================= */}

                  {(styleName || paletteName) && (
                    <div className="saved-design-tags">

                      {styleName && (
                        <span>
                          {styleName}
                        </span>
                      )}

                      {paletteName && (
                        <span>
                          {paletteName}
                        </span>
                      )}

                    </div>
                  )}


                  {/* =================================
                      DATE
                  ================================= */}

                  <div className="saved-design-date">

                    <CalendarDays size={15} />

                    <span>
                      Saved{" "}
                      {formatDate(
                        design.createdAt ||
                        design.savedAt ||
                        design.generatedAt
                      )}
                    </span>

                  </div>


                  {/* =================================
                      SUMMARY

                      Only show real summary.
                  ================================= */}

                  {summary && (
                    <p className="saved-design-summary">
                      {summary}
                    </p>
                  )}


                  {/* =================================
                      ACTION
                  ================================= */}

                  <button
                    type="button"
                    className="saved-design-view-btn"
                    onClick={() =>
                      handleViewDesign(
                        design
                      )
                    }
                  >
                    <span>
                      View Design
                    </span>

                    <ArrowRight size={17} />
                  </button>

                </div>

              </article>
            );
          })}

        </section>


        {/* =====================================
            BOTTOM CREATE CARD
        ===================================== */}

        <section className="saved-designs-bottom-card">

          <div className="saved-designs-bottom-icon">
            <Sparkles size={21} />
          </div>


          <div className="saved-designs-bottom-content">

            <span className="saved-designs-eyebrow">
              KEEP CREATING
            </span>

            <h2>
              Have another room in mind?
            </h2>

            <p>
              Create another personalized room concept
              with your preferred style, colors, lighting,
              and furniture.
            </p>

          </div>


          <button
            type="button"
            className="saved-designs-bottom-btn"
            onClick={handleCreateDesign}
          >
            <span>
              Create Design
            </span>

            <ArrowRight size={17} />

          </button>

        </section>

      </main>

    </div>
  );
}


/* =========================================
   EXPORT
========================================= */

export default SavedDesigns;
