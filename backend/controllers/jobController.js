const store = require("../db/postgres");

const isSameId = (a, b) => {
  if (!a || !b) return false;
  return String(a) === String(b);
};

const getAllJobs = async (req, res) => {
  res.status(200).json(await store.getAllJobs());
};

const getJobs = async (req, res) => {
  res.status(200).json(await store.getJobsByOwner(req.user._id));
};

const getSingleJob = async (req, res) => {
  const { id } = req.params;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  res.status(200).json(job);
};

const validateJobFields = ({ title, description, experience, paidLeave, location, salary, techStack, companyName }) => {
  const emptyFields = [];
  if (!title) emptyFields.push("title");
  if (!description) emptyFields.push("description");
  if (!experience) emptyFields.push("experience");
  if (!paidLeave) emptyFields.push("paidLeave");
  if (!location) emptyFields.push("location");
  if (!salary) emptyFields.push("salary");
  if (!techStack) emptyFields.push("techStack");
  if (!companyName) emptyFields.push("companyName");
  return emptyFields;
};

const createJob = async (req, res) => {
  if (req.user.role !== "employer" && req.user.role !== "administrator") {
    return res.status(403).json({ error: "Only employers and administrators can create jobs" });
  }

  const emptyFields = validateJobFields(req.body);
  if (emptyFields.length > 0) {
    return res.status(400).json({ error: "Please fill in all the fields!", emptyFields });
  }

  try {
    const job = await store.createJob({ ...req.body, user_id: req.user._id });
    res.status(200).json(job);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteJob = async (req, res) => {
  const { id } = req.params;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  const isOwner = isSameId(job.user_id, req.user._id);
  const isAdmin = req.user.role === "administrator";
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Access denied" });
  }

 await store.deleteJob(id);
  res.status(200).json(job);
};

const updateJob = async (req, res) => {
  const { id } = req.params;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  const isOwner = isSameId(job.user_id, req.user._id);
  const isAdmin = req.user.role === "administrator";
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Access denied" });
  }

  const updated = await store.updateJob(id, req.body);
  res.status(200).json(updated);
};

const applyForJob = async (req, res) => {
  if (req.user.role !== "employee") {
    return res.status(403).json({ error: "Only employees can apply for jobs" });
  }

  const { id } = req.params;
  const userId = req.user._id;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  if (await store.hasApplication(userId, id)) {
    return res.status(400).json({ error: "Already applied for this job" });
  }

 await store.addApplication(userId, id);
  res.status(200).json(await store.getJobById(id));
};

const likeJob = async (req, res) => {
  if (req.user.role !== "employee") {
    return res.status(403).json({ error: "Only employees can like jobs" });
  }

  const { id } = req.params;
  const userId = req.user._id;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  if (await store.hasFavorite(userId, id)) {
    return res.status(400).json({ error: "Already liked this job" });
  }

 await store.addFavorite(userId, id);
  res.status(200).json(await store.getJobById(id));
};

const getJobCandidates = async (req, res) => {
  const { id } = req.params;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  const isOwner = isSameId(job.user_id, req.user._id);
  const isAdmin = req.user.role === "administrator";
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Access denied" });
  }

  res.status(200).json(await store.getCandidatesForJob(id));
};

const getJobLikes = async (req, res) => {
  const { id } = req.params;
  const job = await store.getJobById(id);

  if (!job) {
    return res.status(404).json({ error: "No such job" });
  }

  const isOwner = isSameId(job.user_id, req.user._id);
  const isAdmin = req.user.role === "administrator";
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Access denied" });
  }

  res.status(200).json(await store.getLikesForJob(id));
};

const addCandidate = async (req, res) => {
  if (req.user.role !== "administrator") {
    return res.status(403).json({ error: "Access denied: Admins only" });
  }

  const { id } = req.params;
  const { userId } = req.body;

  const job = await store.getJobById(id);
  const candidate = await store.getUserById(userId);
  if (!job || !candidate) {
    return res.status(404).json({ error: "No such job or user" });
  }

 await store.addApplication(userId, id);
  res.status(200).json(await store.getJobById(id));
};

module.exports = {
  createJob,
  getJobs,
  getSingleJob,
  deleteJob,
  updateJob,
  getAllJobs,
  applyForJob,
  likeJob,
  getJobCandidates,
  getJobLikes,
  addCandidate,
};
