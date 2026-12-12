
import { useMemo, useState } from "react";

import {
  ArrowLeft,
  Download,
  Image as ImageIcon,
  Palette,
  Sofa,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./DesignDetails.css";


/* =========================================
   HELPERS
========================================= */

const getStoredJSON = (key, fallback = null) => {
  try {
    const value = localStorage.getItem(key);

    if (!value) {
      return fallback;
    }

    return JSON.parse(value);
  } catch {
    return fallback;
  }
};


const getSavedDesignDetails = () => {
  return getStoredJSON(
    "roomReviveSavedDesignDetails",
    null
  );
};


const getGeneratedDesign = () => {
  return getStoredJSON(
    "roomReviveGeneratedDesign",
    null
  );
};


const getImageValue = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value.trim() || null;
  }

  if (typeof value === "object") {
    return (
      value.preview ||
      value.url ||
      value.imageUrl ||
      value.src ||
      null
    );
  }

  return null;
};


/* =========================================
   DESIGN IMAGE

   ONLY actual AI/backend generated images
   are allowed here.

   NOT allowed:

   - uploaded room image
   - saved upload reference
   - room fallback image
========================================= */

const getDesignImage = (design) => {
  if (!design) {
    return null;
  }


  /* =======================================
     1. GEMINI / BACKEND GENERATED IMAGE
  ======================================= */

  const generatedImage =
    getImageValue(
      design.generatedImage
    );

  if (generatedImage) {
    return generatedImage;
  }


  /* =======================================
     2. RESULT IMAGE
  ======================================= */

  const resultImage =
    getImageValue(
      design.resultImage
    );

  if (resultImage) {
    return resultImage;
  }


  /* =======================================
     3. DESIGN IMAGE
  ======================================= */

  const designImage =
    getImageValue(
      design.designImage
    );

  if (designImage) {
    return designImage;
  }


  /* =======================================
     4. GENERATED IMAGE URL
  ======================================= */

  const imageUrl =
    getImageValue(
      design.imageUrl
    );

  if (imageUrl) {
    return imageUrl;
  }


  /* =======================================
     5. DIRECT IMAGE

     Kept for future backend response
     compatibility.
  ======================================= */

  const directImage =
    getImageValue(
      design.image
    );

  if (directImage) {
    return directImage;
  }


  /* =======================================
     NO AI IMAGE YET
  ======================================= */

  return null;
};


/* =========================================
   FORMAT VALUE
========================================= */

const formatValue = (value) => {
  if (!value) {
    return "Not specified";
  }

  const text = String(value);

  return text
    .replace(/-/g, " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase()
    );
};


/* =========================================
   COMPONENT
========================================= */

const DesignDetails = () => {

  const navigate =
    useNavigate();


  const [imageError, setImageError] =
    useState(false);


  /* =========================================
     LOAD SOURCE
  ========================================= */

  const detailsSource =
    localStorage.getItem(
      "roomReviveDesignDetailsSource"
    );


  const currentDesign =
    useMemo(() => {

      if (
        detailsSource === "saved"
      ) {
        return getSavedDesignDetails();
      }


      if (
        detailsSource === "results"
      ) {
        return getGeneratedDesign();
      }


      return (
        getSavedDesignDetails() ||
        getGeneratedDesign()
      );

    }, [detailsSource]);


  /* =========================================
     ROOM
  ========================================= */

  const selectedRoom =
    currentDesign?.room ||
    getStoredJSON(
      "roomReviveSelectedRoom",
      null
    );


  /* =========================================
     PREFERENCES
  ========================================= */

  const preferences =
    useMemo(
      () =>
        currentDesign?.preferences ||
        {},
      [currentDesign]
    );


  /* =========================================
     ROOM NAME
  ========================================= */

  const roomName =
    currentDesign?.roomName ||
    selectedRoom?.name ||
    "Your Room";


  /* =========================================
     IMAGE
  ========================================= */

  const resolvedImage =
    useMemo(
      () =>
        getDesignImage(
          currentDesign
        ),
      [currentDesign]
    );


  /*
   * IMPORTANT:
   *
   * Do NOT replace a broken AI image
   * with the uploaded room image or
   * room fallback image.
   */

  const generatedImage =
    imageError
      ? null
      : resolvedImage;


  /* =========================================
     DESIGN VALUES

     These come from actual user preferences
     or actual backend response.

     No fake defaults.
  ========================================= */

  const styleName =
    preferences.style ||
    currentDesign?.style ||
    "";


  const paletteName =
    preferences.palette ||
    preferences.colorPalette ||
    currentDesign?.palette ||
    "";


  const lightingName =
    preferences.lighting ||
    currentDesign?.lighting ||
    "";


  const furnitureName =
    preferences.furniture ||
    currentDesign?.furniture ||
    "";


  /* =========================================
     DESIGN SUMMARY

     Only show real AI/backend summary
     or actual user notes.

     No fake generated sentence.
  ========================================= */

  const designNotes =
    currentDesign?.summary ||
    currentDesign?.description ||
    preferences.notes ||
    "";


  /* =========================================
     AI INSIGHT

     Only real backend/Gemini insight.
  ========================================= */

  const aiInsight =
    currentDesign?.aiInsight ||
    "";


  /* =========================================
     DATE
  ========================================= */

  const designDate =
    currentDesign?.generatedAt ||
    currentDesign?.createdAt ||
    currentDesign?.savedAt ||
    null;


  const formattedDate =
    designDate
      ? new Date(
          designDate
        ).toLocaleDateString(
          "en-PK",
          {
            day: "numeric",
            month: "long",
            year: "numeric",
          }
        )
      : "Recently created";


  /* =========================================
     BACK
  ========================================= */

  const handleBack = () => {

    if (
      detailsSource === "saved"
    ) {

      navigate(
        "/saved-designs"
      );

      return;
    }


    navigate(
      "/design-results"
    );
  };


  /* =========================================
     DOWNLOAD
  ========================================= */

  const handleDownload =
    async () => {

      if (!generatedImage) {
        return;
      }


      try {

        const response =
          await fetch(
            generatedImage
          );


        const blob =
          await response.blob();


        const url =
          URL.createObjectURL(
            blob
          );


        const link =
          document.createElement(
            "a"
          );


        link.href = url;


        link.download =
          `${roomName
            .toLowerCase()
            .replace(/\s+/g, "-")
          }-design.jpg`;


        document.body.appendChild(
          link
        );


        link.click();


        document.body.removeChild(
          link
        );


        URL.revokeObjectURL(
          url
        );

      } catch {

        const link =
          document.createElement(
            "a"
          );


        link.href =
          generatedImage;


        link.download =
          `${roomName
            .toLowerCase()
            .replace(/\s+/g, "-")
          }-design`;


        link.target = "_blank";


        document.body.appendChild(
          link
        );


        link.click();


        document.body.removeChild(
          link
        );
      }
    };


  /* =========================================
     EMPTY STATE
  ========================================= */

  if (!currentDesign) {

    return (

      <div className="design-details-page">

        <Sidebar />


        <main className="design-details-main">

          <div className="design-details-empty">

            <div className="design-details-empty-icon">

              <ImageIcon size={32} />

            </div>


            <span>
              DESIGN DETAILS
            </span>


            <h1>
              Design Not Found
            </h1>


            <p>
              We could not find the design
              details you are looking for.
            </p>


            <button
              type="button"
              onClick={() =>
                navigate(
                  "/design-results"
                )
              }
            >

              <ArrowLeft size={18} />

              Back to Design Results

            </button>

          </div>

        </main>

      </div>

    );
  }


  /* =========================================
     MAIN UI
  ========================================= */

  return (

    <div className="design-details-page">

      <Sidebar />


      <main className="design-details-main">

        <div className="design-details-container">


          {/* =================================
              HEADER
          ================================= */}

          <header className="design-details-header">

            <button
              type="button"
              className="design-details-back"
              onClick={handleBack}
            >

              <ArrowLeft size={18} />

              <span>

                {detailsSource === "saved"
                  ? "Back to Saved"
                  : "Back to Results"}

              </span>

            </button>


            <div className="design-details-title">

              <span className="design-details-eyebrow">

                AI INTERIOR DESIGN

              </span>


              <h1>
                {roomName} Design Details
              </h1>


              <p>
                A complete breakdown of your
                personalized interior design,
                preferences, and design details.
              </p>

            </div>


            {/* HEADER DOWNLOAD */}

            <button
              type="button"
              className="design-details-download"
              onClick={handleDownload}
              disabled={!generatedImage}
            >

              <Download size={17} />

              <span>
                Download
              </span>

            </button>

          </header>


          {/* =================================
              IMAGE
          ================================= */}

          <section className="design-details-image-section">

            <div className="design-details-image-card">

              {generatedImage ? (

                <img
                  src={generatedImage}
                  alt={`${roomName} interior design`}
                  onError={() =>
                    setImageError(true)
                  }
                />

              ) : (

                <div className="design-details-no-image">

                  <ImageIcon size={42} />

                  <span>
                    AI Design Coming Soon
                  </span>

                </div>

              )}


              <div className="design-details-image-overlay" />


              <div className="design-details-ai-label">

                <WandSparkles size={16} />

                <span>
                  AI Designed
                </span>

              </div>


              <div className="design-details-room-label">

                <span>
                  ROOM
                </span>


                <strong>
                  {roomName}
                </strong>

              </div>

            </div>

          </section>


          {/* =================================
              OVERVIEW
          ================================= */}

          <section className="design-details-overview">

            <div className="design-details-section-heading">

              <div>

                <span>
                  DESIGN OVERVIEW
                </span>


                <h2>
                  Your Design Choices
                </h2>

              </div>


              <span className="design-details-created">

                Created {formattedDate}

              </span>

            </div>


            <div className="design-details-info-grid">


              {/* STYLE */}

              <div className="design-details-info-card">

                <div className="design-details-info-icon">

                  <Sparkles size={20} />

                </div>


                <div>

                  <span>
                    Style
                  </span>


                  <strong>
                    {formatValue(
                      styleName
                    )}
                  </strong>

                </div>

              </div>


              {/* PALETTE */}

              <div className="design-details-info-card">

                <div className="design-details-info-icon">

                  <Palette size={20} />

                </div>


                <div>

                  <span>
                    Color Palette
                  </span>


                  <strong>
                    {formatValue(
                      paletteName
                    )}
                  </strong>

                </div>

              </div>


              {/* LIGHTING */}

              <div className="design-details-info-card">

                <div className="design-details-info-icon">

                  <Sparkles size={20} />

                </div>


                <div>

                  <span>
                    Lighting
                  </span>


                  <strong>
                    {formatValue(
                      lightingName
                    )}
                  </strong>

                </div>

              </div>


              {/* FURNITURE */}

              <div className="design-details-info-card">

                <div className="design-details-info-icon">

                  <Sofa size={20} />

                </div>


                <div>

                  <span>
                    Furniture
                  </span>


                  <strong>
                    {formatValue(
                      furnitureName
                    )}
                  </strong>

                </div>

              </div>

            </div>

          </section>


          {/* =================================
              NOTES / SUMMARY
          ================================= */}

          {designNotes && (

            <section className="design-details-notes">

              <div className="design-details-notes-heading">

                <WandSparkles size={18} />

                <span>
                  DESIGN SUMMARY
                </span>

              </div>


              <p>
                {designNotes}
              </p>

            </section>

          )}


          {/* =================================
              AI SECTION

              ONLY SHOW REAL AI INSIGHT.
          ================================= */}

          {aiInsight && (

            <section className="design-details-ai-section">

              <div className="design-details-ai-content">

                <div className="design-details-ai-icon">

                  <Sparkles size={20} />

                </div>


                <div>

                  <span>
                    AI DESIGN INSIGHT
                  </span>


                  <h2>
                    Personalized AI Recommendation
                  </h2>


                  <p>
                    {aiInsight}
                  </p>

                </div>

              </div>

            </section>

          )}

        </div>

      </main>

    </div>

  );
};


/* =========================================
   EXPORT
========================================= */

export default DesignDetails;
