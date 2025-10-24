-- OnMyPlate Database Schema
-- Complete migration with tables, indexes, RLS policies, and cascade deletes

-- ============================================
-- TABLES
-- ============================================

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Idea', 'Building', 'Launched', 'Paused')),
  color TEXT,
  emoji TEXT,
  mission_statement TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Timeline items
CREATE TABLE timeline_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tasks
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  due DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notes
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Priority items (priorities and todos)
CREATE TABLE priority_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('priority', 'todo')),
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Completed priorities
CREATE TABLE completed_priorities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  original_order INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Layers (stack layers)
CREATE TABLE layers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  emoji TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tools (global reference library)
CREATE TABLE tools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  logo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Layer tools (junction table for many-to-many relationship)
CREATE TABLE layer_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  layer_id UUID NOT NULL REFERENCES layers(id) ON DELETE CASCADE,
  tool_id TEXT NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  connected BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(layer_id, tool_id)
);

-- ============================================
-- INDEXES
-- ============================================

-- Projects
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_updated_at ON projects(updated_at DESC);

-- Timeline items
CREATE INDEX idx_timeline_items_project_id ON timeline_items(project_id);
CREATE INDEX idx_timeline_items_date ON timeline_items(date DESC);

-- Tasks
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_done ON tasks(done);

-- Notes
CREATE INDEX idx_notes_project_id ON notes(project_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);

-- Priority items
CREATE INDEX idx_priority_items_project_id ON priority_items(project_id);
CREATE INDEX idx_priority_items_type_order ON priority_items(type, order_index);

-- Completed priorities
CREATE INDEX idx_completed_priorities_project_id ON completed_priorities(project_id);

-- Layers
CREATE INDEX idx_layers_project_id ON layers(project_id);
CREATE INDEX idx_layers_order ON layers(order_index);

-- Layer tools
CREATE INDEX idx_layer_tools_layer_id ON layer_tools(layer_id);
CREATE INDEX idx_layer_tools_tool_id ON layer_tools(tool_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all user data tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE priority_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE completed_priorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE layers ENABLE ROW LEVEL SECURITY;
ALTER TABLE layer_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;

-- Projects policies
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- Timeline items policies
CREATE POLICY "Users can view timeline items for their projects"
  ON timeline_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = timeline_items.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert timeline items for their projects"
  ON timeline_items FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = timeline_items.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can update timeline items for their projects"
  ON timeline_items FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = timeline_items.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete timeline items for their projects"
  ON timeline_items FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = timeline_items.project_id
    AND projects.user_id = auth.uid()
  ));

-- Tasks policies
CREATE POLICY "Users can view tasks for their projects"
  ON tasks FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert tasks for their projects"
  ON tasks FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can update tasks for their projects"
  ON tasks FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete tasks for their projects"
  ON tasks FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = tasks.project_id
    AND projects.user_id = auth.uid()
  ));

-- Notes policies
CREATE POLICY "Users can view notes for their projects"
  ON notes FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = notes.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert notes for their projects"
  ON notes FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = notes.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can update notes for their projects"
  ON notes FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = notes.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete notes for their projects"
  ON notes FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = notes.project_id
    AND projects.user_id = auth.uid()
  ));

-- Priority items policies
CREATE POLICY "Users can view priority items for their projects"
  ON priority_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = priority_items.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert priority items for their projects"
  ON priority_items FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = priority_items.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can update priority items for their projects"
  ON priority_items FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = priority_items.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete priority items for their projects"
  ON priority_items FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = priority_items.project_id
    AND projects.user_id = auth.uid()
  ));

-- Completed priorities policies
CREATE POLICY "Users can view completed priorities for their projects"
  ON completed_priorities FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = completed_priorities.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert completed priorities for their projects"
  ON completed_priorities FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = completed_priorities.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete completed priorities for their projects"
  ON completed_priorities FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = completed_priorities.project_id
    AND projects.user_id = auth.uid()
  ));

-- Layers policies
CREATE POLICY "Users can view layers for their projects"
  ON layers FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = layers.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert layers for their projects"
  ON layers FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = layers.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can update layers for their projects"
  ON layers FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = layers.project_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete layers for their projects"
  ON layers FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = layers.project_id
    AND projects.user_id = auth.uid()
  ));

-- Layer tools policies
CREATE POLICY "Users can view layer tools for their projects"
  ON layer_tools FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM layers
    JOIN projects ON projects.id = layers.project_id
    WHERE layers.id = layer_tools.layer_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert layer tools for their projects"
  ON layer_tools FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM layers
    JOIN projects ON projects.id = layers.project_id
    WHERE layers.id = layer_tools.layer_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can update layer tools for their projects"
  ON layer_tools FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM layers
    JOIN projects ON projects.id = layers.project_id
    WHERE layers.id = layer_tools.layer_id
    AND projects.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete layer tools for their projects"
  ON layer_tools FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM layers
    JOIN projects ON projects.id = layers.project_id
    WHERE layers.id = layer_tools.layer_id
    AND projects.user_id = auth.uid()
  ));

-- Tools policies (globally readable, no writes from client)
CREATE POLICY "Anyone can view tools"
  ON tools FOR SELECT
  USING (true);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE projects IS 'User projects with status tracking';
COMMENT ON TABLE timeline_items IS 'Project timeline/update entries';
COMMENT ON TABLE tasks IS 'Project tasks with completion tracking';
COMMENT ON TABLE notes IS 'Project notes';
COMMENT ON TABLE priority_items IS 'Project priorities and todos with ordering';
COMMENT ON TABLE completed_priorities IS 'Archive of completed priority items';
COMMENT ON TABLE layers IS 'Technology stack layers for projects';
COMMENT ON TABLE tools IS 'Global library of available tools/technologies';
COMMENT ON TABLE layer_tools IS 'Many-to-many relationship between layers and tools';
