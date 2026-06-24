import { useEffect, useState } from "react";
import { useJobsContext } from "../hooks/useJobsContext";
import { useAuthContext } from "../hooks/useAuthContext";
import JobDetails from "../components/JobDetails";

const MyCandidatures = () => {
  const { dispatch } = useJobsContext();
  const { user } = useAuthContext();
  const [candidatureJobs, setCandidatureJobs] = useState([]);

  useEffect(() => {
    if (!user) return;

    const fetchJobs = async () => {
      const endpoint = user.role === "employee" ? "/api/jobs/all" : "/api/jobs";
      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const json = await response.json();

      if (response.ok) {
        dispatch({ type: "SET_JOBS", payload: json });

        const candidatures = json.filter((job) =>
          (user.myCandidatures || []).includes(job._id)
        );
        setCandidatureJobs(candidatures);
      }
    };

    fetchJobs();
  }, [dispatch, user]);

  return (
    <div className="jobs">
      <h2 className="fav-cand-h2">
        My candidatures | Count: {candidatureJobs.length}
      </h2>

      {candidatureJobs.length > 0 ? (
        candidatureJobs.map((job) => <JobDetails key={job._id} job={job} />)
      ) : (
        <div className="no-jobs">
          <div className="no-jobs-details">
            <p>Hello, {user.email}!</p>
            <p>You have no candidatures yet.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCandidatures;
