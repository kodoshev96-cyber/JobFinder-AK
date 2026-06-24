import { useEffect, useState } from "react";
import { useJobsContext } from "../hooks/useJobsContext";
import { useAuthContext } from "../hooks/useAuthContext";
import JobDetails from "../components/JobDetails";


const Favorites = () => {
  const { dispatch } = useJobsContext();
  const { user } = useAuthContext();
  const [favoriteJobs, setFavoriteJobs] = useState([]);

  useEffect(() => {
    if (user) {
      // Fetch all jobs to filter favorites
      const fetchJobs = async () => {
        const isUser = user.role === 'employee' ? '/api/jobs/all' : '/api/jobs';
        const response = await fetch(`${isUser}`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const json = await response.json();

        if (response.ok) {
          dispatch({ type: "SET_JOBS", payload: json });

          // Filter the jobs to only show favorites
          const favoriteJobs = json.filter(job => (user.favoriteJobs || []).includes(job._id));
          setFavoriteJobs(favoriteJobs);
        }
      };

      fetchJobs();
    }
  }, [dispatch, user]);

  return (
    <div className="jobs">
      <h2 className="fav-cand-h2">My saved / favorite jobs | Count: {favoriteJobs.length}</h2>
      {favoriteJobs.length > 0 ? (
        favoriteJobs.map((job) => <JobDetails key={job._id} job={job} />)
      ) : (
        <div className="no-jobs">
          <div className="no-jobs-details"> 
            <p>Hello, {user.email}!</p>
            <p>You have no favorite jobs yet.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Favorites;
