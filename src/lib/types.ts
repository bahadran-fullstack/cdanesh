// انواع داده مشترک کافه دانش
export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  cover: string;
  date: string;
  dateFa: string;
  readMinutes: number;
  blocks: Block[];
}

export interface Service {
  slug: string;
  title: string;
  seoTitle?: string;
  group: string;
  cover: string;
  excerpt: string;
  blocks: Block[];
}

export interface PortfolioItem {
  slug: string;
  title: string;
  excerpt: string;
  description: string;
  category: string;
  tags: string[];
  cover: string;
  preview: string;
  liveUrl: string;
  status: 'published' | 'conceptual' | 'soon';
  sort: number;
}

export interface FaqItem { q: string; a: string; }

export type Block =
  | { t: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'blockquote' | 'html'; x: string }
  | { t: 'ul' | 'ol'; items: string[] }
  | { t: 'table'; rows: string[][] }
  | { t: 'img'; src: string; alt: string; w?: number; h?: number };

export interface PageDoc {
  title: string;
  meta: string;
  blocks: Block[];
}

export const pfStatusLabel: Record<PortfolioItem['status'], string> = {
  published: 'نسخه زنده منتشر شده',
  conceptual: 'نمونه مفهومی',
  soon: 'در انتظار انتشار',
};

/* ------------------------------------------------------------------ */
/*  برنامه اجرایی محتوا — تقویم contents                             */
/* ------------------------------------------------------------------ */

export type ContentStatus =
  | 'planned'
  | 'in_production'
  | 'draft'
  | 'needs_admin_review'
  | 'approved'
  | 'ready_to_publish'
  | 'published'
  | 'paused';

export type ContentType = 'article' | 'reel' | 'post' | 'story';
export type ContentPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ContentCalendarItem {
  id: number;
  title: string;
  subject: string;
  content_type: ContentType;
  execute_date: string; // ISO date (YYYY-MM-DD)
  priority: ContentPriority;
  status: ContentStatus;
  notes: string;
  checklist: Array<{ id: string; text: string; done: boolean }>;
  content_json: Record<string, unknown>;
  article_id: number | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ContentPlanSettings {
  start_date: string | null;
}

export const CONTENT_STATUS_LABEL: Record<ContentStatus, string> = {
  planned: 'برنامه‌ریزی‌شده',
  in_production: 'در حال تولید',
  draft: 'پیش‌نویس',
  needs_admin_review: 'نیازمند بازبینی مدیر',
  approved: 'تأییدشده',
  ready_to_publish: 'آماده انتشار',
  published: 'منتشرشده',
  paused: 'متوقف',
};

export const CONTENT_STATUS_COLOR: Record<ContentStatus, string> = {
  planned: '#64748b',
  in_production: '#2563eb',
  draft: '#a16207',
  needs_admin_review: '#d97706',
  approved: '#16a34a',
  ready_to_publish: '#0891b2',
  published: '#15803d',
  paused: '#ef4444',
};

export const CONTENT_TYPE_LABEL: Record<ContentType, string> = {
  article: 'مقاله سایت',
  reel: 'ریلز اینستاگرام',
  post: 'پست اینستاگرام',
  story: 'استوری اینستاگرام',
};

export const CONTENT_TYPE_COLOR: Record<ContentType, string> = {
  article: '#1d4ed8',
  reel: '#db2777',
  post: '#7c3aed',
  story: '#f59e0b',
};

export const CONTENT_PRIORITY_LABEL: Record<ContentPriority, string> = {
  low: 'پایین',
  medium: 'متوسط',
  high: 'بالا',
  urgent: 'فوری',
};

export const CONTENT_PRIORITY_COLOR: Record<ContentPriority, string> = {
  low: '#94a3b8',
  medium: '#eab308',
  high: '#f97316',
  urgent: '#ef4444',
};

export const DAYS_OF_WEEK_FA = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
