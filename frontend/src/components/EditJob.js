import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";

const EditJob = () => {
  const { id } = useParams();
  const { user } = useAuthContext();
  const navigate = useNavigate();

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [candidatesError, setCandidatesError] = useState("");
  const [isCandidatesLoading, setIsCandidatesLoading] = useState(false);

  const [job, setJob] = useState({
    title: "",
    description: "",
    experience: "",
    paidLeave: "",
    location: "",
    salary: "",
    techStack: "",
    companyName: "",
  });

  useEffect(() => {
    if (!user) return;

    const fetchJob = async () => {
      setErrorMessage("");
      const response = await fetch(`/api/jobs/${id}`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setJob(data);
      } else {
        setErrorMessage(data?.error || "Failed to load job details");
      }
    };

    fetchJob();
  }, [id, user]);

  useEffect(() => {
    if (!user || (user.role !== "employer" && user.role !== "administrator")) return;

    const fetchCandidates = async () => {
      setIsCandidatesLoading(true);
      setCandidatesError("");

      try {
        const response = await fetch(`/api/jobs/${id}/candidates`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        const data = await response.json();
        if (response.ok) {
          setCandidates(data);
        } else {
          setCandidatesError(data?.error || "Failed to load candidates");
        }
      } catch {
        setCandidatesError("Failed to load candidates");
      } finally {
        setIsCandidatesLoading(false);
      }
    };

    fetchCandidates();
  }, [id, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJob((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setErrorMessage("");
    const response = await fetch(`/api/jobs/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
      body: JSON.stringify(job),
    });

    const data = await response.json();

    if (response.ok) {
      setSuccessMessage("Job edited successfully!");
      setTimeout(() => {
        setSuccessMessage("");
        navigate("/");
      }, 1200);
    } else {
      setErrorMessage(data?.error || "Failed to update job");
    }
  };

  return (
    <div className="edit-job">
      <h2>Edit Job</h2>

      {errorMessage ? <div className="error">{errorMessage}</div> : null}
      {successMessage ? <div className="success">{successMessage}</div> : null}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title:</label>
          <input
            type="text"
            id="title"
            name="title"
            value={job.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="companyName">Company:</label>
          <input
            type="text"
            id="companyName"
            name="companyName"
            value={job.companyName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <input
            type="text"
            id="description"
            name="description"
            value={job.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="experience">Experience:</label>
          <input
            type="text"
            id="experience"
            name="experience"
            value={job.experience}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="paidLeave">Paid Leave:</label>
          <input
            type="text"
            id="paidLeave"
            name="paidLeave"
            value={job.paidLeave}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="location">Location:</label>
          <input
            type="text"
            id="location"
            name="location"
            value={job.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="salary">Salary:</label>
          <input
            type="text"
            id="salary"
            name="salary"
            value={job.salary}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="techStack">Tech Stack:</label>
          <input
            type="text"
            id="techStack"
            name="techStack"
            value={job.techStack}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit">Update Job</button>
      </form>

      <section className="job-candidates-panel">
        <div className="job-candidates-panel__header">
          <h3>Candidates for this job</h3>
          <span>{candidates.length} applied</span>
        </div>

        {isCandidatesLoading ? <p>Loading candidates...</p> : null}
        {candidatesError ? <div className="error">{candidatesError}</div> : null}

        {!isCandidatesLoading && !candidatesError && candidates.length === 0 ? (
          <p className="candidate-empty">No candidates have applied for this job yet.</p>
        ) : null}

        {!isCandidatesLoading && candidates.length > 0 ? (
          <ul className="candidate-list">
            {candidates.map((candidate) => (
              <li key={candidate._id} className="candidate-item">
                <span className="material-symbols-outlined">person</span>
                <div>
                  <strong>{candidate.email}</strong>
                  <small>{candidate.role}</small>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
};

export default EditJob;
