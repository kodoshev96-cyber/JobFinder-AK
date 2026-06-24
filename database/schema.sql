--
-- PostgreSQL database dump
--

\restrict FmZ6fjg9QZOBwkC0bExbLTSQOgozwK9sYfcdBJO5HwK6ilEgL6YWxe9Q2z91Yyo

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: applications; Type: TABLE; Schema: public; Owner: jobfinder_user
--

CREATE TABLE public.applications (
    user_id text NOT NULL,
    job_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.applications OWNER TO jobfinder_user;

--
-- Name: favorites; Type: TABLE; Schema: public; Owner: jobfinder_user
--

CREATE TABLE public.favorites (
    user_id text NOT NULL,
    job_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.favorites OWNER TO jobfinder_user;

--
-- Name: jobs; Type: TABLE; Schema: public; Owner: jobfinder_user
--

CREATE TABLE public.jobs (
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    experience text NOT NULL,
    paid_leave text NOT NULL,
    location text NOT NULL,
    salary text NOT NULL,
    tech_stack text NOT NULL,
    company_name text NOT NULL,
    user_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.jobs OWNER TO jobfinder_user;

--
-- Name: users; Type: TABLE; Schema: public; Owner: jobfinder_user
--

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    role text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['employee'::text, 'employer'::text, 'administrator'::text])))
);


ALTER TABLE public.users OWNER TO jobfinder_user;

--
-- Name: applications applications_pkey; Type: CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_pkey PRIMARY KEY (user_id, job_id);


--
-- Name: favorites favorites_pkey; Type: CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_pkey PRIMARY KEY (user_id, job_id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: applications applications_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: applications applications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: favorites favorites_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: favorites favorites_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: jobs jobs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jobfinder_user
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT ALL ON SCHEMA public TO jobfinder_user;


--
-- PostgreSQL database dump complete
--

\unrestrict FmZ6fjg9QZOBwkC0bExbLTSQOgozwK9sYfcdBJO5HwK6ilEgL6YWxe9Q2z91Yyo

