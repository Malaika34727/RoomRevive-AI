import { useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./UploadRoom.css";


/* =========================================
   GET SELECTED ROOM
========================================= */

function getSelectedRoom() {
  try {
    const savedRoom = localStorage.getItem(
      "roomReviveSelectedRoom"
    );

    if (!savedRoom) {
      return null;
    }

    return JSON.parse(savedRoom);
  } catch {
    return null;
  }
}


/* =========================================
   GET UNIQUE ROOM KEY
========================================= */

function getRoomKey(room) {
  if (!room) {
    return null;
  }

  return (
    room.id ||
    room.name?.toLowerCase().replace(/\s+/g, "-") ||
    null
  );
}


/* =========================================
   GET SAVED IMAGE FOR CURRENT ROOM
========================================= */

function getSavedImage(room) {
  try {
    if (!room) {
      return null;
    }

    const roomKey = getRoomKey(room);

    if (!roomKey) {
      return null;
    }

    const storageKey =
      `roomReviveUploadedImage_${roomKey}`;

    const savedImage =
      localStorage.getItem(storageKey);

    if (!savedImage) {
      return null;
    }

    const parsedImage =
      JSON.parse(savedImage);

    /* Make sure image belongs to this room */
    if (
      parsedImage?.roomKey &&
      parsedImage.roomKey !== roomKey
    ) {
      return null;
    }

    return parsedImage;
  } catch {
    return null;
  }
}


/* =========================================
   REMOVE OLD GLOBAL IMAGE
========================================= */

function removeOldGlobalImage() {
  localStorage.removeItem(
    "roomReviveUploadedImage"
  );
}


/* =========================================
   UPLOAD ROOM
========================================= */

function UploadRoom() {

  const navigate = useNavigate();

  const [selectedRoom] = useState(
    getSelectedRoom
  );

  const roomKey =
    getRoomKey(selectedRoom);

  const [selectedImage, setSelectedImage] =
    useState(null);

  const [imagePreview, setImagePreview] =
    useState(() => {

      /*
        Remove the old global image key.

        Previously all rooms were using:
        roomReviveUploadedImage

        That caused bedroom photo to appear
        when kitchen was selected.
      */

      removeOldGlobalImage();

      const savedImage =
        getSavedImage(selectedRoom);

      return savedImage?.preview || "";
    });


  /* =========================================
     SAVE IMAGE
  ========================================= */

  const saveImage = (file) => {

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      return;
    }

    if (!roomKey) {
      return;
    }

    setSelectedImage(file);

    const reader = new FileReader();

    reader.onload = () => {

      const previewUrl =
        reader.result;

      setImagePreview(
        previewUrl
      );

      const imageData = {
        roomKey,
        roomName:
          selectedRoom?.name || "",

        name:
          file.name,

        type:
          file.type,

        size:
          file.size,

        preview:
          previewUrl,
      };


      /*
        Save image specifically
        for the selected room.
      */

      localStorage.setItem(
        `roomReviveUploadedImage_${roomKey}`,
        JSON.stringify(imageData)
      );

      /*
        Make sure old global image
        can never interfere.
      */

      removeOldGlobalImage();
    };

    reader.readAsDataURL(file);
  };


  /* =========================================
     IMAGE CHANGE
  ========================================= */

  const handleImageChange = (event) => {

    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    saveImage(file);

    event.target.value = "";
  };


  /* =========================================
     DRAG & DROP
  ========================================= */

  const handleDragOver = (event) => {
    event.preventDefault();
  };


  const handleDrop = (event) => {

    event.preventDefault();

    const file =
      event.dataTransfer.files?.[0];

    if (!file) {
      return;
    }

    saveImage(file);
  };


  /* =========================================
     REMOVE IMAGE
  ========================================= */

  const handleRemoveImage = () => {

    setSelectedImage(null);

    setImagePreview("");

    if (roomKey) {

      localStorage.removeItem(
        `roomReviveUploadedImage_${roomKey}`
      );
    }

    removeOldGlobalImage();
  };


  /* =========================================
     CONTINUE
  ========================================= */

  const handleContinue = () => {

    const savedImage =
      getSavedImage(selectedRoom);

    if (
      !imagePreview &&
      !savedImage?.preview
    ) {
      return;
    }

    navigate(
      "/design-preferences"
    );
  };


  /* =========================================
     BACK
  ========================================= */

  const handleBack = () => {
    navigate("/room-selection");
  };


  /* =========================================
     NO ROOM
  ========================================= */

  if (!selectedRoom) {

    return (
      <div className="upload-room-page">

        <Sidebar />

        <main className="upload-room-main">

          <div className="upload-room-container">

            <div className="upload-room-no-room">

              <div className="upload-room-icon">
                <ImagePlus size={26} />
              </div>

              <h2>
                No room selected
              </h2>

              <p>
                Please select a room before
                uploading your photo.
              </p>

              <button
                type="button"
                onClick={handleBack}
                className="upload-room-continue ready"
              >
                <ArrowLeft size={16} />

                <span>
                  Select a Room
                </span>
              </button>

            </div>

          </div>

        </main>

      </div>
    );
  }


  return (
    <div className="upload-room-page">

      <Sidebar />

      <main className="upload-room-main">

        <div className="upload-room-container">

          {/* =========================================
              HEADER
          ========================================= */}

          <header className="upload-room-header">

            <div className="upload-room-header-content">

              <button
                type="button"
                className="upload-room-back"
                onClick={handleBack}
              >
                <ArrowLeft size={15} />

                <span>
                  Back to room selection
                </span>
              </button>

              <span className="upload-room-eyebrow">
                CREATE YOUR DESIGN
              </span>

              <h1>
                Show us your space.
              </h1>

              <p>
                Upload a clear photo of your{" "}
                {selectedRoom.name.toLowerCase()}{" "}
                so RoomRevive can understand
                your space and create a design
                tailored to it.
              </p>

            </div>


            <div className="upload-room-step">

              <span>
                STEP
              </span>

              <strong>
                02
              </strong>

              <small>
                OF 03
              </small>

            </div>

          </header>


          {/* =========================================
              SELECTED ROOM
          ========================================= */}

          <div className="upload-room-selected">

            <div className="upload-room-selected-icon">
              <Check size={16} />
            </div>

            <div>

              <span>
                ROOM SELECTED
              </span>

              <strong>
                {selectedRoom.name}
              </strong>

            </div>

            <button
              type="button"
              onClick={handleBack}
            >
              Change
            </button>

          </div>


          {/* =========================================
              PHOTO SECTION
          ========================================= */}

          <section className="upload-room-section">

            <div className="upload-room-section-heading">

              <div>

                <span className="upload-room-label">
                  ROOM PHOTO
                </span>

                <h2>
                  Upload a photo of your room
                </h2>

              </div>

              <span className="upload-room-format">
                JPG, PNG or WEBP
              </span>

            </div>


            {/* =========================================
                NO IMAGE
            ========================================= */}

            {!imagePreview ? (

              <label
                className="upload-room-dropzone"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  hidden
                />

                <div className="upload-room-icon">
                  <Upload size={26} />
                </div>

                <h3>
                  Drop your room photo here
                </h3>

                <p>
                  or click to browse from your
                  computer
                </p>

                <span className="upload-room-browse">
                  Choose Photo
                </span>

                <small>
                  Maximum recommended size: 10 MB
                </small>

              </label>

            ) : (

              /* =========================================
                 IMAGE PREVIEW
              ========================================= */

              <div className="upload-room-preview">

                <img
                  src={imagePreview}
                  alt="Uploaded room"
                />


                <div className="upload-room-preview-overlay">

                  <div className="upload-room-preview-info">

                    <div className="upload-room-preview-icon">
                      <ImagePlus size={17} />
                    </div>

                    <div>

                      <strong>
                        {selectedImage?.name ||
                          getSavedImage(selectedRoom)?.name ||
                          "Room photo"}
                      </strong>

                      <span>

                        {selectedImage
                          ? `${(
                              selectedImage.size /
                              1024 /
                              1024
                            ).toFixed(2)} MB`
                          : getSavedImage(selectedRoom)?.size
                            ? `${(
                                getSavedImage(selectedRoom).size /
                                1024 /
                                1024
                              ).toFixed(2)} MB`
                            : "Saved photo"}

                      </span>

                    </div>

                  </div>


                  <div className="upload-room-preview-actions">

                    {/* CHANGE PHOTO */}

                    <label className="upload-room-change">

                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageChange}
                        hidden
                      />

                      <RefreshCw size={15} />

                      Change

                    </label>


                    {/* REMOVE PHOTO */}

                    <button
                      type="button"
                      className="upload-room-remove"
                      onClick={handleRemoveImage}
                    >

                      <X size={15} />

                      Remove

                    </button>

                  </div>

                </div>

              </div>

            )}


            {/* =========================================
                PHOTO TIPS
            ========================================= */}

            <div className="upload-room-tips">

              <div className="upload-room-tips-title">

                <span>
                  PHOTO TIPS
                </span>

              </div>


              <div className="upload-room-tips-grid">

                <div className="upload-room-tip">

                  <div className="upload-room-tip-number">
                    01
                  </div>

                  <p>
                    Capture as much of the room
                    as possible.
                  </p>

                </div>


                <div className="upload-room-tip">

                  <div className="upload-room-tip-number">
                    02
                  </div>

                  <p>
                    Use a well-lit photo with
                    minimal blur.
                  </p>

                </div>


                <div className="upload-room-tip">

                  <div className="upload-room-tip-number">
                    03
                  </div>

                  <p>
                    Keep furniture and walls
                    clearly visible.
                  </p>

                </div>

              </div>

            </div>

          </section>


          {/* =========================================
              FOOTER
          ========================================= */}

          <div className="upload-room-footer">

            <div className="upload-room-footer-info">

              <div className="upload-room-footer-icon">
                <ImagePlus size={17} />
              </div>

              <div>

                <strong>
                  One photo is all we need.
                </strong>

                <span>
                  You can replace it anytime.
                </span>

              </div>

            </div>


            <button
              type="button"
              className={`upload-room-continue ${
                imagePreview ? "ready" : ""
              }`}
              onClick={handleContinue}
              disabled={!imagePreview}
            >

              <span>
                Continue
              </span>

              <ArrowRight size={17} />

            </button>

          </div>

        </div>

      </main>

    </div>
  );
}


export default UploadRoom;