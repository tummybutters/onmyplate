-- Add website URL column to projects for embedded preview support
ALTER TABLE projects
ADD COLUMN website_url TEXT;

