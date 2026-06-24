import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import formatDistanceToNow from "date-fns/formatDistanceToNow";

import { useAuthContext } from "../hooks/useAuthContext";
import { useJobsContext } from "../hooks/useJobsContext";

const JobDetails = ({ job }) => {
  const { dispatch } = useJobsContext();
  const {
    user,
    addFavoriteJob,
    removeFavoriteJob,
    addJobCandidature,
    removeJobCandidature,
  } = useAuthContext();
  const navigate = useNavigate();

  const [isFavorite, setIsFavorite] = useState(false);
  const [isCandidatured, setIsCandidatured] = useState(false);

  useEffect(() => {
    if (user && user.favoriteJobs) {
      setIsFavorite(user.favoriteJobs.includes(job._id));
    }
  }, [user, job._id]);

  useEffect(() => {
    if (user && user.myCandidatures) {
      setIsCandidatured(user.myCandidatures.includes(job._id));
    }
  }, [user, job._id]);

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete the current job? This action cannot be undone."
      )
    ) {
      return;
    }

    if (!user) return;
    if (user.role !== "employer" && user.role !== "administrator") return;

    const response = await fetch(`/api/jobs/${job._id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    });

    const data = await response.json();

    if (response.ok) {
      dispatch({ type: "DELETE_JOB", payload: data });
    }
  };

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

  const handleFavorite = async () => {
    if (!user) return;
    if (user.role !== "employee") return;

    const success = isFavorite
      ? await removeFavoriteJob(job._id)
      : await addFavoriteJob(job._id);

    if (success) {
      setIsFavorite((prev) => !prev);
    }
  };

  const handleOpen = () => {
    if (!user) return;

    if (user.role === "employee") {
      navigate(`/single-job/${job._id}`);
      return;
    }

    // Employer + admin manage jobs
    navigate(`/edit-job/${job._id}`);
  };

  const handleOpenKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOpen();
    }
  };

  return (
    <div className="job-details">
      <div
        className="job-details-main-info"
        onClick={handleOpen}
        onKeyDown={handleOpenKeyDown}
        role="button"
        tabIndex={0}
      >
        <h4>{job.title}</h4>
        <p>
          <strong>Company: </strong> {job.companyName}
        </p>
        <p>
          <strong>Job Description: </strong> {job.description}
        </p>
        <p>
          <strong>Experience: </strong> {job.experience}
        </p>
        <p>
          <strong>Paid leave: </strong> {job.paidLeave}
        </p>
        <p>
          <strong>Job location: </strong> {job.location}
        </p>
        <p>
          <strong>Salary: </strong> {job.salary} BGN
        </p>
        <p>
          <strong>Tech stack: </strong> {job.techStack}
        </p>
        <p>{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</p>
      </div>

      <div className="job-details-btns">
        <span
          className={`material-symbols-outlined candidate-icon ${
            isCandidatured ? "candidatured" : ""
          }`}
          onClick={
            user.role === "employer" || user.role === "administrator"
              ? handleDelete
              : handleCandidate
          }
          title={
            user.role === "employer" || user.role === "administrator"
              ? "Delete job"
              : isCandidatured
              ? "Applied"
              : "Apply"
          }
        >
          {user.role === "employer" || user.role === "administrator"
            ? "delete"
            : isCandidatured
            ? "how_to_reg"
            : "person_add"}
        </span>

        {user.role === "employee" ? (
          <span
            className={`material-symbols-outlined ${
              isFavorite ? "favorite" : "not-favorite"
            }`}
            onClick={handleFavorite}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            {isFavorite ? "star" : "star_border"}
          </span>
        ) : null}

        <span
          className="material-symbols-outlined"
          onClick={handleOpen}
          title={user.role === "employee" ? "Open job" : "Edit job"}
        >
          {user.role === "employee" ? "open_in_new" : "edit"}
        </span>
      </div>
    </div>
  );
};

export default JobDetails;
