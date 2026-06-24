const { Pool } = require("pg");
const { randomUUID } = require("crypto");

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || "jobfinder",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "",
});

const toIso = (value) => {
  if (!value) return value;
  if (value instanceof Date) return value.toISOString();
  return value;
};

const initDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('employee', 'employer', 'administrator')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      experience TEXT NOT NULL,
      paid_leave TEXT NOT NULL,
      location TEXT NOT NULL,
      salary TEXT NOT NULL,
      tech_stack TEXT NOT NULL,
      company_name TEXT NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS applications (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(user_id, job_id)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(user_id, job_id)
    );
  `);
};

const mapUser = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    email: row.email,
    role: row.role,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

const mapJob = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    title: row.title,
    description: row.description,
    experience: row.experience,
    paidLeave: row.paid_leave,
    location: row.location,
    salary: row.salary,
    techStack: row.tech_stack,
    companyName: row.company_name,
    user_id: row.user_id,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};

const getFavoriteJobIds = async (userId) => {
  const { rows } = await pool.query(
    "SELECT job_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return rows.map((r) => r.job_id);
};

const getCandidatureJobIds = async (userId) => {
  const { rows } = await pool.query(
    "SELECT job_id FROM applications WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return rows.map((r) => r.job_id);
};

const getCandidateUserIds = async (jobId) => {
  const { rows } = await pool.query(
    "SELECT user_id FROM applications WHERE job_id = $1 ORDER BY created_at DESC",
    [jobId]
  );
  return rows.map((r) => r.user_id);
};

const getLikedUserIds = async (jobId) => {
  const { rows } = await pool.query(
    "SELECT user_id FROM favorites WHERE job_id = $1 ORDER BY created_at DESC",
    [jobId]
  );
  return rows.map((r) => r.user_id);
};

const withUserRelations = async (user) => {
  if (!user) return null;
  return {
    ...user,
    favoriteJobs: await getFavoriteJobIds(user._id),
    myCandidatures: await getCandidatureJobIds(user._id),
  };
};

const withJobRelations = async (job) => {
  if (!job) return null;
  return {
    ...job,
    candidates: await getCandidateUserIds(job._id),
    justLiked: await getLikedUserIds(job._id),
  };
};

const getUserById = async (id, includePassword = false) => {
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  if (!rows[0]) return null;
  const user = await withUserRelations(mapUser(rows[0]));
  if (includePassword) user.password = rows[0].password;
  return user;
};

const getUserByEmail = async (email, includePassword = false) => {
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (!rows[0]) return null;
  const user = await withUserRelations(mapUser(rows[0]));
  if (includePassword) user.password = rows[0].password;
  return user;
};

const createUser = async ({ email, password, role }) => {
  const id = randomUUID();
  const { rows } = await pool.query(
    `INSERT INTO users (id, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [id, email, password, role]
  );
  return withUserRelations(mapUser(rows[0]));
};

const updateUser = async (id, fields) => {
  const current = await getUserById(id, true);
  if (!current) return null;

  const { rows } = await pool.query(
    `UPDATE users SET email = $1, password = $2, updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [fields.email || current.email, fields.password || current.password, id]
  );

  return withUserRelations(mapUser(rows[0]));
};

const deleteUser = async (id) => {
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
};

const getAllUsers = async () => {
  const { rows } = await pool.query("SELECT * FROM users ORDER BY role ASC, email ASC");
  return Promise.all(rows.map((row) => withUserRelations(mapUser(row))));
};

const getJobById = async (id) => {
  const { rows } = await pool.query("SELECT * FROM jobs WHERE id = $1", [id]);
  return withJobRelations(mapJob(rows[0]));
};

const getAllJobs = async () => {
  const { rows } = await pool.query("SELECT * FROM jobs ORDER BY created_at DESC");
  return Promise.all(rows.map((row) => withJobRelations(mapJob(row))));
};

const getJobsByOwner = async (userId) => {
  const { rows } = await pool.query(
    "SELECT * FROM jobs WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return Promise.all(rows.map((row) => withJobRelations(mapJob(row))));
};

const createJob = async (data) => {
  const id = randomUUID();
  const { rows } = await pool.query(
    `INSERT INTO jobs (
      id, title, description, experience, paid_leave, location, salary,
      tech_stack, company_name, user_id
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING *`,
    [
      id,
      data.title,
      data.description,
      data.experience,
      data.paidLeave,
      data.location,
      data.salary,
      data.techStack,
      data.companyName,
      data.user_id,
    ]
  );
  return withJobRelations(mapJob(rows[0]));
};

const updateJob = async (id, data) => {
  const current = await getJobById(id);
  if (!current) return null;
  const { rows } = await pool.query(
    `UPDATE jobs SET
      title = $1, description = $2, experience = $3, paid_leave = $4,
      location = $5, salary = $6, tech_stack = $7, company_name = $8,
      updated_at = NOW()
    WHERE id = $9 RETURNING *`,
    [
      data.title ?? current.title,
      data.description ?? current.description,
      data.experience ?? current.experience,
      data.paidLeave ?? current.paidLeave,
      data.location ?? current.location,
      data.salary ?? current.salary,
      data.techStack ?? current.techStack,
      data.companyName ?? current.companyName,
      id,
    ]
  );
  return withJobRelations(mapJob(rows[0]));
};

const deleteJob = async (id) => {
  await pool.query("DELETE FROM jobs WHERE id = $1", [id]);
};

const addApplication = async (userId, jobId) => {
  await pool.query(
    "INSERT INTO applications (user_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [userId, jobId]
  );
};

const removeApplication = async (userId, jobId) => {
  await pool.query("DELETE FROM applications WHERE user_id = $1 AND job_id = $2", [userId, jobId]);
};

const hasApplication = async (userId, jobId) => {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM applications WHERE user_id = $1 AND job_id = $2",
    [userId, jobId]
  );
  return rowCount > 0;
};

const addFavorite = async (userId, jobId) => {
  await pool.query(
    "INSERT INTO favorites (user_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [userId, jobId]
  );
};

const removeFavorite = async (userId, jobId) => {
  await pool.query("DELETE FROM favorites WHERE user_id = $1 AND job_id = $2", [userId, jobId]);
};

const hasFavorite = async (userId, jobId) => {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM favorites WHERE user_id = $1 AND job_id = $2",
    [userId, jobId]
  );
  return rowCount > 0;
};

const getCandidatesForJob = async (jobId) => {
  const { rows } = await pool.query(
    `SELECT users.id, users.email, users.role, users.created_at, users.updated_at
     FROM applications
     JOIN users ON users.id = applications.user_id
     WHERE applications.job_id = $1
     ORDER BY applications.created_at DESC`,
    [jobId]
  );
  return rows.map((row) => mapUser(row));
};

const getLikesForJob = async (jobId) => {
  const { rows } = await pool.query(
    `SELECT users.id, users.email, users.role, users.created_at, users.updated_at
     FROM favorites
     JOIN users ON users.id = favorites.user_id
     WHERE favorites.job_id = $1
     ORDER BY favorites.created_at DESC`,
    [jobId]
  );
  return rows.map((row) => mapUser(row));
};

module.exports = {
  pool,
  initDatabase,
  getUserById,
  getUserByEmail,
  createUser,
  updateUser,
  deleteUser,
  getAllUsers,
  getJobById,
  getAllJobs,
  getJobsByOwner,
  createJob,
  updateJob,
  deleteJob,
  addApplication,
  removeApplication,
  hasApplication,
  addFavorite,
  removeFavorite,
  hasFavorite,
  getCandidatesForJob,
  getLikesForJob,
  getFavoriteJobIds,
  getCandidatureJobIds,
};
