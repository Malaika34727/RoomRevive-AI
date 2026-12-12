
import { useEffect, useState } from "react";

import {
  Check,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./GeneratingDesign.css";


/* =========================================
   INTERNAL GENERATION STEPS

   These are separate from the overall
   Create Design flow.

   Overall flow:
   STEP 01 OF 03
   STEP 02 OF 03
   STEP 03 OF 03
========================================= */

const generationSteps = [
  {
    id: 1,
    title: "Analyzing your room",
    description:
      "Understanding your space, layout and existing elements.",
  },
  {
    id: 2,
    title: "Creating your design",
    description:
      "Building a personalized interior concept for your room.",
  },
  {
    id: 3,
    title: "Finalizing your design",
    description:
      "Adding the finishing details to your new space.",
  },
];


/* =========================================
   GET SELECTED ROOM
========================================= */

function getSelectedRoom() {
  try {
    const savedRoom = localStorage.getItem(
      "roomReviveSelectedRoom"
    );

    return savedRoom
      ? JSON.parse(savedRoom)
      : null;
  } catch {
    return null;
  }
}


/* =========================================
   GET ROOM KEY
========================================= */

function getRoomKey(room) {
  if (!room) {
    return null;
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

  return null;
}


/* =========================================
   PARSE LOCAL STORAGE JSON
========================================= */

function getStoredJSON(key, fallback = null) {
  try {
    const stored = localStorage.getItem(key);

    if (!stored) {
      return fallback;
    }

    return JSON.parse(stored);
  } catch {
    return fallback;
  }
}


/* =========================================
   GET IMAGE VALUE

   Only used for the user's uploaded image.

   No room fallback image is used.
========================================= */

function getImageValue(value) {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();

    return trimmedValue || null;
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
}


/* =========================================
   GET CURRENT ROOM UPLOAD

   IMPORTANT:

   We intentionally ONLY use the current
   room-specific storage key.

   We DO NOT use:

   roomReviveUploadedImage

   because that can belong to another room.
========================================= */

function getSavedRoomImage(room) {
  const roomKey = getRoomKey(room);

  if (!roomKey) {
    return null;
  }

  const roomSpecificKey =
    `roomReviveUploadedImage_${roomKey}`;

  const roomSpecificImage =
    getStoredJSON(
      roomSpecificKey,
      null
    );

  if (!roomSpecificImage) {
    return null;
  }

  return {
    ...roomSpecificImage,

    roomKey,

    storageKey: roomSpecificKey,
  };
}


/* =========================================
   GET DESIGN PREFERENCES

   These are the actual preferences selected
   by the user in Create Design.

   They are NOT generated/fake data.
========================================= */

function getDesignPreferences() {
  try {
    const savedPreferences =
      localStorage.getItem(
        "roomReviveDesignPreferences"
      );

    return savedPreferences
      ? JSON.parse(savedPreferences)
      : {};
  } catch {
    return {};
  }
}


/* =========================================
   GENERATING DESIGN
========================================= */

function GeneratingDesign() {
  const navigate = useNavigate();

  const [progress, setProgress] = useState(0);

  const [currentStep, setCurrentStep] =
    useState(1);

  const [selectedRoom] =
    useState(getSelectedRoom);

  const [savedImage] =
    useState(() =>
      getSavedRoomImage(
        getSelectedRoom()
      )
    );

  const [preferences] =
    useState(getDesignPreferences);


  /* =========================================
     GENERATION PROGRESS

     This UI remains functional for now.

     Later this progress can be connected
     to the real backend generation state.
  ========================================= */

  useEffect(() => {
    const progressTimer = setInterval(() => {
      setProgress((previousProgress) => {
        const nextProgress =
          previousProgress + 1;

        if (nextProgress < 34) {
          setCurrentStep(1);
        } else if (nextProgress < 67) {
          setCurrentStep(2);
        } else {
          setCurrentStep(3);
        }

        if (nextProgress >= 100) {
          clearInterval(progressTimer);

          return 100;
        }

        return nextProgress;
      });
    }, 100);

    return () => {
      clearInterval(progressTimer);
    };
  }, []);


  /* =========================================
     SAVE GENERATION CONTEXT

     IMPORTANT:

     We only save the user's actual
     Create Design data and image reference.

     We DO NOT create fake AI-generated
     content here.

     Gemini/backend will later provide:

     - generated image
     - title
     - description
     - furniture
     - colors
     - pricing
     - AI insight
     - etc.
  ========================================= */

  useEffect(() => {
    if (progress < 100) {
      return;
    }

    const roomKey =
      getRoomKey(selectedRoom);


    /* =====================================
       CURRENT ROOM IMAGE KEY
    ===================================== */

    const currentRoomImageKey =
      roomKey
        ? `roomReviveUploadedImage_${roomKey}`
        : null;


    /* =====================================
       CHECK CURRENT ROOM IMAGE
    ===================================== */

    const hasCurrentRoomImage =
      currentRoomImageKey
        ? Boolean(
            localStorage.getItem(
              currentRoomImageKey
            )
          )
        : false;


    const uploadedImageKey =
      hasCurrentRoomImage
        ? currentRoomImageKey
        : null;


    /* =====================================
       GENERATION CONTEXT

       This is NOT a fake generated result.

       It contains only information that
       actually came from the user.
    ===================================== */

    const generationContext = {
      id:
        `generation-${Date.now()}`,

      createdAt:
        new Date().toISOString(),

      room: selectedRoom,

      roomName:
        selectedRoom?.name ||
        savedImage?.roomName ||
        null,

      image: savedImage
        ? {
            roomKey,

            roomName:
              savedImage.roomName ||
              selectedRoom?.name ||
              "",

            name:
              savedImage.name || "",

            type:
              savedImage.type || "",

            size:
              savedImage.size || 0,
          }
        : null,

      savedImageKey:
        uploadedImageKey,

      uploadedImageKey:
        uploadedImageKey,

      imageReferenceKey:
        uploadedImageKey,

      imageReference:
        uploadedImageKey
          ? "uploaded-room-image"
          : null,

      preferences: {
        ...preferences,
      },

      /* ===================================
         NO FAKE GENERATED RESULT
      =================================== */

      generatedImage: null,

      title: null,

      description: null,

      summary: null,

      colors: null,

      furniture: null,

      estimatedCost: null,

      aiInsight: null,
    };


    /* =========================================
       SAVE GENERATION CONTEXT
    ========================================= */

    try {
      localStorage.setItem(
        "roomReviveGeneratedDesign",
        JSON.stringify(
          generationContext
        )
      );


      window.dispatchEvent(
        new CustomEvent(
          "roomReviveGeneratedDesignUpdated"
        )
      );

    } catch (error) {

      if (
        error?.name ===
        "QuotaExceededError"
      ) {

        try {

          /*
            Remove ONLY old generation
            context.

            NEVER remove the user's uploaded
            room image.
          */

          localStorage.removeItem(
            "roomReviveGeneratedDesign"
          );

          localStorage.setItem(
            "roomReviveGeneratedDesign",
            JSON.stringify(
              generationContext
            )
          );

          window.dispatchEvent(
            new CustomEvent(
              "roomReviveGeneratedDesignUpdated"
            )
          );

        } catch (retryError) {

          console.error(
            "Unable to save generation context.",
            retryError
          );
        }

      } else {

        console.error(
          "Unable to save generation context.",
          error
        );
      }
    }


    /* =========================================
       NAVIGATE TO RESULTS
    ========================================= */

    const navigationTimer =
      setTimeout(() => {
        navigate("/design-results");
      }, 900);


    return () => {
      clearTimeout(
        navigationTimer
      );
    };

  }, [
    progress,
    navigate,
    selectedRoom,
    savedImage,
    preferences,
  ]);


  /* =========================================
     DISPLAY VALUES

     These values come from the user's
     Create Design selections.
  ========================================= */

  const roomName =
    selectedRoom?.name ||
    "Your Room";


  const styleName =
    preferences?.style
      ? preferences.style
          .charAt(0)
          .toUpperCase() +
        preferences.style.slice(1)
      : "Not selected";


  const paletteValue =
    preferences?.palette ||
    preferences?.colorPalette ||
    null;


  const paletteName =
    paletteValue
      ? paletteValue
          .replace("-", " ")
          .replace(
            /\b\w/g,
            (letter) =>
              letter.toUpperCase()
          )
      : "Not selected";


  const activeStep =
    generationSteps[
      currentStep - 1
    ];


  /* =========================================
     PREVIEW IMAGE

     ONLY the user's uploaded image.

     No room dummy/fallback image.
  ========================================= */

  const previewImage =
    getImageValue(savedImage);


  /* =========================================
     EMPTY STATE
  ========================================= */

  if (!selectedRoom) {
    return (
      <div className="generating-design-page">

        <Sidebar />

        <main className="generating-design-main">

          <div className="generating-design-empty">

            <div className="generating-design-empty-icon">
              <ImageIcon size={28} />
            </div>

            <span>
              NO ROOM SELECTED
            </span>

            <h1>
              Let's choose a room first.
            </h1>

            <p>
              Select a room and upload your photo
              before generating a design.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/room-selection"
                )
              }
            >
              Choose a Room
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
    <div className="generating-design-page">

      <Sidebar />


      <main className="generating-design-main">

        <div className="generating-design-container">


          {/* ===================================
              ROOM PREVIEW
          =================================== */}

          <section className="generating-design-preview">

            <div className="generating-design-preview-image">

              {previewImage ? (
                <img
                  src={previewImage}
                  alt={`${roomName} preview`}
                />
              ) : (

                <div className="generating-design-no-image">

                  <ImageIcon size={34} />

                  <span>
                    Room preview
                  </span>

                </div>

              )}


              <div className="generating-design-preview-overlay" />


              <div className="generating-design-ai-badge">

                <Sparkles size={14} />

                <span>
                  AI DESIGNING
                </span>

              </div>


              <div className="generating-design-room-label">

                <span>
                  YOUR ROOM
                </span>

                <strong>
                  {roomName}
                </strong>

              </div>

            </div>

          </section>


          {/* ===================================
              GENERATION PANEL
          =================================== */}

          <section className="generating-design-panel">


            {/* =================================
                OVERALL CREATE DESIGN STEP

                STATIC:
                STEP 03 OF 03
            ================================= */}

            <div className="generating-design-top-step">

              <span>
                STEP
              </span>

              <strong>
                03
              </strong>

              <span>
                OF 03
              </span>

            </div>


            {/* =================================
                ICON
            ================================= */}

            <div className="generating-design-icon">

              <Sparkles size={27} />

            </div>


            {/* =================================
                INTERNAL GENERATION LABEL
            ================================= */}

            <span className="generating-design-step-label">

              GENERATING YOUR DESIGN

            </span>


            {/* =================================
                ACTIVE STAGE
            ================================= */}

            <h1>
              {activeStep?.title}
            </h1>


            <p className="generating-design-description">

              {activeStep?.description}

            </p>


            {/* =================================
                PROGRESS
            ================================= */}

            <div className="generating-design-progress-section">

              <div className="generating-design-progress-header">

                <span>
                  GENERATING
                </span>

                <strong>
                  {progress}%
                </strong>

              </div>


              <div className="generating-design-progress-track">

                <div
                  className="generating-design-progress-bar"
                  style={{
                    width: `${progress}%`,
                  }}
                />

              </div>

            </div>


            {/* =================================
                INTERNAL STEPS
            ================================= */}

            <div className="generating-design-steps">

              {generationSteps.map(
                (step) => {

                  const isCompleted =
                    currentStep >
                      step.id ||
                    progress === 100;


                  const isActive =
                    currentStep ===
                      step.id &&
                    progress < 100;


                  return (
                    <div
                      key={step.id}
                      className={`generating-design-step ${
                        isActive
                          ? "active"
                          : ""
                      } ${
                        isCompleted
                          ? "completed"
                          : ""
                      }`}
                    >

                      <div className="generating-design-step-number">

                        {isCompleted ? (
                          <Check
                            size={13}
                          />
                        ) : (
                          step.id
                        )}

                      </div>


                      <span>
                        {step.title}
                      </span>

                    </div>
                  );
                }
              )}

            </div>


            {/* =================================
                PREFERENCES
            ================================= */}

            <div className="generating-design-preferences">

              <div>

                <span>
                  DESIGN STYLE
                </span>

                <strong>
                  {styleName}
                </strong>

              </div>


              <div>

                <span>
                  COLOR PALETTE
                </span>

                <strong>
                  {paletteName}
                </strong>

              </div>

            </div>


            {/* =================================
                COMPLETE
            ================================= */}

            {progress === 100 && (

              <div className="generating-design-complete">

                <Check size={15} />

                <span>
                  Your design is ready.
                </span>

              </div>

            )}

          </section>

        </div>

      </main>

    </div>
  );
}


export default GeneratingDesign;
