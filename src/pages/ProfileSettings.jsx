import { useEffect, useState } from "react";

import {
  Camera,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import "./ProfileSettings.css";


/* =========================================
   DEFAULT PROFILE
========================================= */

const DEFAULT_PROFILE = {
  name: "",
  email: "",
  phone: "",
  location: "Pakistan",
  bio: "Creating beautiful spaces with RoomRevive AI.",
  profileImage: "",
};


/* =========================================
   STORAGE KEYS
========================================= */

const LEGACY_PROFILE_KEY = "roomReviveProfile";
const PROFILE_IMAGE_KEY = "roomReviveProfileImage";
const CURRENT_USER_KEY = "roomReviveCurrentUser";


/* =========================================
   GET CURRENT LOGGED-IN USER
========================================= */

function getCurrentUser() {
  try {
    const stored = localStorage.getItem(CURRENT_USER_KEY);

    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}


/* =========================================
   GET USER-SPECIFIC PROFILE KEY
========================================= */

function getProfileKey(currentUser) {
  if (currentUser?.id) {
    return `roomReviveProfile_${currentUser.id}`;
  }

  return LEGACY_PROFILE_KEY;
}


/* =========================================
   GET PROFILE
========================================= */

function getStoredProfile(currentUser) {
  const defaultProfile = {
    ...DEFAULT_PROFILE,

    /*
      Name and email always come from
      the currently logged-in user.
    */
    name: currentUser?.name || "",
    email: currentUser?.email || "",
  };

  try {
    const userProfileKey = getProfileKey(currentUser);

    let stored = localStorage.getItem(userProfileKey);

    /*
      If this user does not have a profile yet,
      check the old global profile for existing
      phone/location/bio data.

      This keeps old profile information without
      bringing old user's name/email.
    */
    if (!stored && currentUser?.id) {
      stored = localStorage.getItem(LEGACY_PROFILE_KEY);
    }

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

      /*
        Never use an old stored name/email if
        the current logged-in user already has
        those values.
      */
      name: currentUser?.name || parsed.name || "",
      email: currentUser?.email || parsed.email || "",

      /*
        Profile image is stored separately.
      */
      profileImage: "",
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
    return localStorage.getItem(PROFILE_IMAGE_KEY) || "";
  } catch {
    return "";
  }
}


/* =========================================
   PROFILE SETTINGS
========================================= */

function ProfileSettings() {
  const navigate = useNavigate();

  /*
    Get the currently logged-in user.

    Auth.jsx stores this object after
    successful login/signup:
    {
      id,
      name,
      email
    }
  */
  const currentUser = getCurrentUser();

  /*
    Each user's editable profile information
    gets its own storage key.

    Example:
    roomReviveProfile_1764321234567
  */
  const profileStorageKey = getProfileKey(currentUser);

  const [profile, setProfile] = useState(() =>
    getStoredProfile(currentUser)
  );

  const [formData, setFormData] = useState(() =>
    getStoredProfile(currentUser)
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
    const updatedName =
      formData.name?.trim() ||
      currentUser?.name ||
      "";

    const updatedEmail =
      formData.email?.trim().toLowerCase() ||
      currentUser?.email ||
      "";

    const updatedProfile = {
      ...profile,
      ...formData,

      /*
        Keep the currently logged-in user's
        actual name/email instead of any
        old hardcoded/default values.
      */
      name: updatedName,
      email: updatedEmail,

      /*
        Profile image is stored separately.
      */
      profileImage: "",
    };

    try {
      /*
        Save profile information for this
        specific user.
      */
      localStorage.setItem(
        profileStorageKey,
        JSON.stringify(updatedProfile)
      );

      /*
        Also keep the current logged-in user
        synchronized.
      */
      if (currentUser?.id) {
        const updatedCurrentUser = {
          ...currentUser,
          name: updatedName,
          email: updatedEmail,
        };

        localStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(updatedCurrentUser)
        );

        /*
          Keep roomReviveUsers synchronized too,
          so the next login uses the updated
          information.
        */
        try {
          const storedUsers = localStorage.getItem(
            "roomReviveUsers"
          );

          const users = storedUsers
            ? JSON.parse(storedUsers)
            : [];

          if (Array.isArray(users)) {
            const updatedUsers = users.map((user) => {
              if (user.id === currentUser.id) {
                return {
                  ...user,
                  name: updatedName,
                  email: updatedEmail,
                };
              }

              return user;
            });

            localStorage.setItem(
              "roomReviveUsers",
              JSON.stringify(updatedUsers)
            );
          }
        } catch (error) {
          console.error(
            "Unable to update saved users:",
            error
          );
        }
      }

      setProfile(updatedProfile);
      setFormData(updatedProfile);
      setIsEditing(false);

      showToast("Profile updated successfully.");
    } catch (error) {
      console.error(
        "Profile storage error:",
        error
      );

      showToast(
        "Unable to save profile information."
      );
    }
  };


  /* =========================================
     OPEN FILE PICKER
  ========================================= */

  const handleChangePhoto = () => {
    const input = document.getElementById(
      "profile-photo-upload"
    );

    if (input) {
      input.click();
    }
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
          PROFILE_IMAGE_KEY,
          imageData
        );

        setProfileImage(imageData);

        showToast(
          "Profile photo updated successfully."
        );
      } catch (error) {
        console.error(
          "Profile image storage error:",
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

    localStorage.removeItem(PROFILE_IMAGE_KEY);

    setProfileImage("");

    showToast(
      "Profile photo removed successfully."
    );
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

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    showToast("Password changed successfully.");
  };


  /* =========================================
     FORGOT PASSWORD
  ========================================= */

  const handleForgotPassword = () => {
    navigate("/auth?mode=forgot");
  };


  /* =========================================
     LOGOUT
  ========================================= */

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
      Remove this user's profile data.
    */
    localStorage.removeItem(profileStorageKey);

    /*
      Keep the old profile key cleanup for
      backward compatibility.
    */
    localStorage.removeItem(LEGACY_PROFILE_KEY);

    localStorage.removeItem(PROFILE_IMAGE_KEY);

    localStorage.removeItem("roomReviveCurrentUser");

    localStorage.removeItem("roomReviveSelectedRoom");
    localStorage.removeItem("roomReviveUploadedImage");
    localStorage.removeItem("roomReviveDesignPreferences");
    localStorage.removeItem("roomReviveGeneratedDesign");
    localStorage.removeItem("roomReviveDesignResult");

    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("roomReviveUploadedImage_")) {
        localStorage.removeItem(key);
      }
    });

    navigate("/auth?mode=login");
  };


  return (
    <div className="profile-settings-page">

      <Sidebar />

      <main className="profile-settings-main">

        {/* ===================================
            TOAST
        =================================== */}

        {toast.show && (
          <div className="profile-settings-toast">

            <div className="profile-settings-toast-icon">
              <Check size={15} />
            </div>

            <span>{toast.message}</span>

            <button
              type="button"
              className="profile-settings-toast-close"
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

        <section className="profile-settings-header">

          <div>

            <span className="profile-settings-eyebrow">
              ACCOUNT
            </span>

            <h1>Profile Settings</h1>

            <p>
              Manage your personal information and account
              security.
            </p>

          </div>

        </section>


        {/* ===================================
            PROFILE HERO
        =================================== */}

        <section className="profile-settings-hero">

          <div className="profile-settings-avatar-wrap">

            <div className="profile-settings-avatar">

              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  onError={() => {
                    setProfileImage("");
                  }}
                />
              ) : (
                <UserRound size={42} />
              )}

            </div>


            {/* =================================
                HIDDEN FILE INPUT
            ================================= */}

            <input
              id="profile-photo-upload"
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: "none" }}
            />


            {/* =================================
                NORMAL STATE
            ================================= */}

            {!isEditing && (
              <label
                className="profile-settings-camera"
                htmlFor="profile-photo-upload"
                title="Profile photo"
              >
                <Camera size={15} />
              </label>
            )}


            {/* =================================
                EDIT PHOTO OPTIONS
            ================================= */}

            {isEditing && (
              <div className="profile-settings-photo-actions">

                {/* CHANGE / UPLOAD */}

                <button
                  type="button"
                  className="profile-settings-photo-action"
                  onClick={handleChangePhoto}
                >
                  <Camera size={14} />

                  <span>
                    {profileImage
                      ? "Change Photo"
                      : "Upload Photo"}
                  </span>
                </button>


                {/* DELETE */}

                {profileImage && (
                  <button
                    type="button"
                    className="profile-settings-photo-action profile-settings-photo-delete"
                    onClick={handleDeletePhoto}
                  >
                    <Trash2 size={14} />

                    <span>
                      Delete Photo
                    </span>
                  </button>
                )}

              </div>
            )}

          </div>


          <div className="profile-settings-hero-info">

            <h2>
              {profile.name || currentUser?.name || "User"}
            </h2>

            <div className="profile-settings-email">

              <Mail size={14} />

              <span>
                {profile.email || currentUser?.email || ""}
              </span>

            </div>

            <p>
              {profile.bio ||
                "Creating beautiful spaces with RoomRevive AI."}
            </p>

          </div>


          {!isEditing && (
            <button
              type="button"
              className="profile-settings-edit-button"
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

        <section className="profile-settings-card">

          <div className="profile-settings-card-header">

            <div>

              <h2>Personal Information</h2>

              <p>
                Keep your profile information up to date.
              </p>

            </div>

            <UserRound size={19} />

          </div>


          <div className="profile-settings-form">

            <div className="profile-settings-field">

              <label>Full Name</label>

              <div className="profile-settings-input">

                <UserRound size={15} />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>

            </div>


            <div className="profile-settings-field">

              <label>Email Address</label>

              <div className="profile-settings-input">

                <Mail size={15} />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>

            </div>


            <div className="profile-settings-field">

              <label>Phone Number</label>

              <div className="profile-settings-input">

                <Phone size={15} />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Add phone number"
                />

              </div>

            </div>


            <div className="profile-settings-field">

              <label>Location</label>

              <div className="profile-settings-input">

                <MapPin size={15} />

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  disabled={!isEditing}
                />

              </div>

            </div>


            <div className="profile-settings-field profile-settings-field-full">

              <label>Bio</label>

              <textarea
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
            <div className="profile-settings-actions">

              <button
                type="button"
                className="profile-settings-cancel-button"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="button"
                className="profile-settings-save-button"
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

        <section className="profile-settings-card">

          <div className="profile-settings-card-header">

            <div>

              <h2>Account Security</h2>

              <p>
                Protect your account with a strong password.
              </p>

            </div>

            <ShieldCheck size={19} />

          </div>


          <form
            className="profile-settings-password-form"
            onSubmit={handlePasswordUpdate}
          >

            <div className="profile-settings-password-group">

              <label>Current Password</label>

              <div className="profile-settings-password-input">

                <LockKeyhole size={16} />

                <input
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


            <div className="profile-settings-password-group">

              <label>New Password</label>

              <div className="profile-settings-password-input">

                <LockKeyhole size={16} />

                <input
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


            <div className="profile-settings-password-group">

              <label>Confirm Password</label>

              <div className="profile-settings-password-input">

                <LockKeyhole size={16} />

                <input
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


            <div className="profile-settings-password-bottom">

              <button
                type="button"
                className="profile-settings-forgot-button"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>

              <button
                type="submit"
                className="profile-settings-password-button"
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

        <section className="profile-settings-quick-grid">

          <div className="profile-settings-quick-card">

            <div className="profile-settings-quick-icon">
              <ShieldCheck size={17} />
            </div>

            <div>

              <span>Account Status</span>

              <strong>Active</strong>

            </div>

          </div>


          <div className="profile-settings-quick-card">

            <div className="profile-settings-quick-icon">
              <Mail size={17} />
            </div>

            <div>

              <span>Email</span>

              <strong>Verified</strong>

            </div>

          </div>


          <div className="profile-settings-quick-card">

            <div className="profile-settings-quick-icon">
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

        <section className="profile-settings-logout-section">

          <div>

            <h2>Sign out of RoomRevive</h2>

            <p>
              You can sign back in anytime to access your designs.
            </p>

          </div>

          <button
            type="button"
            className="profile-settings-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </section>

      </main>

    </div>
  );
}


export default ProfileSettings;