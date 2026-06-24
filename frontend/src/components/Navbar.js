import { Link } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { useAuthContext } from "../hooks/useAuthContext";
import logo from "../images/job-logo.png";

const Navbar = () => {
  const { logout } = useLogout();
  const { user } = useAuthContext();

  const handleClick = () => {
    logout();
  };

  return (
    <header>
      <div className="container">
        <Link to="/">
          <div className="navbar-img">
            {/* <img src={logo1} style={{ width: "100px" }} alt="JobFinder logo" /> */}
            {/* <img src={logo2} style={{ width: "100px" }} alt="JobFinder logo" /> */}
            <img src={logo} style={{ width: "100px" }} alt="JobFinder logo" />
            <h1>JobFinder</h1>
          </div>
        </Link>
        <div className="container-main-nav">
          {/* <Link to="/">Home</Link> */}
          {user && (
            <Link to="/">Home</Link>
          )}
          {user && user.role === "administrator" &&(
            <Link to="/applied-candidatures">Applied Candidatures</Link>
          )}
          {user && user.role === "administrator" &&(
            <Link to="/favorite-jobs">Favorite Jobs</Link>
          )}
          {user && user.role === "administrator" && (
            <Link to="/all-users">All users</Link>
          )}
          {/* <Link to="/add-job">Add new job</Link> */}
          {user && (user.role === "employer" || user.role === "administrator") && (
            <Link to="/add-job">Add new job</Link>
          )}
          {/* <Link to="/favorites">Favorites</Link> */}
          {user && user.role === "employee" && (
            <Link to="/favorites">Favorites</Link>
          )}
          {user && user.role === "employee" && (
            <Link to="/my-candidatures">My candidatures</Link>
          )}
          {/* <Link to="/my-candidature">My candidatures</Link> */}
          {/* <Link to="/about-us">About us</Link> */}
          {user && (
            <Link to="/about-us">About us</Link>
          )}
          {/* <Link to="/profile">My profile</Link> */}
          {user && (
            <Link to="/profile">My profile</Link>
          )}
        </div>
        <nav>
          {user && (
            <div>
              <Link to="/profile"><span>{user.email}</span></Link>
              <button onClick={handleClick}>Log out</button>
            </div>
          )}
          {!user && (
            <div>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
