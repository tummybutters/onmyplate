# Database Architecture Documentation

## Overview

Atlas uses a PostgreSQL database (via Supabase) with a clean, normalized structure. The database is designed for **multi-user project management** with complete data isolation between users.

### Core Philosophy

1. **User Isolation** - Every user's data is completely separate (enforced by Row Level Security)
2. **Normalized Design** - No duplicate data, everything referenced properly
3. **Cascade Deletes** - Delete a project? Everything related goes with it
4. **Performance** - Strategic indexes on commonly queried fields
5. **Simplicity** - Tools are hardcoded in the app, not in the database

---

## Database Schema

### Table Count: **8 Tables**
- 1 user table (managed by Supabase Auth)
- 7 data tables (your content)

---

## 📋 Table Details

### 1. `auth.users` (Managed by Supabase)

**Purpose:** Stores user accounts and authentication data.

**You don't manage this directly** - Supabase handles it automatically.

**Key Fields:**
- `id` (UUID) - Primary key, referenced by your tables
- `email` - User's email
- `created_at` - When they signed up

**Your foreign keys reference:** `auth.users(id)` as `user_id`

---

### 2. `projects` - Core Project Data

**Purpose:** The main project table. Everything else connects to this.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `user_id` | UUID | **FK → auth.users** - Who owns this project |
| `name` | TEXT | Project name ("Atlas", "My App") |
| `status` | TEXT | One of: `'Idea'`, `'Building'`, `'Launched'`, `'Paused'` |
| `color` | TEXT | Optional hex color for UI (`#8b5cf6`) |
| `emoji` | TEXT | Optional emoji (`🚀`) |
| `mission_statement` | TEXT | Optional project description |
| `website_url` | TEXT | Optional website for live preview |
| `created_at` | TIMESTAMPTZ | Auto-set when created |
| `updated_at` | TIMESTAMPTZ | Auto-updated on changes |

**Relationships:**
- **Owns:** timeline_items, tasks, notes, priority_items, completed_priorities, layers
- **Owned by:** user (via user_id)

**Indexes:**
- `idx_projects_user_id` - Fast lookup by user
- `idx_projects_updated_at` - Sort by recently updated

**RLS Policy:** Users can only see/modify their own projects

---

### 3. `timeline_items` - Project Timeline/Updates

**Purpose:** Track project milestones and updates over time.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | **FK → projects** (CASCADE DELETE) |
| `date` | DATE | When this update happened |
| `text` | TEXT | The update message |
| `created_at` | TIMESTAMPTZ | When this record was created |

**Relationships:**
- **Owned by:** project

**Indexes:**
- `idx_timeline_items_project_id` - Fast lookup by project
- `idx_timeline_items_date` - Sort chronologically

**RLS Policy:** Users can only see timeline items for their own projects

**Cascade Delete:** ✅ If project deleted, these are deleted too

---

### 4. `tasks` - Project Tasks

**Purpose:** To-do items with completion tracking.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | **FK → projects** (CASCADE DELETE) |
| `title` | TEXT | Task description |
| `done` | BOOLEAN | Completed or not (default: false) |
| `due` | DATE | Optional due date |
| `completed_at` | TIMESTAMPTZ | When it was completed (null if not done) |
| `created_at` | TIMESTAMPTZ | When task was created |
| `updated_at` | TIMESTAMPTZ | Last modified time |

**Relationships:**
- **Owned by:** project

**Indexes:**
- `idx_tasks_project_id` - Fast lookup by project
- `idx_tasks_done` - Filter by completion status

**RLS Policy:** Users can only see tasks for their own projects

**Cascade Delete:** ✅ If project deleted, these are deleted too

---

### 5. `notes` - Project Notes

**Purpose:** Quick notes and ideas for a project.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | **FK → projects** (CASCADE DELETE) |
| `text` | TEXT | The note content |
| `created_at` | TIMESTAMPTZ | When note was created |

**Relationships:**
- **Owned by:** project

**Indexes:**
- `idx_notes_project_id` - Fast lookup by project
- `idx_notes_created_at` - Sort by newest first

**RLS Policy:** Users can only see notes for their own projects

**Cascade Delete:** ✅ If project deleted, these are deleted too

---

### 6. `priority_items` - Priorities & Todos

**Purpose:** High-level priorities and action items with ordering.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | **FK → projects** (CASCADE DELETE) |
| `text` | TEXT | The priority/todo description |
| `type` | TEXT | Either `'priority'` or `'todo'` |
| `order_index` | INTEGER | Position in the list (0, 1, 2...) |
| `created_at` | TIMESTAMPTZ | When created |

**Relationships:**
- **Owned by:** project

**Indexes:**
- `idx_priority_items_project_id` - Fast lookup by project
- `idx_priority_items_type_order` - Sort by type and order

**RLS Policy:** Users can only see priority items for their own projects

**Cascade Delete:** ✅ If project deleted, these are deleted too

**Ordering Logic:**
- Priorities and todos are ordered separately
- Lower order_index = higher in the list
- When moving items, order_index gets updated

---

### 7. `completed_priorities` - Archive of Completed Priorities

**Purpose:** Keep a history of completed priorities (like achievements).

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | **FK → projects** (CASCADE DELETE) |
| `text` | TEXT | What was completed |
| `original_order` | INTEGER | Where it was in the priority list |
| `completed_at` | TIMESTAMPTZ | When it was marked complete |

**Relationships:**
- **Owned by:** project

**Indexes:**
- `idx_completed_priorities_project_id` - Fast lookup by project

**RLS Policy:** Users can only see completed priorities for their own projects

**Cascade Delete:** ✅ If project deleted, these are deleted too

**Workflow:**
- When a priority is completed, it's moved from `priority_items` to here
- This creates a historical record

---

### 8. `layers` - Technology Stack Layers

**Purpose:** Organize tools into logical layers (e.g., "Payments", "Marketing").

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | **FK → projects** (CASCADE DELETE) |
| `name` | TEXT | Layer name ("Payments", "Infrastructure") |
| `color` | TEXT | Color for UI (hex code) |
| `emoji` | TEXT | Optional emoji for the layer |
| `order_index` | INTEGER | Position in the stack (0 = top) |
| `created_at` | TIMESTAMPTZ | When created |

**Relationships:**
- **Owned by:** project
- **Owns:** layer_tools (junction table)

**Indexes:**
- `idx_layers_project_id` - Fast lookup by project
- `idx_layers_order` - Sort by stack position

**RLS Policy:** Users can only see layers for their own projects

**Cascade Delete:** ✅ If project deleted, layers are deleted (and their layer_tools)

---

### 9. `layer_tools` - Tools in Each Layer (Junction Table)

**Purpose:** Connect layers to tools and track connection status.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `layer_id` | UUID | **FK → layers** (CASCADE DELETE) |
| `tool_id` | TEXT | Tool identifier (e.g., 'stripe', 'twilio') |
| `connected` | BOOLEAN | Is this tool currently connected? |
| `created_at` | TIMESTAMPTZ | When added |

**Relationships:**
- **Owned by:** layer
- **References:** tool_id → matches tool in `lib/toolLibrary.ts` (hardcoded)

**Indexes:**
- `idx_layer_tools_layer_id` - Fast lookup by layer
- `idx_layer_tools_tool_id` - Fast lookup by tool

**RLS Policy:** Users can only see layer_tools for their own projects (through layers)

**Cascade Delete:** ✅ If layer deleted, these are deleted too

**Unique Constraint:** Each layer can only have each tool once
- `UNIQUE(layer_id, tool_id)`

**Important:** Tools are NOT stored in the database! They're hardcoded in `lib/toolLibrary.ts`. We just store the `tool_id` string reference.

---

## 🔗 Entity Relationship Diagram

```
auth.users
    ↓
    └── projects
         ├── timeline_items
         ├── tasks
         ├── notes
         ├── priority_items
         ├── completed_priorities
         └── layers
              └── layer_tools → [references toolLibrary.ts]
```

**Key Points:**
- Everything flows from `projects`
- Projects belong to `users`
- Deleting a project cascades to everything below it
- Tools are hardcoded, not in database

---

## 🔒 Security - Row Level Security (RLS)

### What is RLS?

Row Level Security is a PostgreSQL feature that filters database rows based on the current user. **It's your data firewall.**

### How It Works Here:

Every table has policies like this:

```sql
-- Example for projects table
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);
```

**Translation:** You can only see projects where YOUR user ID matches the `user_id` column.

### For Child Tables (timeline_items, tasks, etc.):

```sql
CREATE POLICY "Users can view tasks for their projects"
  ON tasks FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  ));
```

**Translation:** You can only see tasks that belong to projects that YOU own.

### Why This Matters:

- **User A cannot see User B's data** - Even if they try to query directly
- **Enforced at database level** - Not just in your app code
- **Automatic filtering** - Supabase handles it transparently

---

## 📊 Common Data Flows

### 1. Loading a Project Dashboard

```
1. Query: SELECT * FROM projects WHERE id = 'xxx'
2. RLS Check: Does this project belong to current user?
3. If yes: Fetch related data (tasks, notes, etc.)
4. Transform: Database types → UI types (dbProjectToUI)
5. Display: Show in React components
```

**The Query:**
```typescript
const { data } = await supabase
  .from('projects')
  .select(`
    *,
    timeline_items (*),
    tasks (*),
    notes (*),
    priority_items (*),
    completed_priorities (*),
    layers (*, layer_tools (*))
  `)
  .eq('id', projectId)
  .single()
```

### 2. Creating a New Task

```
1. User clicks "Add Task"
2. Mutation: INSERT INTO tasks
3. RLS Check: Does the project_id belong to current user?
4. If yes: Task created
5. React Query: Invalidates cache, refetches project
6. UI: Instantly shows new task (optimistic update)
```

### 3. Completing a Priority

```
1. User clicks "Complete" on priority
2. DELETE FROM priority_items WHERE id = 'xxx'
3. INSERT INTO completed_priorities
4. Both operations succeed or both fail (transactional)
5. React Query refetches
6. UI shows completed priority in archive
```

---

## 🎯 Indexes Explained

Indexes make queries fast. Here's what we have:

| Index | Purpose | Why It Matters |
|-------|---------|----------------|
| `idx_projects_user_id` | Find all projects for a user | Every page load queries this |
| `idx_projects_updated_at` | Sort projects by recent activity | Shows recent projects first |
| `idx_tasks_project_id` | Get all tasks for a project | Loaded on every project view |
| `idx_tasks_done` | Filter completed/incomplete tasks | For showing active tasks |
| `idx_timeline_items_date` | Sort timeline chronologically | Timeline display |
| `idx_priority_items_type_order` | Sort priorities and todos | Maintains correct order |

**Without indexes:** Database scans every row (slow)  
**With indexes:** Database jumps directly to relevant rows (fast)

---

## 🚀 Adding New Features

### Want to add a new field to projects?

```sql
ALTER TABLE projects ADD COLUMN your_field TEXT;
```

Then update TypeScript types in:
1. `lib/supabase/database.types.ts`
2. `components/types.ts`

### Want to add a new child table?

Example: Adding "comments" to projects:

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_project_id ON comments(project_id);

-- RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments for their projects"
  ON comments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = comments.project_id
    AND projects.user_id = auth.uid()
  ));
```

Then create CRUD functions in `lib/db/comments.ts`.

---

## 🔍 Querying Tips

### Supabase Query Syntax

```typescript
// Basic select
.from('projects').select('*')

// With filters
.from('tasks').select('*').eq('done', false)

// With relationships
.from('projects').select('*, tasks(*)')

// Single row
.from('projects').select('*').eq('id', 'xxx').single()

// Ordering
.from('notes').select('*').order('created_at', { ascending: false })

// Limit
.from('tasks').select('*').limit(10)
```

### Performance Tips

1. **Select only what you need** - Don't use `select('*')` if you only need a few fields
2. **Use indexes** - Where clauses on indexed columns are fast
3. **Limit results** - Don't fetch 1000 rows if you only need 10
4. **Batch related data** - Use nested selects instead of multiple queries

---

## 🛠️ Maintenance

### Migrations

Migrations are SQL files in `supabase/migrations/`. Apply them in order:

1. `001_initial_schema.sql` - Creates all tables
2. `003_remove_tools_table.sql` - Removes tools table (tools are hardcoded)

**To apply:**
1. Open Supabase SQL Editor
2. Paste migration content
3. Run

### Backups

Supabase automatically backs up your database. You can also:
- Export data via SQL Editor
- Use Supabase CLI: `supabase db dump`

### Monitoring

Check these in Supabase dashboard:
- **Database** → **Usage** - Storage and connection count
- **Database** → **Logs** - Query errors
- **Auth** → **Users** - User signups

---

## 📝 Quick Reference

### Table Hierarchy (Top to Bottom)

```
users (auth)
└── projects
    ├── timeline_items
    ├── tasks
    ├── notes
    ├── priority_items
    ├── completed_priorities
    └── layers
        └── layer_tools
```

### Cascade Delete Summary

| Delete this... | Also deletes... |
|----------------|-----------------|
| User | All their projects + everything below |
| Project | Timeline, tasks, notes, priorities, completed priorities, layers + layer_tools |
| Layer | Its layer_tools |

### Where Things Live

| What | Where |
|------|-------|
| Database schema | `supabase/migrations/*.sql` |
| Database types | `lib/supabase/database.types.ts` |
| UI types | `components/types.ts` |
| CRUD operations | `lib/db/*.ts` |
| React Query hooks | `lib/hooks/*.ts` |
| Tools (hardcoded) | `lib/toolLibrary.ts` |

---

## 🎓 Learning Resources

### Supabase
- [Supabase Docs](https://supabase.com/docs)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Database Functions](https://supabase.com/docs/guides/database/functions)

### PostgreSQL
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [Understanding Indexes](https://www.postgresql.org/docs/current/indexes.html)

### React Query
- [TanStack Query Docs](https://tanstack.com/query/latest)

---

## ❓ FAQ

**Q: Why are tools hardcoded instead of in the database?**  
A: They're static reference data that never changes. Hardcoding is faster, simpler, and uses less storage.

**Q: Can users share projects?**  
A: Not currently. Each project belongs to one user. To add sharing, you'd need a junction table like `project_collaborators`.

**Q: What happens if I delete a user?**  
A: All their projects and related data are automatically deleted (cascade).

**Q: How do I add a new tool to the library?**  
A: Edit `lib/toolLibrary.ts` and add it to the appropriate category array. No database changes needed!

**Q: Can I rename a table?**  
A: Yes, but you'd need to update all references in code and create a migration. It's easier to add/remove columns.

---

**Last Updated:** After migration 003 (tools removed from database)
