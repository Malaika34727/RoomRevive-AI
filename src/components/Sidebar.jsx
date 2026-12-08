import {
  LayoutDashboard,
  Sparkles,
  Bookmark,
  UserRound,
  LogOut,
  X,
} from "lucide-react";

import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import logo from "../assets/logo.png";

import "./Sidebar.css";


function Sidebar({
  isOpen = false,
  onClose = () => {},
}) {

  const navigate = useNavigate();

  const location = useLocation();


  /* =========================================
     LOGOUT
  ========================================== */

  const handleLogout = () => {

    /*
      Store one-time logout success flag.

      Auth page will read this flag and
      show "Logout successful!" toast.
    */

    sessionStorage.setItem(
      "roomReviveLogoutSuccess",
      "true"
    );


    /*
      Get the currently logged-in user
      BEFORE removing the current-user key.
    */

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


    /*
      Mark the current user as Inactive
      inside the main users list.

      This makes sure Manage Users shows:

      Logged in  -> Active
      Logged out -> Inactive
    */

    if (currentUser) {

      try {

        const savedUsers =
          localStorage.getItem(
            "roomReviveUsers"
          );

        const users = savedUsers
          ? JSON.parse(savedUsers)
          : [];


        if (Array.isArray(users)) {

          const updatedUsers =
            users.map((user) => {

              const isCurrentUser =
                (
                  currentUser.id &&
                  user.id === currentUser.id
                ) ||
                (
                  currentUser.email &&
                  user.email?.toLowerCase() ===
                    currentUser.email.toLowerCase()
                );


              if (!isCurrentUser) {
                return user;
              }


              return {
                ...user,

                /*
                  User is no longer logged in.
                */

                status: "Inactive",

                /*
                  Keep lastActive unchanged.
                  It represents the user's
                  last successful login time.
                */
              };
            });


          localStorage.setItem(
            "roomReviveUsers",
            JSON.stringify(updatedUsers)
          );


          /*
            Notify Manage Users immediately
            because localStorage "storage"
            event does not fire in the same tab.
          */

          window.dispatchEvent(
            new Event(
              "roomReviveUsersUpdated"
            )
          );
        }

      } catch {
        /*
          Do not stop logout if user-data
          synchronization fails.
        */
      }
    }


    /*
      Remove the currently logged-in user.

      This is important because otherwise
      the previous user can remain logged in
      through localStorage.
    */

    localStorage.removeItem(
      "roomReviveCurrentUser"
    );


    /*
      Clear temporary RoomRevive
      design-flow data.

      This prevents old room/design data
      from appearing after logout.
    */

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
      "roomReviveDesignResult"
    );


    /*
      Clear room-specific uploaded images.

      These are stored like:

      roomReviveUploadedImage_bedroom
      roomReviveUploadedImage_kitchen
      roomReviveUploadedImage_bathroom
      etc.
    */

    const keysToRemove = [];

    for (let i = 0; i < localStorage.length; i++) {

      const key =
        localStorage.key(i);

      if (
        key &&
        key.startsWith(
          "roomReviveUploadedImage_"
        )
      ) {
        keysToRemove.push(key);
      }
    }


    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });


    /*
      Finally go to login page.
    */

    navigate("/auth?mode=login");
  };


  /* =========================================
     CLOSE MOBILE SIDEBAR
  ========================================== */

  const handleNavigation = () => {
    onClose();
  };


  /* =========================================
     CREATE DESIGN FLOW
  ========================================== */

  const designFlowPaths = [
    "/room-selection",
    "/upload-room",
    "/design-preferences",
    "/generating-design",
    "/design-results",
    "/design-details",
  ];

  const isCreateDesignActive =
    designFlowPaths.includes(location.pathname);


  return (
    <>
      {/* =========================================
          MOBILE OVERLAY
      ========================================== */}

      <div
        className={`sidebar-overlay ${
          isOpen ? "active" : ""
        }`}
        onClick={onClose}
      />


      {/* =========================================
          SIDEBAR
      ========================================== */}

      <aside
        className={`sidebar ${
          isOpen ? "open" : ""
        }`}
      >


        {/* =======================================
            MOBILE CLOSE BUTTON
        ======================================== */}

        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>


        {/* =======================================
            BRAND / LOGO
        ======================================== */}

        <div className="sidebar-brand">

          <NavLink
            to="/dashboard"
            className="sidebar-brand-link"
            onClick={handleNavigation}
            aria-label="RoomRevive Dashboard"
          >

            <div className="sidebar-brand-logo">

              <img
                src={logo}
                alt="RoomRevive"
              />

            </div>

          </NavLink>

        </div>


        {/* =======================================
            NAVIGATION
        ======================================== */}

        <nav className="sidebar-navigation">


          {/* =====================================
              WORKSPACE LABEL
          ====================================== */}

          <span className="sidebar-section-label">
            WORKSPACE
          </span>


          {/* =====================================
              DASHBOARD
          ====================================== */}

          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `sidebar-link ${
                isActive ? "active" : ""
              }`
            }
            onClick={handleNavigation}
          >

            <LayoutDashboard size={19} />

            <span>
              Dashboard
            </span>

          </NavLink>


          {/* =====================================
              CREATE DESIGN
          ====================================== */}

          <NavLink
            to="/room-selection"
            className={() =>
              `sidebar-link ${
                isCreateDesignActive
                  ? "active"
                  : ""
              }`
            }
            onClick={handleNavigation}
          >

            <Sparkles size={19} />

            <span>
              Create Design
            </span>

          </NavLink>


          {/* =====================================
              SAVED DESIGNS
          ====================================== */}

          <NavLink
            to="/saved-designs"
            className={({ isActive }) =>
              `sidebar-link ${
                isActive ? "active" : ""
              }`
            }
            onClick={handleNavigation}
          >

            <Bookmark size={19} />

            <span>
              Saved Designs
            </span>

          </NavLink>


          {/* =====================================
              PROFILE
          ====================================== */}

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `sidebar-link ${
                isActive ? "active" : ""
              }`
            }
            onClick={handleNavigation}
          >

            <UserRound size={19} />

            <span>
              Profile
            </span>

          </NavLink>

        </nav>


        {/* =======================================
            BOTTOM
        ======================================== */}

        <div className="sidebar-bottom">

          <div className="sidebar-divider" />


          {/* =====================================
              LOGOUT
          ====================================== */}

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >

            <LogOut size={18} />

            <span>
              Logout
            </span>

          </button>

        </div>

      </aside>
    </>
  );
}


export default Sidebar;