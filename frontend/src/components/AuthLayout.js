import React from "react";
import logo from "../images/job-logo.png";

/**
 * Reusable layout for Login / Signup pages.
 * Keeps styling inside the page (no body background hacks),
 * so it looks consistent across different screen sizes.
 */
const AuthLayout = ({ children, heading, subtitle }) => {
  return (
    <div className="auth-layout">
      <aside className="auth-layout__left">
        <div>
          <div className="auth-layout__brand">
            <img src={logo} alt="JobFinder logo" />
            <h2>JobFinder</h2>
          </div>

          <div className="auth-layout__tagline">{heading}</div>
          {subtitle ? (
            <div className="auth-layout__subtitle">{subtitle}</div>
          ) : null}

          <ul className="auth-layout__features">
            <li>Search and filter jobs by location, experience and tech stack</li>
            <li>Save favorites and track your applications in one place</li>
            <li>Employers can post and manage job listings</li>
          </ul>

          <div className="auth-layout__note">
            MERN Stack: React • Node.js • Express • MongoDB
          </div>
        </div>

        <div className="auth-layout__note">
          Tip: select the correct role when signing in.
        </div>
      </aside>

      <section className="auth-layout__right">{children}</section>
    </div>
  );
};

export default AuthLayout;
