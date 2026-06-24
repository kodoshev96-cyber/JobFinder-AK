import { useEffect, useState } from "react";
import { useAuthContext } from "../hooks/useAuthContext";

const AppliedCandidatures = () => {
  const { user } = useAuthContext();
  const [jobsWithCandidates, setJobsWithCandidates] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchJobsWithCandidates = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const jobsResponse = await fetch("/api/jobs/all", {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json",
          },
        });

        const jobs = await jobsResponse.json();
        if (!jobsResponse.ok) {
          setError(jobs?.error || "Failed to fetch jobs");
          return;
        }

        const enrichedJobs = await Promise.all(
          jobs.map(async (job) => {
            try {
              const candidatesResponse = await fetch(`/api/jobs/${job._id}/candidates`, {
                headers: {
                  Authorization: `Bearer ${user.token}`,
                  "Content-Type": "application/json",
                },
              });

              const candidates = await candidatesResponse.json();
              return {
                ...job,
                candidates: candidatesResponse.ok ? candidates : [],
              };
            } catch {
              return { ...job, candidates: [] };
            }
          })
        );

        setJobsWithCandidates(enrichedJobs);
      } catch {
        setError("Failed to fetch applied candidatures");
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobsWithCandidates();
  }, [user]);

  if (!user) return <div>Please log in.</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="applied-candidatures-container">
      <h1>Applied Candidatures</h1>
      <p className="admin-page-note">
        Job-based view: each job card shows exactly which candidates have applied for it.
      </p>

      <div className="job-candidates-grid">
        {jobsWithCandidates.map((job) => (
          <article key={job._id} className="job-candidates-card">
            <div className="job-candidates-card__top">
              <div>
                <h3>{job.title}</h3>
                <p>{job.companyName}</p>
              </div>
              <span className="candidate-count-badge">
                {(job.candidates || []).length} applied
              </span>
            </div>

            <div className="job-candidates-card__meta">
              <span><strong>Location:</strong> {job.location}</span>
              <span><strong>Experience:</strong> {job.experience}</span>
              <span><strong>Salary:</strong> {job.salary}</span>
            </div>

            {(job.candidates || []).length === 0 ? (
              <p className="candidate-empty">No candidates for this job yet.</p>
            ) : (
              <ul className="candidate-list">
                {job.candidates.map((candidate) => (
                  <li key={candidate._id} className="candidate-item">
                    <span className="material-symbols-outlined">person</span>
                    <div>
                      <strong>{candidate.email}</strong>
                      <small>{candidate.role}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export default AppliedCandidatures;
