require("dotenv").config();

const express = require("express");
const bcrypt = require("bcryptjs");
const jobsRoutes = require("./routes/jobs");
const userRoutes = require("./routes/user");
const store = require("./db/postgres");

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  console.log(req.path, req.method);
  next();
});

app.use("/api/jobs", jobsRoutes);
app.use("/api/user", userRoutes);

const seedAdminIfNeeded = async () => {
  const users = await store.getAllUsers();
  const admins = users.filter((u) => u.role === "administrator");
  if (admins.length > 0) return;

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("No administrator found. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to auto-create one.");
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  await store.createUser({ email, password: hash, role: "administrator" });
  console.log(`Default administrator created: ${email}`);
};

const start = async () => {
  await store.initDatabase();
  await seedAdminIfNeeded();

  const port = process.env.PORT || 4000;
  app.listen(port, () => {
    console.log(`Connected to PostgreSQL database: ${process.env.PGDATABASE || "jobfinder"}`);
    console.log(`Server listening on port ${port}!!!`);
  });
};

start().catch((error) => {
  console.log(error);
  process.exit(1);
});
