--
-- PostgreSQL database dump
--

\restrict B2l9jArlobFI9oKtJt1dQYcsR2qePeSeNTFHwgBxHUSU3XVF8edM5zLfHsX4olO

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

--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid,
    user_name character varying(200) DEFAULT 'System'::character varying NOT NULL,
    user_role character varying(20) DEFAULT 'system'::character varying NOT NULL,
    action character varying(50) NOT NULL,
    category character varying(30) NOT NULL,
    message text NOT NULL,
    target_type character varying(50),
    target_id character varying(100),
    metadata jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: fire_extinguishers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fire_extinguishers (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    serial_number character varying(100) NOT NULL,
    location character varying(255) NOT NULL,
    type character varying(50) NOT NULL,
    size character varying(20) NOT NULL,
    installation_date date NOT NULL,
    expiry_date date NOT NULL,
    status character varying(30) DEFAULT 'Active'::character varying NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT fire_extinguishers_size_check CHECK (((size)::text = ANY ((ARRAY['1.5 lb'::character varying, '5 lb'::character varying, '9 lb'::character varying, '12 lb'::character varying])::text[]))),
    CONSTRAINT fire_extinguishers_status_check CHECK (((status)::text = ANY ((ARRAY['Active'::character varying, 'Pending Inspection'::character varying, 'Under Maintenance'::character varying, 'Expired'::character varying, 'Decommissioned'::character varying])::text[]))),
    CONSTRAINT fire_extinguishers_type_check CHECK (((type)::text = ANY ((ARRAY['Water'::character varying, 'CO2'::character varying, 'Foam'::character varying, 'Dry Chemical'::character varying])::text[])))
);


--
-- Name: inspections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inspections (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    extinguisher_id uuid NOT NULL,
    scheduled_date date NOT NULL,
    scheduled_time time without time zone NOT NULL,
    status character varying(30) DEFAULT 'Pending'::character varying NOT NULL,
    result_notes text,
    completed_at timestamp with time zone,
    scheduled_by uuid,
    inspector_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT inspections_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Completed'::character varying, 'Overdue'::character varying, 'Cancelled'::character varying])::text[])))
);


--
-- Name: maintenance_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.maintenance_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    extinguisher_id uuid NOT NULL,
    action_taken character varying(255) NOT NULL,
    maintenance_date date NOT NULL,
    issues_identified text,
    notes text,
    inspector_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    type character varying(50) DEFAULT 'info'::character varying NOT NULL,
    read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(20) DEFAULT 'user'::character varying NOT NULL,
    email_verified boolean DEFAULT false NOT NULL,
    otp_code character varying(10),
    otp_expires_at timestamp with time zone,
    reset_token character varying(255),
    reset_token_expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'inspector'::character varying, 'user'::character varying])::text[])))
);


--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.activity_logs (id, user_id, user_name, user_role, action, category, message, target_type, target_id, metadata, created_at) FROM stdin;
c6d411a9-d4fe-49c1-afcb-43112de1a820	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	System Admin	admin	seed	system	Database seeded with sample extinguishers and users	\N	\N	\N	2026-06-03 14:26:59.250234+03
b1d47687-2cbe-4fcf-8883-4ff9c5d1673f	d38fb561-2a3e-424d-86d7-6120e17066b9	Jane Inspector	inspector	create	maintenance	Sample: logged maintenance on FE-2024-301	extinguisher	\N	{"serialNumber": "FE-2024-301"}	2026-06-03 14:26:59.264415+03
05b48a86-20e9-4710-bcf6-a3be3c0fc647	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	System Admin	admin	role_change	user	Changed role for User User to user	user	1fe59958-1f7c-4230-bf6a-7b7bf5ef3d20	{"role": "user"}	2026-06-03 14:28:04.215549+03
8106e609-bfc4-4c2f-9405-7b6728d7431f	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	System Admin	admin	login	auth	System Admin signed in	\N	\N	{"email": "admin@tzw.ltd"}	2026-06-03 14:30:50.047092+03
\.


--
-- Data for Name: fire_extinguishers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.fire_extinguishers (id, serial_number, location, type, size, installation_date, expiry_date, status, created_by, created_at, updated_at) FROM stdin;
cb554a2a-83a0-4f1f-bd49-8166c4bbfa77	FE-2024-001	Building A - Floor 1	Water	5 lb	2023-01-15	2027-01-15	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 10:04:51.915289+03	2026-06-03 14:26:59.172245+03
0f5c998a-43b6-4861-8318-33a67bfb516b	FE-2024-002	Building A - Floor 2	CO2	9 lb	2023-03-20	2027-03-20	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 10:04:51.963609+03	2026-06-03 14:26:59.176635+03
6cbdf6c8-b149-444d-bd2a-5b3fc268ffac	FE-2024-101	Building C - Lobby	Water	5 lb	2024-02-01	2028-02-01	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.926388+03	2026-06-03 14:26:59.186501+03
1f7342ba-5d2d-4cce-a68f-fdd3e3b8a3ee	FE-2024-102	Data Center - Server Room	CO2	9 lb	2024-05-10	2028-05-10	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.953366+03	2026-06-03 14:26:59.19169+03
0ac79bfb-bf80-4935-aa2a-01ed2249a84c	FE-2024-103	West Wing - Stairwell	Dry Chemical	5 lb	2024-08-01	2028-08-01	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.955939+03	2026-06-03 14:26:59.195718+03
f5ff0fa4-2e74-4578-8449-722273f27027	FE-2024-601	Conference Room 3A	Water	5 lb	2024-06-01	2026-06-20	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.962689+03	2026-06-03 14:26:59.200392+03
b0f909ed-87c1-4ae7-8697-62039c7ecdce	FE-2024-602	HR Office	CO2	5 lb	2024-06-05	2026-06-28	Active	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.972168+03	2026-06-03 14:26:59.203541+03
bde8bf56-6651-4d76-9059-3a5f1c68d418	FE-2024-004	Parking Garage - Level P1	Dry Chemical	1.5 lb	2024-01-05	2027-01-05	Pending Inspection	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 10:04:51.977589+03	2026-06-03 14:26:59.206452+03
c2f812d5-67f6-4fa2-8a37-2e01915cd342	FE-2024-201	Cafeteria	Foam	12 lb	2023-08-01	2027-08-01	Pending Inspection	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.977189+03	2026-06-03 14:26:59.207495+03
486aa1a2-bc16-46dd-88b2-73c8cd3f7049	FE-2024-202	East Wing - Corridor	Dry Chemical	5 lb	2023-11-15	2027-11-15	Pending Inspection	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.982894+03	2026-06-03 14:26:59.209183+03
e77b99e3-fb02-4fc3-a31e-0efea4bcf4b8	FE-2024-301	Loading Dock	Water	5 lb	2023-04-01	2027-04-01	Under Maintenance	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.9842+03	2026-06-03 14:26:59.210901+03
4dbba2fe-dc8f-450b-b9ee-2e85b0e01732	FE-2024-302	Main Reception	Foam	5 lb	2022-09-01	2026-09-01	Under Maintenance	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.989605+03	2026-06-03 14:26:59.212682+03
30262168-b3c7-40f8-98a5-8ffd84a6da44	FE-2024-303	Generator Room	CO2	9 lb	2023-07-12	2027-07-12	Under Maintenance	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:16.997783+03	2026-06-03 14:26:59.214838+03
9d4f9230-4ef0-4939-8d84-46e67f55dfc8	FE-2024-003	Warehouse B	Foam	12 lb	2022-06-10	2024-06-10	Expired	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 10:04:51.972841+03	2026-06-03 14:26:59.21716+03
8d5c2c8c-8ffe-4ead-ad06-6ede675b61b5	FE-2024-401	Old Storage - Bay 7	Dry Chemical	9 lb	2020-01-01	2024-01-01	Expired	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:17.000683+03	2026-06-03 14:26:59.218655+03
84cf6877-6ebb-4625-8ddb-bc837f412886	FE-2024-402	Basement B1	Water	5 lb	2019-06-01	2023-06-01	Expired	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:17.007887+03	2026-06-03 14:26:59.223874+03
6ede9019-b2f1-4f30-8906-01c5f7f8bcee	FE-2024-403	North Parking - Booth	CO2	5 lb	2021-03-15	2025-03-15	Expired	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:17.013958+03	2026-06-03 14:26:59.225344+03
4d413a91-0d6f-4d5a-a9b2-ffe695a1f936	FE-2024-501	Retired - Unit A (stored)	CO2	9 lb	2015-01-01	2020-01-01	Decommissioned	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:17.015791+03	2026-06-03 14:26:59.226375+03
bcc6baa1-bfc5-4c21-9554-8622776e700e	FE-2024-502	Demolished Wing - Archive	Dry Chemical	12 lb	2016-03-01	2021-03-01	Decommissioned	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:17.017124+03	2026-06-03 14:26:59.227328+03
94774c7c-2439-4203-b191-fdc555502921	FE-2024-503	Scrapped Fleet Vehicle #12	Foam	1.5 lb	2014-11-01	2019-11-01	Decommissioned	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 14:02:17.018403+03	2026-06-03 14:26:59.228409+03
\.


--
-- Data for Name: inspections; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inspections (id, extinguisher_id, scheduled_date, scheduled_time, status, result_notes, completed_at, scheduled_by, inspector_id, created_at, updated_at) FROM stdin;
711832bf-a56b-4b0c-a654-9cb9c2621586	bde8bf56-6651-4d76-9059-3a5f1c68d418	2026-06-03	12:12:00	Completed	\N	2026-06-03 10:55:12.065402+03	1fe59958-1f7c-4230-bf6a-7b7bf5ef3d20	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	2026-06-03 10:54:45.380552+03	2026-06-03 10:55:12.065402+03
b50e11ff-30f0-49e9-8b7f-3b6e2eb14d13	9d4f9230-4ef0-4939-8d84-46e67f55dfc8	2026-06-02	14:49:00	Completed	\N	2026-06-03 13:50:40.51255+03	0ee62402-b680-41ab-b0bf-1c6798166174	d38fb561-2a3e-424d-86d7-6120e17066b9	2026-06-03 13:49:27.960153+03	2026-06-03 13:50:40.51255+03
1d705801-faa9-4a9e-8af1-3fe5f140bc1d	c2f812d5-67f6-4fa2-8a37-2e01915cd342	2026-06-10	09:00:00	Pending	\N	\N	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	d38fb561-2a3e-424d-86d7-6120e17066b9	2026-06-03 14:02:17.026478+03	2026-06-03 14:02:17.026478+03
\.


--
-- Data for Name: maintenance_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.maintenance_logs (id, extinguisher_id, action_taken, maintenance_date, issues_identified, notes, inspector_id, created_at) FROM stdin;
22f13f9b-6c40-4524-9cb6-7e7daa0d37e3	9d4f9230-4ef0-4939-8d84-46e67f55dfc8	Pressure check	2026-06-03	The extinguisher was having issues regarding pressure.	This was solved by doing inspection on the fire extinguisher.	d38fb561-2a3e-424d-86d7-6120e17066b9	2026-06-03 12:20:14.963008+03
640738bc-8eeb-4403-8f01-51e43f7ea178	e77b99e3-fb02-4fc3-a31e-0efea4bcf4b8	Pressure check	2026-05-31	Low gauge reading	Recharge scheduled next week.	d38fb561-2a3e-424d-86d7-6120e17066b9	2026-06-03 14:02:17.041392+03
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, title, message, type, read, created_at) FROM stdin;
9c2cabfc-23e9-457e-8ed3-15253ef6d822	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	Inspection scheduled	Inspection for FE-2024-004 at Parking Garage on 2026-06-03 12:12.	inspection	f	2026-06-03 10:54:51.977429+03
0419acbf-48be-4161-ac03-c040cf46a68e	d38fb561-2a3e-424d-86d7-6120e17066b9	Inspection scheduled	Inspection for FE-2024-004 at Parking Garage on 2026-06-03 12:12.	inspection	f	2026-06-03 10:54:52.026133+03
915f997f-7880-44eb-afb5-52c6abfade7a	1fe59958-1f7c-4230-bf6a-7b7bf5ef3d20	Inspection scheduled	You scheduled an inspection for FE-2024-004.	success	f	2026-06-03 10:54:52.029193+03
a309ad56-99d0-4343-9114-9e6c49012824	6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	Inspection scheduled	Inspection for FE-2024-003 at Warehouse B on 2026-06-02 14:49.	inspection	f	2026-06-03 13:49:38.412352+03
fbc440cb-a047-434c-b728-a671f4cec404	d38fb561-2a3e-424d-86d7-6120e17066b9	Inspection scheduled	Inspection for FE-2024-003 at Warehouse B on 2026-06-02 14:49.	inspection	f	2026-06-03 13:49:38.454983+03
b333fbc1-5a40-47e6-81db-9df37154f24a	1fe59958-1f7c-4230-bf6a-7b7bf5ef3d20	Inspection scheduled	Inspection for FE-2024-003 at Warehouse B on 2026-06-02 14:49.	inspection	f	2026-06-03 13:49:38.458019+03
c3cefd2e-bd20-43e0-aaa9-b1627acbeca0	0ee62402-b680-41ab-b0bf-1c6798166174	Inspection scheduled	You scheduled an inspection for FE-2024-003.	success	f	2026-06-03 13:49:38.490363+03
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, first_name, last_name, email, password_hash, role, email_verified, otp_code, otp_expires_at, reset_token, reset_token_expires_at, created_at, updated_at) FROM stdin;
6ad702a3-ee7f-4e43-b31c-f9d1dd78162a	System	Admin	admin@tzw.ltd	$2a$12$H.iJCW5GHfQkKU5OuN8DF.CDgNLwcQbu2Qi24WaHyBpSpSi/qvTkq	admin	t	\N	\N	\N	\N	2026-06-03 10:04:51.550529+03	2026-06-03 10:04:51.550529+03
d38fb561-2a3e-424d-86d7-6120e17066b9	Jane	Inspector	inspector@tzw.ltd	$2a$12$IyNO6f550CsPEJ9.wSWb9O409.Ev31hX.cYyEv4taC0QvM904PdMG	inspector	t	\N	\N	\N	\N	2026-06-03 10:04:51.888716+03	2026-06-03 10:04:51.888716+03
0ee62402-b680-41ab-b0bf-1c6798166174	Test	User	jupk9pdirn@ruutukf.com	$2a$12$P35dZWSshvPC.viEArg0EubGOFtG.b4wRk.DLzxx/qr8/UOreB2fq	user	t	\N	\N	\N	\N	2026-06-03 13:48:34.011363+03	2026-06-03 13:53:52.961404+03
1fe59958-1f7c-4230-bf6a-7b7bf5ef3d20	User	User	velox22457@dosbee.com	$2a$12$tN1IbwhzjASSjqheYFP7l.1W7c3J7lw1FWCRlTHTAy6/d4PuctKCq	user	t	\N	\N	\N	\N	2026-06-03 10:48:53.595313+03	2026-06-03 14:28:04.209544+03
\.


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: fire_extinguishers fire_extinguishers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fire_extinguishers
    ADD CONSTRAINT fire_extinguishers_pkey PRIMARY KEY (id);


--
-- Name: fire_extinguishers fire_extinguishers_serial_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fire_extinguishers
    ADD CONSTRAINT fire_extinguishers_serial_number_key UNIQUE (serial_number);


--
-- Name: inspections inspections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_pkey PRIMARY KEY (id);


--
-- Name: maintenance_logs maintenance_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.maintenance_logs
    ADD CONSTRAINT maintenance_logs_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_activity_logs_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_category ON public.activity_logs USING btree (category);


--
-- Name: idx_activity_logs_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_created ON public.activity_logs USING btree (created_at DESC);


--
-- Name: idx_activity_logs_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_activity_logs_user ON public.activity_logs USING btree (user_id);


--
-- Name: idx_extinguishers_expiry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_extinguishers_expiry ON public.fire_extinguishers USING btree (expiry_date);


--
-- Name: idx_extinguishers_serial; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_extinguishers_serial ON public.fire_extinguishers USING btree (serial_number);


--
-- Name: idx_extinguishers_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_extinguishers_status ON public.fire_extinguishers USING btree (status);


--
-- Name: idx_inspections_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspections_date ON public.inspections USING btree (scheduled_date);


--
-- Name: idx_inspections_extinguisher; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspections_extinguisher ON public.inspections USING btree (extinguisher_id);


--
-- Name: idx_inspections_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_inspections_status ON public.inspections USING btree (status);


--
-- Name: idx_maintenance_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_maintenance_date ON public.maintenance_logs USING btree (maintenance_date);


--
-- Name: idx_maintenance_extinguisher; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_maintenance_extinguisher ON public.maintenance_logs USING btree (extinguisher_id);


--
-- Name: idx_notifications_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user ON public.notifications USING btree (user_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: activity_logs activity_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: fire_extinguishers fire_extinguishers_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fire_extinguishers
    ADD CONSTRAINT fire_extinguishers_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: inspections inspections_extinguisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_extinguisher_id_fkey FOREIGN KEY (extinguisher_id) REFERENCES public.fire_extinguishers(id) ON DELETE CASCADE;


--
-- Name: inspections inspections_inspector_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_inspector_id_fkey FOREIGN KEY (inspector_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: inspections inspections_scheduled_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inspections
    ADD CONSTRAINT inspections_scheduled_by_fkey FOREIGN KEY (scheduled_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: maintenance_logs maintenance_logs_extinguisher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.maintenance_logs
    ADD CONSTRAINT maintenance_logs_extinguisher_id_fkey FOREIGN KEY (extinguisher_id) REFERENCES public.fire_extinguishers(id) ON DELETE CASCADE;


--
-- Name: maintenance_logs maintenance_logs_inspector_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.maintenance_logs
    ADD CONSTRAINT maintenance_logs_inspector_id_fkey FOREIGN KEY (inspector_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict B2l9jArlobFI9oKtJt1dQYcsR2qePeSeNTFHwgBxHUSU3XVF8edM5zLfHsX4olO

