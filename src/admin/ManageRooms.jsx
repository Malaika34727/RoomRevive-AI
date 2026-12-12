
import { useEffect, useMemo, useRef, useState } from "react";

import {
  Image as ImageIcon,
  Menu,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RotateCcw,
  ChevronDown,
  Check,
  Upload,
  Eye,
  EyeOff,
} from "lucide-react";

import AdminSidebar from "../components/AdminSidebar";

import "./ManageRooms.css";


/* =========================================================
   STORAGE
========================================================= */

const STORAGE_KEY = "roomReviveAdminRooms";

const INITIALIZED_KEY =
  "roomReviveAdminRoomsInitialized";


/* =========================================================
   ORIGINAL ROOM DATA
   These are the same rooms already available
   in Room Selection.
========================================================= */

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


/* =========================================================
   HELPERS
========================================================= */

const createRoomId = () =>
  `room-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;


const getStoredRooms = () => {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY);

    const initialized =
      localStorage.getItem(
        INITIALIZED_KEY
      );


    /*
     * First time:
     * Add the original six Room Selection
     * rooms to Manage Rooms.
     */
    if (!initialized) {
      if (!stored) {
        return DEFAULT_ROOMS;
      }

      const parsed =
        JSON.parse(stored);

      if (!Array.isArray(parsed)) {
        return DEFAULT_ROOMS;
      }


      /*
       * If old admin rooms already exist,
       * add the original rooms alongside them.
       */
      const existingIds =
        new Set(
          parsed.map(
            (room) => room?.id
          )
        );

      const missingDefaults =
        DEFAULT_ROOMS.filter(
          (room) =>
            !existingIds.has(
              room.id
            )
        );


      return [
        ...missingDefaults,
        ...parsed,
      ];
    }


    /*
     * After initial setup, use exactly
     * what is stored.
     *
     * This is important because if an admin
     * deletes a room, it should stay deleted.
     */
    if (!stored) {
      return [];
    }

    const parsed =
      JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return DEFAULT_ROOMS;
  }
};


const createEmptyForm = () => ({
  name: "",
  category: "",
  description: "",
  image: "",
  status: "Active",
});


const categoryOptions = [
  "Bedroom",
  "Living Room",
  "Kitchen",
  "Dining Room",
  "Home Office",
  "Bathroom",
  "Other",
];


const statusOptions = [
  "All",
  "Active",
  "Inactive",
];


/* =========================================================
   FILTER SELECT
========================================================= */

function FilterSelect({
  value,
  options,
  onChange,
  open,
  onToggle,
  onClose,
  label,
}) {
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(
          event.target
        )
      ) {
        onClose();
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, [onClose]);

  return (
    <div
      className={`manage-rooms-filter-box ${
        open ? "is-open" : ""
      }`}
      ref={wrapperRef}
    >
      <button
        type="button"
        className="manage-rooms-filter-trigger"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span>
          {label}: <strong>{value}</strong>
        </span>

        <ChevronDown
          size={16}
          className={`manage-rooms-filter-chevron ${
            open ? "rotate" : ""
          }`}
        />
      </button>

      {open && (
        <div className="manage-rooms-filter-menu">
          {options.map((option) => (
            <button
              type="button"
              key={option}
              className={`manage-rooms-filter-option ${
                value === option
                  ? "selected"
                  : ""
              }`}
              onClick={() => {
                onChange(option);
                onClose();
              }}
            >
              <span>{option}</span>

              {value === option && (
                <Check size={15} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


/* =========================================================
   MANAGE ROOMS
========================================================= */

function ManageRooms() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [rooms, setRooms] = useState(() =>
    getStoredRooms()
  );

  const [searchTerm, setSearchTerm] =
    useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [openFilter, setOpenFilter] =
    useState(null);

  const [modalOpen, setModalOpen] =
    useState(false);

  const [editingRoom, setEditingRoom] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [toast, setToast] =
    useState(null);

  const [formData, setFormData] =
    useState(() =>
      createEmptyForm()
    );

  const [imagePreview, setImagePreview] =
    useState("");

  const [isSaving, setIsSaving] =
    useState(false);

  const toastTimerRef =
    useRef(null);


  /* =========================================================
     SAVE TO LOCAL STORAGE
  ========================================================= */

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(rooms)
      );

      /*
       * Mark the initial room setup as complete.
       *
       * After this point, deleted default rooms
       * will NOT automatically come back.
       */
      localStorage.setItem(
        INITIALIZED_KEY,
        "true"
      );
    } catch (error) {
      console.error(
        "Unable to save rooms:",
        error
      );
    }
  }, [rooms]);


  /* =========================================================
     CLEANUP TOAST
  ========================================================= */

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(
          toastTimerRef.current
        );
      }
    };
  }, []);


  /* =========================================================
     TOAST
  ========================================================= */

  const showToast = (
    message,
    type = "success"
  ) => {
    if (toastTimerRef.current) {
      clearTimeout(
        toastTimerRef.current
      );
    }

    setToast({
      message,
      type,
    });

    toastTimerRef.current =
      setTimeout(() => {
        setToast(null);
      }, 3200);
  };


  /* =========================================================
     FILTERED ROOMS
  ========================================================= */

  const filteredRooms = useMemo(() => {
    const query =
      searchTerm
        .trim()
        .toLowerCase();

    return rooms.filter((room) => {
      const matchesSearch =
        !query ||
        room.name
          ?.toLowerCase()
          .includes(query) ||
        room.category
          ?.toLowerCase()
          .includes(query) ||
        room.description
          ?.toLowerCase()
          .includes(query);

      const matchesCategory =
        categoryFilter === "All" ||
        room.category ===
          categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        room.status ===
          statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [
    rooms,
    searchTerm,
    categoryFilter,
    statusFilter,
  ]);


  /* =========================================================
     STATS
  ========================================================= */

  const totalRooms = rooms.length;

  const activeRooms =
    rooms.filter(
      (room) =>
        room.status === "Active"
    ).length;

  const inactiveRooms =
    rooms.filter(
      (room) =>
        room.status === "Inactive"
    ).length;


  /* =========================================================
     OPEN CREATE MODAL
  ========================================================= */

  const handleCreate = () => {
    setEditingRoom(null);

    setFormData(
      createEmptyForm()
    );

    setImagePreview("");

    setModalOpen(true);
  };


  /* =========================================================
     OPEN EDIT MODAL
  ========================================================= */

  const handleEdit = (room) => {
    setEditingRoom(room);

    setFormData({
      name: room.name || "",
      category:
        room.category || "",
      description:
        room.description || "",
      image:
        room.image || "",
      status:
        room.status || "Active",
    });

    setImagePreview(
      room.image || ""
    );

    setModalOpen(true);
  };


  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeModal = () => {
    if (isSaving) {
      return;
    }

    setModalOpen(false);

    setEditingRoom(null);

    setFormData(
      createEmptyForm()
    );

    setImagePreview("");
  };


  /* =========================================================
     INPUT CHANGE
  ========================================================= */

  const handleInputChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setFormData(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );
  };


  /* =========================================================
     IMAGE UPLOAD
  ========================================================= */

  const handleImageChange = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      showToast(
        "Please select a valid image.",
        "error"
      );

      event.target.value = "";

      return;
    }

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {
      showToast(
        "Image size must be under 5 MB.",
        "error"
      );

      event.target.value = "";

      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      const imageData =
        reader.result;

      setFormData(
        (previous) => ({
          ...previous,
          image: imageData,
        })
      );

      setImagePreview(
        imageData
      );
    };

    reader.onerror = () => {
      showToast(
        "Unable to read the selected image.",
        "error"
      );
    };

    reader.readAsDataURL(file);

    event.target.value = "";
  };


  /* =========================================================
     REMOVE IMAGE
  ========================================================= */

  const handleRemoveImage = () => {
    setFormData(
      (previous) => ({
        ...previous,
        image: "",
      })
    );

    setImagePreview("");
  };


  /* =========================================================
     SAVE ROOM
  ========================================================= */

  const handleSave = async (
    event
  ) => {
    event.preventDefault();

    const name =
      formData.name.trim();

    if (!name) {
      showToast(
        "Please enter a room name.",
        "error"
      );

      return;
    }

    if (!formData.category) {
      showToast(
        "Please select a room category.",
        "error"
      );

      return;
    }

    setIsSaving(true);

    try {
      const now =
        new Date().toISOString();

      if (editingRoom) {
        setRooms(
          (previous) =>
            previous.map(
              (room) =>
                room.id ===
                editingRoom.id
                  ? {
                      ...room,

                      name,

                      category:
                        formData.category,

                      description:
                        formData.description.trim(),

                      image:
                        formData.image || "",

                      status:
                        formData.status,

                      updatedAt: now,
                    }
                  : room
            )
        );

        showToast(
          "Room updated successfully."
        );
      } else {
        const newRoom = {
          id: createRoomId(),

          name,

          category:
            formData.category,

          description:
            formData.description.trim(),

          image:
            formData.image || "",

          status:
            formData.status,

          createdAt: now,

          updatedAt: now,

          isDefault: false,
        };

        setRooms(
          (previous) => [
            newRoom,
            ...previous,
          ]
        );

        showToast(
          "Room created successfully."
        );
      }

      setModalOpen(false);

      setEditingRoom(null);

      setFormData(
        createEmptyForm()
      );

      setImagePreview("");
    } finally {
      setIsSaving(false);
    }
  };


  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }

    const deletedName =
      deleteTarget.name;

    setRooms(
      (previous) =>
        previous.filter(
          (room) =>
            room.id !==
            deleteTarget.id
        )
    );

    setDeleteTarget(null);

    showToast(
      `${deletedName} deleted successfully.`
    );
  };


  /* =========================================================
     RESET FILTERS
  ========================================================= */

  const resetFilters = () => {
    setSearchTerm("");

    setCategoryFilter("All");

    setStatusFilter("All");

    setOpenFilter(null);
  };


  /* =========================================================
     TOGGLE STATUS
  ========================================================= */

  const toggleRoomStatus = (
    room
  ) => {
    const nextStatus =
      room.status === "Active"
        ? "Inactive"
        : "Active";

    setRooms(
      (previous) =>
        previous.map(
          (item) =>
            item.id === room.id
              ? {
                  ...item,

                  status:
                    nextStatus,

                  updatedAt:
                    new Date().toISOString(),
                }
              : item
        )
    );

    showToast(
      `${room.name} is now ${nextStatus.toLowerCase()}.`
    );
  };


  /* =========================================================
     IMAGE ERROR
  ========================================================= */

  const handleImageError = (
    event
  ) => {
    event.currentTarget.style.display =
      "none";
  };


  return (
    <div className="manage-rooms-page">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />


      {/* =====================================================
          MOBILE HEADER
      ===================================================== */}

      <header className="manage-rooms-mobile-header">

        <button
          type="button"
          className="manage-rooms-mobile-menu"
          onClick={() =>
            setSidebarOpen(true)
          }
          aria-label="Open sidebar"
        >
          <Menu size={21} />
        </button>

        <span>
          Manage Rooms
        </span>

      </header>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="manage-rooms-main">

        {/* ===================================================
            HEADER
        =================================================== */}

        <section className="manage-rooms-header">

          <div className="manage-rooms-heading">

            <span className="manage-rooms-eyebrow">
              ADMINISTRATION
            </span>

            <h1>
              Manage Rooms
            </h1>

            <p>
              Create and manage the room types available
              to users when they create a new design.
            </p>

          </div>

          <button
            type="button"
            className="manage-rooms-add-button"
            onClick={handleCreate}
          >
            <Plus size={18} />

            <span>
              Add New Room
            </span>
          </button>

        </section>


        {/* ===================================================
            SUMMARY
        =================================================== */}

        <section className="manage-rooms-summary">

          <div className="manage-rooms-summary-card">

            <span className="manage-rooms-summary-label">
              Total Rooms
            </span>

            <strong>
              {totalRooms}
            </strong>

          </div>


          <div className="manage-rooms-summary-card">

            <span className="manage-rooms-summary-label">
              Active
            </span>

            <strong>
              {activeRooms}
            </strong>

          </div>


          <div className="manage-rooms-summary-card">

            <span className="manage-rooms-summary-label">
              Inactive
            </span>

            <strong>
              {inactiveRooms}
            </strong>

          </div>

        </section>


        {/* ===================================================
            TOOLBAR
        =================================================== */}

        <section className="manage-rooms-toolbar">

          <div className="manage-rooms-search">

            <Search size={18} />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search rooms..."
              aria-label="Search rooms"
            />

            {searchTerm && (
              <button
                type="button"
                className="manage-rooms-search-clear"
                onClick={() =>
                  setSearchTerm("")
                }
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}

          </div>


          <div className="manage-rooms-filter-group">

            <FilterSelect
              label="Category"
              value={
                categoryFilter
              }
              options={[
                "All",
                ...categoryOptions,
              ]}
              open={
                openFilter ===
                "category"
              }
              onToggle={() =>
                setOpenFilter(
                  openFilter ===
                    "category"
                    ? null
                    : "category"
                )
              }
              onClose={() =>
                setOpenFilter(null)
              }
              onChange={
                setCategoryFilter
              }
            />


            <FilterSelect
              label="Status"
              value={
                statusFilter
              }
              options={
                statusOptions
              }
              open={
                openFilter ===
                "status"
              }
              onToggle={() =>
                setOpenFilter(
                  openFilter ===
                    "status"
                    ? null
                    : "status"
                )
              }
              onClose={() =>
                setOpenFilter(null)
              }
              onChange={
                setStatusFilter
              }
            />


            <button
              type="button"
              className="manage-rooms-reset"
              onClick={
                resetFilters
              }
            >
              <RotateCcw
                size={15}
              />

              Reset
            </button>

          </div>

        </section>


        {/* ===================================================
            RESULTS INFO
        =================================================== */}

        <div className="manage-rooms-results-info">

          <span>
            Showing{" "}
            <strong>
              {filteredRooms.length}
            </strong>{" "}
            {filteredRooms.length === 1
              ? "room"
              : "rooms"}
          </span>

        </div>


        {/* ===================================================
            ROOM GRID
        =================================================== */}

        {filteredRooms.length > 0 ? (

          <section className="manage-rooms-grid">

            {filteredRooms.map(
              (room) => (
                <article
                  className="manage-room-card"
                  key={room.id}
                >

                  {/* Image */}

                  <div className="manage-room-image">

                    {room.image ? (
                      <img
                        src={room.image}
                        alt={room.name}
                        onError={
                          handleImageError
                        }
                      />
                    ) : (
                      <div className="manage-room-image-placeholder">

                        <ImageIcon
                          size={32}
                        />

                        <span>
                          No image
                        </span>

                      </div>
                    )}

                    <span
                      className={`manage-room-status ${
                        room.status ===
                        "Active"
                          ? "active"
                          : "inactive"
                      }`}
                    >
                      {room.status}
                    </span>

                  </div>


                  {/* Content */}

                  <div className="manage-room-content">

                    <div className="manage-room-card-heading">

                      <div>

                        <span className="manage-room-category">
                          {room.category}
                        </span>

                        <h2>
                          {room.name}
                        </h2>

                      </div>


                      <button
                        type="button"
                        className={`manage-room-status-toggle ${
                          room.status ===
                          "Active"
                            ? "is-active"
                            : "is-inactive"
                        }`}
                        onClick={() =>
                          toggleRoomStatus(
                            room
                          )
                        }
                        title={
                          room.status ===
                          "Active"
                            ? "Set inactive"
                            : "Set active"
                        }
                      >
                        {room.status ===
                        "Active" ? (
                          <Eye
                            size={15}
                          />
                        ) : (
                          <EyeOff
                            size={15}
                          />
                        )}
                      </button>

                    </div>


                    {room.description && (
                      <p className="manage-room-description">
                        {
                          room.description
                        }
                      </p>
                    )}


                    <div className="manage-room-card-footer">

                      <button
                        type="button"
                        className="manage-room-edit"
                        onClick={() =>
                          handleEdit(
                            room
                          )
                        }
                      >
                        <Pencil
                          size={15}
                        />

                        Edit
                      </button>


                      <button
                        type="button"
                        className="manage-room-delete"
                        onClick={() =>
                          setDeleteTarget(
                            room
                          )
                        }
                      >
                        <Trash2
                          size={15}
                        />

                        Delete
                      </button>

                    </div>

                  </div>

                </article>
              )
            )}

          </section>

        ) : (

          /* =================================================
             EMPTY STATE
          ================================================= */

          <section className="manage-rooms-empty">

            <div className="manage-rooms-empty-icon">

              <ImageIcon
                size={34}
              />

            </div>


            <h2>
              {rooms.length === 0
                ? "No rooms added yet"
                : "No rooms found"}
            </h2>


            <p>
              {rooms.length === 0
                ? "Add your first room type to make it available in the user design flow."
                : "Try changing your search or filters."}
            </p>


            {rooms.length === 0 ? (

              <button
                type="button"
                className="manage-rooms-empty-button"
                onClick={
                  handleCreate
                }
              >
                <Plus
                  size={17}
                />

                Add New Room
              </button>

            ) : (

              <button
                type="button"
                className="manage-rooms-empty-button"
                onClick={
                  resetFilters
                }
              >
                <RotateCcw
                  size={16}
                />

                Clear Filters
              </button>

            )}

          </section>

        )}

      </main>


      {/* =====================================================
          CREATE / EDIT MODAL
      ===================================================== */}

      {modalOpen && (

        <div className="manage-rooms-modal-overlay">

          <div
            className="manage-rooms-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-rooms-modal-title"
          >

            <div className="manage-rooms-modal-header">

              <div>

                <span className="manage-rooms-modal-eyebrow">
                  ROOM SETTINGS
                </span>

                <h2 id="manage-rooms-modal-title">
                  {editingRoom
                    ? "Edit Room"
                    : "Add New Room"}
                </h2>

                <p>
                  {editingRoom
                    ? "Update the room details below."
                    : "Add a room type for the user design flow."}
                </p>

              </div>


              <button
                type="button"
                className="manage-rooms-modal-close"
                onClick={
                  closeModal
                }
                aria-label="Close"
              >
                <X size={19} />
              </button>

            </div>


            <form
              className="manage-rooms-form"
              onSubmit={
                handleSave
              }
            >

              {/* Name */}

              <div className="manage-rooms-form-group">

                <label htmlFor="room-name">
                  Room Name
                </label>

                <input
                  id="room-name"
                  name="name"
                  type="text"
                  value={
                    formData.name
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="e.g. Bedroom"
                  maxLength={80}
                />

              </div>


              {/* Category */}

              <div className="manage-rooms-form-group">

                <label htmlFor="room-category">
                  Category
                </label>

                <select
                  id="room-category"
                  name="category"
                  value={
                    formData.category
                  }
                  onChange={
                    handleInputChange
                  }
                >

                  <option value="">
                    Select category
                  </option>

                  {categoryOptions.map(
                    (category) => (
                      <option
                        value={
                          category
                        }
                        key={
                          category
                        }
                      >
                        {category}
                      </option>
                    )
                  )}

                </select>

              </div>


              {/* Description */}

              <div className="manage-rooms-form-group">

                <label htmlFor="room-description">

                  Description

                  <span>
                    Optional
                  </span>

                </label>

                <textarea
                  id="room-description"
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Briefly describe this room type..."
                  rows={4}
                  maxLength={250}
                />

                <small>
                  {
                    formData
                      .description
                      .length
                  }
                  /250
                </small>

              </div>


              {/* Status */}

              <div className="manage-rooms-form-group">

                <label htmlFor="room-status">
                  Status
                </label>

                <select
                  id="room-status"
                  name="status"
                  value={
                    formData.status
                  }
                  onChange={
                    handleInputChange
                  }
                >

                  <option value="Active">
                    Active
                  </option>

                  <option value="Inactive">
                    Inactive
                  </option>

                </select>

              </div>


              {/* Image */}

              <div className="manage-rooms-form-group">

                <label>
                  Room Image

                  <span>
                    Optional
                  </span>
                </label>


                {imagePreview ? (

                  <div className="manage-rooms-image-preview">

                    <img
                      src={
                        imagePreview
                      }
                      alt="Room preview"
                    />


                    <button
                      type="button"
                      className="manage-rooms-image-remove"
                      onClick={
                        handleRemoveImage
                      }
                    >
                      <X
                        size={15}
                      />

                      Remove Image
                    </button>

                  </div>

                ) : (

                  <label className="manage-rooms-upload">

                    <input
                      type="file"
                      accept="image/*"
                      onChange={
                        handleImageChange
                      }
                    />

                    <Upload
                      size={24}
                    />

                    <strong>
                      Upload room image
                    </strong>

                    <span>
                      PNG, JPG, JPEG or WEBP · Max 5 MB
                    </span>

                  </label>

                )}

              </div>


              {/* Actions */}

              <div className="manage-rooms-form-actions">

                <button
                  type="button"
                  className="manage-rooms-cancel"
                  onClick={
                    closeModal
                  }
                  disabled={
                    isSaving
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="manage-rooms-save"
                  disabled={
                    isSaving
                  }
                >
                  <Check
                    size={17}
                  />

                  {isSaving
                    ? "Saving..."
                    : editingRoom
                      ? "Save Changes"
                      : "Create Room"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* =====================================================
          DELETE MODAL
      ===================================================== */}

      {deleteTarget && (

        <div className="manage-rooms-modal-overlay">

          <div
            className="manage-rooms-delete-modal"
            role="dialog"
            aria-modal="true"
          >

            <div className="manage-rooms-delete-icon">

              <Trash2
                size={22}
              />

            </div>


            <h2>
              Delete Room?
            </h2>


            <p>
              Are you sure you want to delete{" "}
              <strong>
                {deleteTarget.name}
              </strong>
              ?
              This action cannot be undone.
            </p>


            <div className="manage-rooms-delete-actions">

              <button
                type="button"
                className="manage-rooms-cancel"
                onClick={() =>
                  setDeleteTarget(
                    null
                  )
                }
              >
                Cancel
              </button>


              <button
                type="button"
                className="manage-rooms-confirm-delete"
                onClick={
                  handleDelete
                }
              >
                <Trash2
                  size={16}
                />

                Delete Room
              </button>

            </div>

          </div>

        </div>
      )}


      {/* =====================================================
          TOAST
      ===================================================== */}

      {toast && (

        <div
          className={`manage-rooms-toast ${
            toast.type ===
            "error"
              ? "is-error"
              : ""
          }`}
        >

          <span>
            {toast.message}
          </span>


          <button
            type="button"
            className="manage-rooms-toast-close"
            onClick={() =>
              setToast(null)
            }
            aria-label="Close notification"
          >
            <X size={15} />
          </button>

        </div>
      )}

    </div>
  );
}

export default ManageRooms;
