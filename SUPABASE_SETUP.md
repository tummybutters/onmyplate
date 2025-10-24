# Supabase Setup Instructions

## 1. Create Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Click "New Project"
3. Choose an organization and create project
4. Wait for project to be ready (~2 minutes)

## 2. Configure Environment Variables

Create a `.env.local` file in the project root with:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these values from: Project Settings → API → Project URL and anon/public key

## 3. Run Database Migrations

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run each SQL file in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_tools.sql`
   - `supabase/migrations/003_remove_tools_table.sql`
   - `supabase/migrations/004_add_project_website.sql`

## 4. Verify Setup

- Check that all tables appear in Table Editor
- Verify RLS policies are enabled
- Confirm the `tools` table is removed (migration 003) and `projects` includes the `website_url` column (migration 004)

## 5. Start Development

```bash
npm run dev
```

You should now be able to sign up and start creating projects!
