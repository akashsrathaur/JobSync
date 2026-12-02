# JobSync From-Scratch Setup and Deployment Guide

## Local Development and Private Vercel Testing

Updated December 2026

> **Important:** This guide gets JobSync running locally and on a privately protected Vercel deployment. The current app has a shared demo identity, a known JWT fallback if `JWT_SECRET` is omitted, and no real registration/login. Do not expose it to public users or store real resumes in the shared demo.

## 1. What you need

- Node.js 20 or later and npm
- A GitHub account and this repository
- PostgreSQL (a free Neon database is recommended below)
- A Gemini API key to use actual resume tailoring
- A Vercel account for deployment

Razorpay is optional. Do not enable live payments for a testing deployment.

## 2. Pick a free PostgreSQL provider

### Recommended: Neon Free

Neon Free is a good starting choice for a low-traffic Vercel test. As of the provider's November 2026 pricing page, it includes 1 GB of database storage and 100 compute-hours per project, with no credit card required. The database scales to zero after inactivity, so the first request after a pause may be slower. Limits and pricing can change; verify them before relying on the free tier:

- Pricing: https://neon.com/pricing
- Connect guide: https://neon.com/docs/connect/connect-from-any-app

Create a Neon account, create a PostgreSQL project, and select Singapore if available near your users. In the Neon dashboard, open **Connect** and copy the **Direct** connection string. Do not post the connection string in chat or commit it to Git.

### Alternative: Supabase Free

Supabase Free currently includes 500 MB per database and can pause a project after a week of inactivity. It is a reasonable alternative if you want Supabase's dashboard, but JobSync does not currently use Supabase Auth; creating a Supabase project does not add login to this app.

- Pricing: https://supabase.com/pricing
- PostgreSQL connections: https://supabase.com/docs/guides/database/connecting-to-postgres

Free databases are for testing, not guaranteed production service. This app stores extracted resume text and tailored results in PostgreSQL. Use sample/test resumes only.

## 3. Configure and run JobSync locally

### Step 1: Install the app

From Terminal, open the repository folder and run:

```bash
npm install
```

If a project-root `.env` file does not exist yet, create it from the example:

```bash
cp .env.example .env
```

Edit the project-root `.env` file. Prisma CLI reads `.env`; Next.js also reads it. Do not put database credentials only in `.env.local` when running Prisma CLI commands.

### Step 2: Set required environment variables

Copy the hosted `DATABASE_URL` from [JobSync's Vercel Environment Variables](https://vercel.com/akash-singh-rathaurs-projects/jobsync/settings/environment-variables) or your Neon/Supabase dashboard, then set it in the project-root `.env`. Preserve the connection string and its SSL parameters:

```env
DATABASE_URL="paste-your-Neon-direct-connection-string-here"
```

Generate a fresh random session secret:

```bash
openssl rand -base64 32
```

Set the generated value in `.env`:

```env
JWT_SECRET="paste-the-new-random-value-here"
```

The repository's example contains placeholder credentials, and the current auth code has a built-in fallback if `JWT_SECRET` is missing. **Replace the example with a new secret before starting or deploying.** Never use the example/fallback secret.

For actual resume rewriting, create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey) and set:

```env
GEMINI_API_KEY="your-Gemini-key"
```

Keep all keys server-side. Do not prefix them with `NEXT_PUBLIC_`. Resume/JD content is sent to Google Gemini only when the user explicitly starts tailoring. The keyword match check is local and limited.

### Step 3: Create the database tables

The repository has a Prisma schema, but currently has **no checked-in migration history**. For a brand-new, empty test database, create the tables from the schema:

```bash
npx prisma validate
npm run db:push
```

`npm run db:push` updates the database directly and does not create migration files. Use it only with a new test database or for local development. If Prisma asks to reset or delete data, stop and do not approve the reset.

### Step 4: Start and test locally

```bash
npm run dev
```

Open http://localhost:3000/workspace. Test with sample resume/JD files. To inspect database records locally, run:

```bash
npm run db:studio
```

If PostgreSQL is unreachable, re-copy the connection string and check the host, database name, password, SSL settings, and provider allowlist. Do not paste the connection string into chat or logs.

## 4. Protect authentication before deployment

`JWT_SECRET` signs the session cookie; it does **not** create real accounts. The current app returns a shared demo identity and has no real sign-up, login, password reset, or user isolation for separate customers.

For private testing:

1. Use a unique random `JWT_SECRET` in every deployment environment.
2. Keep the app behind Vercel Deployment Protection for **all** deployments.
3. Use only synthetic/test resume data. People admitted by Vercel still share the app's demo account and database.
4. Do not configure a public production domain or invite untrusted users.

Before any public launch, integrate a real identity provider, remove the demo identity and hardcoded JWT fallback, verify every API route's user authorization, and add distributed rate limiting. No setting in `.env` alone makes this app production-authenticated.

## 5. Deploy a private test on Vercel

### Step 1: Create the Vercel project carefully

1. Import the repository into Vercel and keep the detected Next.js build settings.
2. Vercel's **first deployment is a Production deployment**, even if you start from a non-production branch. Do not assume the first URL is a private Preview.
3. In Project **Settings > Deployment Protection**, choose **All Deployments** and Vercel Authentication (restricted to authorized Vercel team members). All Deployments protection is available on Vercel plans; verify the protection is enabled before sharing any URL.
4. Do not add a public custom domain. Do not run `vercel --prod` as part of testing.

If the import automatically starts a deployment, do not share its URL until you have enabled All Deployments protection and confirmed access is blocked for people outside the team.

### Step 2: Add environment variables in Vercel

Open [JobSync's Vercel Environment Variables](https://vercel.com/akash-singh-rathaurs-projects/jobsync/settings/environment-variables) (Project **Settings > Environment Variables**). Click **Add New**, enter the variable name as the **Key** and its secret as the **Value**, choose the deployment environment(s), then save. Never commit secrets.

For a protected **Preview** test:

- `DATABASE_URL`: Neon connection string for the test database.
- `JWT_SECRET`: a newly generated random value (at least 32 bytes).
- `GEMINI_API_KEY`: optional; required for real tailoring.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`: leave unset unless specifically testing Razorpay with test credentials.

Select **Preview** for values used by the Preview deployment. For `GEMINI_API_KEY`, select both **Production** and **Preview**, as requested. Keep Production protected by All Deployments protection. Environment changes take effect on a new deployment; trigger a Vercel **Redeploy** after the database and environment setup is complete.

Vercel manages its deployment environment internally. Do not try to set system-owned variables such as `VERCEL_ENV`.

Use separate Neon branches/databases for Preview and Production if possible. Do not point a public Production environment at the Preview database. Keep All Deployments protection on while this app uses demo authentication.

### Step 3: Initialize the hosted test database

`db:push` is not run automatically by Vercel. For a **new empty** Neon test database:

1. Set `DATABASE_URL` in the project-root `.env` to the exact empty test database used by the Vercel Preview. Copy it from Vercel Environment Variables or the Neon/Supabase dashboard; Prisma CLI reads `.env`, not `.env.local`.
2. From the project root, run `npm run db:push`.
3. Confirm the command completed, then restore your local database URL if it differs.
4. After `npm run db:push` succeeds and the Vercel environment variables are saved, trigger a **Redeploy** so the deployment picks up the new values.

Do not run schema-push commands against a database containing data you need to keep. This project needs checked-in Prisma migrations and a controlled `migrate deploy` process before production use.

### Step 4: Create a Preview deployment and verify it

After the first Vercel deployment, push a testing branch that is not the configured Production branch. Vercel creates a Preview deployment for that branch. Keep All Deployments protection enabled.

Check:

- A visitor outside the authorized Vercel team cannot access any deployment URL.
- The Preview has the intended `DATABASE_URL`, `JWT_SECRET`, and optional Gemini key.
- `/workspace` loads and styles load.
- `npm run db:push` was applied to the same database used by Preview.
- A sample resume and JD can be analyzed, tailored (if Gemini is configured), and exported.
- Preview test records are treated as shared data, not private user accounts.

## 6. Optional Gemini and Razorpay settings

### Gemini

Create a key in [Google AI Studio](https://aistudio.google.com/apikey). In Vercel [Environment Variables](https://vercel.com/akash-singh-rathaurs-projects/jobsync/settings/environment-variables), click **Add New**, set the Key to `GEMINI_API_KEY`, paste the Google AI Studio key as the Value, select both **Production** and **Preview**, and save. Add `GEMINI_API_KEY="your-key"` to the project-root `.env` for local use as well. After the database push and environment setup, trigger a Vercel **Redeploy**. Model variables are optional; the application supplies defaults. An API key does not guarantee availability: provider outages, quota, permissions, and model support can still cause errors. Never send the key in screenshots or chat.

### Razorpay

Payment testing is optional and should come after database and private access work. Use test-mode values only:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

The webhook URL is `https://<protected-preview-domain>/api/razorpay/webhook`. Vercel protection may block Razorpay's external webhook requests. Do not turn protection off to make a webhook reachable; leave payments disabled until delivery can be tested safely. Do not use live payment credentials.

## 7. Free-tier and cost reminders

- Neon Free and Supabase Free are subject to quotas and policy changes. Check the linked official pricing pages.
- Neon may pause compute after inactivity. This is normal on the free tier.
- A database free tier does not make Vercel hosting, Gemini usage, or payment processing free.
- Do not upload real resumes to a shared demo database. Database deletion, backups, logs, and provider retention need a separate privacy review.

## 8. Production launch is blocked until

- Real user sign-in and account lifecycle are implemented; the shared demo and static JWT fallback are removed.
- Resource authorization is reviewed and tested for every endpoint.
- A distributed rate limiter is added for serverless instances.
- Prisma migrations are generated, checked into Git, and applied through a controlled deployment workflow. Do not use `db:push` for production.
- Managed database backups and restore are configured and tested.
- Gemini data handling, payments, webhook access, logging, deletion, and privacy obligations are reviewed.
- Production access protection and monitoring are deliberately configured.

### Official references

- Neon pricing: https://neon.com/pricing
- Supabase pricing: https://supabase.com/pricing
- Vercel environments: https://vercel.com/docs/deployments/environments
- Vercel Deployment Protection: https://vercel.com/docs/deployment-protection
- Prisma environment variables: https://www.prisma.io/docs/orm/more/development-environment/environment-variables
