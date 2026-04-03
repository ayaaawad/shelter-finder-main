# Shelter Finder Lebanon

Shelter Finder Lebanon is a production-ready Next.js web application designed to help displaced people in Lebanon find temporary housing and allow property owners or organizations to list available spaces.

## Stack

- Next.js 16 (App Router)
- MongoDB Atlas + Mongoose
- NextAuth (Credentials)
- Tailwind CSS
- TypeScript
- RBAC with route and API protection

## Main Features

- Public pages: Home, About, Services, Projects, Blog, News, Contact.
- Project listing with search, filters, and pagination.
- Protected dashboard with CRUD for projects/blog/news/content/users.
- Role-based access control for Admin, Editor, and Manager.
- Device-only image uploads.
- Images stored directly in MongoDB as binary data (no cloud storage).

## Environment Variables

Create `.env.local` (or `.env`) using these keys:

```env
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"
SEED_ADMIN_NAME="Platform Admin"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="ChangeMe123!"
```

Use a strong random value for `NEXTAUTH_SECRET` in production.

## Atlas Network Access (Critical)

If you see errors such as "Could not connect to any servers in your MongoDB Atlas cluster", add your IP in Atlas:

1. Open MongoDB Atlas.
2. Go to Network Access.
3. Add your current public IP.
4. For development convenience, you can temporarily allow `0.0.0.0/0`.

Without this, registration, login, and content APIs will fail.

## First Login and Roles

- The first registered user is automatically assigned role `admin`.
- All later registrations are `manager` by default.
- Admin can manage user roles and permissions at `/dashboard/users`.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Seed Data

Create initial admin, content, sample projects/blog/news:

```bash
npm run seed
```

Reset all seeded collections and seed again:

```bash
npm run seed:reset
```

## Quality Checks

```bash
npm run lint
npm run build
```

Both commands should pass.

## Project Structure

- `src/app`: App Router pages and API routes
- `src/components`: UI, forms, and dashboard components
- `src/lib`: auth, db, schemas, permissions, helpers
- `src/models`: Mongoose models
- `src/services`: reusable business/data access services
- `src/proxy.ts`: RBAC route protection for dashboard paths

## Deploy To Vercel

1. Push this repository to GitHub.
2. Import the repo in Vercel.
3. Set environment variables in Vercel Project Settings:
	- `MONGODB_URI`
	- `NEXTAUTH_SECRET`
	- `NEXTAUTH_URL` (set to your Vercel production domain)
	- Optional seed vars: `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`
4. Ensure MongoDB Atlas Network Access allows Vercel traffic (for most teams this means allowing `0.0.0.0/0` with strong DB credentials).
5. Deploy.

After deploy, run seed locally against production env values if needed:

```bash
npm run seed
```
