import { createContext, useEffect, useReducer } from "react";

export const AuthContext = createContext();

export const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN":
      return { user: action.payload };
    case "LOGOUT":
      return { user: null };
    case "UPDATE_USER":
      return { ...state, user: action.payload };
    case "SET_FAVORITES":
      return {
        ...state,
        user: { ...state.user, favoriteJobs: action.payload },
      };
    case "SET_CANDIDATURES":
      return {
        ...state,
        user: { ...state.user, myCandidatures: action.payload },
      };
    case "DELETE_USER":
      return { user: null };
    default:
      return state;
  }
};

export const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (user) {
      dispatch({ type: "LOGIN", payload: user });
    }
  }, []);

  const updateStoredUser = (updates) => {
    const updatedUser = { ...state.user, ...updates };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    return updatedUser;
  };

  const addFavoriteJob = async (jobId) => {
    try {
      const response = await fetch("/api/user/favorites", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${state.user.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed to add favorite job");

      dispatch({ type: "SET_FAVORITES", payload: data.favoriteJobs });
      updateStoredUser({ favoriteJobs: data.favoriteJobs });
      return true;
    } catch (error) {
      console.error("Failed to add favorite job:", error);
      return false;
    }
  };

  const removeFavoriteJob = async (jobId) => {
    try {
      const response = await fetch(`/api/user/favorites/${jobId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${state.user.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed to remove favorite job");

      dispatch({ type: "SET_FAVORITES", payload: data.favoriteJobs });
      updateStoredUser({ favoriteJobs: data.favoriteJobs });
      return true;
    } catch (error) {
      console.error("Failed to remove favorite job:", error);
      return false;
    }
  };

  const addJobCandidature = async (jobId) => {
    try {
      const response = await fetch("/api/user/candidatures", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${state.user.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobId }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed to add candidature");

      dispatch({ type: "SET_CANDIDATURES", payload: data.myCandidatures });
      updateStoredUser({ myCandidatures: data.myCandidatures });
      return true;
    } catch (error) {
      console.error("Failed to add to candidatures:", error);
      return false;
    }
  };

  const removeJobCandidature = async (jobId) => {
    try {
      const response = await fetch(`/api/user/candidatures/${jobId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${state.user.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed to remove candidature");

      dispatch({ type: "SET_CANDIDATURES", payload: data.myCandidatures });
      updateStoredUser({ myCandidatures: data.myCandidatures });
      return true;
    } catch (error) {
      console.error("Failed to remove from candidatures:", error);
      return false;
    }
  };

  const deleteUser = async () => {
    try {
      const response = await fetch("/api/user/profile", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${state.user.token}`,
        },
      });

      if (response.ok) {
        dispatch({ type: "DELETE_USER" });
        localStorage.removeItem("user");
        return true;
      }

      const errorText = await response.text();
      console.error("Failed to delete user:", errorText);
      return false;
    } catch (error) {
      console.error("Error deleting user:", error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        dispatch,
        addFavoriteJob,
        removeFavoriteJob,
        addJobCandidature,
        removeJobCandidature,
        deleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
