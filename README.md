# Hair Chemistry – Unisex Family Salon

Production website, appointment request flow, and mobile-responsive admin panel for **Hair Chemistry – Unisex Family Salon** (Benz Circle, Vijayawada).

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 with centralized CSS tokens (`src/app/globals.css`)
- **Typography**: `Fraunces` (headings) and `Manrope` (body) via `next/font/google`
- **Validation**: Zod
- **Backend / Auth / Storage**: Supabase (Postgres with Row Level Security, Supabase Auth, Storage bucket `salon-media`) with a local development fallback (`/.data/` + `/public/uploads/`)

---

## Architecture: Unified Data Layer

All public and admin reads/writes go through `src/lib/data/`:
1. **Supabase Mode** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` are set): Active in both development and production. Uses Postgres, Supabase Auth + `admin_users` allow-list, and direct-to-Storage signed upload URLs.
2. **Local Development Mode** (`NODE_ENV !== "production"` and Supabase keys are blank): Stores JSON data in `/.data/` and uploads in `/public/uploads/`, with admin auth against `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `AUTH_SECRET` in `.env.local`.
3. **Locked Production Mode** (`NODE_ENV === "production"` without Supabase keys): `/admin` stays locked and `/book` shows Call and WhatsApp options instead of pretending to save.

---

## Local Setup (Without Supabase)

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Create `.env.local`** (copy from `.env.example`):
   ```env
   ADMIN_EMAIL=admin@hairchemistry.local
   ADMIN_PASSWORD=your-chosen-local-password
   AUTH_SECRET=your-random-32-char-secret
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` for the public site and `http://localhost:3000/admin/login` for the admin panel.

---

## Supabase Setup

1. **Create a Supabase project**:
   - In the Supabase Dashboard, click **New project**, pick a nearby region (for example `ap-south-1` Mumbai), and wait for setup to complete.
2. **Run the SQL files** in **SQL Editor → New query** in this exact order:
   1. `supabase/migrations/001_initial_schema.sql` (tables, `is_salon_admin()`, `check_booking_rate_limit()`, and Row Level Security on every table)
   2. `supabase/migrations/002_storage_bucket.sql` (`salon-media` bucket and Storage RLS policies)
   3. `supabase/seed.sql` (idempotent seed referencing committed `/public/media/*` files; safe to re-run without creating duplicates or overwriting admin edits)
3. **Create the first admin user**:
   - Go to **Authentication → Users → Add user → Create new user**, enter the owner's email and password, and enable **Auto Confirm User**.
   - In **SQL Editor**, allow-list that email:
     ```sql
     INSERT INTO public.admin_users (email, is_active)
     VALUES ('your-admin-email@example.com', true)
     ON CONFLICT (email) DO NOTHING;
     ```
4. **Add Supabase keys to `.env.local`**:
   - Go to **Project Settings → API Keys** and copy your **Publishable key** (`sb_publishable_...`) and **Secret key** (`sb_secret_...`).
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   ```
5. **Restart the dev server** (`npm run dev`). The app automatically switches to Supabase mode in development and production.

---

## Hosting Environment Variables

When deploying (e.g., Vercel), configure these environment variables in your hosting dashboard:

| Variable | Visibility | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Client + Server | Yes | Your Supabase project URL (`https://...supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public / Client + Server | Yes | Supabase Publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | **Server-only** | Yes | Supabase Secret key (`sb_secret_...`); never expose to browser |
| `NEXT_PUBLIC_SITE_URL` | Public / Client + Server | Recommended | Live production URL (e.g. `https://hairchemistry.in`) for Open Graph, `sitemap.xml`, and `robots.txt` |

> **Note**: Do **not** set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, or `AUTH_SECRET` in production hosting when using Supabase Auth—those are only for local development without Supabase.

---

## Scripts
- `npm run dev` — Start local development server
- `npm run lint` — Run ESLint (`eslint-config-next`)
- `npm run build` — Build production bundle
- `npm run start` — Start production server locally

---

## Details Still Needed From the Client

1. **Opening Hours**: Exact daily timings and any weekly closing day (currently hidden while blank; editable in `/admin/settings`).
2. **Instagram Handle Confirmation**: Confirm whether `@hair_chemistry_jagadhish` is the exact active handle, then toggle **Show Instagram link in footer** in `/admin/settings`.
3. **Service Prices**: All seeded services currently display `"Ask for price"`. Add real prices or starting prices in `/admin/services` as desired.
4. **Offers & Packages**: Currently empty (`/offers` shows a WhatsApp enquiry state). Add active packages or combo deals in `/admin/offers`.
5. **Stylist Profiles**: Currently empty (`Stylists` is hidden from the navbar). Add team names, roles, specialties, and photos in `/admin/stylists` if you want them displayed.
6. **Verified Client Reviews**: Currently hidden on the Home page until real reviews are added and approved in `/admin/reviews`.
7. **Production Domain**: Confirm the live domain name for `NEXT_PUBLIC_SITE_URL` (used in metadata, `sitemap.xml`, `robots.txt`, and `HairSalon` JSON-LD).
8. **Google Maps Listing Pin**: Confirm the embedded Google Map search pin matches the exact shop entrance on Polyclinic Road, Benz Circle.
9. **Owner Admin Email**: Confirm the email address(es) to allow-list in `public.admin_users`.
