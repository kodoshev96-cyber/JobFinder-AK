import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuthContext } from "../hooks/useAuthContext";

const FavoriteJobs = () => {
  const { user } = useAuthContext();
  const [users, setUsers] = useState([]);
  const [jobsByUserId, setJobsByUserId] = useState({});
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchJobsByIds = useCallback(async (jobIds) => {
    if (!user) return [];
    const jobs = [];
    for (const jobId of jobIds) {
      try {
        const response = await fetch(`/api/jobs/${jobId}`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json",
          },
        });
        const jobData = await response.json();
        if (response.ok) jobs.push(jobData);
      } catch {
        // ignore individual fetch errors
      }
    }
    return jobs;
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const fetchUsers = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/user/all-users", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (response.ok) {
          setUsers(data);

          const jobsData = {};
          for (const u of data) {
            if ((u.favoriteJobs || []).length > 0) {
              jobsData[u._id] = await fetchJobsByIds(u.favoriteJobs);
            }
          }
          setJobsByUserId(jobsData);
        } else {
          setError(data?.error || "Failed to fetch users");
        }
      } catch {
        setError("Failed to fetch users");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [user, fetchJobsByIds]);

  const employees = useMemo(() => {
    return users.filter((u) => u.role === "employee");
  }, [users]);

  if (!user) return <div>Please log in.</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="applied-candidatures-container">
      <h1>Favorite Jobs</h1>
      <div className="applied-candidatures-sub-container">
        <div className="applied-candidatures-section">
          {employees.map((u) => (
            <div key={u._id} className="applied-candidatures-employee">
              <p>
                <strong>
                  {u.email} has {(u.favoriteJobs || []).length}
                  {(u.favoriteJobs || []).length === 1
                    ? " favorite job"
                    : " favorite jobs"}
                  !
                </strong>
              </p>

              <div className="applied-candidatures-employee-div">
                {jobsByUserId[u._id]?.map((job) => (
                  <div
                    key={job._id}
                    className="applied-candidatures-employee-div-single"
                  >
                    <div className="favorite-jobs-1">
                      <span>
                        <strong>Title:</strong> {job.title}
                      </span>
                      <span>
                        <strong>Company:</strong> {job.companyName}
                      </span>
                      <span>
                        <strong>Description:</strong> {job.description}
                      </span>
                      <span>
                        <strong>Experience:</strong> {job.experience}
                      </span>
                      <span>
                        <strong>Paid leave:</strong> {job.paidLeave}
                      </span>
                      <span>
                        <strong>Salary:</strong> {job.salary}
                      </span>
                      <span>
                        <strong>Tech stack:</strong> {job.techStack}
                      </span>
                    </div>
                    <div className="applied-candidatures-2">
                      <span className="material-symbols-outlined">star</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FavoriteJobs;
