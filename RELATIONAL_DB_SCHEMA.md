# PostgreSQL relational database schema

The project uses PostgreSQL with four visible relational tables.

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('employee', 'employer', 'administrator')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE jobs (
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

CREATE TABLE applications (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_id, job_id)
);

CREATE TABLE favorites (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_id, job_id)
);
```

## Meaning of the tables

| Table | Purpose |
|---|---|
| `users` | Stores employees, employers and administrators |
| `jobs` | Stores job offers and the employer who created them |
| `applications` | Stores which employee applied for which job |
| `favorites` | Stores which employee saved which job as favorite |

## Why this is relational

The previous MongoDB arrays are replaced with relation tables:

| Previous MongoDB structure | PostgreSQL replacement |
|---|---|
| `User.myCandidatures[]` and `Job.candidates[]` | `applications` table |
| `User.favoriteJobs[]` and `Job.justLiked[]` | `favorites` table |

This is the standard relational approach for many-to-many relationships.
