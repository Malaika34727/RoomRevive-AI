import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  ChevronDown,
  Clock3,
  Download,
  Minus,
  MoreHorizontal,
  Percent,
  Sparkles,
  Users,
} from "lucide-react";

import AdminSidebar from "../components/AdminSidebar";

import "./Statistics.css";


/* =========================================================
   STORAGE
========================================================= */

const USERS_KEY = "roomReviveUsers";

const ROOMS_KEY = "roomReviveAdminRooms";

const SAVED_DESIGNS_KEY =
  "roomReviveSavedDesigns";

const USERS_UPDATED_EVENT =
  "roomReviveUsersUpdated";

const ROOMS_UPDATED_EVENT =
  "roomReviveRoomsUpdated";

const DESIGNS_UPDATED_EVENT =
  "roomReviveSavedDesignsUpdated";


/* =========================================================
   HELPERS
========================================================= */

const getStorageArray = (key) => {
  try {
    const saved =
      localStorage.getItem(key);

    if (!saved) {
      return [];
    }

    const parsed =
      JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return [];
  }
};


const formatCurrency = (value) => {
  return new Intl.NumberFormat(
    "en-PK"
  ).format(
    Number(value) || 0
  );
};


const formatDate = (dateValue) => {
  if (!dateValue) {
    return "—";
  }

  const date =
    new Date(dateValue);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "—";
  }

  return date.toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
};


const formatRelativeTime = (
  dateValue
) => {
  if (!dateValue) {
    return "Never";
  }

  const date =
    new Date(dateValue);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "Unknown";
  }

  const now =
    new Date();

  const difference =
    now.getTime() -
    date.getTime();

  const seconds =
    Math.floor(
      difference / 1000
    );

  if (seconds < 60) {
    return "Just now";
  }

  const minutes =
    Math.floor(
      seconds / 60
    );

  if (minutes < 60) {
    return `${minutes} ${
      minutes === 1
        ? "min"
        : "mins"
    } ago`;
  }

  const hours =
    Math.floor(
      minutes / 60
    );

  if (hours < 24) {
    return `${hours} ${
      hours === 1
        ? "hour"
        : "hours"
    } ago`;
  }

  const days =
    Math.floor(
      hours / 24
    );

  if (days < 7) {
    return `${days} ${
      days === 1
        ? "day"
        : "days"
    } ago`;
  }

  return formatDate(
    dateValue
  );
};


const getDateValue = (
  item
) => {
  return (
    item?.joined ||
    item?.createdAt ||
    item?.createdDate ||
    item?.date ||
    null
  );
};


const getGrowthType = (
  value
) => {
  if (value > 0) {
    return "positive";
  }

  if (value < 0) {
    return "negative";
  }

  return "neutral";
};


const calculateGrowth = (
  current,
  previous
) => {
  if (!previous) {
    return 0;
  }

  return (
    (
      (current - previous) /
      previous
    ) * 100
  );
};


/* =========================================================
   GET MONTHLY USER DATA
========================================================= */

const getMonthlyUserData = (
  users
) => {
  const currentYear =
    new Date().getFullYear();

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return months.map(
    (
      month,
      index
    ) => {
      const count =
        users.filter(
          (user) => {
            const dateValue =
              getDateValue(
                user
              );

            if (!dateValue) {
              return false;
            }

            const date =
              new Date(
                dateValue
              );

            if (
              Number.isNaN(
                date.getTime()
              )
            ) {
              return false;
            }

            return (
              date.getFullYear() ===
                currentYear &&
              date.getMonth() ===
                index
            );
          }
        ).length;

      return {
        month,
        users: count,
      };
    }
  );
};


/* =========================================================
   STATISTICS PAGE
========================================================= */

function Statistics() {
  const [period, setPeriod] =
    useState("This Year");

  const [
    showPeriodMenu,
    setShowPeriodMenu,
  ] = useState(false);

  const [
    users,
    setUsers,
  ] = useState(() =>
    getStorageArray(
      USERS_KEY
    )
  );

  const [
    rooms,
    setRooms,
  ] = useState(() =>
    getStorageArray(
      ROOMS_KEY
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


  const periods = [
    "This Year",
    "This Month",
    "Last 30 Days",
    "Last 7 Days",
  ];


  /* =======================================================
     LOAD DATA
  ======================================================= */

  const loadStatisticsData =
    () => {
      setUsers(
        getStorageArray(
          USERS_KEY
        )
      );

      setRooms(
        getStorageArray(
          ROOMS_KEY
        )
      );

      setSavedDesigns(
        getStorageArray(
          SAVED_DESIGNS_KEY
        )
      );
    };


  /* =======================================================
     LISTEN FOR REAL-TIME UPDATES
  ======================================================= */

  useEffect(() => {
    const handleUpdate =
      () => {
        loadStatisticsData();
      };

    const handleStorage =
      (event) => {
        if (
          event.key ===
            USERS_KEY ||
          event.key ===
            ROOMS_KEY ||
          event.key ===
            SAVED_DESIGNS_KEY
        ) {
          loadStatisticsData();
        }
      };

    window.addEventListener(
      USERS_UPDATED_EVENT,
      handleUpdate
    );

    window.addEventListener(
      ROOMS_UPDATED_EVENT,
      handleUpdate
    );

    window.addEventListener(
      DESIGNS_UPDATED_EVENT,
      handleUpdate
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        USERS_UPDATED_EVENT,
        handleUpdate
      );

      window.removeEventListener(
        ROOMS_UPDATED_EVENT,
        handleUpdate
      );

      window.removeEventListener(
        DESIGNS_UPDATED_EVENT,
        handleUpdate
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);


  /* =======================================================
     USER STATISTICS
  ======================================================= */

  const totalUsers =
    users.length;

  const activeUsers =
    users.filter(
      (user) =>
        user?.status ===
        "Active"
    ).length;

  const inactiveUsers =
    users.filter(
      (user) =>
        user?.status ===
        "Inactive"
    ).length;

  const adminUsers =
    users.filter(
      (user) =>
        user?.role ===
        "Admin"
    ).length;


  /* =======================================================
     ROOM STATISTICS
  ======================================================= */

  const totalRooms =
    rooms.length;

  const activeRooms =
    rooms.filter(
      (room) =>
        room?.status ===
        "Active"
    ).length;

  const inactiveRooms =
    rooms.filter(
      (room) =>
        room?.status ===
        "Inactive"
    ).length;


  /* =======================================================
     DESIGN STATISTICS
  ======================================================= */

  const totalDesigns =
    savedDesigns.length;


  /* =======================================================
     MONTHLY USERS
  ======================================================= */

  const monthlyUsers =
    useMemo(
      () =>
        getMonthlyUserData(
          users
        ),
      [users]
    );


  const maxMonthlyUsers =
    Math.max(
      ...monthlyUsers.map(
        (item) =>
          item.users
      ),
      1
    );


  /* =======================================================
     CURRENT / PREVIOUS USER GROWTH
  ======================================================= */

  const currentDate =
    new Date();

  const currentYear =
    currentDate.getFullYear();

  const currentMonth =
    currentDate.getMonth();


  const userGrowth =
    useMemo(() => {
      const now =
        new Date();

      let currentStart;
      let previousStart;
      let previousEnd;

      if (
        period ===
        "This Month"
      ) {
        currentStart =
          new Date(
            currentYear,
            currentMonth,
            1
          );

        previousStart =
          new Date(
            currentYear,
            currentMonth - 1,
            1
          );

        previousEnd =
          new Date(
            currentYear,
            currentMonth,
            0,
            23,
            59,
            59
          );
      } else if (
        period ===
        "Last 7 Days"
      ) {
        currentStart =
          new Date(
            now.getTime() -
              7 *
                24 *
                60 *
                60 *
                1000
          );

        previousStart =
          new Date(
            now.getTime() -
              14 *
                24 *
                60 *
                60 *
                1000
          );

        previousEnd =
          currentStart;
      } else if (
        period ===
        "Last 30 Days"
      ) {
        currentStart =
          new Date(
            now.getTime() -
              30 *
                24 *
                60 *
                60 *
                1000
          );

        previousStart =
          new Date(
            now.getTime() -
              60 *
                24 *
                60 *
                60 *
                1000
          );

        previousEnd =
          currentStart;
      } else {
        currentStart =
          new Date(
            currentYear,
            0,
            1
          );

        previousStart =
          new Date(
            currentYear - 1,
            0,
            1
          );

        previousEnd =
          new Date(
            currentYear,
            0,
            0,
            23,
            59,
            59
          );
      }

      const currentCount =
        users.filter(
          (user) => {
            const value =
              getDateValue(
                user
              );

            if (!value) {
              return false;
            }

            const date =
              new Date(
                value
              );

            return (
              !Number.isNaN(
                date.getTime()
              ) &&
              date >=
                currentStart &&
              date <=
                now
            );
          }
        ).length;

      const previousCount =
        users.filter(
          (user) => {
            const value =
              getDateValue(
                user
              );

            if (!value) {
              return false;
            }

            const date =
              new Date(
                value
              );

            return (
              !Number.isNaN(
                date.getTime()
              ) &&
              date >=
                previousStart &&
              date <=
                previousEnd
            );
          }
        ).length;

      return calculateGrowth(
        currentCount,
        previousCount
      );
    }, [
      users,
      period,
      currentYear,
      currentMonth,
    ]);


  /* =======================================================
     EXPORT REAL DATA
  ======================================================= */

  const handleExport =
    () => {
      const headers = [
        "Metric",
        "Value",
      ];

      const rows = [
        [
          "Total Users",
          totalUsers,
        ],
        [
          "Active Users",
          activeUsers,
        ],
        [
          "Inactive Users",
          inactiveUsers,
        ],
        [
          "Administrators",
          adminUsers,
        ],
        [
          "Total Rooms",
          totalRooms,
        ],
        [
          "Active Rooms",
          activeRooms,
        ],
        [
          "Inactive Rooms",
          inactiveRooms,
        ],
        [
          "Saved Designs",
          totalDesigns,
        ],
      ];

      const csv = [
        headers.join(","),
        ...rows.map(
          (row) =>
            row.join(",")
        ),
      ].join("\n");

      const blob =
        new Blob(
          [csv],
          {
            type:
              "text/csv;charset=utf-8;",
          }
        );

      const url =
        URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          "a"
        );

      link.href = url;

      link.download =
        "roomrevive-statistics.csv";

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      URL.revokeObjectURL(
        url
      );
    };


  /* =======================================================
     RECENT USERS
  ======================================================= */

  const recentUsers =
    [...users]
      .sort(
        (a, b) => {
          const dateA =
            new Date(
              getDateValue(
                a
              ) || 0
            ).getTime();

          const dateB =
            new Date(
              getDateValue(
                b
              ) || 0
            ).getTime();

          return (
            dateB - dateA
          );
        }
      )
      .slice(0, 4);


  /* =======================================================
     ROOM PERFORMANCE
  ======================================================= */

  const roomPerformance =
    rooms.map(
      (room) => ({
        name:
          room?.name ||
          "Unnamed Room",

        bookings: 0,

        revenue: 0,

        occupancy:
          room?.status ===
          "Active"
            ? 100
            : 0,
      })
    );


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="statistics-page">

      <AdminSidebar />


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="statistics-main">


        {/* ===================================================
            MOBILE HEADER
        =================================================== */}

        <div className="statistics-mobile-header">

          <div className="statistics-mobile-brand">
            <span>
              ROOMREVIVE
            </span>

            <small>
              ADMIN STATISTICS
            </small>
          </div>

        </div>


        {/* ===================================================
            PAGE HEADER
        =================================================== */}

        <header className="statistics-header">

          <div className="statistics-heading">

            <span className="statistics-eyebrow">
              PERFORMANCE OVERVIEW
            </span>

            <h1>
              Statistics
            </h1>

            <p>
              Track real RoomRevive users,
              rooms and saved designs
              from one place.
            </p>

          </div>


          <div className="statistics-header-actions">

            {/* PERIOD */}

            <div className="statistics-period-wrapper">

              <button
                type="button"
                className={`statistics-period-button ${
                  showPeriodMenu
                    ? "is-open"
                    : ""
                }`}
                onClick={() =>
                  setShowPeriodMenu(
                    (previous) =>
                      !previous
                  )
                }
              >

                <CalendarDays
                  size={15}
                />

                <span>
                  {period}
                </span>

                <ChevronDown
                  size={14}
                  className={
                    showPeriodMenu
                      ? "rotate"
                      : ""
                  }
                />

              </button>


              {showPeriodMenu && (
                <div className="statistics-period-menu">

                  {periods.map(
                    (item) => (
                      <button
                        type="button"
                        key={item}
                        className={
                          item ===
                          period
                            ? "selected"
                            : ""
                        }
                        onClick={() => {
                          setPeriod(
                            item
                          );

                          setShowPeriodMenu(
                            false
                          );
                        }}
                      >

                        <span>
                          {item}
                        </span>

                        {item ===
                          period && (
                          <span className="statistics-menu-check">
                            ✓
                          </span>
                        )}

                      </button>
                    )
                  )}

                </div>
              )}

            </div>


            {/* EXPORT */}

            <button
              type="button"
              className="statistics-export-button"
              onClick={
                handleExport
              }
            >

              <Download
                size={15}
              />

              <span>
                Export
              </span>

            </button>

          </div>

        </header>


        {/* ===================================================
            OVERVIEW CARDS
        =================================================== */}

        <section className="statistics-overview">


          {/* USERS */}

          <article className="statistics-overview-card">

            <div className="statistics-card-top">

              <div className="statistics-card-icon users">
                <Users size={18} />
              </div>

              <span className="statistics-card-label">
                TOTAL USERS
              </span>

            </div>


            <div className="statistics-card-value">
              {formatCurrency(
                totalUsers
              )}
            </div>


            <div className="statistics-card-bottom">

              <div
                className={`statistics-growth ${
                  getGrowthType(
                    userGrowth
                  )
                }`}
              >

                {userGrowth > 0 ? (
                  <ArrowUpRight
                    size={13}
                  />
                ) : userGrowth <
                  0 ? (
                  <ArrowDownRight
                    size={13}
                  />
                ) : (
                  <Minus
                    size={13}
                  />
                )}

                <span>
                  {Math.abs(
                    userGrowth
                  ).toFixed(1)}
                  %
                </span>

              </div>

              <span className="statistics-card-note">
                vs previous period
              </span>

            </div>

          </article>


          {/* ACTIVE USERS */}

          <article className="statistics-overview-card">

            <div className="statistics-card-top">

              <div className="statistics-card-icon booking">
                <Users size={18} />
              </div>

              <span className="statistics-card-label">
                ACTIVE USERS
              </span>

            </div>


            <div className="statistics-card-value">
              {activeUsers}
            </div>


            <div className="statistics-card-bottom">

              <span className="statistics-card-note">
                currently active
              </span>

            </div>

          </article>


          {/* SAVED DESIGNS */}

          <article className="statistics-overview-card">

            <div className="statistics-card-top">

              <div className="statistics-card-icon revenue">
                <Sparkles size={18} />
              </div>

              <span className="statistics-card-label">
                SAVED DESIGNS
              </span>

            </div>


            <div className="statistics-card-value">
              {totalDesigns}
            </div>


            <div className="statistics-card-bottom">

              <span className="statistics-card-note">
                generated designs
              </span>

            </div>

          </article>


          {/* ACTIVE ROOMS */}

          <article className="statistics-overview-card">

            <div className="statistics-card-top">

              <div className="statistics-card-icon occupancy">
                <Percent size={18} />
              </div>

              <span className="statistics-card-label">
                ACTIVE ROOMS
              </span>

            </div>


            <div className="statistics-card-value">
              {activeRooms}
            </div>


            <div className="statistics-card-bottom">

              <span className="statistics-card-note">
                of {totalRooms} configured rooms
              </span>

            </div>

          </article>

        </section>


        {/* ===================================================
            CHARTS ROW
        =================================================== */}

        <section className="statistics-charts-grid">


          {/* =================================================
              USER REGISTRATION CHART
          ================================================= */}

          <div className="statistics-panel revenue-panel">

            <div className="statistics-panel-header">

              <div>

                <span className="statistics-panel-eyebrow">
                  USER ACTIVITY
                </span>

                <h2>
                  User Registrations
                </h2>

              </div>


              <div className="statistics-panel-badge">
                <Users size={13} />

                <span>
                  USERS
                </span>
              </div>

            </div>


            <div className="statistics-chart">

              <div className="statistics-y-axis">

                <span>
                  {maxMonthlyUsers}
                </span>

                <span>
                  {Math.ceil(
                    maxMonthlyUsers *
                      0.75
                  )}
                </span>

                <span>
                  {Math.ceil(
                    maxMonthlyUsers *
                      0.5
                  )}
                </span>

                <span>
                  {Math.ceil(
                    maxMonthlyUsers *
                      0.25
                  )}
                </span>

                <span>
                  0
                </span>

              </div>


              <div className="statistics-bars-area">

                <div className="statistics-chart-lines">

                  <span />
                  <span />
                  <span />
                  <span />
                  <span />

                </div>


                <div className="statistics-bars">

                  {monthlyUsers.map(
                    (item) => {

                      const height =
                        item.users ===
                        0
                          ? 0
                          : (
                              item.users /
                              maxMonthlyUsers
                            ) *
                            100;

                      return (
                        <div
                          className="statistics-bar-column"
                          key={
                            item.month
                          }
                        >

                          <div className="statistics-bar-wrapper">

                            <span className="statistics-bar-tooltip">

                              {item.users}{" "}
                              {item.users ===
                              1
                                ? "user"
                                : "users"}

                            </span>

                            <div
                              className="statistics-bar"
                              style={{
                                height:
                                  `${height}%`,
                              }}
                            />

                          </div>

                          <span className="statistics-bar-label">
                            {item.month}
                          </span>

                        </div>
                      );
                    }
                  )}

                </div>

              </div>

            </div>

          </div>


          {/* =================================================
              USER STATUS
          ================================================= */}

          <div className="statistics-panel sources-panel">

            <div className="statistics-panel-header">

              <div>

                <span className="statistics-panel-eyebrow">
                  USER DIRECTORY
                </span>

                <h2>
                  User Status
                </h2>

              </div>

              <MoreHorizontal
                size={18}
                className="statistics-more-icon"
              />

            </div>


            <div className="statistics-source-content">

              <div className="statistics-donut">

                <div className="statistics-donut-inner">

                  <strong>
                    {totalUsers}
                  </strong>

                  <span>
                    Users
                  </span>

                </div>

              </div>


              <div className="statistics-source-list">

                <div className="statistics-source-item">

                  <div className="statistics-source-name">

                    <span className="statistics-source-dot source-0" />

                    <span>
                      Active Users
                    </span>

                  </div>

                  <strong>
                    {totalUsers
                      ? Math.round(
                          (
                            activeUsers /
                            totalUsers
                          ) *
                            100
                        )
                      : 0}
                    %
                  </strong>

                </div>


                <div className="statistics-source-item">

                  <div className="statistics-source-name">

                    <span className="statistics-source-dot source-1" />

                    <span>
                      Inactive Users
                    </span>

                  </div>

                  <strong>
                    {totalUsers
                      ? Math.round(
                          (
                            inactiveUsers /
                            totalUsers
                          ) *
                            100
                        )
                      : 0}
                    %
                  </strong>

                </div>


                <div className="statistics-source-item">

                  <div className="statistics-source-name">

                    <span className="statistics-source-dot source-2" />

                    <span>
                      Administrators
                    </span>

                  </div>

                  <strong>
                    {totalUsers
                      ? Math.round(
                          (
                            adminUsers /
                            totalUsers
                          ) *
                            100
                        )
                      : 0}
                    %
                  </strong>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ===================================================
            ROOM PERFORMANCE
        =================================================== */}

        <section className="statistics-panel statistics-room-panel">

          <div className="statistics-panel-header">

            <div>

              <span className="statistics-panel-eyebrow">
                ROOM CONFIGURATION
              </span>

              <h2>
                Room Performance
              </h2>

            </div>


            <div className="statistics-room-header-note">
              <BedDouble size={14} />

              <span>
                Configured rooms
              </span>

            </div>

          </div>


          <div className="statistics-room-table-wrapper">

            {roomPerformance.length >
            0 ? (

              <table className="statistics-room-table">

                <thead>

                  <tr>

                    <th>
                      ROOM
                    </th>

                    <th>
                      DESIGNS
                    </th>

                    <th>
                      REVENUE
                    </th>

                    <th>
                      STATUS
                    </th>

                    <th>
                      AVAILABILITY
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {roomPerformance.map(
                    (room) => {

                      const originalRoom =
                        rooms.find(
                          (item) =>
                            item?.name ===
                            room.name
                        );

                      const isActive =
                        originalRoom?.status ===
                        "Active";

                      return (
                        <tr
                          key={
                            room.name
                          }
                        >

                          <td>

                            <div className="statistics-room-name">

                              <div className="statistics-room-icon">
                                <BedDouble
                                  size={
                                    15
                                  }
                                />
                              </div>

                              <strong>
                                {
                                  room.name
                                }
                              </strong>

                            </div>

                          </td>


                          <td>

                            <span className="statistics-table-number">
                              0
                            </span>

                          </td>


                          <td>

                            <span className="statistics-table-revenue">
                              PKR 0
                            </span>

                          </td>


                          <td>

                            <span className="statistics-occupancy-value">
                              {isActive
                                ? "Active"
                                : "Inactive"}
                            </span>

                          </td>


                          <td>

                            <div className="statistics-progress">

                              <div className="statistics-progress-track">

                                <span
                                  style={{
                                    width:
                                      isActive
                                        ? "100%"
                                        : "0%",
                                  }}
                                />

                              </div>

                              <small>
                                {isActive
                                  ? "Available"
                                  : "Inactive"}
                              </small>

                            </div>

                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            ) : (

              <div className="statistics-empty-state">
                No rooms have been configured yet.
              </div>

            )}

          </div>

        </section>


        {/* ===================================================
            BOTTOM GRID
        =================================================== */}

        <section className="statistics-bottom-grid">


          {/* =================================================
              QUICK INSIGHTS
          ================================================= */}

          <div className="statistics-panel insights-panel">

            <div className="statistics-panel-header">

              <div>

                <span className="statistics-panel-eyebrow">
                  ROOMREVIVE INSIGHTS
                </span>

                <h2>
                  Quick Insights
                </h2>

              </div>

              <Sparkles
                size={17}
                className="statistics-insight-icon"
              />

            </div>


            <div className="statistics-insights-list">

              <div className="statistics-insight-item">

                <div className="statistics-insight-number">
                  01
                </div>

                <div>

                  <strong>
                    {totalUsers}{" "}
                    {totalUsers ===
                    1
                      ? "user"
                      : "users"}{" "}
                    registered
                  </strong>

                  <p>
                    This count is taken
                    directly from the
                    RoomRevive user
                    records.
                  </p>

                </div>

              </div>


              <div className="statistics-insight-item">

                <div className="statistics-insight-number">
                  02
                </div>

                <div>

                  <strong>
                    {activeUsers} active{" "}
                    {activeUsers ===
                    1
                      ? "user"
                      : "users"}
                  </strong>

                  <p>
                    Active and inactive
                    status values come
                    from the actual user
                    records.
                  </p>

                </div>

              </div>


              <div className="statistics-insight-item">

                <div className="statistics-insight-number">
                  03
                </div>

                <div>

                  <strong>
                    {totalDesigns} saved{" "}
                    {totalDesigns ===
                    1
                      ? "design"
                      : "designs"}
                  </strong>

                  <p>
                    Saved design records
                    are counted from
                    RoomRevive storage.
                  </p>

                </div>

              </div>

            </div>

          </div>


          {/* =================================================
              RECENT ACTIVITY
          ================================================= */}

          <div className="statistics-panel activity-panel">

            <div className="statistics-panel-header">

              <div>

                <span className="statistics-panel-eyebrow">
                  RECENT ACTIVITY
                </span>

                <h2>
                  Recent Users
                </h2>

              </div>

              <Clock3
                size={17}
                className="statistics-activity-icon"
              />

            </div>


            <div className="statistics-activity-list">

              {recentUsers.length >
              0 ? (

                recentUsers.map(
                  (user) => {

                    const joined =
                      getDateValue(
                        user
                      );

                    return (
                      <div
                        className="statistics-activity-item"
                        key={
                          user.id ||
                          user.email
                        }
                      >

                        <div className="statistics-activity-icon-box user">

                          <Users
                            size={14}
                          />

                        </div>


                        <div className="statistics-activity-content">

                          <strong>
                            {user.name ||
                              "Unnamed User"}
                          </strong>

                          <span>
                            {user.email ||
                              "No email available"}
                          </span>

                        </div>


                        <small>
                          {joined
                            ? formatRelativeTime(
                                joined
                              )
                            : "No date"}
                        </small>

                      </div>
                    );
                  }
                )

              ) : (

                <div className="statistics-empty-state">
                  No user activity yet.
                </div>

              )}

            </div>

          </div>

        </section>


        {/* ===================================================
            FOOTER
        =================================================== */}

        <footer className="statistics-footer">

          <span>
            RoomRevive-AI • Statistics Dashboard
          </span>

          <span>
            Live data from RoomRevive storage
          </span>

        </footer>

      </main>

    </div>
  );
}


export default Statistics;