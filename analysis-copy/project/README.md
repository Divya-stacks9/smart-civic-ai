# Smart Civic AI

A production-ready civic engagement platform that bridges citizens and local authorities. Citizens report civic issues (potholes, garbage, street lights, water leaks, etc.) and track their resolution in real time. Authorities triage, prioritize, and resolve complaints through a dedicated portal.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS** + **shadcn/ui** + **Radix UI**
- **React Router DOM** (lazy-loaded routes)
- **React Hook Form** + **Zod** validation
- **Supabase** (PostgreSQL, Auth, Realtime)
- **Lucide React** icons
- **next-themes** for dark mode
- **Sonner** for toast notifications

## Features

### Citizen Portal
- Register / Login / Forgot Password / Logout
- Persistent sessions with protected routes
- Dashboard with live statistics cards (Total, Pending, In Progress, Resolved)
- Report a new complaint with category, priority, description, address, and optional coordinates
- View, edit, and delete complaints with confirmation dialogs
- Search, filter (category/status/priority), and sort complaints
- Realtime updates — dashboard and complaint details reflect authority status changes instantly

### Authority Portal
- Authority login with role-based access control
- Dashboard with global statistics and recent activity feed
- Full complaint queue with search, filter, and sort
- Complaint details with status and priority update controls
- Realtime updates across all complaints

### Platform
- Dark mode with system theme detection
- Glassmorphism design with blue, white, and emerald color system
- Responsive across mobile, tablet, and desktop
- Loading skeletons, empty states, error states, and success dialogs
- Confirmation modals for destructive actions
- Smooth animations and micro-interactions
- Accessibility: ARIA labels, keyboard navigation, focus rings
- Code-splitting via lazy-loaded routes

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project (database + auth)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Database Setup

The following migrations are applied automatically via the Supabase MCP tools during development:

1. **profiles** — user profiles with role (`citizen` or `authority`), auto-created on signup via a database trigger. RLS: users can only access their own profile.
2. **complaints** — civic complaints with category, priority, status, location, and timestamps. RLS: citizens manage their own complaints; authorities can access all.

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Type Check

```bash
npm run typecheck
```

## Deployment to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Go to [vercel.com](https://vercel.com) and import the repository.
3. Vercel auto-detects Vite. The included `vercel.json` configures:
   - Build command: `npm run build`
   - Output directory: `dist`
   - SPA rewrite rule (all routes serve `index.html`)
4. Add environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy. Vercel will build and serve the app with a CDN-backed URL.

### SPA Routing Note

The `vercel.json` includes a rewrite rule so client-side routes (e.g. `/dashboard/reports/123`) work on refresh or direct access. Without this, Vercel returns a 404 for any non-root path.

## Project Structure

```
src/
  components/        # Reusable UI components
    ui/              # shadcn/ui primitives
    complaint/       # Complaint-specific components (badges, table, forms, dialogs)
    landing/         # Landing page sections
  pages/             # Route-level page components
  layouts/           # Layout wrappers (auth, citizen dashboard, authority dashboard)
  hooks/             # Custom React hooks
  services/          # Supabase data services (auth, profile, complaint)
  lib/               # Utilities, Supabase client, validation schemas
  context/           # React context providers (Auth, Theme)
  types/             # TypeScript type definitions
  utils/             # Formatting utilities
  assets/            # Static assets
```

## Roles

- **Citizen** — files complaints, tracks status, edits/deletes own reports
- **Authority** — views all complaints, updates status and priority, manages the queue

Role is set during registration and stored in the `profiles` table. RLS policies enforce access control at the database level.
