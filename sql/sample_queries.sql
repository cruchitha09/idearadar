-- Sample MySQL queries for IdeaRadar

-- 1. Retrieve all project ideas ordered by newest first
SELECT id, project_title, description, category, created_at
FROM ideas
ORDER BY created_at DESC;

-- 2. Find ideas in a specific category
SELECT id, project_title, description, category
FROM ideas
WHERE category = 'Health'
ORDER BY created_at DESC;

-- 3. Search ideas by keyword in title or description
SELECT id, project_title, description, category
FROM ideas
WHERE project_title LIKE '%app%'
   OR description LIKE '%app%'
ORDER BY created_at DESC;

-- 4. Count ideas per category
SELECT category, COUNT(*) AS idea_count
FROM ideas
GROUP BY category
ORDER BY idea_count DESC;

-- 5. Get the most recent idea
SELECT id, project_title, description, category, created_at
FROM ideas
ORDER BY created_at DESC
LIMIT 1;
