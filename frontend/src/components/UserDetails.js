import React from "react";

const UserDetails = ({ user }) => {
  return (
    <div className="user-details">
      <h3>{user.username}</h3>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
    </div>
  );
};

export default UserDetails;