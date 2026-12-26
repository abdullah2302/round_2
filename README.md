# Uni Portal

Uni Portal is a university application workspace for students, education agents, and universities. Students connect with agents, agents submit applications to universities, and universities review submissions and update their status.

## Features

- Role-based dashboards for students, agents, and universities.
- Route-level skeleton loading states for page and application transitions.
- Student-to-agent requests and agent approval.
- Application submission for students connected to an agent.
- University review with `PENDING`, `ACCEPTED`, and `REJECTED` statuses.
- Role-specific in-app notifications with unread tracking and toast alerts.
- Search and filters for application name/email, status, submission date, and (for universities) agent.
- Private photo storage using Supabase Storage and signed URLs.
- Persistent role-specific notifications, unread counts, and toast alerts.
- Supabase authentication and PostgreSQL data access through Prisma.
- Optional email notifications using Resend.

## Technology

- Next.js App Router and React
- TypeScript
- Tailwind CSS
- Font Awesome icons
- Supabase Auth, Storage, and PostgreSQL
- Prisma ORM

## Requirements

- Node.js 22 or later
- npm
- A Supabase project with a PostgreSQL database

Node 22 is required by the seed command, which uses Node's `--env-file` option.

## Local setup

1. Clone the repository and enter its root directory.
2. Install dependencies:

   ```sh
   npm install
   ```

3. Create a local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS or Linux, use `cp .env.example .env`.

4. Fill in the values in `.env`. See [Environment variables](#environment-variables).
5. Push the Prisma schema to the Supabase database:

   ```sh
   npx prisma db push
   ```

6. In the Supabase SQL Editor, run [`supabase.sql`](./supabase.sql). Run it after `prisma db push`.
7. Optionally create development accounts with [`npm run seed`](#demo-data).
8. Start the development server:

   ```sh
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

Keep email confirmation enabled in Supabase Auth. New users must confirm their email before logging in.

Sign-in is available at `/login`; account registration is on the separate `/signup` page. Public registration offers student and agent roles. University accounts must be promoted separately; see [University accounts](#university-accounts).

## Environment variables

Copy the placeholder values from `.env.example`; do not copy secrets into source code or commit `.env`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL used by the application. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public/anonymous key used for authentication. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase key used for storage operations and seeding. Keep it secret; never prefix it with `NEXT_PUBLIC_`. |
| `DATABASE_URL` | Yes | Prisma runtime connection. Use the Supabase transaction pooler connection (port `6543`) with `pgbouncer=true`, as shown in `.env.example`. |
| `DIRECT_URL` | Yes | Prisma direct/schema connection. Use the Supabase session pooler connection (port `5432`) or an appropriate direct database connection. |
| `RESEND_API_KEY` | No | Enables application status email notifications. Without it, email sending is skipped. |
| `EMAIL_FROM` | No | Sender address for Resend. Defaults to `onboarding@resend.dev` when omitted. |
| `SEED_PASSWORD` | No | Overrides the default password used by the development seed script. |

Use connection details from the same Supabase project for both database URLs and Supabase keys. Never paste real environment values into issues, chat, or documentation. If a secret is exposed, rotate it in Supabase and update every environment where it is configured.

## Supabase configuration

### Database and storage

The Prisma schema is in [`prisma/schema.prisma`](./prisma/schema.prisma). `npx prisma db push` creates or updates its tables and enum types in the configured database.

The SQL in [`supabase.sql`](./supabase.sql):

- Enables row-level security on the `Profile` and `Application` tables.
- Creates a private Supabase Storage bucket named `photos`.
- Documents how to promote a registered profile to the `UNIVERSITY` role.

The application accesses its relational data through Prisma on the server. Storage uploads and signed URLs use the server-side service role key. Do not expose the service role key in browser code.

### University accounts

Public sign-up supports `STUDENT` and `AGENT` roles. To create a university user:

1. Register the account through the app.
2. In the Supabase SQL Editor, promote its profile:

   ```sql
   update "Profile"
   set role = 'UNIVERSITY', name = 'Your University'
   where email = 'uni@example.com';
   ```

   Replace the example email and university name with the account details.

## Roles and workflows

### Student

- Select an agent and send a request.
- Withdraw a pending agent request.
- Update the profile display name.
- See whether the agent request is waiting for approval.
- Track applications submitted for the student's email and view their status and feedback.

### Agent

- Accept or decline student requests.
- View connected students.
- Submit applications for connected students to a university.
- Edit or delete their own applications while the application is still pending.
- Update the profile display name.
- Track application status and follow up on rejected applications.

### University

- View applications submitted to that university.
- Filter by name/email, status, submission date, or agent.
- Open an application and mark it `PENDING`, `ACCEPTED`, or `REJECTED`.
- Add a comment when reviewing; a reason is required when rejecting.
- Update the profile display name.

### Notifications

Each signed-in role has an inbox with unread counts and a toast for new events:

- Students are notified when an agent accepts or declines their request, and when an application is submitted or updated.
- Agents are notified when a student requests to work with them and when a university updates an application.
- Universities are notified when an agent submits an application.

Notifications are stored in the `Notification` Prisma model. Run `npx prisma db push` after pulling this schema change and before starting or deploying the updated app.

Application photos must be JPEG, PNG, or WebP and no larger than 2 MB. The application form does not request transcript or ID PDFs.

An agent may edit an application's first name, last name, and phone number or delete it only while its status is `PENDING`. Deleting a pending application also removes its uploaded photo; if photo cleanup fails, the dashboard reports that separately. Profile editing changes the display name only; email addresses remain tied to Supabase Auth and application records.

## Demo data

Run the seed script after configuring both database access and Supabase keys:

```sh
npm run seed
```

The script creates a demo agent, a demo university, and six demo students; it connects the students to the agent and creates the private `photos` bucket if needed.

For local development, the seed password defaults to `Demo@12345`. Set `SEED_PASSWORD` to override it. These accounts and the default password are for local testing only; do not use them in production.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the Next.js development server. |
| `npm run build` | Generate the Prisma client and create a production build. |
| `npm run start` | Serve a previously built production app. |
| `npm run seed` | Create development demo accounts and related seed data. |
| `npx prisma db push` | Apply the current Prisma schema to the configured database. |
| `npx tsc --noEmit` | Run the TypeScript type check. |

When changing the Prisma schema, apply the intended database change with `npx prisma db push` against the correct database. Review schema changes carefully before applying them to production. The notifications inbox requires the `Notification` model in `prisma/schema.prisma` to be pushed to the database before deploying.

## Deploying to Vercel

1. Import the repository into Vercel.
2. Add the required environment variables from the table above to the Vercel project. Add them to each environment that will run the app (for example, Production and Preview).
3. Make sure the database URLs and Supabase keys all refer to the same Supabase project.
4. Apply the Prisma schema to that database and run the SQL in `supabase.sql` once.
5. Deploy or redeploy the project after configuring environment variables.

The build script runs `prisma generate && next build`. Database schema changes should be applied deliberately to the intended database; do not put `prisma db push` in the production build command. Optional email notifications require `RESEND_API_KEY` and, optionally, `EMAIL_FROM`.

## Troubleshooting

- **Dashboard returns a server error:** Check the Vercel Function Runtime Logs for the actual exception. Confirm `DATABASE_URL`, `DIRECT_URL`, and the Supabase variables are set in the deployment environment, and that Prisma's schema has been pushed to the same database.
- **Login or signup fails:** Verify the Supabase URL and anonymous key, keep email confirmation enabled, and check the Supabase Auth site URL and redirect URL configuration for both localhost and the deployed domain.
- **Photo upload or display fails:** Confirm the private `photos` bucket exists and `SUPABASE_SERVICE_ROLE_KEY` is configured server-side.
- **Status emails are not sent:** Configure `RESEND_API_KEY` and a verified `EMAIL_FROM` address. Email sending is optional.
- **Environment changes do not appear in Vercel:** Redeploy after changing project environment variables.

## Project structure

```text
prisma/
  schema.prisma          Prisma data models and enums
  seed.mjs               Development demo data
src/
  actions/               Server actions for authentication, applications, and students
  app/                   Next.js routes and shared layout
  components/
    dashboard/           Role dashboards, application forms, filters, and review UI
    home/                Home page sections
    layout/              Shared navigation and footer
  lib/                   Prisma, Supabase, uploads, email, and form helpers
supabase.sql             Supabase RLS and storage setup
```
