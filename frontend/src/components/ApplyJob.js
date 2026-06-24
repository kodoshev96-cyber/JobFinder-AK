import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";

const ApplyJob = () => {
  const { id } = useParams();
  const { user, addJobCandidature, removeJobCandidature } = useAuthContext();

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

  const [isCandidatured, setIsCandidatured] = useState(false);

  useEffect(() => {
    if (user && user.myCandidatures && job?._id) {
      setIsCandidatured(user.myCandidatures.includes(job._id));
    }
  }, [user, job._id]);

  useEffect(() => {
    if (!user) return;

    const fetchJob = async () => {
      const response = await fetch(`/api/jobs/${id}`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setJob(data);
      }
    };

    fetchJob();
  }, [id, user]);

  const handleCandidate = async () => {
    if (!user) return;
    if (user.role !== "employee") return;

    const success = isCandidatured
      ? await removeJobCandidature(job._id)
      : await addJobCandidature(job._id);

    if (success) {
      setIsCandidatured((prev) => !prev);
    }
  };

  const message = isCandidatured
    ? "You have applied for the current job!"
    : "You haven't applied for the current job yet.";

  return (
    <div className="apply-job">
      <p>{message}</p>

      <div className="apply-job-details">
        <p>
          <strong className="material-symbols-outlined">work</strong>{" "}
          <strong>{job.title}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">business</strong>{" "}
          <strong>{job.companyName}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">list_alt</strong>{" "}
          <strong>{job.description}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">lightbulb</strong>{" "}
          <strong>{job.experience}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">beach_access</strong>{" "}
          <strong>{job.paidLeave}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">location_on</strong>{" "}
          <strong>{job.location}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">payments</strong>{" "}
          <strong>{job.salary}</strong>
        </p>
        <p>
          <strong className="material-symbols-outlined">code</strong>{" "}
          <strong>{job.techStack}</strong>
        </p>
      </div>

      <div className="apply-job-details-btns">
        <button
          className="apply"
          disabled={isCandidatured}
          onClick={handleCandidate}
        >
          Apply Now
        </button>

        <button
          className="disapply"
          disabled={!isCandidatured}
          onClick={handleCandidate}
        >
          Disapply
        </button>
      </div>
    </div>
  );
};

export default ApplyJob;
