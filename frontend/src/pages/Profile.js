import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import logo from "../images/job-logo.png";

const ProfilePage = () => {
  const { user, dispatch } = useContext(AuthContext);

  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Check if passwords match
    if (password && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/user/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      setIsLoading(false);

      if (response.ok) {
        setSuccess("Profile updated successfully!");

        // Update local storage and context with the new user data
        const updatedUser = { ...user, email: data.user.email };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        dispatch({ type: "UPDATE_USER", payload: updatedUser });
        setTimeout(() => {
          setSuccess(null);
        }, 3000);
      } else {
        setError(data.error || "Failed to update profile");
      }
    } catch (err) {
      setIsLoading(false);
      setError("An unexpected error occurred. Please try again.");
      setTimeout(() => {
        setError(null);
      }, 3000);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      setIsLoading(true);

      try {
        const response = await fetch(`/api/user/profile`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const data = await response.json();
        setIsLoading(false);

        if (response.ok) {
          // Log out the user and redirect them
          localStorage.removeItem("user");
          dispatch({ type: "LOGOUT" });
          setSuccess("Account deleted successfully");
        } else {
          setError(data.error || "Failed to delete account");
        }
      } catch (err) {
        setIsLoading(false);
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-page-logo">
        <img src={logo} style={{ width: "180px" }} alt="logo" />
      </div>
      <h2>Update Profile</h2>
      <form onSubmit={handleUpdateProfile}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label>New Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Leave blank to keep the current password"
          />
        </div>
        <div>
          <label>Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Leave blank to keep the current password"
          />
        </div>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
      </form>
      <div className="profile-page-btns">
        <button
          className="profile-page-btns"
          type="submit"
          disabled={isLoading}
          onClick={handleUpdateProfile}
        >
          {isLoading ? "Updating..." : "Update Profile"}
        </button>
        <button
          className="profile-page-btns"
          onClick={handleDeleteAccount}
          disabled={isLoading}
        >
          {isLoading ? "Deleting..." : "Delete Profile"}
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
