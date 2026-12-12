import { useEffect, useMemo, useState } from "react";

import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  LayoutDashboard,
  Menu,
  Palette,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";

import "./AdminDashboard.css";


/* =========================================
   STORAGE KEYS
========================================= */

const USERS_KEY = "roomReviveUsers";
const SAVED_DESIGNS_KEY = "roomReviveSavedDesigns";
const STYLES_KEY = "roomReviveAdminStyles";

const USERS_UPDATED_EVENT =
  "roomReviveUsersUpdated";

const DESIGNS_UPDATED_EVENT =
  "roomReviveSavedDesignsUpdated";

const STYLES_UPDATED_EVENT =
  "roomReviveStylesUpdated";


/* =========================================
   TOAST FLAG KEY
========================================= */

const ADMIN_LOGIN_SUCCESS_KEY =
  "roomReviveAdminLoginSuccess";


/* =========================================
   STORAGE HELPERS
========================================= */

const getStorageArray = (key) => {
  try {
    const savedData =
      localStorage.getItem(key);

    if (!savedData) {
      return [];
    }

    const parsedData =
      JSON.parse(savedData);

    return Array.isArray(parsedData)
      ? parsedData
      : [];
  } catch {
    return [];
  }
};


/* =========================================
   DATE HELPERS
========================================= */

const getDateValue = (item) => {
  if (!item) {
    return null;
  }

  const possibleDate =
    item.createdAt ||
    item.createdDate ||
    item.savedAt ||
    item.date ||
    item.joined ||
    item.timestamp;

  if (!possibleDate) {
    return null;
  }

  const date =
    new Date(possibleDate);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  return date;
};


const formatDate = (value) => {
  const date = getDateValue({
    date: value,
  });

  if (!date) {
    return "—";
  }

  return date.toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};


/* =========================================
   DESIGN HELPERS
========================================= */

const getDesignName = (design) => {
  return (
    design?.name ||
    design?.title ||
    design?.designName ||
    design?.roomName ||
    "Room Design"
  );
};


const getDesignUser = (
  design,
  users
) => {
  const userId =
    design?.userId ||
    design?.user?.id;

  const userEmail =
    design?.userEmail ||
    design?.email ||
    design?.user?.email;

  const matchedUser =
    users.find(
      (user) =>
        (
          userId &&
          user?.id &&
          String(user.id) ===
            String(userId)
        ) ||
        (
          userEmail &&
          user?.email &&
          user.email.toLowerCase() ===
            userEmail.toLowerCase()
        )
    );

  if (matchedUser) {
    return (
      matchedUser.name ||
      matchedUser.email ||
      "User"
    );
  }

  if (
    typeof design?.user ===
    "string"
  ) {
    return design.user;
  }

  if (
    typeof design?.userName ===
    "string"
  ) {
    return design.userName;
  }

  return "User";
};


const getDesignStyle = (design) => {
  if (
    typeof design?.style ===
    "string"
  ) {
    return design.style;
  }

  if (
    typeof design?.styleName ===
    "string"
  ) {
    return design.styleName;
  }

  if (
    typeof design?.selectedStyle ===
    "string"
  ) {
    return design.selectedStyle;
  }

  if (
    design?.style &&
    typeof design.style ===
      "object"
  ) {
    return (
      design.style.name ||
      design.style.title ||
      "Design Style"
    );
  }

  if (
    design?.selectedStyle &&
    typeof design.selectedStyle ===
      "object"
  ) {
    return (
      design.selectedStyle.name ||
      design.selectedStyle.title ||
      "Design Style"
    );
  }

  return "Room Design";
};


const getDesignStatus = (design) => {
  if (
    typeof design?.status ===
    "string"
  ) {
    return design.status;
  }

  return "Completed";
};


/* =========================================
   WEEKLY ACTIVITY
========================================= */

const getWeeklyActivity = (
  designs
) => {
  const today = new Date();

  const days = [];

  for (
    let index = 6;
    index >= 0;
    index -= 1
  ) {
    const date =
      new Date(today);

    date.setHours(
      0,
      0,
      0,
      0
    );

    date.setDate(
      today.getDate() - index
    );

    days.push(date);
  }

  return days.map((day) => {
    const dayStart =
      new Date(day);

    dayStart.setHours(
      0,
      0,
      0,
      0
    );

    const dayEnd =
      new Date(day);

    dayEnd.setHours(
      23,
      59,
      59,
      999
    );

    const count =
      designs.filter(
        (design) => {
          const designDate =
            getDateValue(design);

          if (!designDate) {
            return false;
          }

          return (
            designDate >=
              dayStart &&
            designDate <=
              dayEnd
          );
        }
      ).length;

    return {
      day: day.toLocaleDateString(
        "en-US",
        {
          weekday: "short",
        }
      ),
      count,
    };
  });
};


/* =========================================
   MAIN COMPONENT
========================================= */

function AdminDashboard() {
  const navigate =
    useNavigate();

  const [
    sidebarOpen,
    setSidebarOpen,
  ] = useState(false);


  /* =========================================
     LOGIN SUCCESS TOAST
  ========================================= */

  const [
    loginToast,
    setLoginToast,
  ] = useState(
    () =>
      localStorage.getItem(
        ADMIN_LOGIN_SUCCESS_KEY
      ) || ""
  );


  useEffect(() => {
    if (!loginToast) {
      return;
    }

    localStorage.removeItem(
      ADMIN_LOGIN_SUCCESS_KEY
    );

    const hideToastTimer =
      setTimeout(() => {
        setLoginToast("");
      }, 3000);

    return () => {
      clearTimeout(
        hideToastTimer
      );
    };
  }, [loginToast]);


  /* =========================================
     ADMIN NAME
  ========================================= */

  const adminName =
    localStorage.getItem(
      "roomReviveAdminName"
    ) ||
    "RoomRevive Admin";


  /* =========================================
     REAL DATA
  ========================================= */

  const [
    users,
    setUsers,
  ] = useState(() =>
    getStorageArray(
      USERS_KEY
    )
  );

  const [
    savedDesigns,
    setSavedDesigns,
  ] = useState(() =>
    getStorageArray(
      SAVED_DESIGNS_KEY
    )
  );

  const [
    styles,
    setStyles,
  ] = useState(() =>
    getStorageArray(
      STYLES_KEY
    )
  );


  /* =========================================
     LOAD / REFRESH DATA
  ========================================= */

  useEffect(() => {
    const handleUsersUpdated =
      () => {
        setUsers(
          getStorageArray(
            USERS_KEY
          )
        );
      };

    const handleDesignsUpdated =
      () => {
        setSavedDesigns(
          getStorageArray(
            SAVED_DESIGNS_KEY
          )
        );
      };

    const handleStylesUpdated =
      () => {
        setStyles(
          getStorageArray(
            STYLES_KEY
          )
        );
      };

    const handleStorage =
      (event) => {
        if (
          event.key ===
          USERS_KEY
        ) {
          setUsers(
            getStorageArray(
              USERS_KEY
            )
          );
        }

        if (
          event.key ===
          SAVED_DESIGNS_KEY
        ) {
          setSavedDesigns(
            getStorageArray(
              SAVED_DESIGNS_KEY
            )
          );
        }

        if (
          event.key ===
          STYLES_KEY
        ) {
          setStyles(
            getStorageArray(
              STYLES_KEY
            )
          );
        }
      };

    window.addEventListener(
      USERS_UPDATED_EVENT,
      handleUsersUpdated
    );

    window.addEventListener(
      DESIGNS_UPDATED_EVENT,
      handleDesignsUpdated
    );

    window.addEventListener(
      STYLES_UPDATED_EVENT,
      handleStylesUpdated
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
        DESIGNS_UPDATED_EVENT,
        handleDesignsUpdated
      );

      window.removeEventListener(
        STYLES_UPDATED_EVENT,
        handleStylesUpdated
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);


  /* =========================================
     ACTIVE STYLES
  ========================================= */

  const activeStyles =
    useMemo(
      () =>
        styles.filter(
          (style) =>
            style?.status ===
            "Active"
        ),
      [styles]
    );


  /* =========================================
     DASHBOARD STATS
  ========================================= */

  const stats =
    useMemo(() => {
      return [
        {
          title:
            "Total Users",
          value:
            users.length.toLocaleString(),
          change: "",
          icon: Users,
        },
        {
          title:
            "Total Designs",
          value:
            savedDesigns.length.toLocaleString(),
          change: "",
          icon: Palette,
        },
        {
          title:
            "Saved Designs",
          value:
            savedDesigns.length.toLocaleString(),
          change: "",
          icon: Sparkles,
        },
        {
          title:
            "Active Styles",
          value:
            activeStyles.length.toLocaleString(),
          change: "",
          icon: BarChart3,
        },
      ];
    }, [
      users,
      savedDesigns,
      activeStyles,
    ]);


  /* =========================================
     WEEKLY ACTIVITY
  ========================================= */

  const weeklyActivity =
    useMemo(
      () =>
        getWeeklyActivity(
          savedDesigns
        ),
      [savedDesigns]
    );


  const maxWeeklyActivity =
    Math.max(
      ...weeklyActivity.map(
        (item) =>
          item.count
      ),
      1
    );


  /* =========================================
     RECENT DESIGNS
  ========================================= */

  const recentDesigns =
    useMemo(() => {
      return [...savedDesigns]
        .sort((a, b) => {
          const dateA =
            getDateValue(
              a
            )?.getTime() ||
            0;

          const dateB =
            getDateValue(
              b
            )?.getTime() ||
            0;

          return (
            dateB - dateA
          );
        })
        .slice(0, 5)
        .map(
          (
            design,
            index
          ) => ({
            id:
              design?.id ||
              design?._id ||
              `${getDesignName(
                design
              )}-${index}`,

            name:
              getDesignName(
                design
              ),

            user:
              getDesignUser(
                design,
                users
              ),

            style:
              getDesignStyle(
                design
              ),

            date:
              formatDate(
                design
              ),

            status:
              getDesignStatus(
                design
              ),
          })
        );
    }, [
      savedDesigns,
      users,
    ]);


  /* =========================================
     CURRENT DATE
  ========================================= */

  const currentDate =
    new Date().toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );


  /* =========================================
     ACTIVITY SUMMARY
  ========================================= */

  const weeklyTotal =
    weeklyActivity.reduce(
      (
        total,
        item
      ) =>
        total +
        item.count,
      0
    );


  return (
    <div className="admin-dashboard-page">

      {/* =====================================
          LOGIN SUCCESS TOAST
      ===================================== */}

      {loginToast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position:
              "fixed",
            top: "24px",
            right: "24px",
            zIndex: 2000,
            width:
              "min(360px, calc(100vw - 32px))",
            display:
              "flex",
            alignItems:
              "center",
            gap: "12px",
            padding:
              "13px 14px",
            background:
              "#fffaf5",
            border:
              "1px solid rgba(214, 170, 74, 0.45)",
            borderRadius:
              "14px",
            boxShadow:
              "0 14px 35px rgba(74, 35, 39, 0.16)",
            boxSizing:
              "border-box",
          }}
        >

          <div
            style={{
              width: "30px",
              height: "30px",
              minWidth: "30px",
              display: "flex",
              alignItems:
                "center",
              justifyContent:
                "center",
              borderRadius:
                "50%",
              background:
                "var(--burgundy-700, #6b2d33)",
              color:
                "var(--gold-400, #ddb65e)",
            }}
          >
            <Check
              size={16}
              strokeWidth={2.5}
            />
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
            {loginToast}
          </p>


          <button
            type="button"
            aria-label="Close notification"
            onClick={() =>
              setLoginToast("")
            }
            style={{
              width: "26px",
              height: "26px",
              minWidth: "26px",
              padding: 0,
              border: "none",
              background:
                "transparent",
              color:
                "var(--burgundy-600, #89343d)",
              display:
                "flex",
              alignItems:
                "center",
              justifyContent:
                "center",
              cursor:
                "pointer",
              borderRadius:
                "50%",
            }}
          >
            <X size={15} />
          </button>

        </div>
      )}


      {/* =====================================
          ADMIN SIDEBAR
      ===================================== */}

      <AdminSidebar
        isOpen={
          sidebarOpen
        }
        onClose={() =>
          setSidebarOpen(
            false
          )
        }
      />


      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main className="admin-dashboard-main">

        {/* ===================================
            MOBILE HEADER
        =================================== */}

        <header className="admin-mobile-header">

          <button
            type="button"
            className="admin-mobile-menu"
            onClick={() =>
              setSidebarOpen(
                true
              )
            }
            aria-label="Open admin navigation"
          >
            <Menu size={21} />
          </button>


          <div className="admin-mobile-brand">

            <span>
              ROOMREVIVE
            </span>

            <small>
              ADMIN
            </small>

          </div>

        </header>


        {/* ===================================
            PAGE HEADER
        =================================== */}

        <section className="admin-dashboard-header">

          <div className="admin-dashboard-heading">

            <div className="admin-dashboard-eyebrow">

              <LayoutDashboard
                size={14}
              />

              <span>
                ADMIN DASHBOARD
              </span>

            </div>


            <h1>
              Welcome back,{" "}
              {adminName}
            </h1>


            <p>
              Here's what's
              happening across
              your RoomRevive
              platform.
            </p>

          </div>


          <div className="admin-dashboard-date">

            <CalendarDays
              size={16}
            />

            <span>
              {currentDate}
            </span>

          </div>

        </section>


        {/* ===================================
            STAT CARDS
        =================================== */}

        <section className="admin-stats-grid">

          {stats.map(
            (stat) => {
              const Icon =
                stat.icon;

              return (
                <article
                  key={
                    stat.title
                  }
                  className="admin-stat-card"
                >

                  <div className="admin-stat-top">

                    <div className="admin-stat-icon">
                      <Icon
                        size={20}
                      />
                    </div>


                    {stat.change && (
                      <span className="admin-stat-change">
                        {
                          stat.change
                        }
                      </span>
                    )}

                  </div>


                  <div className="admin-stat-content">

                    <span className="admin-stat-title">
                      {
                        stat.title
                      }
                    </span>

                    <strong className="admin-stat-value">
                      {
                        stat.value
                      }
                    </strong>

                  </div>

                </article>
              );
            }
          )}

        </section>


        {/* ===================================
            DASHBOARD GRID
        =================================== */}

        <section className="admin-dashboard-grid">

          {/* =================================
              WEEKLY ACTIVITY
          ================================= */}

          <article className="admin-panel admin-activity-panel">

            <div className="admin-panel-header">

              <div>

                <span className="admin-panel-eyebrow">
                  OVERVIEW
                </span>

                <h2>
                  Weekly Activity
                </h2>

              </div>


              <div className="admin-panel-badge">

                <ArrowUpRight
                  size={14}
                />

                <span>
                  {
                    weeklyTotal
                  }
                </span>

              </div>

            </div>


            <div className="admin-chart">

              <div className="admin-chart-y-axis">

                <span>
                  {
                    maxWeeklyActivity
                  }
                </span>

                <span>
                  {
                    Math.round(
                      maxWeeklyActivity *
                        0.75
                    )
                  }
                </span>

                <span>
                  {
                    Math.round(
                      maxWeeklyActivity *
                        0.5
                    )
                  }
                </span>

                <span>
                  {
                    Math.round(
                      maxWeeklyActivity *
                        0.25
                    )
                  }
                </span>

                <span>
                  0
                </span>

              </div>


              <div className="admin-chart-area">

                <div className="admin-chart-lines">

                  <span />
                  <span />
                  <span />
                  <span />
                  <span />

                </div>


                <div className="admin-chart-bars">

                  {weeklyActivity.map(
                    (item) => {

                      const barHeight =
                        item.count === 0
                          ? 0
                          : Math.max(
                              (
                                item.count /
                                maxWeeklyActivity
                              ) *
                                100,
                              4
                            );

                      return (
                        <div
                          className="admin-chart-column"
                          key={
                            item.day
                          }
                        >

                          <div className="admin-chart-bar-wrapper">

                            <div
                              className="admin-chart-bar"
                              style={{
                                height:
                                  `${barHeight}%`,
                              }}
                              title={`${item.count} design${item.count === 1 ? "" : "s"}`}
                            />

                          </div>


                          <span className="admin-chart-day">
                            {
                              item.day
                            }
                          </span>

                        </div>
                      );
                    }
                  )}

                </div>

              </div>

            </div>

          </article>


          {/* =================================
              QUICK ACTIONS
          ================================= */}

          <article className="admin-panel admin-quick-panel">

            <div className="admin-panel-header">

              <div>

                <span className="admin-panel-eyebrow">
                  SHORTCUTS
                </span>

                <h2>
                  Quick Actions
                </h2>

              </div>

            </div>


            <div className="admin-quick-actions">

              {[
                {
                  title:
                    "Manage Styles",
                  description:
                    "Add, edit or remove design styles.",
                  icon:
                    Palette,
                  path:
                    "/admin/styles",
                },
                {
                  title:
                    "Manage Users",
                  description:
                    "View and manage platform users.",
                  icon:
                    Users,
                  path:
                    "/admin/users",
                },
                {
                  title:
                    "View Statistics",
                  description:
                    "Check platform performance.",
                  icon:
                    BarChart3,
                  path:
                    "/admin/statistics",
                },
                {
                  title:
                    "Add New Style",
                  description:
                    "Create a new interior style.",
                  icon:
                    Plus,
                  path:
                    "/admin/styles",
                },
              ].map(
                (action) => {

                  const Icon =
                    action.icon;

                  return (
                    <button
                      type="button"
                      className="admin-quick-action"
                      key={
                        action.title
                      }
                      onClick={() =>
                        navigate(
                          action.path
                        )
                      }
                    >

                      <span className="admin-quick-icon">
                        <Icon
                          size={18}
                        />
                      </span>


                      <span className="admin-quick-content">

                        <strong>
                          {
                            action.title
                          }
                        </strong>

                        <small>
                          {
                            action.description
                          }
                        </small>

                      </span>


                      <ArrowUpRight
                        size={16}
                        className="admin-quick-arrow"
                      />

                    </button>
                  );
                }
              )}

            </div>

          </article>

        </section>


        {/* ===================================
            RECENT DESIGNS
        =================================== */}

        <section className="admin-panel admin-recent-panel">

          <div className="admin-panel-header">

            <div>

              <span className="admin-panel-eyebrow">
                PLATFORM ACTIVITY
              </span>

              <h2>
                Recent Designs
              </h2>

            </div>


            <button
              type="button"
              className="admin-view-all"
              onClick={() =>
                navigate(
                  "/admin/statistics"
                )
              }
            >

              <span>
                View Statistics
              </span>

              <ArrowUpRight
                size={15}
              />

            </button>

          </div>


          <div className="admin-table-wrapper">

            {recentDesigns.length >
            0 ? (
              <table className="admin-design-table">

                <thead>

                  <tr>

                    <th>
                      Design
                    </th>

                    <th>
                      User
                    </th>

                    <th>
                      Style
                    </th>

                    <th>
                      Date
                    </th>

                    <th>
                      Status
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {recentDesigns.map(
                    (design) => (

                      <tr
                        key={
                          design.id
                        }
                      >

                        <td>

                          <div className="admin-design-name">

                            <span className="admin-design-avatar">
                              {
                                design.name
                                  .charAt(
                                    0
                                  )
                                  .toUpperCase()
                              }
                            </span>

                            <strong>
                              {
                                design.name
                              }
                            </strong>

                          </div>

                        </td>


                        <td>
                          {
                            design.user
                          }
                        </td>


                        <td>

                          <span className="admin-style-tag">
                            {
                              design.style
                            }
                          </span>

                        </td>


                        <td>
                          {
                            design.date
                          }
                        </td>


                        <td>

                          <span
                            className={`admin-status ${
                              design.status
                                .toLowerCase()
                                .replace(
                                  /\s+/g,
                                  "-"
                                )
                            }`}
                          >
                            {
                              design.status
                            }
                          </span>

                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>
            ) : (
              <div className="admin-dashboard-empty">

                <Sparkles
                  size={22}
                />

                <p>
                  No saved designs
                  yet.
                </p>

              </div>
            )}

          </div>

        </section>


        {/* ===================================
            FOOTER
        =================================== */}

        <footer className="admin-dashboard-footer">

          <span>
            © 2026 RoomRevive AI
          </span>

          <span>
            Administration Portal
          </span>

        </footer>

      </main>

    </div>
  );
}


export default AdminDashboard;