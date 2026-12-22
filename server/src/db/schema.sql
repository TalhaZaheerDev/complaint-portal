DROP VIEW IF EXISTS v_complaint_stats;
DROP TABLE IF EXISTS comments, status_history, complaints, categories, locations, users CASCADE;
DROP TYPE IF EXISTS user_role, complaint_status, complaint_priority, comment_type;
DROP FUNCTION IF EXISTS set_updated_at();

CREATE TYPE user_role          AS ENUM ('resident', 'staff', 'admin');
CREATE TYPE complaint_status   AS ENUM ('pending', 'assigned', 'in_progress', 'resolved');
CREATE TYPE complaint_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE comment_type       AS ENUM ('comment', 'resolution_note');

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          user_role NOT NULL DEFAULT 'resident',
  phone         VARCHAR(30),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE locations (
  id        SERIAL PRIMARY KEY,
  building  VARCHAR(80) NOT NULL,
  area      VARCHAR(80) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (building, area)
);

CREATE TABLE categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(60) NOT NULL UNIQUE,
  description TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE complaints (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  resident_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assigned_to INT REFERENCES users(id) ON DELETE SET NULL,
  location_id INT NOT NULL REFERENCES locations(id) ON DELETE RESTRICT,
  category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  priority    complaint_priority NOT NULL DEFAULT 'medium',
  status      complaint_status NOT NULL DEFAULT 'pending',
  due_at      TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  CONSTRAINT chk_resolved_has_date CHECK (
    (status = 'resolved' AND resolved_at IS NOT NULL) OR
    (status <> 'resolved' AND resolved_at IS NULL)
  ),
  CONSTRAINT chk_assigned_status CHECK (status = 'pending' OR assigned_to IS NOT NULL)
);

CREATE TABLE status_history (
  id           SERIAL PRIMARY KEY,
  complaint_id INT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  changed_by   INT NOT NULL REFERENCES users(id),
  old_status   complaint_status,
  new_status   complaint_status NOT NULL,
  note         TEXT,
  changed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE comments (
  id           SERIAL PRIMARY KEY,
  complaint_id INT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  user_id      INT NOT NULL REFERENCES users(id),
  body         TEXT NOT NULL CHECK (length(trim(body)) > 0),
  kind         comment_type NOT NULL DEFAULT 'comment',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaints_status   ON complaints(status);
CREATE INDEX idx_complaints_resident ON complaints(resident_id);
CREATE INDEX idx_complaints_assigned ON complaints(assigned_to);
CREATE INDEX idx_complaints_due      ON complaints(due_at) WHERE status <> 'resolved';
CREATE INDEX idx_history_complaint   ON status_history(complaint_id, changed_at);
CREATE INDEX idx_comments_complaint  ON comments(complaint_id, created_at);

CREATE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_complaints_updated
  BEFORE UPDATE ON complaints
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE VIEW v_complaint_stats AS
SELECT
  COUNT(*) FILTER (WHERE status <> 'resolved')                    AS pending_total,
  COUNT(*) FILTER (WHERE status <> 'resolved' AND due_at < NOW()) AS overdue,
  COUNT(*) FILTER (WHERE status = 'resolved')                     AS resolved,
  COUNT(*)                                                        AS total
FROM complaints;