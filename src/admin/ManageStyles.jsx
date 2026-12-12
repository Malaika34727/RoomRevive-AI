
import { useEffect, useMemo, useRef, useState } from "react";

import {
  Check,
  ChevronDown,
  Edit3,
  Filter,
  Image as ImageIcon,
  Menu,
  Palette,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import AdminSidebar from "../components/AdminSidebar";

import "./ManageStyles.css";

/* =========================================================
   STORAGE
========================================================= */

const STORAGE_KEY = "roomReviveAdminStyles";

const INITIALIZED_KEY = "roomReviveAdminStylesInitialized";

const STYLES_UPDATED_EVENT = "roomReviveStylesUpdated";


/* =========================================================
   DEFAULT STYLES
========================================================= */

const DEFAULT_STYLES = [
  {
    id: "modern-elegance",
    name: "Modern Elegance",
    description:
      "Clean lines, refined finishes and a sophisticated modern look.",
    category: "Modern",
    status: "Active",
    designs: 0,
    image: "/images/styles/modern-elegance.png",
  },

  {
    id: "minimal-serenity",
    name: "Minimal Serenity",
    description:
      "Calm, simple and clutter-free spaces with a peaceful atmosphere.",
    category: "Minimalist",
    status: "Active",
    designs: 0,
    image: "/images/styles/minimal-serenity.png",
  },

  {
    id: "bohemian-warmth",
    name: "Bohemian Warmth",
    description:
      "Expressive textures, warm tones and relaxed artistic details.",
    category: "Bohemian",
    status: "Active",
    designs: 0,
    image: "/images/styles/bohemian-warmth.png",
  },

  {
    id: "luxury-classic",
    name: "Luxury Classic",
    description:
      "Elegant materials, timeless details and a rich luxurious atmosphere.",
    category: "Luxury",
    status: "Active",
    designs: 0,
    image: "/images/styles/luxury-classic.png",
  },

  {
    id: "scandinavian-calm",
    name: "Scandinavian Calm",
    description:
      "Warm natural materials, soft tones and functional Nordic simplicity.",
    category: "Scandinavian",
    status: "Active",
    designs: 0,
    image: "/images/styles/scandinavian-calm.png",
  },

  {
    id: "industrial-edge",
    name: "Industrial Edge",
    description:
      "Raw materials, strong forms and contemporary industrial character.",
    category: "Industrial",
    status: "Active",
    designs: 0,
    image: "/images/styles/industrial-edge.png",
  },
];


/* =========================================================
   DEFAULT IMAGE MAP

   This makes sure old saved records also use the
   correct PNG paths.
========================================================= */

const DEFAULT_STYLE_IMAGES = {
  "modern-elegance":
    "/images/styles/modern-elegance.png",

  "minimal-serenity":
    "/images/styles/minimal-serenity.png",

  "bohemian-warmth":
    "/images/styles/bohemian-warmth.png",

  "luxury-classic":
    "/images/styles/luxury-classic.png",

  "scandinavian-calm":
    "/images/styles/scandinavian-calm.png",

  "industrial-edge":
    "/images/styles/industrial-edge.png",
};


/* =========================================================
   LEGACY DEMO STYLES
========================================================= */

const LEGACY_DEMO_STYLES = {
  1: "Modern Elegance",
  2: "Minimal Serenity",
  3: "Bohemian Warmth",
  4: "Luxury Classic",
  5: "Scandinavian Calm",
  6: "Industrial Edge",
};


const isOldNumericDemoStyle = (style) =>
  LEGACY_DEMO_STYLES[style?.id] === style?.name;


/* =========================================================
   NORMALIZE STORED STYLES
========================================================= */

const normalizeStoredStyles = (styles) => {
  if (!Array.isArray(styles)) {
    return [];
  }

  return styles.map((style) => {

    const normalizedStyle = {
      ...style,
    };

    /*
      If this is one of our six default styles,
      always use the correct PNG path.
    */

    if (
      typeof style.id === "string" &&
      DEFAULT_STYLE_IMAGES[style.id]
    ) {
      normalizedStyle.image =
        DEFAULT_STYLE_IMAGES[style.id];
    }

    return normalizedStyle;
  });
};


/* =========================================================
   GET STORED STYLES
========================================================= */

const getStoredStyles = () => {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY);

    const initialized =
      localStorage.getItem(INITIALIZED_KEY);


    /* =====================================================
       FIRST INSTALLATION
    ===================================================== */

    if (!initialized) {

      if (!stored) {
        return DEFAULT_STYLES;
      }


      const parsed =
        JSON.parse(stored);


      if (!Array.isArray(parsed)) {
        return DEFAULT_STYLES;
      }


      /*
        Remove old numeric demo styles.
      */

      const cleanedStyles =
        parsed.filter(
          (style) =>
            !isOldNumericDemoStyle(style)
        );


      if (cleanedStyles.length === 0) {
        return DEFAULT_STYLES;
      }


      return normalizeStoredStyles(
        cleanedStyles
      );
    }


    /* =====================================================
       ALREADY INITIALIZED
    ===================================================== */

    if (!stored) {
      return [];
    }


    const parsed =
      JSON.parse(stored);


    if (!Array.isArray(parsed)) {
      return [];
    }


    return normalizeStoredStyles(
      parsed
    );

  } catch (error) {

    console.error(
      "Failed to load admin styles:",
      error
    );

    return DEFAULT_STYLES;
  }
};


/* =========================================================
   FILTER SELECT
========================================================= */

function FilterSelect({
  icon: Icon,
  value,
  options,
  isOpen,
  onToggle,
  onSelect,
}) {
  return (
    <div
      className={`manage-styles-filter ${
        isOpen ? "is-open" : ""
      }`}
    >

      <Icon size={16} />


      <button
        type="button"
        className="manage-styles-filter-trigger"
        onClick={onToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >

        <span>
          {value}
        </span>


        <ChevronDown
          size={15}
          className="manage-styles-filter-chevron"
        />

      </button>


      <div
        className="manage-styles-filter-menu"
        role="listbox"
        aria-hidden={!isOpen}
      >

        {options.map((option) => {

          const selected =
            value === option;


          return (

            <button
              type="button"
              key={option}
              role="option"
              aria-selected={selected}
              className={`manage-styles-filter-option ${
                selected
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                onSelect(option)
              }
            >

              <span>
                {option}
              </span>


              {selected && (
                <Check size={14} />
              )}

            </button>

          );
        })}

      </div>

    </div>
  );
}


/* =========================================================
   COMPONENT
========================================================= */

function ManageStyles() {

  /* SIDEBAR */

  const [sidebarOpen, setSidebarOpen] =
    useState(false);


  /* STYLES */

  const [styles, setStyles] =
    useState(getStoredStyles);


  /* SEARCH */

  const [searchTerm, setSearchTerm] =
    useState("");


  /* FILTERS */

  const [categoryFilter, setCategoryFilter] =
    useState("All Categories");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [openFilter, setOpenFilter] =
    useState(null);

  const filterGroupRef =
    useRef(null);


  /* MODALS */

  const [modalOpen, setModalOpen] =
    useState(false);

  const [editingStyle, setEditingStyle] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);


  /* MODAL STATUS DROPDOWN */

  const [statusMenuOpen, setStatusMenuOpen] =
    useState(false);

  const statusMenuRef =
    useRef(null);


  /* TOAST */

  const [toast, setToast] =
    useState(null);

  const toastTimerRef =
    useRef(null);


  /* DELETED STYLE FOR UNDO */

  const deletedStyleRef =
    useRef(null);


  /* FORM */

  const [formData, setFormData] =
    useState({
      name: "",
      description: "",
      category: "",
      status: "Active",
      image: "",
    });


  /* =========================================================
     SHOW TOAST
  ========================================================= */

  const showToast = (
    message,
    options = {}
  ) => {

    if (toastTimerRef.current) {
      clearTimeout(
        toastTimerRef.current
      );
    }


    setToast({
      id: Date.now(),
      message,
      type:
        options.type ||
        "success",
      action:
        options.action ||
        null,
    });


    toastTimerRef.current =
      setTimeout(
        () => {
          setToast(null);
        },
        options.action
          ? 5000
          : 3000
      );
  };


  const closeToast = () => {

    if (toastTimerRef.current) {
      clearTimeout(
        toastTimerRef.current
      );
    }


    setToast(null);
  };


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
     SAVE TO LOCAL STORAGE
  ========================================================= */

  useEffect(() => {

    try {

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(styles)
      );


      localStorage.setItem(
        INITIALIZED_KEY,
        "true"
      );


      window.dispatchEvent(
        new Event(
          STYLES_UPDATED_EVENT
        )
      );

    } catch (error) {

      console.error(
        "Failed to save admin styles:",
        error
      );

    }

  }, [styles]);


  /* =========================================================
     CLOSE DROPDOWNS
  ========================================================= */

  useEffect(() => {

    const handleOutsideClick = (
      event
    ) => {

      if (
        filterGroupRef.current &&
        !filterGroupRef.current.contains(
          event.target
        )
      ) {

        setOpenFilter(null);

      }


      if (
        statusMenuRef.current &&
        !statusMenuRef.current.contains(
          event.target
        )
      ) {

        setStatusMenuOpen(false);

      }

    };


    const handleEscape = (
      event
    ) => {

      if (event.key === "Escape") {

        setOpenFilter(null);

        setStatusMenuOpen(false);

      }

    };


    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );


    return () => {

      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );

    };

  }, []);


  /* =========================================================
     CATEGORY OPTIONS
  ========================================================= */

  const categoryOptions =
    useMemo(() => {

      const categories =
        styles
          .map(
            (style) =>
              style.category
          )
          .filter(Boolean);


      return [
        "All Categories",
        ...Array.from(
          new Set(categories)
        ),
      ];

    }, [styles]);


  /* =========================================================
     STATUS OPTIONS
  ========================================================= */

  const statusOptions = [
    "All Status",
    "Active",
    "Inactive",
  ];


  const modalStatusOptions = [
    "Active",
    "Inactive",
  ];


  /* =========================================================
     FILTERED STYLES
  ========================================================= */

  const filteredStyles =
    useMemo(() => {

      const search =
        searchTerm
          .trim()
          .toLowerCase();


      return styles.filter(
        (style) => {

          const styleName =
            String(
              style.name || ""
            ).toLowerCase();


          const styleDescription =
            String(
              style.description ||
                ""
            ).toLowerCase();


          const styleCategory =
            String(
              style.category ||
                ""
            ).toLowerCase();


          const matchesSearch =
            !search ||
            styleName.includes(
              search
            ) ||
            styleDescription.includes(
              search
            ) ||
            styleCategory.includes(
              search
            );


          const matchesCategory =
            categoryFilter ===
              "All Categories" ||
            style.category ===
              categoryFilter;


          const matchesStatus =
            statusFilter ===
              "All Status" ||
            style.status ===
              statusFilter;


          return (
            matchesSearch &&
            matchesCategory &&
            matchesStatus
          );
        }
      );

    }, [
      styles,
      searchTerm,
      categoryFilter,
      statusFilter,
    ]);


  /* =========================================================
     SUMMARY
  ========================================================= */

  const totalStyles =
    styles.length;


  const activeStyles =
    styles.filter(
      (style) =>
        style.status ===
        "Active"
    ).length;


  const totalDesigns =
    styles.reduce(
      (total, style) =>
        total +
        Number(
          style.designs || 0
        ),
      0
    );


  /* =========================================================
     FORM HELPERS
  ========================================================= */

  const resetForm = () => {

    setFormData({
      name: "",
      description: "",
      category: "",
      status: "Active",
      image: "",
    });


    setStatusMenuOpen(false);
  };


  const openCreateModal = () => {

    setEditingStyle(null);

    setStatusMenuOpen(false);

    resetForm();

    setModalOpen(true);
  };


  const openEditModal = (
    style
  ) => {

    setEditingStyle(style);

    setStatusMenuOpen(false);


    setFormData({
      name:
        style.name || "",

      description:
        style.description ||
        "",

      category:
        style.category || "",

      status:
        style.status ||
        "Active",

      image:
        style.image || "",
    });


    setModalOpen(true);
  };


  const closeModal = () => {

    setModalOpen(false);

    setEditingStyle(null);

    setStatusMenuOpen(false);

    resetForm();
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
      return;
    }


    const reader =
      new FileReader();


    reader.onload = () => {

      setFormData(
        (previous) => ({
          ...previous,
          image:
            reader.result,
        })
      );

    };


    reader.readAsDataURL(file);
  };


  /* =========================================================
     REMOVE IMAGE
  ========================================================= */

  const removeFormImage = () => {

    setFormData(
      (previous) => ({
        ...previous,
        image: "",
      })
    );
  };


  /* =========================================================
     SAVE STYLE
  ========================================================= */

  const handleSaveStyle = (
    event
  ) => {

    event.preventDefault();


    const name =
      formData.name.trim();

    const description =
      formData.description.trim();

    const category =
      formData.category.trim();


    if (
      !name ||
      !description ||
      !category
    ) {
      return;
    }


    /* EDIT EXISTING STYLE */

    if (editingStyle) {

      setStyles(
        (previous) =>
          previous.map(
            (style) => {

              if (
                style.id !==
                editingStyle.id
              ) {
                return style;
              }


              return {
                ...style,
                name,
                description,
                category,
                status:
                  formData.status,
                image:
                  formData.image,
              };

            }
          )
      );


      closeModal();


      showToast(
        "Style updated successfully"
      );


      return;
    }


    /* CREATE NEW STYLE */

    const newStyle = {

      id: Date.now(),

      name,

      description,

      category,

      status:
        formData.status,

      designs: 0,

      image:
        formData.image,
    };


    setStyles(
      (previous) => [
        newStyle,
        ...previous,
      ]
    );


    closeModal();


    showToast(
      "New style added successfully"
    );
  };


  /* =========================================================
     DELETE MODAL
  ========================================================= */

  const openDeleteModal = (
    style
  ) => {

    setDeleteTarget(style);

  };


  const closeDeleteModal = () => {

    setDeleteTarget(null);

  };


  /* =========================================================
     CONFIRM DELETE
  ========================================================= */

  const confirmDelete = () => {

    if (!deleteTarget) {
      return;
    }


    const deletedStyle = {
      ...deleteTarget,
    };


    deletedStyleRef.current =
      deletedStyle;


    setStyles(
      (previous) =>
        previous.filter(
          (style) =>
            style.id !==
            deletedStyle.id
        )
    );


    setDeleteTarget(null);


    showToast(
      `"${deletedStyle.name}" deleted successfully`,
      {
        action: "undo",
      }
    );
  };


  /* =========================================================
     UNDO DELETE
  ========================================================= */

  const handleUndoDelete = () => {

    const deletedStyle =
      deletedStyleRef.current;


    if (!deletedStyle) {
      return;
    }


    setStyles(
      (previous) => {

        const alreadyExists =
          previous.some(
            (style) =>
              style.id ===
              deletedStyle.id
          );


        if (alreadyExists) {
          return previous;
        }


        return [
          deletedStyle,
          ...previous,
        ];

      }
    );


    deletedStyleRef.current =
      null;


    showToast(
      `"${deletedStyle.name}" restored successfully`
    );
  };


  /* =========================================================
     FILTER RESET
  ========================================================= */

  const resetFilters = () => {

    setSearchTerm("");

    setCategoryFilter(
      "All Categories"
    );

    setStatusFilter(
      "All Status"
    );

    setOpenFilter(null);
  };


  /* =========================================================
     FILTER TOGGLE
  ========================================================= */

  const handleFilterToggle = (
    filterName
  ) => {

    setStatusMenuOpen(false);


    setOpenFilter(
      (previous) =>
        previous === filterName
          ? null
          : filterName
    );
  };


  const selectCategory = (
    category
  ) => {

    setCategoryFilter(
      category
    );

    setOpenFilter(null);
  };


  const selectStatus = (
    status
  ) => {

    setStatusFilter(
      status
    );

    setOpenFilter(null);
  };


  /* =========================================================
     IMAGE ERROR
  ========================================================= */

  const handleCardImageError = (
    event
  ) => {

    event.currentTarget.style.display =
      "none";


    const fallback =
      event.currentTarget
        .parentElement
        ?.querySelector(
          ".manage-style-card-image-fallback"
        );


    if (fallback) {

      fallback.style.display =
        "flex";

    }
  };


  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="manage-styles-page">

      {/* SIDEBAR */}

      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />


      {/* =====================================================
          TOAST
      ===================================================== */}

      {toast && (

        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 5000,
            width:
              "min(360px, calc(100vw - 32px))",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "13px 14px",
            background: "#fffaf5",
            border:
              toast.type === "error"
                ? "1px solid rgba(138, 65, 65, 0.45)"
                : "1px solid rgba(214, 170, 74, 0.45)",
            borderRadius: "14px",
            boxShadow:
              "0 14px 35px rgba(74, 35, 39, 0.16)",
            boxSizing: "border-box",
          }}
        >

          <div
            style={{
              width: "30px",
              height: "30px",
              minWidth: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background:
                toast.type === "error"
                  ? "#8a4141"
                  : "var(--burgundy-700, #6b2d33)",
              color:
                toast.type === "error"
                  ? "#fffaf5"
                  : "var(--gold-400, #ddb65e)",
            }}
          >

            {toast.type === "error" ? (

              <X
                size={16}
                strokeWidth={2.5}
              />

            ) : (

              <Check
                size={16}
                strokeWidth={2.5}
              />

            )}

          </div>


          <p
            style={{
              flex: 1,
              minWidth: 0,
              margin: 0,
              color:
                "var(--burgundy-900, #3b1a1e)",
              fontSize: "14px",
              fontWeight: 700,
              lineHeight: 1.4,
            }}
          >
            {toast.message}
          </p>


          {toast.action ===
            "undo" && (

            <button
              type="button"
              className="manage-styles-toast-action"
              onClick={
                handleUndoDelete
              }
            >
              Undo
            </button>

          )}


          <button
            type="button"
            className="manage-styles-toast-close"
            aria-label="Close notification"
            onClick={closeToast}
          >
            <X size={15} />
          </button>

        </div>

      )}


      {/* MOBILE HEADER */}

      <header className="manage-styles-mobile-header">

        <button
          type="button"
          className="manage-styles-mobile-menu"
          onClick={() =>
            setSidebarOpen(true)
          }
          aria-label="Open admin menu"
        >
          <Menu size={20} />
        </button>


        <div className="manage-styles-mobile-brand">

          <span>
            ROOMREVIVE
          </span>

          <small>
            ADMIN PANEL
          </small>

        </div>

      </header>


      {/* MAIN */}

      <main className="manage-styles-main">

        {/* HEADER */}

        <section className="manage-styles-header">

          <div className="manage-styles-heading">

            <span className="manage-styles-eyebrow">

              <Sparkles size={13} />

              Style Library

            </span>


            <h1>
              Manage Interior Styles
            </h1>


            <p>
              Create, organize and maintain
              the interior design styles
              available throughout
              RoomRevive AI.
            </p>

          </div>


          <button
            type="button"
            className="manage-styles-add-button"
            onClick={
              openCreateModal
            }
          >

            <Plus size={17} />

            Add New Style

          </button>

        </section>


        {/* SUMMARY */}

        <section className="manage-styles-summary">

          <div className="manage-style-summary-card">

            <div className="manage-style-summary-icon">

              <Palette size={20} />

            </div>


            <div className="manage-style-summary-content">

              <span>
                Total Styles
              </span>

              <strong>
                {totalStyles}
              </strong>

            </div>

          </div>


          <div className="manage-style-summary-card">

            <div className="manage-style-summary-icon">

              <Sparkles size={20} />

            </div>


            <div className="manage-style-summary-content">

              <span>
                Active Styles
              </span>

              <strong>
                {activeStyles}
              </strong>

            </div>

          </div>


          <div className="manage-style-summary-card">

            <div className="manage-style-summary-icon">

              <ImageIcon size={20} />

            </div>


            <div className="manage-style-summary-content">

              <span>
                Total Designs
              </span>

              <strong>
                {totalDesigns}
              </strong>

            </div>

          </div>

        </section>


        {/* TOOLBAR */}

        <section className="manage-styles-toolbar">

          <div className="manage-styles-search">

            <Search size={17} />


            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search styles, categories or descriptions..."
            />


            {searchTerm && (

              <button
                type="button"
                className="manage-styles-search-clear"
                onClick={() =>
                  setSearchTerm("")
                }
                aria-label="Clear search"
              >

                <X size={14} />

              </button>

            )}

          </div>


          <div
            className="manage-styles-filter-group"
            ref={filterGroupRef}
          >

            <FilterSelect
              icon={Filter}
              value={
                categoryFilter
              }
              options={
                categoryOptions
              }
              isOpen={
                openFilter ===
                "category"
              }
              onToggle={() =>
                handleFilterToggle(
                  "category"
                )
              }
              onSelect={
                selectCategory
              }
            />


            <FilterSelect
              icon={Sparkles}
              value={
                statusFilter
              }
              options={
                statusOptions
              }
              isOpen={
                openFilter ===
                "status"
              }
              onToggle={() =>
                handleFilterToggle(
                  "status"
                )
              }
              onSelect={
                selectStatus
              }
            />


            <button
              type="button"
              className="manage-styles-reset"
              onClick={
                resetFilters
              }
            >

              <X size={14} />

              Reset

            </button>

          </div>

        </section>


        {/* RESULTS */}

        <div className="manage-styles-results-info">

          Showing{" "}

          <strong>
            {filteredStyles.length}
          </strong>

          {" "}of{" "}

          <strong>
            {styles.length}
          </strong>

          {" "}styles

        </div>


        {/* STYLE GRID */}

        {filteredStyles.length >
        0 ? (

          <section className="manage-styles-grid">

            {filteredStyles.map(
              (style) => (

                <article
                  className="manage-style-card"
                  key={style.id}
                >

                  {/* IMAGE */}

                  <div className="manage-style-card-image">

                    {style.image && (

                      <img
                        src={
                          style.image
                        }
                        alt={`${style.name} interior style`}
                        onError={
                          handleCardImageError
                        }
                      />

                    )}


                    {!style.image && (

                      <div
                        className="manage-style-card-image-fallback"
                        style={{
                          display:
                            "flex",
                        }}
                      >

                        <ImageIcon
                          size={27}
                        />

                        <span>
                          No image added
                        </span>

                      </div>

                    )}


                    {style.image && (

                      <div
                        className="manage-style-card-image-fallback"
                        style={{
                          display:
                            "none",
                        }}
                      >

                        <ImageIcon
                          size={27}
                        />

                        <span>
                          Image unavailable
                        </span>

                      </div>

                    )}


                    <div className="manage-style-card-image-overlay" />


                    <span
                      className={`manage-style-status ${String(
                        style.status ||
                          ""
                      ).toLowerCase()}`}
                    >
                      {style.status}
                    </span>


                    {style.image && (

                      <span className="manage-style-image-name">

                        <ImageIcon
                          size={11}
                        />

                        Style image

                      </span>

                    )}

                  </div>


                  {/* CARD TOP */}

                  <div className="manage-style-card-top">

                    <div className="manage-style-card-icon">

                      <Palette
                        size={19}
                      />

                    </div>


                    <span className="manage-style-category">

                      {style.category}

                    </span>

                  </div>


                  {/* CONTENT */}

                  <div className="manage-style-card-content">

                    <div className="manage-style-title-row">

                      <h2>
                        {style.name}
                      </h2>

                    </div>


                    <p>
                      {style.description}
                    </p>

                  </div>


                  {/* META */}

                  <div className="manage-style-card-meta">

                    <div>

                      <span>
                        Category
                      </span>

                      <strong>
                        {style.category}
                      </strong>

                    </div>


                    <div>

                      <span>
                        Designs
                      </span>

                      <strong>
                        {style.designs ||
                          0}
                      </strong>

                    </div>

                  </div>


                  {/* ACTIONS */}

                  <div className="manage-style-card-actions">

                    <button
                      type="button"
                      className="manage-style-edit"
                      onClick={() =>
                        openEditModal(
                          style
                        )
                      }
                    >

                      <Edit3
                        size={14}
                      />

                      Edit

                    </button>


                    <button
                      type="button"
                      className="manage-style-delete"
                      onClick={() =>
                        openDeleteModal(
                          style
                        )
                      }
                    >

                      <Trash2
                        size={14}
                      />

                      Delete

                    </button>

                  </div>

                </article>

              )
            )}

          </section>

        ) : (

          <section className="manage-styles-empty">

            <div className="manage-styles-empty-icon">

              <Search
                size={22}
              />

            </div>


            <h2>
              No styles found
            </h2>


            <p>
              Try changing your search
              or filter selection.
            </p>


            <button
              type="button"
              onClick={
                resetFilters
              }
            >
              Clear Filters
            </button>

          </section>

        )}


        {/* FOOTER */}

        <footer className="manage-styles-footer">

          <span>
            RoomRevive AI · Style Administration
          </span>

          <span>
            {styles.length} styles in library
          </span>

        </footer>

      </main>


      {/* =====================================================
          CREATE / EDIT MODAL
      ===================================================== */}

      {modalOpen && (

        <div
          className="manage-style-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              closeModal();
            }

          }}
        >

          <div className="manage-style-modal">

            <div className="manage-style-modal-header">

              <div>

                <span className="manage-style-modal-eyebrow">

                  {editingStyle
                    ? "Update Style"
                    : "New Style"}

                </span>


                <h2>

                  {editingStyle
                    ? "Edit Interior Style"
                    : "Add New Style"}

                </h2>


                <p>
                  Add the style information
                  and visual reference used by
                  RoomRevive AI.
                </p>

              </div>


              <button
                type="button"
                className="manage-style-modal-close"
                onClick={
                  closeModal
                }
                aria-label="Close modal"
              >

                <X size={17} />

              </button>

            </div>


            <form
              className="manage-style-form"
              onSubmit={
                handleSaveStyle
              }
            >

              {/* STYLE NAME */}

              <div className="manage-style-form-group">

                <label htmlFor="style-name">
                  Style Name
                </label>


                <input
                  id="style-name"
                  name="name"
                  type="text"
                  value={
                    formData.name
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="e.g. Modern Elegance"
                  required
                />

              </div>


              {/* DESCRIPTION */}

              <div className="manage-style-form-group">

                <label htmlFor="style-description">
                  Description
                </label>


                <textarea
                  id="style-description"
                  name="description"
                  value={
                    formData.description
                  }
                  onChange={
                    handleInputChange
                  }
                  placeholder="Describe this interior style..."
                  required
                />

              </div>


              {/* CATEGORY + STATUS */}

              <div className="manage-style-form-row">

                <div className="manage-style-form-group">

                  <label htmlFor="style-category">
                    Category
                  </label>


                  <input
                    id="style-category"
                    name="category"
                    type="text"
                    value={
                      formData.category
                    }
                    onChange={
                      handleInputChange
                    }
                    placeholder="e.g. Modern"
                    required
                  />

                </div>


                {/* STATUS */}

                <div
                  className="manage-style-form-group"
                  ref={
                    statusMenuRef
                  }
                >

                  <label>
                    Status
                  </label>


                  <div
                    className={`manage-style-status-select ${
                      statusMenuOpen
                        ? "is-open"
                        : ""
                    }`}
                  >

                    <button
                      type="button"
                      className="manage-style-status-trigger"
                      onClick={() =>
                        setStatusMenuOpen(
                          (previous) =>
                            !previous
                        )
                      }
                      aria-haspopup="listbox"
                      aria-expanded={
                        statusMenuOpen
                      }
                    >

                      <span>
                        {formData.status}
                      </span>


                      <ChevronDown
                        size={16}
                        className="manage-style-status-chevron"
                      />

                    </button>


                    <div
                      className="manage-style-status-menu"
                      role="listbox"
                      aria-hidden={
                        !statusMenuOpen
                      }
                    >

                      {modalStatusOptions.map(
                        (status) => {

                          const selected =
                            formData.status ===
                            status;


                          return (

                            <button
                              type="button"
                              key={status}
                              role="option"
                              aria-selected={
                                selected
                              }
                              className={`manage-style-status-option ${
                                selected
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() => {

                                setFormData(
                                  (previous) => ({
                                    ...previous,
                                    status,
                                  })
                                );

                                setStatusMenuOpen(
                                  false
                                );
                              }}
                            >

                              <span>
                                {status}
                              </span>


                              {selected && (
                                <Check
                                  size={15}
                                />
                              )}

                            </button>

                          );
                        }
                      )}

                    </div>

                  </div>

                </div>

              </div>


              {/* STYLE IMAGE */}

              <div className="manage-style-form-group">

                <label>
                  Style Image
                </label>


                <div className="manage-style-image-upload">

                  <input
                    id="style-image"
                    className="manage-style-image-input"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={
                      handleImageChange
                    }
                  />


                  {formData.image ? (

                    <div className="manage-style-image-preview">

                      <img
                        src={
                          formData.image
                        }
                        alt="Style preview"
                      />


                      <div className="manage-style-image-preview-overlay">

                        <label
                          htmlFor="style-image"
                          className="manage-style-image-change"
                        >

                          <Upload
                            size={14}
                          />

                          Change Image

                        </label>


                        <button
                          type="button"
                          className="manage-style-image-remove"
                          onClick={
                            removeFormImage
                          }
                        >

                          <Trash2
                            size={14}
                          />

                          Remove

                        </button>

                      </div>

                    </div>

                  ) : (

                    <label
                      htmlFor="style-image"
                      className="manage-style-image-dropzone"
                    >

                      <span className="manage-style-image-upload-icon">

                        <Upload
                          size={20}
                        />

                      </span>


                      <strong>
                        Upload Style Image
                      </strong>


                      <span>
                        Click to choose an image
                      </span>


                      <small>
                        JPG, PNG or WEBP
                      </small>

                    </label>

                  )}

                </div>

              </div>


              {/* FORM ACTIONS */}

              <div className="manage-style-form-actions">

                <button
                  type="button"
                  className="manage-style-cancel"
                  onClick={
                    closeModal
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="manage-style-save"
                >

                  {editingStyle ? (

                    <>
                      <Check
                        size={14}
                      />

                      Update Style
                    </>

                  ) : (

                    <>
                      <Plus
                        size={14}
                      />

                      Create Style
                    </>

                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =====================================================
          DELETE CONFIRMATION MODAL
      ===================================================== */}

      {deleteTarget && (

        <div
          className="manage-style-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              closeDeleteModal();
            }

          }}
        >

          <div className="manage-style-delete-modal">

            <div className="manage-style-delete-icon">

              <Trash2
                size={23}
              />

            </div>


            <span className="manage-style-modal-eyebrow">

              Delete Style

            </span>


            <h2>
              Remove "{deleteTarget.name}"?
            </h2>


            <p>
              Are you sure you want to remove
              this style from the RoomRevive AI
              style library? You can restore it
              using the Undo option after
              deletion.
            </p>


            <div className="manage-style-delete-actions">

              <button
                type="button"
                className="manage-style-cancel"
                onClick={
                  closeDeleteModal
                }
              >
                Cancel
              </button>


              <button
                type="button"
                className="manage-style-confirm-delete"
                onClick={
                  confirmDelete
                }
              >

                <Trash2
                  size={14}
                />

                Delete Style

              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}


export default ManageStyles;
