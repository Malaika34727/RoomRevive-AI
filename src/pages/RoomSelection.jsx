
import { useEffect, useState } from "react";

import {
  ArrowRight,
  Check,
  Home,
  Utensils,
  BedDouble,
  BriefcaseBusiness,
  Bath,
  Sofa,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./RoomSelection.css";


const ROOMS_STORAGE_KEY = "roomReviveAdminRooms";

const ROOMS_UPDATED_EVENT = "roomReviveRoomsUpdated";


/* =========================================
   ORIGINAL ROOM DATA

   These rooms are used only when the
   admin room storage does not exist yet.
========================================= */

const DEFAULT_ROOMS = [
  {
    id: "bedroom",
    name: "Bedroom",
    category: "Bedroom",
    description:
      "Create a calm and comfortable retreat.",
    image: "/images/bedroom.png",
    status: "Active",
    isDefault: true,
  },

  {
    id: "living-room",
    name: "Living Room",
    category: "Living Room",
    description:
      "Transform your space for relaxing and gathering.",
    image: "/images/living-room.png",
    status: "Active",
    isDefault: true,
  },

  {
    id: "kitchen",
    name: "Kitchen",
    category: "Kitchen",
    description:
      "Design a functional and beautiful kitchen.",
    image: "/images/kitchen.png",
    status: "Active",
    isDefault: true,
  },

  {
    id: "dining-room",
    name: "Dining Room",
    category: "Dining Room",
    description:
      "Create an inviting space for every meal.",
    image: "/images/modern-living-room.png",
    status: "Active",
    isDefault: true,
  },

  {
    id: "home-office",
    name: "Home Office",
    category: "Home Office",
    description:
      "Build a focused and inspiring workspace.",
    image: "/images/modern.png",
    status: "Active",
    isDefault: true,
  },

  {
    id: "bathroom",
    name: "Bathroom",
    category: "Bathroom",
    description:
      "Turn your bathroom into a refined retreat.",
    image: "/images/bathroom.jpg",
    status: "Active",
    isDefault: true,
  },
];


/* =========================================
   ROOM ICON HELPER
========================================= */

const getRoomIcon = (room) => {
  const value = `${room?.id || ""} ${room?.name || ""} ${
    room?.category || ""
  }`.toLowerCase();


  if (
    value.includes("bedroom") ||
    value.includes("bed")
  ) {
    return BedDouble;
  }


  if (
    value.includes("living") ||
    value.includes("lounge") ||
    value.includes("sofa")
  ) {
    return Sofa;
  }


  if (value.includes("kitchen")) {
    return Utensils;
  }


  if (
    value.includes("dining") ||
    value.includes("dinner")
  ) {
    return Home;
  }


  if (
    value.includes("office") ||
    value.includes("workspace") ||
    value.includes("study")
  ) {
    return BriefcaseBusiness;
  }


  if (
    value.includes("bathroom") ||
    value.includes("bath")
  ) {
    return Bath;
  }


  return Home;
};


/* =========================================
   LOAD ROOMS FROM ADMIN STORAGE
========================================= */

const getStoredRooms = () => {
  try {
    const storedRooms = localStorage.getItem(
      ROOMS_STORAGE_KEY
    );


    /*
     * If Admin Manage Rooms has never created
     * the storage yet, initialize it with the
     * original six rooms.
     */
    if (storedRooms === null) {
      localStorage.setItem(
        ROOMS_STORAGE_KEY,
        JSON.stringify(DEFAULT_ROOMS)
      );

      return DEFAULT_ROOMS;
    }


    const parsedRooms = JSON.parse(
      storedRooms
    );


    /*
     * An empty array is valid.
     *
     * If Admin deletes all rooms, we must
     * NOT bring the default rooms back.
     */
    if (!Array.isArray(parsedRooms)) {
      return [];
    }


    return parsedRooms;

  } catch (error) {
    console.error(
      "Failed to load rooms:",
      error
    );


    return DEFAULT_ROOMS;
  }
};


/* =========================================
   LOAD ACTIVE ROOMS
========================================= */

const getActiveRooms = () => {
  const storedRooms = getStoredRooms();


  return storedRooms
    .filter(
      (room) =>
        room &&
        room.status === "Active"
    )
    .map((room) => ({
      ...room,
      icon: getRoomIcon(room),
      isDefault: Boolean(room.isDefault),
    }));
};


/* =========================================
   COMPONENT
========================================= */

function RoomSelection() {
  const navigate = useNavigate();


  const [rooms, setRooms] = useState(() =>
    getActiveRooms()
  );


  const [selectedRoom, setSelectedRoom] =
    useState("");


  /* =========================================
     LOAD / REFRESH ROOMS
  ========================================= */

  useEffect(() => {
    const loadRooms = () => {
      const activeRooms =
        getActiveRooms();


      setRooms(activeRooms);


      /*
       * If the previously selected room is
       * no longer active or was deleted,
       * clear the selection.
       */
      setSelectedRoom(
        (currentSelectedRoom) => {
          if (
            currentSelectedRoom &&
            activeRooms.some(
              (room) =>
                room.id ===
                currentSelectedRoom
            )
          ) {
            return currentSelectedRoom;
          }


          return "";
        }
      );
    };


    /*
     * Load immediately when page mounts.
     */
    loadRooms();


    /*
     * Refresh when localStorage changes
     * in another browser tab.
     */
    window.addEventListener(
      "storage",
      loadRooms
    );


    /*
     * Refresh when Admin Manage Rooms
     * changes rooms in the same tab.
     */
    window.addEventListener(
      ROOMS_UPDATED_EVENT,
      loadRooms
    );


    return () => {
      window.removeEventListener(
        "storage",
        loadRooms
      );


      window.removeEventListener(
        ROOMS_UPDATED_EVENT,
        loadRooms
      );
    };
  }, []);


  /* =========================================
     ROOM SELECT
  ========================================= */

  const handleRoomSelect = (roomId) => {
    setSelectedRoom(roomId);
  };


  /* =========================================
     CONTINUE
  ========================================= */

  const handleContinue = () => {
    if (!selectedRoom) {
      return;
    }


    const selectedRoomData =
      rooms.find(
        (room) =>
          room.id === selectedRoom
      );


    if (!selectedRoomData) {
      return;
    }


    /*
     * Do not store the React icon component
     * inside localStorage.
     *
     * Store only serializable room data.
     */
    const roomToStore = {
      id: selectedRoomData.id,

      name: selectedRoomData.name,

      category:
        selectedRoomData.category ||
        selectedRoomData.name ||
        "",

      description:
        selectedRoomData.description ||
        "",

      image:
        selectedRoomData.image ||
        "",

      status:
        selectedRoomData.status ||
        "Active",
    };


    localStorage.setItem(
      "roomReviveSelectedRoom",
      JSON.stringify(roomToStore)
    );


    navigate("/upload-room");
  };


  return (
    <div className="room-selection-page">

      <Sidebar />


      <main className="room-selection-main">

        <div className="room-selection-container">

          {/* =========================================
              HEADER
          ========================================= */}

          <header className="room-selection-header">

            <div className="room-selection-header-content">

              <span className="room-selection-eyebrow">
                CREATE YOUR DESIGN
              </span>


              <h1>
                What room are we reviving?
              </h1>


              <p>
                Choose the room you want to transform.
                We'll use your selection to create a
                design experience tailored to your space.
              </p>

            </div>


            <div className="room-selection-step">

              <span>
                STEP
              </span>


              <strong>
                01
              </strong>


              <small>
                OF 03
              </small>

            </div>

          </header>


          {/* =========================================
              ROOM GRID
          ========================================= */}

          <section className="room-selection-section">

            <div className="room-selection-section-heading">

              <div>

                <span className="room-selection-label">
                  SELECT A ROOM
                </span>


                <h2>
                  Where should we start?
                </h2>

              </div>


              <span className="room-selection-count">
                {rooms.length} options
              </span>

            </div>


            <div className="room-selection-grid">

              {rooms.map((room) => {

                const Icon = room.icon;


                const isSelected =
                  selectedRoom === room.id;


                return (
                  <button
                    key={room.id}
                    type="button"
                    className={`room-card ${
                      isSelected
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      handleRoomSelect(
                        room.id
                      )
                    }
                  >

                    {/* IMAGE */}

                    <div className="room-card-image">

                      {room.image ? (
                        <img
                          src={room.image}
                          alt={room.name}
                        />
                      ) : (
                        <div className="room-card-placeholder">

                          <Icon size={34} />

                        </div>
                      )}


                      <div className="room-card-overlay" />


                      {isSelected && (
                        <div className="room-card-check">

                          <Check
                            size={16}
                            strokeWidth={2.5}
                          />

                        </div>
                      )}

                    </div>


                    {/* CONTENT */}

                    <div className="room-card-content">

                      <div className="room-card-title-row">

                        <h3>
                          {room.name}
                        </h3>


                        <ArrowRight
                          size={16}
                          className="room-card-arrow"
                        />

                      </div>


                      <p>
                        {room.description}
                      </p>

                    </div>

                  </button>
                );
              })}


              {/* =========================================
                  EMPTY STATE
              ========================================= */}

              {rooms.length === 0 && (
                <div className="room-selection-empty">

                  <div className="room-selection-empty-icon">

                    <Home size={28} />

                  </div>


                  <h3>
                    No rooms available
                  </h3>


                  <p>
                    There are currently no active rooms
                    available for design creation.
                  </p>

                </div>
              )}

            </div>

          </section>


          {/* =========================================
              FOOTER ACTION
          ========================================= */}

          <div className="room-selection-footer">

            <div className="room-selection-footer-info">

              <div className="room-selection-footer-icon">

                <SparklesIcon />

              </div>


              <div>

                <strong>
                  Your room, your vision.
                </strong>


                <span>
                  You can change your preferences later.
                </span>

              </div>

            </div>


            <button
              type="button"
              className={`room-selection-continue ${
                selectedRoom
                  ? "ready"
                  : ""
              }`}
              onClick={handleContinue}
              disabled={!selectedRoom}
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


/* =========================================
   SMALL CUSTOM ICON
========================================= */

function SparklesIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >

      <path
        d="M12 3L13.3 7.7L18 9L13.3 10.3L12 15L10.7 10.3L6 9L10.7 7.7L12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />


      <path
        d="M19 15L19.7 17.3L22 18L19.7 18.7L19 21L18.3 18.7L16 18L18.3 17.3L19 15Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

    </svg>
  );
}


export default RoomSelection;
