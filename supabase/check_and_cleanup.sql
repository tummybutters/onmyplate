-- OnMyPlate - Database Check and Cleanup Script
-- Use this in Supabase SQL Editor to check your database status

-- ============================================
-- 1. CHECK EXISTING DATA
-- ============================================

-- View all projects for the current user
SELECT 
  id, 
  name, 
  status, 
  color, 
  emoji,
  created_at,
  updated_at
FROM projects 
ORDER BY updated_at DESC;

-- Count projects per user
SELECT 
  user_id,
  COUNT(*) as project_count
FROM projects 
GROUP BY user_id;

-- View project details with counts
SELECT 
  p.id,
  p.name,
  p.status,
  COUNT(DISTINCT t.id) as task_count,
  COUNT(DISTINCT n.id) as note_count,
  COUNT(DISTINCT l.id) as layer_count,
  COUNT(DISTINCT ti.id) as timeline_count,
  COUNT(DISTINCT pr.id) as priority_count
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
LEFT JOIN notes n ON n.project_id = p.id
LEFT JOIN layers l ON l.project_id = p.id
LEFT JOIN timeline_items ti ON ti.project_id = p.id
LEFT JOIN priority_items pr ON pr.project_id = p.id
GROUP BY p.id, p.name, p.status
ORDER BY p.updated_at DESC;

-- ============================================
-- 2. CLEANUP (OPTIONAL - UNCOMMENT TO USE)
-- ============================================

-- WARNING: These operations will permanently delete data!
-- Only uncomment and run if you want to clean up test data

-- Delete all projects (and cascade delete all related data)
-- CAUTION: This will delete EVERYTHING for all users
-- DELETE FROM projects;

-- Delete projects for a specific user (replace with actual user_id)
-- DELETE FROM projects WHERE user_id = 'your-user-id-here';

-- Delete specific project by ID (replace with actual project_id)
-- DELETE FROM projects WHERE id = 'project-id-here';

-- ============================================
-- 3. VERIFY DATA INTEGRITY
-- ============================================

-- Check for orphaned records (should return 0 rows for each)
-- These queries help ensure referential integrity

-- Orphaned timeline items (should be 0)
SELECT COUNT(*) as orphaned_timeline_items
FROM timeline_items ti
WHERE NOT EXISTS (SELECT 1 FROM projects p WHERE p.id = ti.project_id);

-- Orphaned tasks (should be 0)
SELECT COUNT(*) as orphaned_tasks
FROM tasks t
WHERE NOT EXISTS (SELECT 1 FROM projects p WHERE p.id = t.project_id);

-- Orphaned notes (should be 0)
SELECT COUNT(*) as orphaned_notes
FROM notes n
WHERE NOT EXISTS (SELECT 1 FROM projects p WHERE p.id = n.project_id);

-- Orphaned layers (should be 0)
SELECT COUNT(*) as orphaned_layers
FROM layers l
WHERE NOT EXISTS (SELECT 1 FROM projects p WHERE p.id = l.project_id);

-- ============================================
-- 4. DATABASE STATISTICS
-- ============================================

-- Overall database statistics
SELECT 
  'projects' as table_name, 
  COUNT(*) as row_count,
  pg_size_pretty(pg_total_relation_size('projects')) as size
FROM projects
UNION ALL
SELECT 
  'tasks', 
  COUNT(*),
  pg_size_pretty(pg_total_relation_size('tasks'))
FROM tasks
UNION ALL
SELECT 
  'notes', 
  COUNT(*),
  pg_size_pretty(pg_total_relation_size('notes'))
FROM notes
UNION ALL
SELECT 
  'timeline_items', 
  COUNT(*),
  pg_size_pretty(pg_total_relation_size('timeline_items'))
FROM timeline_items
UNION ALL
SELECT 
  'layers', 
  COUNT(*),
  pg_size_pretty(pg_total_relation_size('layers'))
FROM layers
UNION ALL
SELECT 
  'priority_items', 
  COUNT(*),
  pg_size_pretty(pg_total_relation_size('priority_items'))
FROM priority_items;
