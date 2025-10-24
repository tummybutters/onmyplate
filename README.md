# Atlas - Project Management Platform

A beautiful, modern project management platform built with Next.js, Supabase, and React Query. Track your projects with timelines, tasks, notes, and technology stacks.

## Features

✨ **Authentication** - Secure user authentication with Supabase Auth
📊 **Project Management** - Create and manage multiple projects
📝 **Rich Project Details** - Timeline, tasks, notes, priorities, and completed items
🔧 **Technology Stack Tracking** - Organize tools and services per project layer
🎨 **Beautiful UI** - Modern, responsive design with dark mode
⚡ **Real-time Updates** - Optimistic UI updates with React Query
🔒 **Secure** - Row Level Security (RLS) ensures data isolation per user

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **State Management**: React Query (TanStack Query)
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth
- **UI Feedback**: Sonner (Toast notifications)
- **Animations**: Framer Motion
- **Language**: TypeScript

## Getting Started

### 1. Prerequisites

- Node.js 18+ 
- npm or yarn
- A Supabase account (free tier works great)

### 2. Clone and Install

```bash
git clone <your-repo-url>
cd onmyplate
npm install
```

### 3. Set Up Supabase

1. Go to [https://supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned (~2 minutes)
3. Get your credentials:
   - Go to Project Settings → API
   - Copy the Project URL and anon/public key

### 4. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Run Database Migrations

1. In your Supabase dashboard, go to SQL Editor
2. Run each migration in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_tools.sql`
   - `supabase/migrations/003_remove_tools_table.sql`
   - `supabase/migrations/004_add_project_website.sql`

This creates:
- All database tables with proper relationships
- Row Level Security (RLS) policies
- Indexes for performance
- Seeds the global tools library (before migrating to the hardcoded catalog)
- Drops the legacy `tools` table and updates references
- Adds the `website_url` column required by the app

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application uses a normalized database schema:

- **projects** - User projects with status tracking
- **timeline_items** - Project timeline/update entries
- **tasks** - Project tasks with completion tracking
- **notes** - Project notes
- **priority_items** - Project priorities and todos with ordering
- **completed_priorities** - Archive of completed priority items
- **layers** - Technology stack layers for projects
- **tools** *(legacy)* - Global tools catalog (removed by migration 003; the library now lives in code)
- **layer_tools** - Many-to-many relationship between layers and tools

All tables (except `tools`) are protected with Row Level Security (RLS) to ensure users can only access their own data.

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages & callback
│   ├── home/              # Home page with bubbles visualization
│   └── page.tsx           # Main project dashboard
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── tabs/             # Project dashboard tabs
│   └── types.ts          # TypeScript type definitions
├── lib/
│   ├── db/               # Database operations (CRUD)
│   ├── hooks/            # React Query hooks
│   ├── supabase/         # Supabase client utilities
│   └── providers.tsx     # React Query & Toast providers
└── supabase/
    └── migrations/       # SQL migration files
```

## Key Features Explained

### Authentication

The app uses Supabase Auth with email/password authentication. Protected routes are enforced via middleware that checks for valid sessions.

### React Query Integration

All database operations use React Query for:
- Automatic caching and background refetching
- Optimistic updates for instant UI feedback
- Automatic error handling and retries
- Loading states

### Type Safety

The application maintains type safety throughout:
- Database types mirror the actual schema
- UI types are transformed from database types
- Converter functions ensure consistency

### Row Level Security

Every user's data is isolated through PostgreSQL RLS policies:
- Users can only read/write their own projects
- Cascade deletes ensure related data is removed
- Tools library is globally readable but not writable

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Important Notes

- Ensure your Supabase project URL and anon key are added as environment variables
- The app uses server-side rendering, so environment variables must be available at build time
- Middleware handles authentication checks on all routes

## Contributing

This is a production-ready application. Feel free to fork and customize for your needs!

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.

---

Built with ❤️ using Next.js and Supabase
# onymyplate
