import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import {useAuthContext} from "./hooks/useAuthContext"

// pages and components
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Navbar from "./components/Navbar";
import { useAuthContext } from "./hooks/useAuthContext";
import EditJob from "./components/EditJob"; // Import EditJob
import Footer from "../src/components/Footer";
import AddJob from "./pages/AddJob"; // Import the new AddJob component
import Favorites from "./pages/Favorites";
import AboutUs from "./pages/AboutUs";
import ProfilePage from "./pages/Profile";
import ApplyJob from "./components/ApplyJob"
import MyCandidatures from "./pages/MyCandidatures";
import AllUsers from "./pages/AllUsers";
import AppliedCandidatures from "./pages/AppliedCandidatures"
import FavoriteJobs from "./pages/FavoriteJobs";

function App() {
  const { user } = useAuthContext();
  return (
    <div className="App">
      <BrowserRouter>
        <Navbar />

        <div className="pages">
          <Routes>
            <Route
              path="/"
              element={user ? <Home /> : <Navigate to="/login" />}
            />
            <Route
              path="/add-job"
              element={
                user && (user.role === "employer" || user.role === "administrator") ? (
                  <AddJob />
                ) : user ? (
                  <Navigate to="/" />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/login"
              element={!user ? <Login /> : <Navigate to="/" />}
            />
            <Route
              path="/signup"
              element={!user ? <Signup /> : <Navigate to="/" />}
            />
            <Route
              path="/edit-job/:id"
              element={
                user && (user.role === "employer" || user.role === "administrator") ? (
                  <EditJob />
                ) : user ? (
                  <Navigate to="/" />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/favorites"
              element={user ? <Favorites /> : <Navigate to="/login" />}
            />
            <Route
              path="/about-us"
              element={user ? <AboutUs /> : <Navigate to="/login" />}
            />
            <Route
              path="/profile"
              element={user ? <ProfilePage /> : <Navigate to="/login" />}
            />
            <Route
              path="/single-job/:id"
              element={user ? <ApplyJob /> : <Navigate to="/login" />}
            />
            <Route
              path="/my-candidatures"
              element={user ? <MyCandidatures /> : <Navigate to="/login" />}
            />
            <Route
              path="/all-users"
              element={
                user && user.role === "administrator" ? (
                  <AllUsers />
                ) : user ? (
                  <Navigate to="/" />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/applied-candidatures"
              element={
                user && user.role === "administrator" ? (
                  <AppliedCandidatures />
                ) : user ? (
                  <Navigate to="/" />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/favorite-jobs"
              element={
                user && user.role === "administrator" ? (
                  <FavoriteJobs />
                ) : user ? (
                  <Navigate to="/" />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
          </Routes>
        </div>
        <Footer />
      </BrowserRouter>
    </div>
  );
}

export default App;
