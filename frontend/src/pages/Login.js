import { useState } from "react";
import { useLogin } from "../hooks/useLogin";
import logo from "../images/job-logo.png";
import AuthLayout from "../components/AuthLayout";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Default role so the user can log in without interacting with the dropdown.
  const [role, setRole] = useState("employee");
  const { login, error, isLoading } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password, role);
  };

  return (
    <AuthLayout
      heading="Welcome back!"
      subtitle="Log in to search, save favorites and apply for jobs."
    >
      <form className="login" onSubmit={handleSubmit} aria-label="Login form">
        <div className="login-signup-img">
          <img src={logo} alt="JobFinder logo" style={{ width: "200px" }} />
        </div>

        <h3>Log in</h3>

        <label htmlFor="login-email">Email:</label>
        <input
          id="login-email"
          type="email"
          placeholder="you@example.com"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          autoComplete="email"
          autoFocus
          required
        />

        <label htmlFor="login-password">Password:</label>
        <input
          id="login-password"
          type="password"
          placeholder="••••••••"
          minLength={6}
          onChange={(e) => setPassword(e.target.value)}
          value={password}
          autoComplete="current-password"
          required
        />

        <div className="login-register-end">
          <label htmlFor="login-role">Role:</label>
          <select
            id="login-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="employee">Employee</option>
            <option value="employer">Employer</option>
            <option value="administrator">Administrator</option>
          </select>

          <button
            disabled={isLoading || !email || !password}
            aria-busy={isLoading ? "true" : "false"}
          >
            {isLoading ? "Logging in..." : "Log in"}
          </button>
        </div>

        {error && <div className="error">{error}</div>}
      </form>
    </AuthLayout>
  );
};

export default Login;
