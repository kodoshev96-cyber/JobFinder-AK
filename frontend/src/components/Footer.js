import { Link } from "react-router-dom";
import logo from '../images/job-logo.png';
import React from 'react';

const Footer = () => {
  const scrollToTop = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
      <footer className="footer-container">
          <div className="footer-section left">
          {/* <Link to="/" style={{ display: "block" }}> */}
          <Link to="/"><img src={logo} alt="JobFinder logo" style={{width: "100px"}} /></Link>
              <h2><Link to="/">JobFinder</Link></h2>
              {/* <img src="logo2.png" alt="Logo 2" /> */}
          {/* </Link> */}
          </div>

          <div className="footer-section center">
              <p>Follow Us:</p>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">Facebook</a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>

          <div className="footer-section right">
              <p>Contact Us:</p>
              <p>Email: jobFinder@abv.bg</p>
              <p>Phone: +123 456 7890</p>
          </div>

          {/* <strong className="material-symbols-outlined">work</strong>{" "} */}
          <button id="scrollTopBtn" className="material-symbols-outlined" onClick={scrollToTop}>arrow_upward</button>
      </footer>
  );
}

export default Footer;