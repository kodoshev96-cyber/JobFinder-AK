import { useEffect, useMemo, useState } from "react";
import { useAuthContext } from "../hooks/useAuthContext";

const AllUsers = () => {
  const { user } = useAuthContext();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchUsers = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/user/all-users", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (response.ok) {
          setUsers(data);
        } else {
          setError(data?.error || "Failed to fetch users");
        }
      } catch {
        setError("Failed to fetch users");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [user]);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(null), 2500);
    return () => clearTimeout(t);
  }, [success]);

  const handleDeleteAccount = async (userId) => {
    if (!user) return;

    const ok = window.confirm(
      "Are you sure you want to delete this account? This action cannot be undone."
    );
    if (!ok) return;

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/user/user/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setUsers((prev) => prev.filter((u) => u._id !== userId));
        setSuccess("Account deleted successfully.");
      } else {
        setError(data?.error || "Failed to delete account");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const grouped = useMemo(() => {
    return {
      admins: users.filter((u) => u.role === "administrator"),
      employees: users.filter((u) => u.role === "employee"),
      employers: users.filter((u) => u.role === "employer"),
    };
  }, [users]);

  if (!user) return <div>Please log in.</div>;

  return (
    <div className="all-users-container">
      <h1>All Users</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}
      {isLoading && <div>Loading...</div>}

      <div className="all-users-roles">
        <div className="all-users-section">
          <span>Admins</span>
          {grouped.admins.map((u) => (
            <div key={u._id} className="user-item">
              {u.email} - {u.role} {u.email === user.email ? "- Me" : null}
              <button
                onClick={() => handleDeleteAccount(u._id)}
                className="delete-user"
                disabled={isLoading || u.email === user.email}
                title={u.email === user.email ? "You cannot delete yourself" : "Delete"}
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="all-users-section">
          <span>Employees</span>
          {grouped.employees.map((u) => (
            <div key={u._id} className="user-item">
              {u.email} - {u.role}
              <button
                onClick={() => handleDeleteAccount(u._id)}
                className="delete-user"
                disabled={isLoading}
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="all-users-section">
          <span>Employers</span>
          {grouped.employers.map((u) => (
            <div key={u._id} className="user-item">
              {u.email} - {u.role}
              <button
                onClick={() => handleDeleteAccount(u._id)}
                className="delete-user"
                disabled={isLoading}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AllUsers;
