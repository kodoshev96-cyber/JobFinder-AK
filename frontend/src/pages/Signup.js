import { useState } from "react";
import { useSignup } from "../hooks/useSignup";
import logo from "../images/job-logo.png";
import AuthLayout from "../components/AuthLayout";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Default role so the user can sign up without interacting with the dropdown.
  const [role, setRole] = useState("employee");
  const { signup, error, isLoading } = useSignup();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await signup(email, password, role);
  };

  return (
    <AuthLayout
      heading="Create your account"
      subtitle="Sign up to browse jobs, save favorites and apply in one click."
    >
      <form className="signup" onSubmit={handleSubmit} aria-label="Signup form">
        <div className="login-signup-img">
          <img src={logo} alt="JobFinder logo" style={{ width: "200px" }} />
        </div>

        <h3>Sign up</h3>

        <label htmlFor="signup-email">Email:</label>
        <input
          id="signup-email"
          type="email"
          placeholder="you@example.com"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          autoComplete="email"
          autoFocus
          required
        />

        <label htmlFor="signup-password">Password:</label>
        <input
          id="signup-password"
          type="password"
          placeholder="At least 6 characters"
          minLength={6}
          onChange={(e) => setPassword(e.target.value)}
          value={password}
          autoComplete="new-password"
          required
        />

        <div className="login-register-end">
          <label htmlFor="signup-role">Role:</label>
          <select
            id="signup-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="employee">Employee</option>
            <option value="employer">Employer</option>
          </select>

          <button
            disabled={isLoading || !email || !password}
            aria-busy={isLoading ? "true" : "false"}
          >
            {isLoading ? "Creating account..." : "Sign up"}
          </button>
        </div>

        {error && <div className="error">{error}</div>}
      </form>
    </AuthLayout>
  );
};

export default Signup;
