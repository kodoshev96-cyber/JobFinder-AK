import { useState } from "react";
import { useJobsContext } from "../hooks/useJobsContext";
import { useAuthContext } from "../hooks/useAuthContext";

const JobForm = () => {
  const { dispatch } = useJobsContext();
  const { user } = useAuthContext();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [experience, setExperience] = useState("");
  const [paidLeave, setPaidLeave] = useState("");
  const [salary, setSalary] = useState("");
  const [location, setLocation] = useState("");
  const [techStack, setTechStack] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState(null);
  const [emptyFields, setEmptyFields] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError("You must be logged in!");
      return;
    }

    const job = {
      title,
      description,
      experience,
      paidLeave,
      location,
      salary,
      techStack,
      companyName,
    };

    const response = await fetch("/api/jobs", {
      method: "POST",
      body: JSON.stringify(job),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
    });
    const json = await response.json();

    if (!response.ok) {
      setError(json.error);
      setEmptyFields(json.emptyFields);
      setSuccessMessage("");
    }

    if (response.ok) {
      setTitle("");
      setDescription("");
      setExperience("");
      setPaidLeave("");
      setSalary("");
      setLocation("");
      setTechStack("");
      setCompanyName("");
      setError(null);
      setEmptyFields([]);
      setSuccessMessage("Job added successfully!");
      dispatch({ type: "CREATE_JOB", payload: json });

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    }
  };

  return (
    <form className="add-new-job" onSubmit={handleSubmit}>
      <h3>Add a new job</h3>

      <label>Job title</label>

      <input
        type="text"
        onChange={(e) => setTitle(e.target.value)}
        value={title}
        className={emptyFields.includes("title") ? "error" : ""}
      />

      <label>Description</label>

      <input
        type="text"
        onChange={(e) => setDescription(e.target.value)}
        value={description}
        className={emptyFields.includes("description") ? "error" : ""}
      />

      <label>Experience</label>

      <input
        type="text"
        onChange={(e) => setExperience(e.target.value)}
        value={experience}
        className={emptyFields.includes("experience") ? "error" : ""}
      />

      <label>Paid leave</label>

      <input
        type="text"
        onChange={(e) => setPaidLeave(e.target.value)}
        value={paidLeave}
        className={emptyFields.includes("paidLeave") ? "error" : ""}
      />
      <label>Location</label>

      <input
        type="text"
        onChange={(e) => setLocation(e.target.value)}
        value={location}
        className={emptyFields.includes("location") ? "error" : ""}
      />

      <label>Salary</label>

      <input
        type="text"
        onChange={(e) => setSalary(e.target.value)}
        value={salary}
        className={emptyFields.includes("salary") ? "error" : ""}
      />

      <label>Tech stack</label>

      <input
        type="text"
        onChange={(e) => setTechStack(e.target.value)}
        value={techStack}
        className={emptyFields.includes("techStack") ? "error" : ""}
      />

      <label>Company</label>

      <input
        type="text"
        onChange={(e) => setCompanyName(e.target.value)}
        value={companyName}
        className={emptyFields.includes("companyName") ? "error" : ""}
      />

      <div className="edit-add-btn">
        <button>Add a job</button>
      </div>
      {error && <div className="error">{error}</div>}
      {successMessage && <div className="success">{successMessage}</div>}
    </form>
  );
};

export default JobForm;
