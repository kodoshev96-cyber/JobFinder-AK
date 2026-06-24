import { useEffect, useState } from "react";
import { useJobsContext } from "../hooks/useJobsContext";
import { useAuthContext } from "../hooks/useAuthContext";
import JobDetails from "../components/JobDetails";

const Home = () => {
  const { jobs, dispatch } = useJobsContext();
  const { user } = useAuthContext();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("title");

  useEffect(() => {
    const isUser = user.role === "employee" || user.role === "administrator" ? "/api/jobs/all" : "/api/jobs";
    const fetchJobs = async () => {
      const response = await fetch(`${isUser}`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const json = await response.json();

      if (response.ok) {
        dispatch({ type: "SET_JOBS", payload: json });
      }
    };
    if (user) {
      fetchJobs();
    }
  }, [dispatch, user]);

  const changeMargin = () => {
    // Find the search-bar-container element
    const searchBarContainer = document.querySelector(".search-bar-container");

    // Check if the element has the expanded class
    if (searchBarContainer.classList.contains("expanded")) {
      searchBarContainer.classList.remove("expanded");
    } else {
      searchBarContainer.classList.add("expanded");
    }
  };

  // Filtering jobs based on the search query and filter type
  const filteredJobs = jobs?.filter((job) => {
    const valueToFilter = job[filterType]?.toString().toLowerCase();
    return valueToFilter?.includes(searchQuery.toLowerCase());
  });

  const p1 =
    jobs && jobs.length > 0
      ? "No jobs found that match your search criteria."
      : `You registered as ${user.role}.`;
  const p2 =
    jobs && jobs.length > 0
      ? "Please try adjusting your filters or search keywords."
      : "Thank you for joining us at JobFinder.";

  return (
    <div className="jobs">
      {user.role === "employer" ? <h2>Your all jobs!</h2> : <h2>Available jobs!</h2>}
      {/* search bar start */}
      {/* {user.role === "employee" || user.role === "employeer" || user.role === "administrator" && ( */}
      {(
        <div className="search-bar-container">
          <span className="search-bar-intro">
            {user.role === "employee" ? 'Search for jobs based on your preferences...' : ''}
            {user.role === "employer" ? 'Search through your jobs' : ''}
            {user.role === "administrator" ? 'Search from all the available jobs' : ''}
            {/* Search for jobs based on your preferences... */}
          </span>
          <div className="search-bar">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              onClick={changeMargin}
            >
              <option value="title">Title</option>
              <option value="companyName">Company</option>
              <option value="experience">Experience</option>
              <option value="location">Location</option>
              <option value="paidLeave">Paid leave</option>
              <option value="salary">Salary</option>
              <option value="techStack">Tech stack</option>
            </select>

            <input
              type="text"
              placeholder="Type keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search"
            />
          </div>
        </div>
      )}
      {/* search bar end */}

      {filteredJobs && filteredJobs.length > 0 ? (
        filteredJobs.map((job) => <JobDetails key={job._id} job={job} />)
      ) : (
        <div className="no-jobs">
          <div className="no-jobs-details">
            <p>Hello, {user.email}!</p>
            <p>{p1}</p>
            <p>{p2}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
