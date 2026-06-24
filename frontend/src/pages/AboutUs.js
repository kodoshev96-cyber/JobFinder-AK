const AboutUs = () => {
  return (
    <div className="about-us">
      <h1>About JobFinder</h1>

      <div className="about-us-info">
        <h2>Our mission</h2>
        <p>
          JobFinder is a web platform that connects job seekers and employers in
          one place. Employees can browse job offers, search by criteria, save
          favorite positions and apply. Employers can publish, edit and manage
          their job advertisements, while administrators can monitor users,
          candidatures and saved jobs.
        </p>
        <p>
          The main goal of the project is to provide a simple and functional
          online solution for job search and job posting, built with modern web
          technologies and role-based access control.
        </p>
      </div>

      <div className="about-us-tech-stack">
        <h2>Tech stack</h2>
        <span>
          <a href="https://www.mongodb.com/" target="_blank" rel="noopener noreferrer">
            MongoDB
          </a>
        </span>
        <span>
          <a href="https://expressjs.com/" target="_blank" rel="noopener noreferrer">
            ExpressJS
          </a>
        </span>
        <span>
          <a href="https://react.dev/" target="_blank" rel="noopener noreferrer">
            ReactJS
          </a>
        </span>
        <span>
          <a href="https://nodejs.org/en" target="_blank" rel="noopener noreferrer">
            NodeJS
          </a>
        </span>
      </div>
    </div>
  );
};

export default AboutUs;
