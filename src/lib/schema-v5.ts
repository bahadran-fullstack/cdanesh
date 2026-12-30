/* حساب کاربران عادی و اتصال هویت Google؛ مایگریشن افزایشی و امن */
import { registerMigration } from './db';

registerMigration(`
CREATE TABLE IF NOT EXISTS member_accounts (
  id bigserial PRIMARY KEY,
  provider text NOT NULL DEFAULT 'google',
  provider_sub text NOT NULL,
  email text NOT NULL,
  email_verified boolean NOT NULL DEFAULT false,
  display_name text NOT NULL DEFAULT '',
  avatar_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(provider, provider_sub)
);
CREATE INDEX IF NOT EXISTS member_accounts_email_idx ON member_accounts (lower(email));
`);
