/* ==========================================================================
   کافه‌دانش — 마이گریشن V5: برنامه اجرایی محتوای کافه دانش
   جدول تقویم محتوای اجرایی و تنظیمات تاریخ شروع برنامه ۱۳ هفته‌ای.
   idempotent است؛ هر جدولی که وجود داشته باشد دست‌نخورده می‌ماند.
   ========================================================================== */
import { registerMigration } from './db';

registerMigration(`
-- تقویم اجرایی محتوای کافه دانش (فقط پنل مدیریت — هرگز در صفحات عمومی/sitemap نشان داده نمی‌شود)
CREATE TABLE IF NOT EXISTS content_calendar (
  id            SERIAL PRIMARY KEY,
  title         TEXT NOT NULL,
  subject       TEXT NOT NULL DEFAULT '',
  content_type  TEXT NOT NULL DEFAULT 'article',
  execute_date  DATE NOT NULL,
  priority      TEXT NOT NULL DEFAULT 'medium',
  status        TEXT NOT NULL DEFAULT 'planned',
  notes         TEXT NOT NULL DEFAULT '',
  checklist     JSONB NOT NULL DEFAULT '[]'::jsonb,
  content_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  article_id    INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  created_by    TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS content_calendar_date_idx ON content_calendar (execute_date);
CREATE INDEX IF NOT EXISTS content_calendar_status_idx ON content_calendar (status);
CREATE INDEX IF NOT EXISTS content_calendar_type_idx ON content_calendar (content_type);

-- تنظیمات برنامه محتوایی (تاریخ شروع قابل تنظیم و سایر پیکربندی‌ها)
CREATE TABLE IF NOT EXISTS content_plan_settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
`);
