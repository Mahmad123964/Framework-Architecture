-- Hand-authored for this demo; a real project generates this with `drizzle-kit generate`
-- from the table definitions in src/tables/*.table.ts.

CREATE TABLE tasks (
  id text PRIMARY KEY,
  workspace_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'open',
  assignee_id text,
  deleted_at timestamptz
);

CREATE INDEX tasks_workspace_id_idx ON tasks (workspace_id);

-- Row-level security: a connection sets `app.workspace_id` once per request (see
-- apps/api's requestContext-equivalent in a real backend); every query is implicitly
-- scoped to it, so a bug in a WHERE clause can't leak another tenant's rows.
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tasks_tenant_isolation ON tasks
  USING (workspace_id = current_setting('app.workspace_id', true));
