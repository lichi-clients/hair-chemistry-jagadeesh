# AGENTS.md — Project Rules for Hair Chemistry – Unisex Family Salon

## Hard Rules (Mandatory)
1. **NEVER** run `git commit`, `git push`, `git remote`, `gh`, `vercel`, or any deploy command. The repository owner commits and pushes manually from VS Code.
2. **Salon Only**: The business name is **"Hair Chemistry – Unisex Family Salon"**. Never call it a "Makeover Studio".
3. **Reference Site Boundary**: `https://glow-lush-salon-and-makeover-studio.vercel.app/` is for page structure and feature flow ONLY. Never copy its name, text, phone, address, prices, services list, photos, colors, logo, or code.
4. **No Fabricated Data**: Never invent prices, reviews, ratings, stylist names, experience, awards, or opening hours. If data is missing, display `"Ask for price"`, hide the section, or make it editable in `/admin`.
5. **No Secrets in Code**: Never put secrets in source files. Use `.env.local` for local secrets and maintain `.env.example` with placeholders only.
6. **Private `.docx` Files**: Never extract, open, read, or copy `.docx` files from the zip or project directory.
7. **Media Source vs. Public Assets**: `/assets` is gitignored source material only. The website and Supabase seed data must reference the optimized copies in `/public/media`, which are committed.
8. **Data Layer & Local Mode Boundary**: All data access must go through the single data layer (`src/lib/data/`). Local mode (`/.data`, `/public/uploads`, and `.env.local` `ADMIN_EMAIL`/`ADMIN_PASSWORD`) must work ONLY in development (`NODE_ENV !== "production"`). In production without Supabase, `/admin` must stay locked and `/book` must show Call and WhatsApp options instead of pretending to save.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
