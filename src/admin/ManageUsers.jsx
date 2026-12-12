import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Check,
  ChevronDown,
  Edit3,
  Filter,
  Mail,
  MoreHorizontal,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";

import AdminSidebar from "../components/AdminSidebar";

import "./ManageUsers.css";


/* =========================================================
   STORAGE
========================================================= */

const USERS_KEY = "roomReviveUsers";

const USERS_UPDATED_EVENT = "roomReviveUsersUpdated";


/* =========================================================
   FILTER OPTIONS
========================================================= */

const roleOptions = ["All Roles", "Admin", "User"];

const statusOptions = ["All Status", "Active", "Inactive"];


/* =========================================================
   EDIT MODAL DROPDOWN OPTIONS
========================================================= */

const modalRoleOptions = ["User", "Admin"];

const modalStatusOptions = ["Active", "Inactive"];


/* =========================================================
   HELPERS
========================================================= */

const getSavedUsers = () => {
  try {
    const savedUsers = localStorage.getItem(USERS_KEY);

    if (!savedUsers) {
      return [];
    }

    const parsedUsers = JSON.parse(savedUsers);

    return Array.isArray(parsedUsers)
      ? parsedUsers
      : [];
  } catch {
    return [];
  }
};


const saveUsers = (users) => {
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify(users)
  );
};


const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};


const formatDate = (dateValue) => {
  if (!dateValue) {
    return "—";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};


const formatLastActive = (dateValue) => {
  if (!dateValue) {
    return "Never";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  const now = new Date();

  const difference =
    now.getTime() - date.getTime();

  const seconds = Math.floor(
    difference / 1000
  );

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(
    seconds / 60
  );

  if (minutes < 60) {
    return `${minutes} ${
      minutes === 1 ? "min" : "mins"
    } ago`;
  }

  const hours = Math.floor(
    minutes / 60
  );

  if (hours < 24) {
    return `${hours} ${
      hours === 1 ? "hour" : "hours"
    } ago`;
  }

  const days = Math.floor(
    hours / 24
  );

  if (days < 7) {
    return `${days} ${
      days === 1 ? "day" : "days"
    } ago`;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};


const normalizeUser = (user) => {
  const name = user?.name || "Unnamed User";

  return {
    ...user,

    id:
      user?.id ??
      Date.now().toString(),

    name,

    email: user?.email || "",

    role: user?.role || "User",

    status: user?.status || "Active",

    joined:
      user?.joined ||
      user?.createdAt ||
      new Date().toISOString(),

    lastActive:
      user?.lastActive ||
      null,

    avatar:
      user?.avatar ||
      getInitials(name),
  };
};


const getNormalizedUsers = () => {
  return getSavedUsers().map(normalizeUser);
};


/* =========================================================
   COMPONENT
========================================================= */

function ManageUsers() {
  const [users, setUsers] = useState(
    getNormalizedUsers
  );

  const [search, setSearch] = useState("");

  const [roleFilter, setRoleFilter] =
    useState("All Roles");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [openFilter, setOpenFilter] =
    useState(null);

  const filterGroupRef = useRef(null);

  const [editingUser, setEditingUser] =
    useState(null);

  const [deleteUser, setDeleteUser] =
    useState(null);

  const [toast, setToast] =
    useState(null);


  /* =========================================================
     MORE MENU
  ========================================================= */

  const [moreUserId, setMoreUserId] =
    useState(null);

  const moreMenuRef = useRef(null);


  /* =========================================================
     EDIT MODAL DROPDOWNS
     null | "role" | "status"
  ========================================================= */

  const [modalMenu, setModalMenu] =
    useState(null);

  const modalSelectRef = useRef(null);


  /* =========================================================
     LOAD USERS
  ========================================================= */

  const loadUsers = () => {
    const savedUsers = getNormalizedUsers();

    setUsers(savedUsers);
  };


  /* =========================================================
     LISTEN FOR USER UPDATES
  ========================================================= */

  useEffect(() => {
    const handleUsersUpdated = () => {
      loadUsers();
    };

    const handleStorage = (event) => {
      if (event.key === USERS_KEY) {
        loadUsers();
      }
    };

    window.addEventListener(
      USERS_UPDATED_EVENT,
      handleUsersUpdated
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        USERS_UPDATED_EVENT,
        handleUsersUpdated
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);


  /* =========================================================
     CLOSE FILTER / MORE DROPDOWNS
  ========================================================= */

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        filterGroupRef.current &&
        !filterGroupRef.current.contains(
          event.target
        )
      ) {
        setOpenFilter(null);
      }

      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(
          event.target
        )
      ) {
        setMoreUserId(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenFilter(null);
        setMoreUserId(null);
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
     CLOSE EDIT MODAL DROPDOWNS
  ========================================================= */

  useEffect(() => {
    const handleModalOutsideClick = (event) => {
      if (
        modalSelectRef.current &&
        !modalSelectRef.current.contains(
          event.target
        )
      ) {
        setModalMenu(null);
      }
    };

    const handleModalEscape = (event) => {
      if (event.key === "Escape") {
        setModalMenu(null);
      }
    };

    document.addEventListener(
      "mousedown",
      handleModalOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleModalEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleModalOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleModalEscape
      );
    };
  }, []);


  /* =========================================================
     TOAST
  ========================================================= */

  const showToast = (title, message) => {
    setToast({
      title,
      message,
    });

    window.setTimeout(() => {
      setToast(null);
    }, 3500);
  };


  /* =========================================================
     FILTERED USERS
  ========================================================= */

  const filteredUsers = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return users.filter((user) => {
      const name =
        user.name?.toLowerCase() || "";

      const email =
        user.email?.toLowerCase() || "";

      const matchesSearch =
        !query ||
        name.includes(query) ||
        email.includes(query);

      const matchesRole =
        roleFilter === "All Roles" ||
        user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        user.status === statusFilter;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [
    users,
    search,
    roleFilter,
    statusFilter,
  ]);


  /* =========================================================
     STATS
  ========================================================= */

  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) =>
      user.status === "Active"
  ).length;

  const inactiveUsers = users.filter(
    (user) =>
      user.status === "Inactive"
  ).length;

  const adminUsers = users.filter(
    (user) =>
      user.role === "Admin"
  ).length;


  /* =========================================================
     UPDATE USER
  ========================================================= */

  const handleUpdateUser = (
    updatedUser
  ) => {
    const normalizedUpdatedUser = {
      ...updatedUser,

      avatar: getInitials(
        updatedUser.name
      ),
    };

    const currentUsers =
      getSavedUsers();

    const updatedUsers =
      currentUsers.map((user) =>
        String(user.id) ===
        String(updatedUser.id)
          ? {
              ...user,
              ...normalizedUpdatedUser,
            }
          : user
      );

    saveUsers(updatedUsers);

    setUsers(
      updatedUsers.map(
        normalizeUser
      )
    );

    window.dispatchEvent(
      new Event(
        USERS_UPDATED_EVENT
      )
    );

    setEditingUser(null);

    setModalMenu(null);

    setMoreUserId(null);

    showToast(
      "User Updated",
      `${updatedUser.name} has been updated successfully.`
    );
  };


  /* =========================================================
     DELETE USER
  ========================================================= */

  const handleDeleteUser = () => {
    if (!deleteUser) {
      return;
    }

    const deletedName =
      deleteUser.name;


    /* =======================================================
       GET CURRENTLY LOGGED-IN USER
    ======================================================= */

    let currentUser = null;

    try {
      const savedCurrentUser =
        localStorage.getItem(
          "roomReviveCurrentUser"
        );

      if (savedCurrentUser) {
        currentUser =
          JSON.parse(savedCurrentUser);
      }
    } catch {
      currentUser = null;
    }


    /* =======================================================
       CHECK WHETHER DELETED USER IS CURRENT USER
    ======================================================= */

    const isCurrentUser =
      currentUser &&
      (
        (
          currentUser.id &&
          String(currentUser.id) ===
            String(deleteUser.id)
        ) ||
        (
          currentUser.email &&
          deleteUser.email &&
          currentUser.email.toLowerCase() ===
            deleteUser.email.toLowerCase()
        )
      );


    /* =======================================================
       REMOVE USER FROM USERS LIST
    ======================================================= */

    const currentUsers =
      getSavedUsers();

    const updatedUsers =
      currentUsers.filter(
        (user) =>
          String(user.id) !==
          String(deleteUser.id)
      );

    saveUsers(updatedUsers);

    setUsers(
      updatedUsers.map(
        normalizeUser
      )
    );


    /* =======================================================
       NOTIFY OTHER COMPONENTS / TABS
    ======================================================= */

    window.dispatchEvent(
      new Event(
        USERS_UPDATED_EVENT
      )
    );


    /* =======================================================
       CLOSE DELETE UI
    ======================================================= */

    setDeleteUser(null);

    setMoreUserId(null);


    /* =======================================================
       CURRENT USER DELETED
       → LOGOUT COMPLETELY
    ======================================================= */

    if (isCurrentUser) {

      sessionStorage.setItem(
        "roomReviveLogoutSuccess",
        "true"
      );


      /* -----------------------------------------------------
         REMOVE CURRENT USER SESSION
      ----------------------------------------------------- */

      localStorage.removeItem(
        "roomReviveCurrentUser"
      );


      /* -----------------------------------------------------
         CLEAR DESIGN FLOW DATA
      ----------------------------------------------------- */

      localStorage.removeItem(
        "roomReviveSelectedRoom"
      );

      localStorage.removeItem(
        "roomReviveDesignPreferences"
      );

      localStorage.removeItem(
        "roomReviveGeneratedDesign"
      );

      localStorage.removeItem(
        "roomReviveDesignResult"
      );

      localStorage.removeItem(
        "roomReviveDesignDetailsSource"
      );


      /* -----------------------------------------------------
         CLEAR UPLOADED ROOM IMAGES
      ----------------------------------------------------- */

      try {
        Object.keys(localStorage).forEach(
          (key) => {
            if (
              key.startsWith(
                "roomReviveUploadedImage_"
              )
            ) {
              localStorage.removeItem(
                key
              );
            }
          }
        );
      } catch {
        /* Continue logout if image cleanup fails. */
      }


      /* -----------------------------------------------------
         REDIRECT TO LOGIN
      ----------------------------------------------------- */

      window.location.href =
        "/auth?mode=login";

      return;
    }


    /* =======================================================
       NORMAL ADMIN DELETE
       → ADMIN STAYS ON MANAGE USERS
    ======================================================= */

    showToast(
      "User Deleted",
      `${deletedName} has been removed from users.`
    );
  };


  /* =========================================================
     MORE MENU ACTIONS
  ========================================================= */

  const handleMoreToggle = (
    userId
  ) => {
    setMoreUserId((previous) =>
      String(previous) ===
      String(userId)
        ? null
        : userId
    );
  };


  const handleMoreEdit = (
    user
  ) => {
    setMoreUserId(null);
    setModalMenu(null);
    setEditingUser(user);
  };


  const handleMoreDelete = (
    user
  ) => {
    setMoreUserId(null);
    setDeleteUser(user);
  };


  const handleMoreView = (
    user
  ) => {
    setMoreUserId(null);

    showToast(
      "User Details",
      `${user.name} • ${user.email}`
    );
  };


  /* =========================================================
     CLEAR FILTERS
  ========================================================= */

  const clearFilters = () => {
    setSearch("");

    setRoleFilter("All Roles");

    setStatusFilter("All Status");

    setOpenFilter(null);
  };


  /* =========================================================
     FILTER TOGGLE
  ========================================================= */

  const handleFilterToggle = (
    filterName
  ) => {
    setOpenFilter((previous) =>
      previous === filterName
        ? null
        : filterName
    );
  };


  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="manage-users-page">

      <AdminSidebar />


      {/* =====================================================
          MOBILE HEADER
      ===================================================== */}

      <div className="manage-users-mobile-header">

        <div className="manage-users-mobile-brand">
          <span>ROOMREVIVE</span>
          <small>AI ADMIN</small>
        </div>

      </div>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="manage-users-main">

        {/* ===================================================
            HEADER
        =================================================== */}

        <section className="manage-users-header">

          <div className="manage-users-heading">

            <span className="manage-users-eyebrow">
              USER MANAGEMENT
            </span>

            <h1>
              Manage Users
            </h1>

            <p>
              View, manage and monitor all users
              registered on RoomRevive-AI.
            </p>

          </div>

        </section>


        {/* ===================================================
            SUMMARY
        =================================================== */}

        <section className="manage-users-summary">

          <div className="manage-users-summary-card">

            <div className="manage-users-summary-icon">
              <Users size={18} />
            </div>

            <div>
              <span>Total Users</span>
              <strong>{totalUsers}</strong>
            </div>

          </div>


          <div className="manage-users-summary-card">

            <div className="manage-users-summary-icon">
              <UserCheck size={18} />
            </div>

            <div>
              <span>Active Users</span>
              <strong>{activeUsers}</strong>
            </div>

          </div>


          <div className="manage-users-summary-card">

            <div className="manage-users-summary-icon">
              <UserRound size={18} />
            </div>

            <div>
              <span>Inactive Users</span>
              <strong>{inactiveUsers}</strong>
            </div>

          </div>


          <div className="manage-users-summary-card">

            <div className="manage-users-summary-icon">
              <ShieldCheck size={18} />
            </div>

            <div>
              <span>Administrators</span>
              <strong>{adminUsers}</strong>
            </div>

          </div>

        </section>


        {/* ===================================================
            TOOLBAR
        =================================================== */}

        <section className="manage-users-toolbar">

          <div className="manage-users-search">

            <Search size={17} />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search users by name or email..."
            />

            {search && (
              <button
                type="button"
                className="manage-users-search-clear"
                onClick={() =>
                  setSearch("")
                }
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}

          </div>


          <div
            className="manage-users-filter-group"
            ref={filterGroupRef}
          >

            {/* =================================================
                ROLE FILTER
            ================================================= */}

            <div
              className={`manage-users-filter ${
                openFilter === "role"
                  ? "is-open"
                  : ""
              }`}
            >

              <Filter size={16} />

              <button
                type="button"
                className="manage-users-filter-trigger"
                onClick={() =>
                  handleFilterToggle(
                    "role"
                  )
                }
                aria-haspopup="listbox"
                aria-expanded={
                  openFilter === "role"
                }
              >

                <span>
                  {roleFilter}
                </span>

                <ChevronDown
                  size={15}
                  className="manage-users-filter-chevron"
                />

              </button>


              {openFilter === "role" && (
                <div
                  className="manage-users-filter-menu"
                  role="listbox"
                >

                  {roleOptions.map(
                    (role) => {
                      const selected =
                        roleFilter === role;

                      return (
                        <button
                          type="button"
                          key={role}
                          role="option"
                          aria-selected={
                            selected
                          }
                          className={`manage-users-filter-option ${
                            selected
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => {
                            setRoleFilter(
                              role
                            );

                            setOpenFilter(
                              null
                            );
                          }}
                        >

                          <span>
                            {role}
                          </span>

                          {selected && (
                            <Check
                              size={14}
                            />
                          )}

                        </button>
                      );
                    }
                  )}

                </div>
              )}

            </div>


            {/* =================================================
                STATUS FILTER
            ================================================= */}

            <div
              className={`manage-users-filter ${
                openFilter === "status"
                  ? "is-open"
                  : ""
              }`}
            >

              <Sparkles size={16} />

              <button
                type="button"
                className="manage-users-filter-trigger"
                onClick={() =>
                  handleFilterToggle(
                    "status"
                  )
                }
                aria-haspopup="listbox"
                aria-expanded={
                  openFilter === "status"
                }
              >

                <span>
                  {statusFilter}
                </span>

                <ChevronDown
                  size={15}
                  className="manage-users-filter-chevron"
                />

              </button>


              {openFilter === "status" && (
                <div
                  className="manage-users-filter-menu"
                  role="listbox"
                >

                  {statusOptions.map(
                    (status) => {
                      const selected =
                        statusFilter ===
                        status;

                      return (
                        <button
                          type="button"
                          key={status}
                          role="option"
                          aria-selected={
                            selected
                          }
                          className={`manage-users-filter-option ${
                            selected
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => {
                            setStatusFilter(
                              status
                            );

                            setOpenFilter(
                              null
                            );
                          }}
                        >

                          <span>
                            {status}
                          </span>

                          {selected && (
                            <Check
                              size={14}
                            />
                          )}

                        </button>
                      );
                    }
                  )}

                </div>
              )}

            </div>


            {/* =================================================
                RESET
            ================================================= */}

            {(search ||
              roleFilter !==
                "All Roles" ||
              statusFilter !==
                "All Status") && (

              <button
                type="button"
                className="manage-users-reset"
                onClick={clearFilters}
              >
                <X size={14} />

                Reset
              </button>

            )}

          </div>

        </section>


        {/* ===================================================
            USERS CARD
        =================================================== */}

        <section className="manage-users-card">

          <div className="manage-users-card-header">

            <div>

              <span className="manage-users-card-eyebrow">
                DIRECTORY
              </span>

              <h2>
                All Users
              </h2>

            </div>

            <span className="manage-users-count">

              {filteredUsers.length}{" "}

              {filteredUsers.length === 1
                ? "user"
                : "users"}

            </span>

          </div>


          {/* =================================================
              TABLE
          ================================================= */}

          <div className="manage-users-table-wrapper">

            {filteredUsers.length > 0 ? (

              <table className="manage-users-table">

                <thead>

                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Last Active</th>
                    <th>Actions</th>
                  </tr>

                </thead>


                <tbody>

                  {filteredUsers.map(
                    (user) => (

                    <tr key={user.id}>

                      {/* USER */}

                      <td>

                        <div className="manage-users-user">

                          <div className="manage-users-avatar">
                            {user.avatar}
                          </div>

                          <div className="manage-users-user-info">

                            <strong>
                              {user.name}
                            </strong>

                            <span>
                              <Mail size={11} />
                              {user.email}
                            </span>

                          </div>

                        </div>

                      </td>


                      {/* ROLE */}

                      <td>

                        <span
                          className={`manage-users-role ${
                            user.role.toLowerCase()
                          }`}
                        >
                          {user.role}
                        </span>

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={`manage-users-status ${
                            user.status.toLowerCase()
                          }`}
                        >

                          <span className="status-dot" />

                          {user.status}

                        </span>

                      </td>


                      {/* JOINED */}

                      <td>

                        <span className="manage-users-date">
                          {formatDate(
                            user.joined
                          )}
                        </span>

                      </td>


                      {/* LAST ACTIVE */}

                      <td>

                        <span className="manage-users-last-active">
                          {formatLastActive(
                            user.lastActive
                          )}
                        </span>

                      </td>


                      {/* ACTIONS */}

                      <td>

                        <div
                          className="manage-users-actions"
                          ref={
                            String(
                              moreUserId
                            ) ===
                            String(user.id)
                              ? moreMenuRef
                              : null
                          }
                        >

                          <button
                            type="button"
                            className="manage-users-action edit"
                            title="Edit user"
                            onClick={() => {
                              setModalMenu(
                                null
                              );

                              setMoreUserId(
                                null
                              );

                              setEditingUser(
                                user
                              );
                            }}
                          >
                            <Edit3 size={14} />
                          </button>


                          <button
                            type="button"
                            className="manage-users-action delete"
                            title="Delete user"
                            onClick={() =>
                              setDeleteUser(
                                user
                              )
                            }
                          >
                            <Trash2 size={14} />
                          </button>


                          <button
                            type="button"
                            className="manage-users-action more"
                            title="More options"
                            onClick={() =>
                              handleMoreToggle(
                                user.id
                              )
                            }
                            aria-expanded={
                              String(
                                moreUserId
                              ) ===
                              String(user.id)
                            }
                          >
                            <MoreHorizontal
                              size={14}
                            />
                          </button>


                          {String(
                            moreUserId
                          ) ===
                            String(
                              user.id
                            ) && (

                            <div className="manage-users-more-menu">

                              <button
                                type="button"
                                onClick={() =>
                                  handleMoreView(
                                    user
                                  )
                                }
                              >
                                <UserRound
                                  size={14}
                                />

                                View Details
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleMoreEdit(
                                    user
                                  )
                                }
                              >
                                <Edit3
                                  size={14}
                                />

                                Edit User
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleMoreDelete(
                                    user
                                  )
                                }
                              >
                                <Trash2
                                  size={14}
                                />

                                Delete User
                              </button>

                            </div>

                          )}

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            ) : (

              <div className="manage-users-empty">

                <div className="manage-users-empty-icon">
                  <Users size={25} />
                </div>

                <h3>
                  No users found
                </h3>

                <p>
                  Try changing your search or
                  filter settings.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>

              </div>

            )}

          </div>

        </section>


        {/* ===================================================
            FOOTER
        =================================================== */}

        <footer className="manage-users-footer">

          <span>
            RoomRevive-AI Admin Panel
          </span>

          <span>
            User Directory
          </span>

        </footer>

      </main>


      {/* =====================================================
          EDIT MODAL
      ===================================================== */}

      {editingUser && (

        <div
          className="manage-users-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              setEditingUser(null);
              setModalMenu(null);
            }

          }}
        >

          <div className="manage-users-modal">

            <div className="manage-users-modal-header">

              <div>

                <span className="manage-users-modal-eyebrow">
                  USER DETAILS
                </span>

                <h2>
                  Edit User
                </h2>

                <p>
                  Update the user's information
                  and account status.
                </p>

              </div>


              <button
                type="button"
                className="manage-users-modal-close"
                onClick={() => {
                  setEditingUser(
                    null
                  );

                  setModalMenu(null);
                }}
              >
                <X size={17} />
              </button>

            </div>


            <form
              className="manage-users-form"
              onSubmit={(event) => {

                event.preventDefault();

                handleUpdateUser(
                  editingUser
                );

              }}
            >

              {/* NAME */}

              <div className="manage-users-form-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  value={
                    editingUser.name
                  }
                  onChange={(event) =>
                    setEditingUser({
                      ...editingUser,
                      name:
                        event.target.value,
                    })
                  }
                  required
                />

              </div>


              {/* EMAIL */}

              <div className="manage-users-form-group">

                <label>
                  Email Address
                </label>

                <input
                  type="email"
                  value={
                    editingUser.email
                  }
                  onChange={(event) =>
                    setEditingUser({
                      ...editingUser,
                      email:
                        event.target.value,
                    })
                  }
                  required
                />

              </div>


              {/* ROLE + STATUS */}

              <div
                className="manage-users-form-row"
                ref={modalSelectRef}
              >

                {/* ROLE */}

                <div className="manage-users-form-group">

                  <label>
                    Role
                  </label>

                  <div
                    className={`manage-users-select ${
                      modalMenu === "role"
                        ? "is-open"
                        : ""
                    }`}
                  >

                    <button
                      type="button"
                      className="manage-users-select-trigger"
                      onClick={() =>
                        setModalMenu(
                          (previous) =>
                            previous ===
                            "role"
                              ? null
                              : "role"
                        )
                      }
                      aria-haspopup="listbox"
                      aria-expanded={
                        modalMenu ===
                        "role"
                      }
                    >

                      <span>
                        {
                          editingUser.role
                        }
                      </span>

                      <ChevronDown
                        size={16}
                        className="manage-users-select-chevron"
                      />

                    </button>


                    {modalMenu ===
                      "role" && (
                      <div
                        className="manage-users-select-menu"
                        role="listbox"
                      >

                        {modalRoleOptions.map(
                          (role) => {
                            const selected =
                              editingUser.role ===
                              role;

                            return (
                              <button
                                type="button"
                                key={role}
                                role="option"
                                aria-selected={
                                  selected
                                }
                                className={`manage-users-select-option ${
                                  selected
                                    ? "selected"
                                    : ""
                                }`}
                                onClick={() => {
                                  setEditingUser(
                                    {
                                      ...editingUser,
                                      role,
                                    }
                                  );

                                  setModalMenu(
                                    null
                                  );
                                }}
                              >

                                <span>
                                  {role}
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
                    )}

                  </div>

                </div>


                {/* STATUS */}

                <div className="manage-users-form-group">

                  <label>
                    Status
                  </label>

                  <div
                    className={`manage-users-select ${
                      modalMenu === "status"
                        ? "is-open"
                        : ""
                    }`}
                  >

                    <button
                      type="button"
                      className="manage-users-select-trigger"
                      onClick={() =>
                        setModalMenu(
                          (previous) =>
                            previous ===
                            "status"
                              ? null
                              : "status"
                        )
                      }
                      aria-haspopup="listbox"
                      aria-expanded={
                        modalMenu ===
                        "status"
                      }
                    >

                      <span>
                        {
                          editingUser.status
                        }
                      </span>

                      <ChevronDown
                        size={16}
                        className="manage-users-select-chevron"
                      />

                    </button>


                    {modalMenu ===
                      "status" && (
                      <div
                        className="manage-users-select-menu"
                        role="listbox"
                      >

                        {modalStatusOptions.map(
                          (status) => {
                            const selected =
                              editingUser.status ===
                              status;

                            return (
                              <button
                                type="button"
                                key={status}
                                role="option"
                                aria-selected={
                                  selected
                                }
                                className={`manage-users-select-option ${
                                  selected
                                    ? "selected"
                                    : ""
                                }`}
                                onClick={() => {
                                  setEditingUser(
                                    {
                                      ...editingUser,
                                      status,
                                    }
                                  );

                                  setModalMenu(
                                    null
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
                    )}

                  </div>

                </div>

              </div>


              {/* FORM ACTIONS */}

              <div className="manage-users-form-actions">

                <button
                  type="button"
                  className="manage-users-cancel"
                  onClick={() => {
                    setEditingUser(
                      null
                    );

                    setModalMenu(null);
                  }}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="manage-users-save"
                >

                  <Check size={15} />

                  Save Changes

                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =====================================================
          DELETE MODAL
      ===================================================== */}

      {deleteUser && (

        <div
          className="manage-users-modal-overlay"
          onMouseDown={(event) => {

            if (
              event.target ===
              event.currentTarget
            ) {
              setDeleteUser(null);
            }

          }}
        >

          <div className="manage-users-delete-modal">

            <div className="manage-users-delete-icon">
              <Trash2 size={22} />
            </div>


            <span className="manage-users-modal-eyebrow">
              DELETE USER
            </span>


            <h2>
              Remove this user?
            </h2>


            <p>

              Are you sure you want to remove{" "}

              <strong>
                {deleteUser.name}
              </strong>

              ?

              This action cannot be undone.

            </p>


            <div className="manage-users-delete-actions">

              <button
                type="button"
                className="manage-users-cancel"
                onClick={() =>
                  setDeleteUser(
                    null
                  )
                }
              >
                Cancel
              </button>


              <button
                type="button"
                className="manage-users-confirm-delete"
                onClick={
                  handleDeleteUser
                }
              >

                <Trash2 size={14} />

                Delete User

              </button>

            </div>

          </div>

        </div>

      )}


      {/* =====================================================
          TOAST
      ===================================================== */}

      {toast && (

        <div className="manage-users-toast">

          <div className="manage-users-toast-icon">
            <Check size={18} />
          </div>


          <div className="manage-users-toast-content">

            <strong>
              {toast.title}
            </strong>

            <span>
              {toast.message}
            </span>

          </div>


          <button
            type="button"
            className="manage-users-toast-close"
            onClick={() =>
              setToast(null)
            }
          >
            <X size={14} />
          </button>

        </div>

      )}

    </div>
  );
}


/* =========================================================
   EXPORT
========================================================= */

export default ManageUsers;