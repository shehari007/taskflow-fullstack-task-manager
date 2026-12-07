-- TaskFlow 3.0 ships a new default look, sharper search copy and a renamed
-- repository. An install that never changed one of these values picks up the
-- new one; anything an administrator set is left exactly as it was. Every field
-- is matched against the old shipped default on its own, so customising the
-- colours does not stop the repository links from being corrected, or the
-- other way round. Running this twice is a no-op.

UPDATE "site_settings"
SET "value" = jsonb_set("value", '{primaryColor}', '"#3150c4"'), "updated_at" = now()
WHERE "key" = 'branding' AND lower("value"->>'primaryColor') = '#4f46e5';--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set("value", '{accentColor}', '"#2f7d4f"'), "updated_at" = now()
WHERE "key" = 'branding' AND lower("value"->>'accentColor') = '#10b981';--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set("value", '{borderRadius}', '6'), "updated_at" = now()
WHERE "key" = 'branding' AND "value"->>'borderRadius' = '8';--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set("value", '{tagline}', '"The open-source task manager you host yourself."'), "updated_at" = now()
WHERE "key" = 'branding' AND "value"->>'tagline' = 'A modern, full-stack task manager built for focus.';--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set("value", '{defaultTitle}', '"TaskFlow: Open-Source, Self-Hosted Task Manager"'), "updated_at" = now()
WHERE "key" = 'seo' AND "value"->>'defaultTitle' = 'TaskFlow: Modern Task Management';--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set(
    "value",
    '{defaultDescription}',
    '"Free, open-source task manager you host yourself: priorities, due dates, a Kanban board, file attachments, six export formats and two-factor sign-in."'
  ),
  "updated_at" = now()
WHERE "key" = 'seo'
  AND "value"->>'defaultDescription' = 'Plan, track and finish your work. TaskFlow is an open-source task manager with file attachments, professional exports and a built-in admin console.';--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set(
    "value",
    '{keywords}',
    '["task manager", "self-hosted task manager", "open-source todo app", "kanban board", "productivity", "postgresql"]'
  ),
  "updated_at" = now()
WHERE "key" = 'seo'
  AND "value"->'keywords' = '["task manager", "todo app", "productivity", "open source", "self-hosted"]'::jsonb;--> statement-breakpoint

UPDATE "site_settings"
SET "value" = jsonb_set("value", '{version}', '"3.0.0"'), "updated_at" = now()
WHERE "key" = 'about' AND "value"->>'version' = '2.1.0';--> statement-breakpoint

-- The repository was renamed. GitHub redirects the old address, but a link
-- that relies on a redirect is one rename away from breaking.
UPDATE "site_settings"
SET "value" = replace("value"::text, 'github.com/shehari007/full-stack-todo-web-app', 'github.com/shehari007/taskflow-fullstack-task-manager')::jsonb,
  "updated_at" = now()
WHERE "key" IN ('about', 'footer')
  AND "value"::text LIKE '%github.com/shehari007/full-stack-todo-web-app%';
