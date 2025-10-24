-- Remove the tools table and update layer_tools to be simpler
-- This migration assumes you want to hardcode tools in the app

-- Drop the foreign key constraint from layer_tools to tools
ALTER TABLE layer_tools DROP CONSTRAINT IF EXISTS layer_tools_tool_id_fkey;

-- Drop the tools table (we'll use hardcoded tools instead)
DROP TABLE IF EXISTS tools;

-- Update layer_tools to just store tool_id as text (no foreign key)
-- This allows us to reference hardcoded tools without a database table
ALTER TABLE layer_tools ALTER COLUMN tool_id TYPE TEXT;
