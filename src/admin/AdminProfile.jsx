import { useEffect, useRef, useState } from "react";

import {
  Camera,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AdminSidebar from "../components/AdminSidebar";

import "./AdminProfile.css";


/* =========================================
   STORAGE KEYS

   Auth keys are the SAME keys used by
   AdminLogin.jsx and AdminSidebar.jsx.
========================================= */

const ADMIN_AUTH_KEY = "roomReviveAdminAuth";
const ADMIN_NAME_KEY = "roomReviveAdminName";
const ADMIN_LOGOUT_SUCCESS_KEY =
  "roomReviveAdminLogoutSuccess";

const ADMIN_PROFILE_KEY = "roomReviveAdminProfile";
const ADMIN_PROFILE_IMAGE_KEY =
  "roomReviveAdminProfileImage";


/* =========================================
   DEFAULT PROFILE
========================================= */

const DEFAULT_ADMIN_NAME = "RoomRevive Admin";

const DEFAULT_PROFILE = {
  name: DEFAULT_ADMIN_NAME,
  email: "admin@roomrevive.ai",
  phone: "",
  location: "Pakistan",
  bio: "Managing the RoomRevive AI platform.",
};


/* =========================================
   GET PROFILE
========================================= */

function getStoredProfile() {
  const defaultProfile = { ...DEFAULT_PROFILE };

  try {
    /*
      The admin name written by AdminLogin is the
      fallback when no profile has been saved yet.
    */
    defaultProfile.name =
      localStorage.getItem(ADMIN_NAME_KEY) ||
      DEFAULT_ADMIN_NAME;

    const stored = localStorage.getItem(
      ADMIN_PROFILE_KEY
    );

    if (!stored) {
      return defaultProfile;
    }

    const parsed = JSON.parse(stored);

    if (!parsed || typeof parsed !== "object") {
      return defaultProfile;
    }

    return {
      ...defaultProfile,
      ...parsed,
    };
  } catch {
    return defaultProfile;
  }
}


/* =========================================
   GET PROFILE IMAGE
========================================= */

function getStoredProfileImage() {
  try {
    return (
      localStorage.getItem(ADMIN_PROFILE_IMAGE_KEY) ||
      ""
    );
  } catch {
    return "";
  }
}


/* =========================================
   ADMIN PROFILE
========================================= */

function AdminProfile() {
  const navigate = useNavigate();

  const photoInputRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [profile, setProfile] = useState(
    getStoredProfile
  );

  const [formData, setFormData] = useState(
    getStoredProfile
  );

  const [profileImage, setProfileImage] = useState(
    getStoredProfileImage
  );

  const [isEditing, setIsEditing] = useState(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
  });


  /* =========================================
     PASSWORD STATES
  ========================================= */

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);


  /* =========================================
     TOAST AUTO HIDE
  ========================================= */

  useEffect(() => {
    if (!toast.show) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setToast({
        show: false,
        message: "",
      });
    }, 2800);

    return () => clearTimeout(timer);
  }, [toast.show]);


  /* =========================================
     TOAST
  ========================================= */

  const showToast = (message) => {
    setToast({
      show: true,
      message,
    });
  };


  /* =========================================
     PROFILE CHANGE
  ========================================= */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  /* =========================================
     PASSWORD CHANGE
  ========================================= */

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  /* =========================================
     EDIT PROFILE
  ========================================= */

  const handleEdit = () => {
    setFormData(profile);
    setIsEditing(true);
  };


  /* =========================================
     CANCEL
  ========================================= */

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };


  /* =========================================
     SAVE PROFILE
  ========================================= */

  const handleSave = () => {
    const updatedProfile = {
      ...profile,
      ...formData,

      name:
        formData.name?.trim() || DEFAULT_PROFILE.name,

      email:
        formData.email?.trim().toLowerCase() ||
        DEFAULT_PROFILE.email,

      phone: formData.phone?.trim() || "",

      location:
        formData.location?.trim() ||
        DEFAULT_PROFILE.location,

      bio: formData.bio?.trim() || DEFAULT_PROFILE.bio,
    };

    try {
      localStorage.setItem(
        ADMIN_PROFILE_KEY,
        JSON.stringify(updatedProfile)
      );

      /*
        Keep the admin name written at login in sync.
        The auth flag itself is never touched here.
      */
      localStorage.setItem(
        ADMIN_NAME_KEY,
        updatedProfile.name
      );

      setProfile(updatedProfile);
      setFormData(updatedProfile);
      setIsEditing(false);

      showToast("Profile updated successfully.");
    } catch (error) {
      console.error("Admin profile storage error:", error);

      showToast("Unable to save profile information.");
    }
  };


  /* =========================================
     OPEN FILE PICKER
  ========================================= */

  const handleChangePhoto = () => {
    photoInputRef.current?.click();
  };


  /* =========================================
     UPLOAD PHOTO
  ========================================= */

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image.");

      event.target.value = "";

      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      if (typeof imageData !== "string") {
        showToast("Unable to load the selected image.");

        return;
      }

      try {
        localStorage.setItem(
          ADMIN_PROFILE_IMAGE_KEY,
          imageData
        );

        setProfileImage(imageData);

        showToast("Profile photo updated successfully.");
      } catch (error) {
        console.error(
          "Admin profile image storage error:",
          error
        );

        showToast(
          "Image is too large. Please choose a smaller photo."
        );
      }
    };

    reader.onerror = () => {
      showToast("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);

    event.target.value = "";
  };


  /* =========================================
     DELETE PHOTO
  ========================================= */

  const handleDeletePhoto = () => {
    if (!profileImage) {
      showToast("No profile photo to remove.");

      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) {
      return;
    }

    try {
      localStorage.removeItem(ADMIN_PROFILE_IMAGE_KEY);
    } catch (error) {
      console.error(
        "Admin profile image removal error:",
        error
      );
    }

    setProfileImage("");

    showToast("Profile photo removed successfully.");
  };


  /* =========================================
     PASSWORD UPDATE
  ========================================= */

  const handlePasswordUpdate = (event) => {
    event.preventDefault();

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordData;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      showToast("Please fill in all password fields.");

      return;
    }

    if (newPassword.length < 8) {
      showToast(
        "New password must be at least 8 characters."
      );

      return;
    }

    if (newPassword !== confirmPassword) {
      showToast(
        "New password and confirmation do not match."
      );

      return;
    }

    /*
      Backend integration later:
      send the password change request to the backend.
    */

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    showToast(
      "Password change will be connected to the backend."
    );
  };


  /* =========================================
     FORGOT PASSWORD
  ========================================= */

  const handleForgotPassword = () => {
    showToast(
      "Password recovery will be connected to the backend."
    );
  };


  /* =========================================
     LOGOUT

     Same behaviour as the AdminSidebar logout:
     - one-time flag so AdminLogin shows the
       "Admin logout successful!" toast
     - clears ONLY the admin auth/session keys
     - never touches user keys such as
       roomReviveCurrentUser
     - redirects to /admin/login
  ========================================= */

  const handleLogout = () => {
    try {
      localStorage.setItem(
        ADMIN_LOGOUT_SUCCESS_KEY,
        "Admin logout successful!"
      );

      localStorage.removeItem(ADMIN_AUTH_KEY);
      localStorage.removeItem(ADMIN_NAME_KEY);
    } catch (error) {
      console.error("Admin logout storage error:", error);
    }

    navigate("/admin/login");
  };


  return (
    <div className="admin-profile-page">

      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />


      {/* ===================================
          MOBILE HEADER
          (opens the admin sidebar on small screens)
      =================================== */}

      <header className="admin-profile-mobile-header">

        <button
          type="button"
          className="admin-profile-mobile-menu"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin menu"
        >
          <Menu size={20} />
        </button>

        <span>Admin Profile</span>

      </header>


      <main className="admin-profile-main">

        {/* ===================================
            TOAST
        =================================== */}

        {toast.show && (
          <div
            className="admin-profile-toast"
            role="status"
            aria-live="polite"
          >

            <div className="admin-profile-toast-icon">
              <Check size={15} />
            </div>

            <span>{toast.message}</span>

            <button
              type="button"
              className="admin-profile-toast-close"
              onClick={() =>
                setToast({
                  show: false,
                  message: "",
                })
              }
              aria-label="Close notification"
            >
              <X size={14} />
            </button>

          </div>
        )}


        {/* ===================================
            HEADER
        =================================== */}

        <section className="admin-profile-header">

          <div>

            <span className="admin-profile-eyebrow">
              ADMIN ACCOUNT
            </span>

            <h1>Profile Settings</h1>

            <p>
              Manage your administrator information and
              account security.
            </p>

          </div>

        </section>


        {/* ===================================
            PROFILE HERO
        =================================== */}

        <section className="admin-profile-hero">

          <div className="admin-profile-avatar-wrap">

            <div className="admin-profile-avatar">

              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Admin profile"
                  onError={() => {
                    setProfileImage("");
                  }}
                />
              ) : (
                <UserRound size={42} />
              )}

            </div>


            {/* HIDDEN FILE INPUT */}

            <input
              id="admin-profile-photo-upload"
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: "none" }}
            />


            {/* NORMAL STATE */}

            {!isEditing && (
              <label
                className="admin-profile-camera"
                htmlFor="admin-profile-photo-upload"
                title="Profile photo"
              >
                <Camera size={15} />
              </label>
            )}


            {/* EDIT PHOTO OPTIONS */}

            {isEditing && (
              <div className="admin-profile-photo-actions">

                <button
                  type="button"
                  className="admin-profile-photo-action"
                  onClick={handleChangePhoto}
                >
                  <Camera size={14} />

                  <span>
                    {profileImage
                      ? "Change Photo"
                      : "Upload Photo"}
                  </span>
                </button>

                {profileImage && (
                  <button
                    type="button"
                    className="admin-profile-photo-action admin-profile-photo-delete"
                    onClick={handleDeletePhoto}
                  >
                    <Trash2 size={14} />

                    <span>Delete Photo</span>
                  </button>
                )}

              </div>
            )}

          </div>


          <div className="admin-profile-hero-info">

            <h2>{profile.name}</h2>

            <div className="admin-profile-email">

              <Mail size={14} />

              <span>{profile.email}</span>

            </div>

            <p>{profile.bio}</p>

          </div>


          {!isEditing && (
            <button
              type="button"
              className="admin-profile-edit-button"
              onClick={handleEdit}
            >
              <Pencil size={15} />
              Edit Profile
            </button>
          )}

        </section>


        {/* ===================================
            PERSONAL INFORMATION
        =================================== */}

        <section className="admin-profile-card">

          <div className="admin-profile-card-header">

            <div>

              <h2>Personal Information</h2>

              <p>
                Keep your administrator information up to date.
              </p>

            </div>

            <UserRound size={19} />

          </div>


          <div className="admin-profile-form">

            <div className="admin-profile-field">

              <label htmlFor="admin-profile-name">
                Full Name
              </label>

              <div className="admin-profile-input">

                <UserRound size={15} />

                <input
                  id="admin-profile-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>

            </div>


            <div className="admin-profile-field">

              <label htmlFor="admin-profile-email">
                Email Address
              </label>

              <div className="admin-profile-input">

                <Mail size={15} />

                <input
                  id="admin-profile-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>

            </div>


            <div className="admin-profile-field">

              <label htmlFor="admin-profile-phone">
                Phone Number
              </label>

              <div className="admin-profile-input">

                <Phone size={15} />

                <input
                  id="admin-profile-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Add phone number"
                />

              </div>

            </div>


            <div className="admin-profile-field">

              <label htmlFor="admin-profile-location">
                Location
              </label>

              <div className="admin-profile-input">

                <MapPin size={15} />

                <input
                  id="admin-profile-location"
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>

            </div>


            <div className="admin-profile-field admin-profile-field-full">

              <label htmlFor="admin-profile-bio">Bio</label>

              <textarea
                id="admin-profile-bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!isEditing}
                rows="3"
                placeholder="Tell us something about yourself..."
              />

            </div>

          </div>


          {isEditing && (
            <div className="admin-profile-actions">

              <button
                type="button"
                className="admin-profile-cancel-button"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-profile-save-button"
                onClick={handleSave}
              >
                <Save size={15} />
                Save Changes
              </button>

            </div>
          )}

        </section>


        {/* ===================================
            ACCOUNT SECURITY
        =================================== */}

        <section className="admin-profile-card">

          <div className="admin-profile-card-header">

            <div>

              <h2>Account Security</h2>

              <p>
                Protect your account with a strong password.
              </p>

            </div>

            <ShieldCheck size={19} />

          </div>


          <form
            className="admin-profile-password-form"
            onSubmit={handlePasswordUpdate}
          >

            <div className="admin-profile-password-group">

              <label htmlFor="admin-current-password">
                Current Password
              </label>

              <div className="admin-profile-password-input">

                <LockKeyhole size={16} />

                <input
                  id="admin-current-password"
                  type={
                    showCurrentPassword
                      ? "text"
                      : "password"
                  }
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Current password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                >
                  {showCurrentPassword ? (
                    <EyeOff size={15} />
                  ) : (
                    <Eye size={15} />
                  )}
                </button>

              </div>

            </div>


            <div className="admin-profile-password-group">

              <label htmlFor="admin-new-password">
                New Password
              </label>

              <div className="admin-profile-password-input">

                <LockKeyhole size={16} />

                <input
                  id="admin-new-password"
                  type={
                    showNewPassword
                      ? "text"
                      : "password"
                  }
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="New password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowNewPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showNewPassword
                      ? "Hide new password"
                      : "Show new password"
                  }
                >
                  {showNewPassword ? (
                    <EyeOff size={15} />
                  ) : (
                    <Eye size={15} />
                  )}
                </button>

              </div>

            </div>


            <div className="admin-profile-password-group">

              <label htmlFor="admin-confirm-password">
                Confirm Password
              </label>

              <div className="admin-profile-password-input">

                <LockKeyhole size={16} />

                <input
                  id="admin-confirm-password"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirmed password"
                      : "Show confirmed password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={15} />
                  ) : (
                    <Eye size={15} />
                  )}
                </button>

              </div>

            </div>


            <div className="admin-profile-password-bottom">

              <button
                type="button"
                className="admin-profile-forgot-button"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>

              <button
                type="submit"
                className="admin-profile-password-button"
              >
                <LockKeyhole size={15} />
                Change Password
              </button>

            </div>

          </form>

        </section>


        {/* ===================================
            QUICK INFORMATION
        =================================== */}

        <section className="admin-profile-quick-grid">

          <div className="admin-profile-quick-card">

            <div className="admin-profile-quick-icon">
              <ShieldCheck size={17} />
            </div>

            <div>

              <span>Account Status</span>

              <strong>Active</strong>

            </div>

          </div>


          <div className="admin-profile-quick-card">

            <div className="admin-profile-quick-icon">
              <UserRound size={17} />
            </div>

            <div>

              <span>Account Role</span>

              <strong>Administrator</strong>

            </div>

          </div>


          <div className="admin-profile-quick-card">

            <div className="admin-profile-quick-icon">
              <MapPin size={17} />
            </div>

            <div>

              <span>Location</span>

              <strong>
                {profile.location || "Pakistan"}
              </strong>

            </div>

          </div>

        </section>


        {/* ===================================
            LOGOUT
        =================================== */}

        <section className="admin-profile-logout-section">

          <div>

            <h2>Sign out of the admin panel</h2>

            <p>
              You will be redirected to the administrator
              login page.
            </p>

          </div>

          <button
            type="button"
            className="admin-profile-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </section>

      </main>

    </div>
  );
}


export default AdminProfile;