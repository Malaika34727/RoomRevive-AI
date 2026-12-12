
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  Palette,
  Sofa,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./DesignPreferences.css";


/* =========================================
   STORAGE
========================================= */

const STYLES_STORAGE_KEY = "roomReviveAdminStyles";

const PREFERENCES_STORAGE_KEY =
  "roomReviveDesignPreferences";

const STYLES_UPDATED_EVENT =
  "roomReviveStylesUpdated";


/* =========================================
   STATIC DESIGN OPTIONS
   These are not admin-managed.
========================================= */

const colorPalettes = [
  {
    id: "neutral",
    name: "Warm Neutral",
    colors: ["#e8dccb", "#f3eadc", "#fffdf9"],
  },
  {
    id: "earthy",
    name: "Earthy",
    colors: ["#8b6f5a", "#c4a98b", "#eee1d0"],
  },
  {
    id: "burgundy",
    name: "Burgundy",
    colors: ["#420914", "#7b1d2a", "#d3b06d"],
  },
  {
    id: "monochrome",
    name: "Monochrome",
    colors: ["#2d211c", "#8a817b", "#f3f0ec"],
  },
];


const lightingOptions = [
  {
    id: "warm",
    name: "Warm & Cozy",
    description: "Soft golden lighting",
  },
  {
    id: "natural",
    name: "Natural",
    description: "Bright daylight atmosphere",
  },
  {
    id: "ambient",
    name: "Ambient",
    description: "Layered and relaxing lighting",
  },
];


const furnitureOptions = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Only essential furniture",
  },
  {
    id: "balanced",
    name: "Balanced",
    description: "Comfortable and practical",
  },
  {
    id: "statement",
    name: "Statement",
    description: "Bold furniture pieces",
  },
];


/* =========================================
   GET ACTIVE ADMIN STYLES
========================================= */

const getActiveStyles = () => {
  try {
    const storedStyles =
      localStorage.getItem(STYLES_STORAGE_KEY);

    if (!storedStyles) {
      return [];
    }

    const parsedStyles = JSON.parse(storedStyles);

    if (!Array.isArray(parsedStyles)) {
      return [];
    }

    return parsedStyles.filter(
      (style) =>
        style &&
        style.status === "Active" &&
        style.id &&
        style.name
    );
  } catch (error) {
    console.error(
      "Failed to load admin styles:",
      error
    );

    return [];
  }
};


/* =========================================
   GET SAVED PREFERENCES
========================================= */

const getSavedPreferences = () => {
  try {
    const savedPreferences =
      localStorage.getItem(
        PREFERENCES_STORAGE_KEY
      );

    if (!savedPreferences) {
      return null;
    }

    const parsedPreferences =
      JSON.parse(savedPreferences);

    if (
      !parsedPreferences ||
      typeof parsedPreferences !== "object"
    ) {
      return null;
    }

    return parsedPreferences;

  } catch (error) {
    console.error(
      "Failed to load saved preferences:",
      error
    );

    return null;
  }
};


/* =========================================
   COMPONENT
========================================= */

function DesignPreferences() {

  const navigate = useNavigate();


  /* =========================================
     INITIAL DATA
  ========================================= */

  const savedPreferences =
    getSavedPreferences();

  const initialStyles =
    getActiveStyles();


  /* =========================================
     STATE
  ========================================= */

  const [styles, setStyles] =
    useState(initialStyles);


  const getInitialSelectedStyle = () => {

    if (
      savedPreferences?.style &&
      initialStyles.some(
        (style) =>
          style.id === savedPreferences.style
      )
    ) {
      return savedPreferences.style;
    }

    return initialStyles.length > 0
      ? initialStyles[0].id
      : "";
  };


  const [selectedStyle, setSelectedStyle] =
    useState(getInitialSelectedStyle);


  const [selectedPalette, setSelectedPalette] =
    useState(
      savedPreferences?.colorPalette ||
      "neutral"
    );


  const [selectedLighting, setSelectedLighting] =
    useState(
      savedPreferences?.lighting ||
      "warm"
    );


  const [selectedFurniture, setSelectedFurniture] =
    useState(
      savedPreferences?.furniture ||
      "balanced"
    );


  const [notes, setNotes] =
    useState(
      typeof savedPreferences?.notes === "string"
        ? savedPreferences.notes
        : ""
    );


  /* =========================================
     LOAD ADMIN STYLES
  ========================================= */

  useEffect(() => {

    const loadStyles = () => {

      const activeStyles =
        getActiveStyles();

      setStyles(activeStyles);


      /*
        Keep the selected style only if
        it is still Active.

        If the selected style was:
        - deleted
        - made inactive

        then select the first available
        Active style.
      */

      setSelectedStyle((currentStyle) => {

        if (
          currentStyle &&
          activeStyles.some(
            (style) =>
              style.id === currentStyle
          )
        ) {
          return currentStyle;
        }

        return activeStyles.length > 0
          ? activeStyles[0].id
          : "";
      });

    };


    /*
      Load latest styles immediately.
    */

    loadStyles();


    /*
      Cross-tab updates.

      This fires when localStorage is changed
      from another browser tab.
    */

    window.addEventListener(
      "storage",
      loadStyles
    );


    /*
      Same-tab updates.

      ManageStyles will dispatch this custom
      event after adding/editing/deleting/
      activating/deactivating a style.
    */

    window.addEventListener(
      STYLES_UPDATED_EVENT,
      loadStyles
    );


    return () => {

      window.removeEventListener(
        "storage",
        loadStyles
      );

      window.removeEventListener(
        STYLES_UPDATED_EVENT,
        loadStyles
      );

    };

  }, []);


  /* =========================================
     HANDLERS
  ========================================= */

  const handleBack = () => {

    navigate("/upload-room");

  };


  const handleGenerate = () => {

    /*
      Do not continue if there is no active
      admin-managed style available.
    */

    if (!selectedStyle) {
      return;
    }


    const selectedStyleData =
      styles.find(
        (style) =>
          style.id === selectedStyle
      );


    const preferences = {

      /*
        Keep the existing `style` field
        for compatibility with the rest
        of the RoomRevive flow.
      */

      style: selectedStyle,


      /*
        Store the actual admin style name too.
      */

      styleName:
        selectedStyleData?.name || null,


      colorPalette:
        selectedPalette,

      lighting:
        selectedLighting,

      furniture:
        selectedFurniture,

      notes:
        notes.trim(),

    };


    localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences)
    );


    navigate("/generating-design");

  };


  return (
    <div className="design-preferences-page">

      <Sidebar />


      <main className="design-preferences-main">

        <div className="design-preferences-container">


          {/* =========================================
              HEADER
          ========================================= */}

          <header className="design-preferences-header">

            <div className="design-preferences-header-content">

              <button
                type="button"
                className="design-preferences-back"
                onClick={handleBack}
              >
                <ArrowLeft size={15} />
                <span>Back to photo</span>
              </button>


              <span className="design-preferences-eyebrow">
                CREATE YOUR DESIGN
              </span>


              <h1>
                Make it feel like you.
              </h1>


              <p>
                Tell us how you want your space
                to look and feel. We'll use your
                preferences to shape your design.
              </p>

            </div>


            <div className="design-preferences-step">

              <span>STEP</span>

              <strong>03</strong>

              <small>OF 03</small>

            </div>

          </header>


          {/* =========================================
              STYLE
          ========================================= */}

          <section className="design-preferences-section">

            <div className="design-preferences-section-heading">

              <div className="design-preferences-heading-icon">
                <Sparkles size={17} />
              </div>

              <div>

                <span>
                  DESIGN STYLE
                </span>

                <h2>
                  What style speaks to you?
                </h2>

              </div>

            </div>


            <div className="design-style-grid">

              {styles.length > 0 ? (

                styles.map((style) => (

                  <button
                    type="button"
                    key={style.id}
                    className={`design-style-card ${
                      selectedStyle === style.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      setSelectedStyle(style.id)
                    }
                  >

                    <div className="design-style-card-top">

                      <span className="design-style-name">
                        {style.name}
                      </span>


                      {selectedStyle === style.id && (
                        <span className="design-option-check">
                          <Check size={13} />
                        </span>
                      )}

                    </div>


                    <p>
                      {style.description || ""}
                    </p>

                  </button>

                ))

              ) : (

                <div
                  style={{
                    gridColumn: "1 / -1",
                    textAlign: "center",
                    padding: "24px 20px",
                  }}
                >
                  No active design styles are available
                  right now.
                </div>

              )}

            </div>

          </section>


          {/* =========================================
              COLOR PALETTE
          ========================================= */}

          <section className="design-preferences-section">

            <div className="design-preferences-section-heading">

              <div className="design-preferences-heading-icon">
                <Palette size={17} />
              </div>

              <div>

                <span>
                  COLOR PALETTE
                </span>

                <h2>
                  Choose your colors.
                </h2>

              </div>

            </div>


            <div className="design-palette-grid">

              {colorPalettes.map((palette) => (

                <button
                  type="button"
                  key={palette.id}
                  className={`design-palette-card ${
                    selectedPalette === palette.id
                      ? "selected"
                      : ""
                  }`}
                  onClick={() =>
                    setSelectedPalette(palette.id)
                  }
                >

                  <div className="design-palette-colors">

                    {palette.colors.map((color) => (

                      <span
                        key={color}
                        className="design-palette-color"
                        style={{
                          backgroundColor: color,
                        }}
                      />

                    ))}

                  </div>


                  <div className="design-palette-info">

                    <span>
                      {palette.name}
                    </span>


                    {selectedPalette === palette.id && (
                      <Check size={14} />
                    )}

                  </div>

                </button>

              ))}

            </div>

          </section>


          {/* =========================================
              LIGHTING
          ========================================= */}

          <section className="design-preferences-section">

            <div className="design-preferences-section-heading">

              <div className="design-preferences-heading-icon">
                <Lightbulb size={17} />
              </div>

              <div>

                <span>
                  LIGHTING
                </span>

                <h2>
                  How should it feel?
                </h2>

              </div>

            </div>


            <div className="design-choice-grid">

              {lightingOptions.map((option) => (

                <button
                  type="button"
                  key={option.id}
                  className={`design-choice-card ${
                    selectedLighting === option.id
                      ? "selected"
                      : ""
                  }`}
                  onClick={() =>
                    setSelectedLighting(option.id)
                  }
                >

                  <div className="design-choice-card-header">

                    <span>
                      {option.name}
                    </span>


                    {selectedLighting === option.id && (
                      <span className="design-option-check">
                        <Check size={13} />
                      </span>
                    )}

                  </div>


                  <p>
                    {option.description}
                  </p>

                </button>

              ))}

            </div>

          </section>


          {/* =========================================
              FURNITURE
          ========================================= */}

          <section className="design-preferences-section">

            <div className="design-preferences-section-heading">

              <div className="design-preferences-heading-icon">
                <Sofa size={17} />
              </div>

              <div>

                <span>
                  FURNITURE
                </span>

                <h2>
                  How much furniture?
                </h2>

              </div>

            </div>


            <div className="design-choice-grid">

              {furnitureOptions.map((option) => (

                <button
                  type="button"
                  key={option.id}
                  className={`design-choice-card ${
                    selectedFurniture === option.id
                      ? "selected"
                      : ""
                  }`}
                  onClick={() =>
                    setSelectedFurniture(option.id)
                  }
                >

                  <div className="design-choice-card-header">

                    <span>
                      {option.name}
                    </span>


                    {selectedFurniture === option.id && (
                      <span className="design-option-check">
                        <Check size={13} />
                      </span>
                    )}

                  </div>


                  <p>
                    {option.description}
                  </p>

                </button>

              ))}

            </div>

          </section>


          {/* =========================================
              NOTES
          ========================================= */}

          <section className="design-preferences-section">

            <div className="design-preferences-section-heading">

              <div className="design-preferences-heading-icon">
                <Sparkles size={17} />
              </div>

              <div>

                <span>
                  PERSONAL NOTES
                </span>

                <h2>
                  Anything else we should know?
                </h2>

              </div>

            </div>


            <div className="design-notes-wrapper">

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                placeholder="For example: I love warm wood, gold accents, plants, and a cozy atmosphere..."
                maxLength={500}
              />

              <span className="design-notes-count">
                {notes.length}/500
              </span>

            </div>

          </section>


          {/* =========================================
              FOOTER
          ========================================= */}

          <footer className="design-preferences-footer">

            <div className="design-preferences-footer-info">

              <div className="design-preferences-footer-icon">
                <Sparkles size={17} />
              </div>

              <div>

                <strong>
                  Your preferences are saved.
                </strong>

                <span>
                  RoomRevive will use them to create
                  your personalized design.
                </span>

              </div>

            </div>


            <button
              type="button"
              className="design-preferences-generate"
              onClick={handleGenerate}
            >

              <span>
                Generate My Design
              </span>

              <ArrowRight size={17} />

            </button>

          </footer>

        </div>

      </main>

    </div>
  );
}


export default DesignPreferences;
