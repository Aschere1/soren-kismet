-- Soren Saju & Oracle Lab (saju.sorencraft.com) V2.0 Database Schema
-- Compatible with both Cloudflare D1 and Python 3 sqlite3

CREATE TABLE IF NOT EXISTS tickets (
  ticket_id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('single_brief', 'city_dossier', 'synastry_strategy')),
  payment_provider TEXT DEFAULT 'kofi',
  order_ref TEXT DEFAULT '',
  payment_verified INTEGER NOT NULL DEFAULT 0,
  customer_email TEXT NOT NULL,
  reading_code TEXT NOT NULL,
  raw_birth_json TEXT DEFAULT '{}',
  question TEXT NOT NULL,
  option_a TEXT DEFAULT '',
  option_b TEXT DEFAULT '',
  background_context TEXT NOT NULL,
  past_milestones TEXT DEFAULT '',
  practitioner_notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
    status IN (
      'pending_verification',
      'awaiting_analysis',
      'delivered',
      'followup_pending',
      'closed',
      'refunded'
    )
  ),
  rounds_total INTEGER NOT NULL DEFAULT 1,
  rounds_used INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT,
  delivered_report_md TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tickets_order_ref_unique
  ON tickets(order_ref)
  WHERE order_ref IS NOT NULL AND TRIM(order_ref) != '';

CREATE INDEX IF NOT EXISTS idx_tickets_email
  ON tickets(LOWER(customer_email));

CREATE TABLE IF NOT EXISTS ticket_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id TEXT NOT NULL REFERENCES tickets(ticket_id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (
    sender_role IN (
      'customer_brief',
      'admin_report',
      'customer_followup',
      'customer_addon',
      'admin_reply'
    )
  ),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_ticket_id
  ON ticket_messages(ticket_id, created_at);

-- Zero-PII anonymous daily aggregate funnel table
CREATE TABLE IF NOT EXISTS funnel_daily (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  page TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '',
  hits INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (day, event, page, meta)
);
