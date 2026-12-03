-- Initial schema for SN-QueryFlow saved queries in Cloudflare D1
CREATE TABLE IF NOT EXISTS saved_queries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  table_name TEXT NOT NULL,
  script_type TEXT NOT NULL,
  config_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_queries_created_at
  ON saved_queries (created_at DESC);
