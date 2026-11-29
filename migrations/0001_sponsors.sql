CREATE TABLE sponsor_poll_state (
  provider TEXT PRIMARY KEY CHECK (provider IN ('afdian', 'patreon')),
  lease TEXT,
  lease_until INTEGER NOT NULL,
  synced_at INTEGER
);

CREATE TABLE sponsor_poll_members (
  provider TEXT NOT NULL CHECK (provider IN ('afdian', 'patreon')),
  source_id TEXT NOT NULL,
  rank INTEGER NOT NULL CHECK (rank BETWEEN 0 AND 4),
  PRIMARY KEY (provider, source_id)
);

CREATE TABLE sponsor_patreon_oauth (
  client_id TEXT NOT NULL,
  campaign_id TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (client_id, campaign_id)
);

CREATE TABLE sponsor_kofi_payments (
  source_id TEXT PRIMARY KEY,
  transaction_id TEXT UNIQUE,
  message_id TEXT UNIQUE,
  rank INTEGER CHECK (rank BETWEEN 0 AND 4),
  CHECK (transaction_id IS NOT NULL OR message_id IS NOT NULL)
);

CREATE TABLE sponsor_people (
  id TEXT PRIMARY KEY,
  public_alias TEXT NOT NULL CHECK (length(trim(public_alias)) BETWEEN 1 AND 100)
);

CREATE TABLE sponsor_links (
  provider TEXT NOT NULL CHECK (provider IN ('afdian', 'kofi', 'patreon')),
  source_id TEXT NOT NULL,
  person_id TEXT NOT NULL REFERENCES sponsor_people(id) ON DELETE CASCADE,
  PRIMARY KEY (provider, source_id)
);

CREATE INDEX sponsor_links_person ON sponsor_links(person_id);
