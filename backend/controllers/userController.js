const jwt = require("jsonwebtoken");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const store = require("../db/postgres");

const createToken = (_id) => jwt.sign({ _id }, process.env.SECRET, { expiresIn: "30d" });

const requireEmployee = (req, res) => {
  if (req.user.role !== "employee") {
    res.status(403).json({ error: "Only employees can perform this action" });
    return false;
  }
  return true;
};

const publicUserResponse = (user) => ({
  email: user.email,
  token: createToken(user._id),
  role: user.role,
  favoriteJobs: user.favoriteJobs || [],
  myCandidatures: user.myCandidatures || [],
});

// Login user
const loginUser = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (!email || !password || !role) {
      throw Error("All fields must be filled");
    }

    const user = await store.getUserByEmail(email, true);
    if (!user) {
      throw Error("Incorrect email");
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      throw Error("Incorrect password");
    }

    if (user.role !== role) {
      throw Error("Role mismatch");
    }

    res.status(200).json(publicUserResponse(user));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Sign up user
const signupUser = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    if (!email || !password || !role) {
      throw Error("All fields must be filled");
    }

    if (role === "administrator") {
      throw Error("Administrator accounts cannot be created from public registration");
    }

    if (!["employee", "employer"].includes(role)) {
      throw Error("Invalid role");
    }

    if (!validator.isEmail(email)) {
      throw Error("Email is not valid");
    }

    if (await store.getUserByEmail(email)) {
      throw Error("Email already in use");
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const user = await store.createUser({ email, password: hash, role });

    res.status(200).json(publicUserResponse(user));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get all users (admin only)
const getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== "administrator") {
      return res.status(403).json({ error: "Access denied: Admins only" });
    }

    res.status(200).json(await store.getAllUsers());
  } catch {
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

const addFavoriteJob = async (req, res) => {
  try {
    if (!requireEmployee(req, res)) return;

    const { jobId } = req.body;
    const userId = req.user._id;

    if (!(await store.getJobById(jobId))) {
      return res.status(404).json({ error: "No such job" });
    }

   await store.addFavorite(userId, jobId);
    const user = await store.getUserById(userId);
    res.status(200).json({ message: "Job added to favorites", favoriteJobs: user.favoriteJobs });
  } catch {
    res.status(400).json({ error: "Failed to add job to favorites" });
  }
};

const removeFavoriteJob = async (req, res) => {
  try {
    if (!requireEmployee(req, res)) return;

    const { jobId } = req.params;
    const userId = req.user._id;

   await store.removeFavorite(userId, jobId);
    const user = await store.getUserById(userId);
    res.status(200).json({ message: "Job removed from favorites", favoriteJobs: user.favoriteJobs });
  } catch {
    res.status(400).json({ error: "Failed to remove job from favorites" });
  }
};

const addJobCandidature = async (req, res) => {
  try {
    if (!requireEmployee(req, res)) return;

    const { jobId } = req.body;
    const userId = req.user._id;

    if (!(await store.getJobById(jobId))) {
      return res.status(404).json({ error: "No such job" });
    }

   await store.addApplication(userId, jobId);
    const user = await store.getUserById(userId);
    res.status(200).json({ message: "Job added to candidatures", myCandidatures: user.myCandidatures });
  } catch {
    res.status(400).json({ error: "Failed to add job to candidatures" });
  }
};

const removeJobCandidature = async (req, res) => {
  try {
    if (!requireEmployee(req, res)) return;

    const { jobId } = req.params;
    const userId = req.user._id;

   await store.removeApplication(userId, jobId);
    const user = await store.getUserById(userId);
    res.status(200).json({ message: "Job removed from candidatures", myCandidatures: user.myCandidatures });
  } catch {
    res.status(400).json({ error: "Failed to remove job from candidatures" });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await store.getUserById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch {
    res.status(400).json({ error: "Failed to retrieve user profile" });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { email, password } = req.body;

    if (!email && !password) {
      return res.status(400).json({ error: "At least one field must be updated" });
    }

    const updateFields = {};

    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).json({ error: "Email is not valid" });
      }
      const existing = await store.getUserByEmail(email);
      if (existing && existing._id !== userId) {
        return res.status(400).json({ error: "Email already in use" });
      }
      updateFields.email = email;
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      const salt = await bcrypt.genSalt(10);
      updateFields.password = await bcrypt.hash(password, salt);
    }

    const user = await store.updateUser(userId, updateFields);
    res.status(200).json({ message: "Profile updated successfully", user });
  } catch (error) {
    res.status(400).json({ error: error.message || "Failed to update user profile" });
  }
};

const deleteUserProfile = async (req, res) => {
  try {
   await store.deleteUser(req.user._id);
    res.status(200).json({ message: "User profile deleted successfully" });
  } catch {
    res.status(400).json({ error: "Failed to delete user profile" });
  }
};

const deleteUserById = async (req, res) => {
  try {
    if (req.user.role !== "administrator") {
      return res.status(403).json({ error: "Access denied: Admins only" });
    }

    const userId = req.params.id;
    if (userId === req.user._id) {
      return res.status(400).json({ error: "You cannot delete your own administrator account" });
    }

   await store.deleteUser(userId);
    res.status(200).json({ message: "User profile deleted successfully" });
  } catch {
    res.status(400).json({ error: "Failed to delete user profile" });
  }
};

module.exports = {
  signupUser,
  loginUser,
  deleteUserById,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  addFavoriteJob,
  removeFavoriteJob,
  addJobCandidature,
  removeJobCandidature,
  getAllUsers,
};
