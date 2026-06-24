# JobFinder - PostgreSQL Relational Database Version

JobFinder is a web platform for job search and job publishing.

This version uses a **PostgreSQL relational database** instead of MongoDB/SQLite.
The visible database tables are:

- `users`
- `jobs`
- `applications`
- `favorites`

## Technologies

- Frontend: React
- Backend: Node.js + Express
- Database: PostgreSQL
- Node database driver: `pg`
- Auth: JWT + bcryptjs

## Install PostgreSQL on CachyOS / Arch-based Linux

Install PostgreSQL:

```bash
sudo pacman -Syu
sudo pacman -S postgresql
```

Initialize PostgreSQL once:

```bash
sudo -iu postgres initdb -D /var/lib/postgres/data
```

Start and enable the service:

```bash
sudo systemctl enable --now postgresql
sudo systemctl status postgresql
```

Create database and user:

```bash
sudo -iu postgres psql
```

Then inside `psql`:

```sql
CREATE DATABASE jobfinder;
CREATE USER jobfinder_user WITH PASSWORD 'jobfinder_password';
GRANT ALL PRIVILEGES ON DATABASE jobfinder TO jobfinder_user;
\c jobfinder
GRANT ALL ON SCHEMA public TO jobfinder_user;
\q
```

## Optional GUI to see tables

Recommended: **DBeaver** because it is easy on Arch/CachyOS.

```bash
sudo pacman -S dbeaver
```

If `dbeaver` is not available in your repos, use Discover/Pamac/AUR or install pgAdmin from AUR. PostgreSQL itself can always be checked with `psql`.

Connection settings:

```text
Host: localhost
Port: 5432
Database: jobfinder
User: jobfinder_user
Password: jobfinder_password
```

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

`.env` example:

```env
PORT=4000
SECRET=your_jwt_secret_here

PGHOST=localhost
PGPORT=5432
PGDATABASE=jobfinder
PGUSER=jobfinder_user
PGPASSWORD=jobfinder_password

ADMIN_EMAIL=admin@test.com
ADMIN_PASSWORD=admin123
```

On first backend start, if the database has no administrator and `ADMIN_EMAIL` + `ADMIN_PASSWORD` are set, the backend creates the first admin automatically.

Expected backend output:

```text
Connected to PostgreSQL database: jobfinder
Server listening on port 4000!!!
```

## Frontend setup

```bash
cd frontend
npm install
npm start
```

Open:

```text
http://localhost:3000
```

## Demo flow

1. Login as administrator: `admin@test.com / admin123`.
2. Create employer from Signup.
3. Login as employer and create a job.
4. Create employee from Signup.
5. Login as employee and apply for the job.
6. Login as employer and open Edit Job to see candidates for that specific job.
7. Open DBeaver/pgAdmin and show the relational tables: `users`, `jobs`, `applications`, `favorites`.

## Important security behavior

- Public signup allows only `employee` and `employer`.
- `administrator` is not available in Signup.
- Backend blocks direct API requests that try to create an administrator.
- Existing/generated administrator can still log in from Login.

## Relational mapping

- `users` stores users and roles.
- `jobs` stores job offers and links them to an employer through `user_id`.
- `applications` is a many-to-many relation between users and jobs.
- `favorites` is a many-to-many relation between users and jobs.
