import {
  BarChart3,
  ChevronRight,
  Home,
  LayoutDashboard,
  LogOut,
  Palette,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import logo from "../assets/logo.png";

import "./AdminSidebar.css";


function AdminSidebar({ isOpen, onClose }) {
  const navigate = useNavigate();


  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = () => {
    /*
      One-time flag. AdminLogin reads it,
      shows "Admin logout successful!" and
      then removes it.
    */
    localStorage.setItem(
      "roomReviveAdminLogoutSuccess",
      "Admin logout successful!"
    );

    localStorage.removeItem("roomReviveAdminAuth");
    localStorage.removeItem("roomReviveAdminName");

    navigate("/admin/login");
  };


  /* =========================================
     NAVIGATION ITEMS
  ========================================= */

  const navigationItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },

    {
      label: "Manage Styles",
      path: "/admin/styles",
      icon: Palette,
    },

    {
      label: "Manage Rooms",
      path: "/admin/rooms",
      icon: Home,
    },

    {
      label: "Manage Users",
      path: "/admin/users",
      icon: Users,
    },

    {
      label: "Statistics",
      path: "/admin/statistics",
      icon: BarChart3,
    },

    {
      label: "Profile",
      path: "/admin/profile",
      icon: UserRound,
    },
  ];


  /* =========================================
     RENDER
  ========================================= */

  return (
    <>
      <aside
        className={`admin-sidebar ${
          isOpen ? "admin-sidebar-open" : ""
        }`}
      >

        {/* =====================================
            BRAND
        ===================================== */}

        <div className="admin-sidebar-brand">

          <NavLink
            to="/admin/dashboard"
            className="admin-sidebar-logo"
            onClick={onClose}
            aria-label="RoomRevive Admin Dashboard"
          >
            <img
              src={logo}
              alt="RoomRevive"
            />
          </NavLink>


          <div className="admin-sidebar-brand-text">

            <strong>
              RoomRevive
            </strong>

            <span>
              ADMIN PANEL
            </span>

          </div>


          {/* Mobile Close */}

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={onClose}
            aria-label="Close admin sidebar"
          >
            <X size={19} />
          </button>

        </div>


        {/* =====================================
            ADMIN PROFILE SUMMARY
        ===================================== */}

        <div className="admin-sidebar-profile">

          <div className="admin-profile-icon">
            <ShieldCheck size={18} />
          </div>


          <div className="admin-profile-info">

            <strong>
              Administrator
            </strong>

            <span>
              Admin Account
            </span>

          </div>

        </div>


        {/* =====================================
            NAVIGATION
        ===================================== */}

        <nav
          className="admin-sidebar-nav"
          aria-label="Admin navigation"
        >

          <span className="admin-sidebar-section-label">
            Administration
          </span>


          {navigationItems.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `admin-sidebar-link ${
                    isActive ? "active" : ""
                  }`
                }
              >

                <span className="admin-sidebar-link-icon">
                  <Icon size={18} />
                </span>


                <span className="admin-sidebar-link-text">
                  {item.label}
                </span>


                <ChevronRight
                  size={15}
                  className="admin-sidebar-link-arrow"
                />

              </NavLink>
            );

          })}

        </nav>


        {/* =====================================
            BOTTOM AREA
        ===================================== */}

        <div className="admin-sidebar-bottom">

          {/* Security */}

          <div className="admin-sidebar-security">

            <ShieldCheck size={16} />

            <div>

              <strong>
                Secure Admin Access
              </strong>

              <span>
                Protected administration portal
              </span>

            </div>

          </div>


          {/* Logout */}

          <button
            type="button"
            className="admin-sidebar-logout"
            onClick={handleLogout}
          >

            <LogOut size={17} />

            <span>
              Logout
            </span>

          </button>

        </div>

      </aside>


      {/* =======================================
          MOBILE OVERLAY
      ======================================= */}

      <div
        className={`admin-sidebar-overlay ${
          isOpen ? "active" : ""
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

    </>
  );
}


/* =========================================
   EXPORT
========================================= */

export default AdminSidebar;