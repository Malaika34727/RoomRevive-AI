import { useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Download,
  Image as ImageIcon,
  Palette,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./DesignResults.css";


// =========================================
// HELPERS
// =========================================

const getStoredJSON = (key, fallback = null) => {
  try {
    const stored = localStorage.getItem(key);

    if (!stored) {
      return fallback;
    }

    return JSON.parse(stored);
  } catch {
    return fallback;
  }
};


// =========================================
// FORMAT DATE
// =========================================

const formatDate = (dateValue) => {
  if (!dateValue) {
    return "";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};


// =========================================
// CAPITALIZE
// =========================================

const capitalize = (value) => {
  if (!value) {
    return "Not specified";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
};


// =========================================
// GET ROOM KEY
// =========================================

const getRoomKey = (room) => {
  if (!room) {
    return "";
  }

  if (room.id) {
    return room.id;
  }

  if (room.name) {
    return room.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-");
  }

  return "";
};


// =========================================
// GET IMAGE VALUE
//
// Supports:
//
// "https://..."
// { preview: "..." }
// { imageUrl: "..." }
// { url: "..." }
// { src: "..." }
// =========================================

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
      value.imageUrl ||
      value.url ||
      value.src ||
      null
    );
  }

  return null;
};


// =========================================
// GET DESIGN IMAGE
//
// IMPORTANT:
//
// Design Results MUST ONLY show an actual
// AI/backend generated image.
//
// Allowed:
//
// 1. generatedImage
// 2. resultImage
// 3. designImage
// 4. imageUrl
// 5. image
//
// NOT allowed:
//
// - uploaded room image
// - room fallback image
// - savedImageKey
//
// Until Gemini/backend provides an image,
// the UI placeholder will be displayed.
// =========================================

const getDesignImage = (generatedDesign) => {

  // =======================================
  // GEMINI / BACKEND GENERATED IMAGE
  // =======================================

  const generatedImage =
    getImageValue(
      generatedDesign?.generatedImage
    );

  if (generatedImage) {
    return generatedImage;
  }


  // =======================================
  // RESULT IMAGE
  // =======================================

  const resultImage =
    getImageValue(
      generatedDesign?.resultImage
    );

  if (resultImage) {
    return resultImage;
  }


  // =======================================
  // DESIGN IMAGE
  // =======================================

  const designImage =
    getImageValue(
      generatedDesign?.designImage
    );

  if (designImage) {
    return designImage;
  }


  // =======================================
  // IMAGE URL
  //
  // Future backend/Gemini image URL.
  // =======================================

  const imageUrl =
    getImageValue(
      generatedDesign?.imageUrl
    );

  if (imageUrl) {
    return imageUrl;
  }


  // =======================================
  // IMAGE OBJECT
  //
  // Future backend response can also use:
  //
  // image: {
  //   url: "..."
  // }
  // =======================================

  const imageObject =
    getImageValue(
      generatedDesign?.image
    );

  if (imageObject) {
    return imageObject;
  }


  // =======================================
  // NO AI IMAGE YET
  //
  // Do NOT use uploaded room image here.
  // =======================================

  return null;
};


// =========================================
// CHECK SAVED
// =========================================

const checkIfSaved = (design) => {
  if (!design) {
    return false;
  }

  const savedDesigns =
    getStoredJSON(
      "roomReviveSavedDesigns",
      []
    );

  if (!Array.isArray(savedDesigns)) {
    return false;
  }

  return savedDesigns.some((saved) => {

    if (
      design.generatedAt &&
      saved.generatedAt &&
      design.generatedAt ===
        saved.generatedAt
    ) {
      return true;
    }

    if (
      design.createdAt &&
      saved.createdAt &&
      design.createdAt ===
        saved.createdAt
    ) {
      return true;
    }

    return false;
  });
};


// =========================================
// CLEAN SAVED DESIGN
//
// IMPORTANT:
//
// Large base64 image data is NEVER copied
// into roomReviveSavedDesigns.
// =========================================

const makeLightweightSavedDesign = (
  design
) => {

  if (!design) {
    return null;
  }

  const room =
    design.room ||
    design.selectedRoom ||
    null;


  const roomKey =
    getRoomKey(room);


  let savedImageKey =
    design.savedImageKey ||
    null;


  // =======================================
  // CREATE IMAGE REFERENCE IF NEEDED
  // =======================================

  if (
    !savedImageKey &&
    roomKey
  ) {

    const possibleKey =
      `roomReviveUploadedImage_${roomKey}`;


    if (
      localStorage.getItem(
        possibleKey
      )
    ) {
      savedImageKey =
        possibleKey;
    }
  }


  // =======================================
  // ONLY KEEP REAL URL
  // =======================================

  const imageUrl =
    typeof design.imageUrl === "string" &&
    !design.imageUrl.startsWith("data:")
      ? design.imageUrl
      : null;


  return {

    id:
      design.id ||
      crypto.randomUUID(),


    savedAt:
      design.savedAt ||
      new Date().toISOString(),


    createdAt:
      design.createdAt ||
      design.generatedAt ||
      null,


    generatedAt:
      design.generatedAt ||
      null,


    room,


    roomName:
      design.roomName ||
      room?.name ||
      "",


    imageReference:
      design.imageReference ||
      (
        savedImageKey
          ? "uploaded-room-image"
          : imageUrl
            ? "generated-image"
            : null
      ),


    imageType:
      savedImageKey
        ? "reference"
        : imageUrl
          ? "url"
          : null,


    savedImageKey,


    imageUrl,


    preferences:
      design.preferences ||
      {},


    style:
      design.style ||
      design.preferences?.style ||
      "",


    palette:
      design.palette ||
      design.preferences?.palette ||
      "",


    lighting:
      design.lighting ||
      design.preferences?.lighting ||
      "",


    furniture:
      design.furniture ||
      design.preferences?.furniture ||
      "",


    // =====================================
    // REAL AI DATA ONLY
    // =====================================

    title:
      design.title ||
      "",


    description:
      design.description ||
      "",


    summary:
      design.summary ||
      "",


    colors:
      design.colors ||
      null,


    pricing:
      design.pricing ||
      null,


    aiInsight:
      design.aiInsight ||
      null,
  };
};


// =========================================
// GET REFERENCED IMAGE KEYS
//
// Used before Create Another.
//
// Prevents deleting an image which is
// still being used by a saved design.
// =========================================

const getReferencedImageKeys = () => {

  const savedDesigns =
    getStoredJSON(
      "roomReviveSavedDesigns",
      []
    );


  if (!Array.isArray(savedDesigns)) {
    return [];
  }


  return savedDesigns
    .map(
      (design) =>
        design?.savedImageKey
    )
    .filter(
      (key) =>
        typeof key === "string" &&
        key.length > 0
    );
};


// =========================================
// COMPONENT
// =========================================

function DesignResults() {

  const navigate =
    useNavigate();


  // =========================================
  // DESIGN DATA
  // =========================================

  const [generatedDesign] =
    useState(() =>
      getStoredJSON(
        "roomReviveGeneratedDesign",
        null
      )
    );


  const [selectedRoom] =
    useState(() =>
      getStoredJSON(
        "roomReviveSelectedRoom",
        null
      )
    );


  const [preferences] =
    useState(() =>
      getStoredJSON(
        "roomReviveDesignPreferences",
        {}
      )
    );


  const [isSaved, setIsSaved] =
    useState(() =>
      checkIfSaved(
        getStoredJSON(
          "roomReviveGeneratedDesign",
          null
        )
      )
    );


  const [toast, setToast] =
    useState(null);


  // =========================================
  // DESIGN
  // =========================================

  const design =
    generatedDesign || null;


  const room =
    design?.room ||
    selectedRoom;


  // =========================================
  // IMPORTANT
  //
  // This now returns ONLY an AI/backend
  // generated image.
  //
  // Uploaded room image is NOT used.
  // =========================================

  const image =
    getDesignImage(
      generatedDesign
    );


  const designTimestamp =
    design?.generatedAt ||
    design?.createdAt ||
    null;


  const roomName =
    design?.roomName ||
    room?.name ||
    "Your Room";


  const style =
    design?.style ||
    preferences?.style ||
    "";


  const palette =
    design?.palette ||
    preferences?.palette ||
    "";


  const lighting =
    design?.lighting ||
    preferences?.lighting ||
    "";


  const furniture =
    design?.furniture ||
    preferences?.furniture ||
    "";


  const notes =
    preferences?.notes ||
    "";


  // =========================================
  // AI RESULT DATA
  //
  // Empty until backend/Gemini provides them.
  // =========================================

  const aiTitle =
    design?.title ||
    "";


  const aiDescription =
    design?.description ||
    "";


  const aiSummary =
    design?.summary ||
    "";


  const pricing =
    design?.pricing ||
    null;


  // =========================================
  // TOAST
  // =========================================

  const showToast = (
    message,
    type = "success"
  ) => {

    setToast({
      message,
      type,
    });


    window.setTimeout(() => {
      setToast(null);
    }, 2600);
  };


  // =========================================
  // BACK TO PREFERENCES
  // =========================================

  const handleBackToPreferences = () => {

    navigate(
      "/design-preferences"
    );
  };


  // =========================================
  // SAVE DESIGN
  // =========================================

  const handleSaveDesign = () => {

    try {

      const existingDesigns =
        getStoredJSON(
          "roomReviveSavedDesigns",
          []
        );


      const safeExistingDesigns =
        Array.isArray(existingDesigns)
          ? existingDesigns
              .map(
                makeLightweightSavedDesign
              )
              .filter(Boolean)
          : [];


      const roomKey =
        getRoomKey(room);


      const possibleUploadKey =
        roomKey
          ? `roomReviveUploadedImage_${roomKey}`
          : null;


      const uploadedImageExists =
        possibleUploadKey &&
        localStorage.getItem(
          possibleUploadKey
        );


      const uploadedImageKey =
        uploadedImageExists
          ? possibleUploadKey
          : null;


      // =====================================
      // DETERMINE REAL IMAGE TYPE
      // =====================================

      const isDataUrl =
        typeof image === "string" &&
        image.startsWith("data:");


      const isExternalImage =
        typeof image === "string" &&
        image.trim() !== "" &&
        !isDataUrl;


      /*
        Uploaded room image is kept only as
        a reference for the saved design.

        A real generated image URL will be
        stored when Gemini/backend provides it.
      */

      const imageReference =
        uploadedImageKey
          ? "uploaded-room-image"
          : isExternalImage
            ? "generated-image"
            : null;


      // =====================================
      // NEW SAVED DESIGN
      // =====================================

      const newDesign = {

        id:
          crypto.randomUUID(),


        savedAt:
          new Date().toISOString(),


        createdAt:
          design?.createdAt ||
          designTimestamp ||
          new Date().toISOString(),


        generatedAt:
          design?.generatedAt ||
          designTimestamp ||
          null,


        room,


        roomName,


        imageReference,


        imageType:
          uploadedImageKey
            ? "reference"
            : isExternalImage
              ? "url"
              : null,


        savedImageKey:
          uploadedImageKey ||
          null,


        imageUrl:
          isExternalImage
            ? image
            : null,


        preferences: {
          ...preferences,
        },


        style,


        palette,


        lighting,


        furniture,


        // ===================================
        // REAL AI DATA
        // ===================================

        title:
          aiTitle,


        description:
          aiDescription,


        summary:
          aiSummary,


        colors:
          design?.colors ||
          null,


        pricing:
          pricing ||
          null,


        aiInsight:
          design?.aiInsight ||
          null,
      };


      // =====================================
      // REMOVE OLD VERSION OF SAME DESIGN
      // =====================================

      const updatedDesigns = [

        newDesign,

        ...safeExistingDesigns.filter(
          (saved) => {

            if (
              saved.generatedAt &&
              newDesign.generatedAt
            ) {

              return (
                saved.generatedAt !==
                newDesign.generatedAt
              );
            }

            return true;
          }
        ),

      ];


      // =====================================
      // SAVE
      // =====================================

      localStorage.setItem(
        "roomReviveSavedDesigns",
        JSON.stringify(
          updatedDesigns
        )
      );


      // =====================================
      // NOTIFY DASHBOARD
      // =====================================

      window.dispatchEvent(
        new Event(
          "roomReviveSavedDesignsUpdated"
        )
      );


      setIsSaved(true);


      showToast(
        "Design saved successfully."
      );

    } catch (error) {

      console.error(
        "Save Design Error:",
        error
      );


      showToast(
        "Unable to save design. Please try again.",
        "error"
      );
    }
  };


  // =========================================
  // DOWNLOAD
  // =========================================

  const handleDownload = () => {

    if (!image) {

      showToast(
        "No generated design image available to download.",
        "error"
      );

      return;
    }


    try {

      const link =
        document.createElement("a");


      link.href =
        image;


      link.download =
        `${roomName
          .toLowerCase()
          .replace(/\s+/g, "-")}-roomrevive.png`;


      document.body.appendChild(
        link
      );


      link.click();


      document.body.removeChild(
        link
      );


      showToast(
        "Design download started."
      );

    } catch (error) {

      console.error(
        "Download Error:",
        error
      );


      showToast(
        "Unable to download image.",
        "error"
      );
    }
  };


  // =========================================
  // CREATE ANOTHER
  //
  // IMPORTANT:
  //
  // Never delete an uploaded image which
  // belongs to a saved design.
  // =========================================

  const handleCreateAnother = () => {

    const referencedImageKeys =
      getReferencedImageKeys();


    // =====================================
    // CURRENT ROOM
    // =====================================

    const currentRoom =
      getStoredJSON(
        "roomReviveSelectedRoom",
        null
      );


    const currentRoomKey =
      getRoomKey(currentRoom);


    const currentUploadKey =
      currentRoomKey
        ? `roomReviveUploadedImage_${currentRoomKey}`
        : null;


    // =====================================
    // ONLY REMOVE CURRENT UPLOAD IF IT IS
    // NOT USED BY A SAVED DESIGN
    // =====================================

    if (
      currentUploadKey &&
      !referencedImageKeys.includes(
        currentUploadKey
      )
    ) {

      localStorage.removeItem(
        currentUploadKey
      );
    }


    // =====================================
    // REMOVE TEMPORARY FLOW DATA
    // =====================================

    localStorage.removeItem(
      "roomReviveSelectedRoom"
    );


    localStorage.removeItem(
      "roomReviveUploadedImage"
    );


    localStorage.removeItem(
      "roomReviveDesignPreferences"
    );


    localStorage.removeItem(
      "roomReviveGeneratedDesign"
    );


    localStorage.removeItem(
      "roomReviveDesignDetailsSource"
    );


    localStorage.removeItem(
      "roomReviveSavedDesignDetails"
    );


    navigate(
      "/room-selection"
    );
  };


  // =========================================
  // VIEW DETAILS
  // =========================================

  const handleViewDetails = () => {

    localStorage.setItem(
      "roomReviveDesignDetailsSource",
      "results"
    );


    localStorage.removeItem(
      "roomReviveSavedDesignDetails"
    );


    navigate(
      "/design-details"
    );
  };


  // =========================================
  // EMPTY STATE
  // =========================================

  if (!design) {

    return (

      <div className="design-results-page">

        <Sidebar />


        <main className="design-results-main">

          <div className="design-results-empty">

            <div className="design-results-empty-icon">

              <ImageIcon size={30} />

            </div>


            <h1>
              No Design Found
            </h1>


            <p>
              We could not find a generated
              design. Start a new room design
              to continue.
            </p>


            <button
              type="button"
              onClick={() =>
                navigate(
                  "/room-selection"
                )
              }
            >

              <ArrowRight size={15} />

              Create a Design

            </button>

          </div>

        </main>

      </div>

    );
  }


  // =========================================
  // MAIN
  // =========================================

  return (

    <div className="design-results-page">

      <Sidebar />


      <main className="design-results-main">


        {/* =====================================
            TOP BAR
        ===================================== */}

        <div className="design-results-topbar">

          <button
            type="button"
            className="design-results-back"
            onClick={
              handleBackToPreferences
            }
          >

            <ArrowLeft size={14} />

            Back to Preferences

          </button>


          {designTimestamp && (

            <div className="design-results-date">

              {formatDate(
                designTimestamp
              )}

            </div>

          )}

        </div>


        {/* =====================================
            HEADER
        ===================================== */}

        <header className="design-results-header">

          <div className="design-results-ai-label">

            <Sparkles size={12} />

            AI-GENERATED INTERIOR CONCEPT

          </div>


          <h1>
            Your Designed Room
          </h1>


          <p>
            Your selected room and preferences
            are ready for the AI design generation.
          </p>

        </header>


        {/* =====================================
            MAIN CARD
        ===================================== */}

        <section className="design-results-card">


          {/* ===================================
              LEFT SIDE
          =================================== */}

          <div>

            <div className="design-results-image-wrapper">

              <div className="design-results-image-badge">

                <WandSparkles size={12} />

                AI Design

              </div>


              {image ? (

                <img
                  src={image}
                  alt={`${roomName} design`}
                  className="design-results-image"

                  onError={(event) => {

                    event.currentTarget.style.display =
                      "none";

                  }}
                />

              ) : (

                <div
                  className="design-results-image"
                  style={{
                    display:
                      "flex",

                    alignItems:
                      "center",

                    justifyContent:
                      "center",

                    background:
                      "var(--cream-200)",

                    color:
                      "var(--text-medium)",

                    fontSize:
                      "13px",

                    textAlign:
                      "center",

                    padding:
                      "30px",

                    boxSizing:
                      "border-box",
                  }}
                >

                  <div>

                    <ImageIcon
                      size={34}
                      style={{
                        marginBottom:
                          "10px",
                      }}
                    />


                    <div>
                      AI-generated design
                      will appear here.
                    </div>

                  </div>

                </div>

              )}

            </div>

          </div>


          {/* ===================================
              RIGHT SIDE
          =================================== */}

          <div className="design-results-content">

            <div className="design-results-content-header">

              <span className="design-results-eyebrow">

                YOUR CONCEPT

              </span>


              <h2>
                {aiTitle || roomName}
              </h2>


              {designTimestamp && (

                <div className="design-results-created">

                  Created{" "}

                  {formatDate(
                    designTimestamp
                  )}

                </div>

              )}

            </div>


            <p className="design-results-summary">

              {aiSummary ||
                aiDescription ||
                "Your selected room and design preferences have been prepared for the AI generation process."}

            </p>


            {/* =================================
                TAGS
            ================================= */}

            <div className="design-results-tags">

              <div className="design-results-tag">

                <span>
                  STYLE
                </span>

                <strong>
                  {capitalize(style)}
                </strong>

              </div>


              <div className="design-results-tag">

                <span>
                  PALETTE
                </span>

                <strong>
                  {capitalize(palette)}
                </strong>

              </div>


              <div className="design-results-tag">

                <span>
                  LIGHTING
                </span>

                <strong>
                  {capitalize(lighting)}
                </strong>

              </div>


              <div className="design-results-tag">

                <span>
                  FURNITURE
                </span>

                <strong>
                  {capitalize(furniture)}
                </strong>

              </div>

            </div>


            {/* =================================
                NOTES
            ================================= */}

            {notes && (

              <div className="design-results-notes">

                <span className="design-results-notes-label">

                  YOUR NOTES

                </span>


                <p>
                  {notes}
                </p>

              </div>

            )}

          </div>

        </section>


        {/* =====================================
            ESTIMATED COST

            ONLY SHOW WHEN REAL AI/BACKEND
            PRICING EXISTS.
        ===================================== */}

        {pricing &&
          Array.isArray(pricing.items) &&
          pricing.items.length > 0 && (

            <section className="design-results-pricing">

              <div className="design-results-pricing-header">

                <div>

                  <span className="design-results-pricing-eyebrow">

                    ESTIMATED INTERIOR COST

                  </span>


                  <h2>
                    Pakistan Market Estimate
                  </h2>


                  <p>
                    Estimated pricing provided
                    by the design generation service.
                  </p>

                </div>


                <div className="design-results-pricing-total">

                  <span>
                    ESTIMATED TOTAL
                  </span>

                  <strong>
                    {pricing.total !== undefined
                      ? `Rs. ${Number(
                          pricing.total
                        ).toLocaleString("en-PK")}`
                      : "Not available"}
                  </strong>

                </div>

              </div>


              <div className="design-results-pricing-list">

                {pricing.items.map(
                  (item, index) => (

                    <div
                      className="design-results-pricing-item"
                      key={
                        item.name ||
                        `pricing-item-${index}`
                      }
                    >

                      <span>
                        {item.name}
                      </span>


                      <strong>
                        {item.amount !== undefined
                          ? `Rs. ${Number(
                              item.amount
                            ).toLocaleString("en-PK")}`
                          : "Not available"}
                      </strong>

                    </div>

                  )
                )}

              </div>


              {pricing.disclaimer && (

                <div className="design-results-pricing-footer">

                  <span>
                    {pricing.disclaimer}
                  </span>

                </div>

              )}

            </section>

          )}


        {/* =====================================
            ACTION BUTTONS
        ===================================== */}

        <div className="design-results-actions">

          <button
            type="button"
            className="design-results-primary-btn"
            onClick={
              handleSaveDesign
            }
          >

            {isSaved ? (
              <Check size={14} />
            ) : (
              <Bookmark size={14} />
            )}


            {isSaved
              ? "Saved"
              : "Save Design"}

          </button>


          <button
            type="button"
            className="design-results-secondary-btn"
            onClick={
              handleDownload
            }
          >

            <Download size={14} />

            Download

          </button>


          <button
            type="button"
            className="design-results-secondary-btn"
            onClick={
              handleCreateAnother
            }
          >

            <Palette size={14} />

            Create Another

          </button>

        </div>


        {/* =====================================
            NEXT STEP
        ===================================== */}

        <section className="design-results-next">

          <div className="design-results-next-content">

            <div className="design-results-next-icon">

              <WandSparkles size={20} />

            </div>


            <div>

              <h3>
                Explore Your Design
              </h3>


              <p>
                View the complete design details,
                preferences, and personalized
                recommendations for this room.
              </p>

            </div>

          </div>


          <button
            type="button"
            className="design-results-next-btn"
            onClick={
              handleViewDetails
            }
          >

            View Design Details

            <ArrowRight size={14} />

          </button>

        </section>

      </main>


      {/* =======================================
          TOAST
      ======================================= */}

      {toast && (

        <div
          style={{
            position:
              "fixed",

            right:
              "24px",

            bottom:
              "24px",

            zIndex:
              9999,

            minWidth:
              "260px",

            maxWidth:
              "360px",

            padding:
              "14px 18px",

            display:
              "flex",

            alignItems:
              "center",

            gap:
              "10px",

            borderRadius:
              "12px",

            border:
              toast.type === "error"
                ? "1px solid rgba(123, 29, 42, 0.25)"
                : "1px solid rgba(189, 148, 80, 0.35)",

            background:
              toast.type === "error"
                ? "#fff7f7"
                : "#fffdf9",

            color:
              toast.type === "error"
                ? "var(--burgundy-800)"
                : "var(--text-dark)",

            boxShadow:
              "0 15px 40px rgba(55, 18, 16, 0.15)",

            fontSize:
              "12px",

            fontWeight:
              700,
          }}
        >

          {toast.type === "error" ? (
            <ImageIcon size={16} />
          ) : (
            <Check size={16} />
          )}


          <span>
            {toast.message}
          </span>

        </div>

      )}

    </div>

  );
}


export default DesignResults;
