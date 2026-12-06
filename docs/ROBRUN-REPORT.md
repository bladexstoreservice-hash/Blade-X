# Robrun Manager — التقرير النهائي / Final Report

تاريخ التنفيذ: 2026-12-06

## 1. ملخص

أُضيف نظام Robrun Manager كوحدة مستقلة داخل Blade X بدون تعديل أي نظام قائم. الوحدة تشمل لوحة تحكم كاملة، لوحة Discord واحدة لكل جلسة، دورة 7 أيام (168 ساعة)، تسجيل مشاركين بقيد فريد في قاعدة البيانات، سجل جلسات، تخصيص كامل للنصوص والإيموجيات والصورة والأزرار، ومعاينة حية.

**لم يتم تغيير**: `.env`، اتصال Turso، الجداول/البيانات الحالية، تسجيل أوامر Slash، أو أي نظام آخر (Media Show / Among Us / Welcome / Movie Night / Support Center ...).

## 2. الملفات الجديدة

| الملف | الأسطر | الغرض |
|---|---|---|
| `src/robrun/types.ts` | 185 | الأنواع، الثوابت، النصوص والإيموجيات الافتراضية، المتغيرات |
| `src/robrun/database.ts` | 510 | طبقة Turso: الجداول idempotent، الإعدادات، الجلسات، المشاركون، الصورة |
| `src/robrun/panel.ts` | 317 | بناء لوحة Components V2، الإيموجي المخصص، الصور، التوقيت، القوالب |
| `src/robrun/manager.ts` | 842 | دورة الحياة، الأقفال، النشر/التحديث، الانضمام، الفحص الدوري، الحالة |
| `src/robrun/interactions.ts` | 73 | زر الانضمام robrun:join وبدء المجدول |
| `src/robrun/dashboard.ts` | 596 | مسارات API المحمية + رفع/عرض الصور + CSV |
| `src/robrun/index.ts` | 14 | نقطة دخول الوحدة initRobrun/registerRobrun |
| `scripts/test-robrun.ts` | 261 | 15 اختبار قاعدة بيانات ومنطق (DB محلية معزولة) |
| `scripts/test-robrun-http.ts` | 312 | 16 اختبار HTTP للمسارات والصلاحيات والصور والتحديث الحي |
| `docs/ROBRUN-MANAGER.md` | 118 | دليل الاستخدام |

## 3. الملفات المعدّلة (تعديلات إضافية فقط)

| الملف | نوع التعديل |
|---|---|
| `src/index.ts` | استيراد الوحدة + `initRobrun()` + `registerRobrun(client)` |
| `src/dashboard.ts` | استيراد وتسجيل `registerRobrunRoutes(app, requireAuth)` قبل SPA fallback |
| `public/index.html` | قسم تنقّل Robrun (4 صفحات) |
| `public/app.js` | صفحات Robrun الأربع + منطق المعاينة + التحديث التلقائي (polling) + إضافة المسارات إلى `pages` |
| `public/styles.css` | أنماط `.rb-*` (preview، أعضاء، صور) |
| `package.json` | سكربتات `test:robrun` و`test:robrun:http` |

## 4. نتائج البناء والاختبارات (مخرجات فعلية)

### npm run build

```text

> blade-x@1.0.0 build
> tsc
```

### npm run test:robrun — 15/15

```text

> blade-x@1.0.0 test:robrun
> tsx scripts/test-robrun.ts

🧪 Robrun Manager — isolated database + panel tests
   DB: C:/Users/Sulim/AppData/Local/Temp/bladex-robrun-test-CJDzWb/robrun-test.db
[Blade X] 🔄 الاتصال بقاعدة بيانات Turso...
[Blade X] ✅ تم الاتصال بقاعدة بيانات Turso بنجاح!
  ✅ idempotent init: running the migration twice is safe
  ✅ default settings are seeded and merge with defaults
  ✅ settings patch persists text, emoji, button and limit changes
  ✅ image bytes round-trip through Turso BLOB and clear cleanly
  ✅ session start stores started_at and expires_at exactly 168h later
  ✅ participants: unique per session, capacity enforced, count from DB
  ✅ participant removal only affects the given session
  ✅ expiry reconciliation flips active sessions to expired from DB state
  ✅ end + history keep full session snapshots
  ✅ database reuses one panel message id per session
  ✅ join messages render variables instead of literal {joined_count}
  ✅ renderTemplate removes unknown/null variables, keeps known ones
  ✅ time maths: 7-day window renders age/remaining as days + hours
  ✅ effective status: time-based expiry does not need a scheduler
  ✅ only Robrun tables are added by the module

✅ 15 Robrun tests passed.
   (temp dir left behind: C:\Users\Sulim\AppData\Local\Temp\bladex-robrun-test-CJDzWb)
```

### npm run test:robrun:http — 16/16

```text

> blade-x@1.0.0 test:robrun:http
> tsx scripts/test-robrun-http.ts

🧪 Robrun Manager — dashboard HTTP tests (fake auth, local DB)
[Blade X] 🔄 الاتصال بقاعدة بيانات Turso...
[Blade X] ✅ تم الاتصال بقاعدة بيانات Turso بنجاح!
  ✅ protected routes reject anonymous requests
  ✅ GET /api/robrun/state returns settings, sessions and variables
  ✅ GET /api/robrun/defaults exposes texts, emojis and variables
  ✅ PUT /api/robrun/settings rejects an over-long emoji value
  ✅ PUT /api/robrun/settings rejects out-of-range limits
  ✅ PUT /api/robrun/settings validates image_url
  ✅ PUT /api/robrun/settings saves valid values and survives reload
  ✅ GET /api/robrun/participants returns enriched rows for the current session
  ✅ POST /api/robrun/participants refuses when no session is active
  ✅ GET history + details + CSV export work
  ✅ panel refresh without a bot client fails safely (no crash)
  ✅ server start without a bot client fails safely
  ✅ image upload: PNG bytes stored, served and cleared
  ✅ simulate-expiry requires confirmation and an active session
  ✅ channel endpoints respond safely without a bot client
  ✅ GET /api/robrun/live drives auto-refresh: joins, counts and time-based expiry

✅ 16 Robrun HTTP tests passed.
   (temp dir left behind: C:\Users\Sulim\AppData\Local\Temp\bladex-robrun-http-eKLGiQ)
```

### npm run test:turso — 5/5 (قراءة فقط)

```text

> blade-x@1.0.0 test:turso
> tsx scripts/test-turso.ts

🔌 Connecting to Turso...
   URL: libsql://bladex-suli-hx.aws-eu-north-1.turso.io
   Token: eyJhbG… (len=348)
✅ [1/5] Connection OK
✅ [2/5] Schema: 39 tables
✅ [3/5] All expected tables exist
✅ [4/5] settings: 270 rows
   Sample:
   • welcome_channel = 1257909845382664212
   • logs_join_channel_id = 1315383641165271050
   • logs_leave_channel_id = 1315383584798015568
   • logs_voice_channel_id = 1315383989753745509
   • logs_message_channel_id = 1276332798361468959
✅ [5/5] Welcome phrases: 0, Self roles: 12, Media channels: 2, Tickets: 12

✅✅ Turso connection test PASSED — Ready to migrate
```

### npm run test:speaking — 9/9

```text

> blade-x@1.0.0 test:speaking
> tsx scripts/test-speaking.ts

🧪 Speaking Manager — pure logic tests
  ✅ valid duration inputs are accepted
  ✅ invalid duration inputs are rejected
  ✅ defaults match the requested values
  ✅ duration is selected by request kind
  ✅ queue is FIFO by request time
  ✅ clock formatting is stable
  ✅ remaining time comes from an absolute timestamp
  ✅ extension adds to the deadline without resetting the turn
  ✅ voice safety never unmutes originally muted or externally overridden members

✅ 9 Speaking Manager logic tests passed.
```

### npm run test:navigation — 6/6

```text

> blade-x@1.0.0 test:navigation
> tsx scripts/test-navigation.ts

🧪 Speaking/Among Us — single-panel navigation tests
  ✅ navigating pushes the previous view instead of replacing it
  ✅ Back returns to the immediately previous view
  ✅ Back from the root stays on the main view
  ✅ reset clears history (used by /amongus, setup finish and End Session)
  ✅ render closures are re-invoked on every panel refresh
  ✅ Start Meeting navigates to the dead-player view (regression)

✅ 6 navigation tests passed.
```

## 5. متغيرات البيئة

لا توجد أي إضافة أو تعديل على متغيرات البيئة. الوحدة تستخدم `GUILD_ID` و`dbClient` والجلسة الحالية الموجودة أصلًا.

## 6. المحتوى الكامل للملفات الجديدة (بدون اختصار)

### `src/robrun/types.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · Shared types, defaults & templates
// ============================================================
// This module is self-contained. It does not modify or depend on
// any other feature's settings, tables or text keys.
// ============================================================

export type RobrunSessionStatus = 'active' | 'expired' | 'ended';

export interface RobrunSettings {
  guild_id: string;
  channel_id: string | null;
  panel_message_id: string | null;
  title: string;
  title_emoji: string;
  description: string;
  image_url: string | null;
  image_mime: string | null;
  has_image: boolean;
  button_label: string;
  button_emoji: string;
  button_style: string;
  button_inactive_label: string;
  button_inactive_emoji: string;
  server_code: string;
  max_participants: number;
  footer_text: string;
  texts: Record<string, string>;
  emojis: Record<string, string>;
  created_at: number;
  updated_at: number;
}

export interface RobrunSession {
  id: number;
  guild_id: string;
  server_code: string;
  status: RobrunSessionStatus;
  started_at: number;
  expires_at: number;
  ended_at: number | null;
  end_reason: string | null;
  panel_channel_id: string | null;
  panel_message_id: string | null;
  created_by: string | null;
  created_at: number;
  participant_count?: number;
}

export interface RobrunParticipant {
  id?: number;
  session_id: number;
  guild_id: string;
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  joined_at: number;
  added_by: string | null;
  registration_source: string;
}

export interface RobrunSettingsPatch {
  channel_id?: string | null;
  panel_message_id?: string | null;
  title?: string;
  title_emoji?: string;
  description?: string;
  image_url?: string | null;
  image_mime?: string | null;
  button_label?: string;
  button_emoji?: string;
  button_style?: string;
  button_inactive_label?: string;
  button_inactive_emoji?: string;
  server_code?: string;
  max_participants?: number;
  footer_text?: string;
  texts?: Record<string, string>;
  emojis?: Record<string, string>;
}

/** Duration of a Robrun session — exactly 7 days / 168 hours. */
export const ROBRUN_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export const ROBRUN_STATUS_LABEL_KEY: Record<string, string> = {
  active: 'status_active',
  expired: 'status_expired',
  ended: 'status_ended',
  unavailable: 'status_unavailable',
};

export const BUTTON_STYLES = ['Primary', 'Secondary', 'Success', 'Danger'] as const;

// ============================================================
// Default customizable texts
// Every value supports {variables}. Unknown variables are removed
// at render time so Discord never shows "undefined"/"{token}".
// ============================================================
export const DEFAULT_TEXTS: Record<string, string> = {
  // Panel body
  code: '**{code_emoji} Server Code:**\n```\n{server_code}\n```',
  members: '**{members_emoji} Members Joined:** {joined_count}',
  age: '**{time_emoji} Server Age:** {server_age}',
  remaining: '**{time_emoji} Remaining:** {remaining_time}',
  status: '**{status_emoji} Server Status:** {server_status}',

  // Status labels
  status_active: 'Active',
  status_expired: 'Expired',
  status_ended: 'Ended Manually',
  status_unavailable: 'No Server Available',

  // State messages
  unavailable: 'لا يوجد سيرفر متاح حاليًا.\nNo Robrun server is available right now.',
  expired: '⛔ انتهت مدة هذه الجلسة (7 أيام).\nThis Robrun session has expired.',
  ended: '⛔ تم إنهاء هذه الجلسة يدويًا.\nThis Robrun session was ended manually.',

  // Join results (Discord ephemeral)
  join_success:
    '✅ تم تسجيلك في Robrun بنجاح.\n**Members Joined:** {joined_count}\n\nYou have joined this Robrun session.',
  join_already: '⚠️ أنت مسجل بالفعل في هذه الجلسة.\nYou are already registered in this session.',
  join_expired: '❌ انتهت مدة هذه الجلسة. لا يمكن التسجيل الآن.\nThis session has expired.',
  join_unavailable: '❌ لا يوجد سيرفر Robrun متاح حاليًا.\nNo Robrun server is available right now.',
  join_full: '❌ اكتمل عدد المشاركين في هذه الجلسة.\nThis session is full.',
  join_error: '❌ تعذّر إكمال التسجيل. حاول مرة أخرى.\nCould not complete registration. Please try again.',

  // Dashboard operation results
  start_success: '✅ تم بدء سيرفر Robrun وبدأ العد من الصفر.',
  end_success: '✅ تم إنهاء سيرفر Robrun مع الاحتفاظ بسجل الجلسة.',
  restart_success: '✅ تم إنشاء دورة جديدة وبدأ العمر من الصفر.',
  add_success: '✅ تمت إضافة العضو إلى الجلسة.',
  add_duplicate: '⚠️ العضو مضاف بالفعل في هذه الجلسة.',
  add_full: '❌ اكتمل العدد الأقصى للمشاركين.',
  remove_success: '✅ تمت إزالة العضو من الجلسة.',
  remove_missing: '⚠️ العضو غير موجود في هذه الجلسة.',

  // Footer
  panel_footer: '-# Blade X · Robrun Manager',

  // Fallbacks
  no_code: '—',
  unknown_member: 'Unknown Member',
};

// ============================================================
// Default customizable emojis
// Supports Unicode, <:name:id> and <a:name:id>. Empty = no emoji.
// ============================================================
export const DEFAULT_EMOJIS: Record<string, string> = {
  title: '🎮',
  status_active: '🟢',
  status_expired: '🔴',
  status_ended: '⚫',
  status_unavailable: '⚪',
  members: '👥',
  time: '⏳',
  code: '🔑',
  join: '🎮',
};

/** Variables shown next to each customizable text in the dashboard. */
export const ROBRUN_VARIABLES: Array<{ key: string; description: string }> = [
  { key: 'server_code', description: 'كود السيرفر الحالي' },
  { key: 'joined_count', description: 'عدد المشاركين في الجلسة' },
  { key: 'server_age', description: 'عمر السيرفر (X Days, Y Hours)' },
  { key: 'remaining_time', description: 'الوقت المتبقي (X Days, Y Hours)' },
  { key: 'started_at', description: 'وقت البداية UTC' },
  { key: 'expires_at', description: 'وقت الانتهاء UTC' },
  { key: 'server_status', description: 'حالة السيرفر (Active/Expired/...)' },
  { key: 'status_emoji', description: 'إيموجي الحالة الحالية' },
  { key: 'members_emoji', description: 'إيموجي عدد المشاركين' },
  { key: 'time_emoji', description: 'إيموجي الوقت' },
  { key: 'code_emoji', description: 'إيموجي الكود' },
  { key: 'title', description: 'عنوان اللوحة' },
  { key: 'guild_name', description: 'اسم السيرفر' },
  { key: 'bot_name', description: 'اسم البوت' },
  { key: 'max_participants', description: 'الحد الأقصى للمشاركين (0 = بلا حد)' },
  { key: 'session_id', description: 'رقم الجلسة' },
  { key: 'age_days', description: 'أيام عمر السيرفر' },
  { key: 'age_hours', description: 'ساعات عمر السيرفر' },
  { key: 'remaining_days', description: 'الأيام المتبقية' },
  { key: 'remaining_hours', description: 'الساعات المتبقية' },
];
```

### `src/robrun/database.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · Turso persistence layer
// ============================================================
// Adds ONLY independent tables prefixed with `robrun_`.
// No existing table is altered or deleted.
// ============================================================
import { dbClient } from '../database.js';
import { config } from '../config.js';
import {
  DEFAULT_EMOJIS,
  DEFAULT_TEXTS,
  ROBRUN_DURATION_MS,
  type RobrunParticipant,
  type RobrunSession,
  type RobrunSessionStatus,
  type RobrunSettings,
  type RobrunSettingsPatch,
} from './types.js';

function nowMs(): number {
  return Date.now();
}

function parseJsonObject(raw: unknown): Record<string, string> {
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function mergeDefaults(current: Record<string, string>, defaults: Record<string, string>): Record<string, string> {
  return { ...defaults, ...current };
}

function mapSession(row: Record<string, unknown>): RobrunSession {
  return {
    id: Number(row.id),
    guild_id: String(row.guild_id ?? ''),
    server_code: String(row.server_code ?? ''),
    status: String(row.status ?? 'active') as RobrunSessionStatus,
    started_at: Number(row.started_at ?? 0),
    expires_at: Number(row.expires_at ?? 0),
    ended_at: row.ended_at != null ? Number(row.ended_at) : null,
    end_reason: row.end_reason != null ? String(row.end_reason) : null,
    panel_channel_id: row.panel_channel_id != null ? String(row.panel_channel_id) : null,
    panel_message_id: row.panel_message_id != null ? String(row.panel_message_id) : null,
    created_by: row.created_by != null ? String(row.created_by) : null,
    created_at: Number(row.created_at ?? 0),
    participant_count: row.participant_count != null ? Number(row.participant_count) : undefined,
  };
}

function mapParticipant(row: Record<string, unknown>): RobrunParticipant {
  return {
    id: row.id != null ? Number(row.id) : undefined,
    session_id: Number(row.session_id ?? 0),
    guild_id: String(row.guild_id ?? ''),
    user_id: String(row.user_id ?? ''),
    username: row.username != null ? String(row.username) : null,
    display_name: row.display_name != null ? String(row.display_name) : null,
    avatar_url: row.avatar_url != null ? String(row.avatar_url) : null,
    joined_at: Number(row.joined_at ?? 0),
    added_by: row.added_by != null ? String(row.added_by) : null,
    registration_source: String(row.registration_source ?? 'join'),
  };
}

function blobToBuffer(value: unknown): Buffer | null {
  if (value == null) return null;
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value instanceof ArrayBuffer) return Buffer.from(new Uint8Array(value));
  if (typeof value === 'string') {
    try { return Buffer.from(value, 'base64'); } catch { return null; }
  }
  return null;
}

// ============================================================
// Schema (idempotent, safe to run on every boot)
// ============================================================
export async function initRobrunDatabase(): Promise<void> {
  await dbClient.executeMultiple(`
    CREATE TABLE IF NOT EXISTS robrun_settings (
      guild_id TEXT PRIMARY KEY,
      channel_id TEXT,
      panel_message_id TEXT,
      title TEXT NOT NULL DEFAULT 'Robrun',
      title_emoji TEXT NOT NULL DEFAULT '🎮',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      image_data BLOB,
      image_mime TEXT,
      button_label TEXT NOT NULL DEFAULT 'Join Server',
      button_emoji TEXT NOT NULL DEFAULT '🎮',
      button_style TEXT NOT NULL DEFAULT 'Primary',
      button_inactive_label TEXT NOT NULL DEFAULT 'Join Server',
      button_inactive_emoji TEXT NOT NULL DEFAULT '🔒',
      server_code TEXT NOT NULL DEFAULT '',
      texts_json TEXT NOT NULL DEFAULT '{}',
      emojis_json TEXT NOT NULL DEFAULT '{}',
      max_participants INTEGER NOT NULL DEFAULT 0,
      footer_text TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS robrun_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      server_code TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      started_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      ended_at INTEGER,
      end_reason TEXT,
      panel_channel_id TEXT,
      panel_message_id TEXT,
      created_by TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS robrun_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      username TEXT,
      display_name TEXT,
      avatar_url TEXT,
      joined_at INTEGER NOT NULL,
      added_by TEXT,
      registration_source TEXT NOT NULL DEFAULT 'join'
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_robrun_participants_unique
      ON robrun_participants(session_id, user_id);
    CREATE INDEX IF NOT EXISTS idx_robrun_sessions_guild
      ON robrun_sessions(guild_id, status, expires_at);
    CREATE INDEX IF NOT EXISTS idx_robrun_participants_session
      ON robrun_participants(session_id, joined_at);
  `);

  const ts = nowMs();
  await dbClient.execute({
    sql: `INSERT OR IGNORE INTO robrun_settings
      (guild_id, title, title_emoji, description, button_label, button_emoji,
       button_style, button_inactive_label, button_inactive_emoji, server_code,
       texts_json, emojis_json, max_participants, footer_text, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      config.guildId,
      'Robrun',
      DEFAULT_EMOJIS.title,
      'انضم إلى سيرفر Robrun عبر الضغط على الزر أدناه.\nJoin our Robrun server using the button below.',
      'Join Server',
      DEFAULT_EMOJIS.join,
      'Primary',
      'Join Server',
      '🔒',
      '',
      JSON.stringify(DEFAULT_TEXTS),
      JSON.stringify(DEFAULT_EMOJIS),
      0,
      DEFAULT_TEXTS.panel_footer,
      ts,
      ts,
    ],
  });
}

// ============================================================
// Settings
// ============================================================
const SETTINGS_COLUMNS = `guild_id, channel_id, panel_message_id, title, title_emoji,
  description, image_url, image_mime, (image_data IS NOT NULL) AS has_image,
  button_label, button_emoji, button_style, button_inactive_label, button_inactive_emoji,
  server_code, texts_json, emojis_json, max_participants, footer_text, created_at, updated_at`;

function mapSettings(row: Record<string, unknown>): RobrunSettings {
  const hasImageRaw = row.has_image;
  const hasImage = hasImageRaw === 1 || hasImageRaw === true || String(hasImageRaw) === '1';
  return {
    guild_id: String(row.guild_id ?? ''),
    channel_id: row.channel_id != null ? String(row.channel_id) : null,
    panel_message_id: row.panel_message_id != null ? String(row.panel_message_id) : null,
    title: String(row.title ?? 'Robrun'),
    title_emoji: String(row.title_emoji ?? ''),
    description: String(row.description ?? ''),
    image_url: row.image_url != null ? String(row.image_url) : null,
    image_mime: row.image_mime != null ? String(row.image_mime) : null,
    has_image: hasImage,
    button_label: String(row.button_label ?? 'Join Server'),
    button_emoji: String(row.button_emoji ?? ''),
    button_style: String(row.button_style ?? 'Primary'),
    button_inactive_label: String(row.button_inactive_label ?? 'Join Server'),
    button_inactive_emoji: String(row.button_inactive_emoji ?? ''),
    server_code: String(row.server_code ?? ''),
    max_participants: Number(row.max_participants ?? 0),
    footer_text: String(row.footer_text ?? ''),
    texts: mergeDefaults(parseJsonObject(row.texts_json), DEFAULT_TEXTS),
    emojis: mergeDefaults(parseJsonObject(row.emojis_json), DEFAULT_EMOJIS),
    created_at: Number(row.created_at ?? 0),
    updated_at: Number(row.updated_at ?? 0),
  };
}

export async function getRobrunSettings(): Promise<RobrunSettings> {
  const res = await dbClient.execute({
    sql: `SELECT ${SETTINGS_COLUMNS} FROM robrun_settings WHERE guild_id = ?`,
    args: [config.guildId],
  });
  if (res.rows.length === 0) {
    await initRobrunDatabase();
    const retry = await dbClient.execute({
      sql: `SELECT ${SETTINGS_COLUMNS} FROM robrun_settings WHERE guild_id = ?`,
      args: [config.guildId],
    });
    return mapSettings((retry.rows[0] ?? {}) as Record<string, unknown>);
  }
  return mapSettings(res.rows[0] as unknown as Record<string, unknown>);
}

export async function saveRobrunSettings(patch: RobrunSettingsPatch): Promise<RobrunSettings> {
  const current = await getRobrunSettings();
  const sets: string[] = [];
  const args: Array<string | number | null> = [];

  const push = (column: string, value: string | number | null): void => {
    sets.push(`${column} = ?`);
    args.push(value);
  };

  if (patch.channel_id !== undefined) push('channel_id', patch.channel_id || null);
  if (patch.panel_message_id !== undefined) push('panel_message_id', patch.panel_message_id || null);
  if (patch.title !== undefined) push('title', patch.title);
  if (patch.title_emoji !== undefined) push('title_emoji', patch.title_emoji);
  if (patch.description !== undefined) push('description', patch.description);
  if (patch.image_url !== undefined) push('image_url', patch.image_url || null);
  if (patch.image_mime !== undefined) push('image_mime', patch.image_mime || null);
  if (patch.button_label !== undefined) push('button_label', patch.button_label);
  if (patch.button_emoji !== undefined) push('button_emoji', patch.button_emoji);
  if (patch.button_style !== undefined) push('button_style', patch.button_style);
  if (patch.button_inactive_label !== undefined) push('button_inactive_label', patch.button_inactive_label);
  if (patch.button_inactive_emoji !== undefined) push('button_inactive_emoji', patch.button_inactive_emoji);
  if (patch.server_code !== undefined) push('server_code', patch.server_code);
  if (patch.max_participants !== undefined) push('max_participants', Math.max(0, Math.trunc(patch.max_participants)));
  if (patch.footer_text !== undefined) push('footer_text', patch.footer_text);

  if (patch.texts !== undefined) {
    const merged = mergeDefaults({ ...current.texts, ...patch.texts }, DEFAULT_TEXTS);
    push('texts_json', JSON.stringify(merged));
  }
  if (patch.emojis !== undefined) {
    const merged = mergeDefaults({ ...current.emojis, ...patch.emojis }, DEFAULT_EMOJIS);
    push('emojis_json', JSON.stringify(merged));
  }

  if (sets.length > 0) {
    push('updated_at', nowMs());
    args.push(config.guildId);
    await dbClient.execute({
      sql: `UPDATE robrun_settings SET ${sets.join(', ')} WHERE guild_id = ?`,
      args,
    });
  }

  return getRobrunSettings();
}

export async function setRobrunImage(data: Buffer | null, mime: string | null): Promise<void> {
  await dbClient.execute({
    sql: `UPDATE robrun_settings SET image_data = ?, image_mime = ?, image_url = NULL, updated_at = ? WHERE guild_id = ?`,
    args: [data, mime, nowMs(), config.guildId],
  });
}

export async function getRobrunImage(): Promise<{ data: Buffer | null; mime: string | null }> {
  const res = await dbClient.execute({
    sql: 'SELECT image_data, image_mime FROM robrun_settings WHERE guild_id = ?',
    args: [config.guildId],
  });
  const row = (res.rows[0] ?? {}) as Record<string, unknown>;
  return { data: blobToBuffer(row.image_data), mime: row.image_mime != null ? String(row.image_mime) : null };
}

export async function setRobrunPanelMessageId(messageId: string | null): Promise<void> {
  await dbClient.execute({
    sql: 'UPDATE robrun_settings SET panel_message_id = ?, updated_at = ? WHERE guild_id = ?',
    args: [messageId, nowMs(), config.guildId],
  });
}

// ============================================================
// Sessions
// ============================================================
export async function createRobrunSession(input: {
  guildId: string;
  serverCode: string;
  startedAt?: number;
  createdBy?: string | null;
  panelChannelId?: string | null;
}): Promise<RobrunSession> {
  const startedAt = input.startedAt ?? nowMs();
  const expiresAt = startedAt + ROBRUN_DURATION_MS;
  const res = await dbClient.execute({
    sql: `INSERT INTO robrun_sessions
      (guild_id, server_code, status, started_at, expires_at, panel_channel_id, created_by, created_at)
      VALUES (?, ?, 'active', ?, ?, ?, ?, ?)`,
    args: [
      input.guildId,
      input.serverCode,
      startedAt,
      expiresAt,
      input.panelChannelId ?? null,
      input.createdBy ?? null,
      startedAt,
    ],
  });
  const id = Number(res.lastInsertRowid);
  const session = await getRobrunSession(id);
  if (!session) throw new Error('[Robrun] failed to read newly created session');
  return session;
}

export async function getRobrunSession(id: number): Promise<RobrunSession | undefined> {
  const res = await dbClient.execute({
    sql: `SELECT s.*, (SELECT COUNT(*) FROM robrun_participants p WHERE p.session_id = s.id) AS participant_count
          FROM robrun_sessions s WHERE s.id = ?`,
    args: [id],
  });
  return res.rows[0] ? mapSession(res.rows[0] as unknown as Record<string, unknown>) : undefined;
}

export async function getActiveRobrunSession(guildId = config.guildId): Promise<RobrunSession | undefined> {
  const res = await dbClient.execute({
    sql: `SELECT s.*, (SELECT COUNT(*) FROM robrun_participants p WHERE p.session_id = s.id) AS participant_count
          FROM robrun_sessions s WHERE s.guild_id = ? AND s.status = 'active'
          ORDER BY s.id DESC LIMIT 1`,
    args: [guildId],
  });
  return res.rows[0] ? mapSession(res.rows[0] as unknown as Record<string, unknown>) : undefined;
}

export async function getLatestRobrunSession(guildId = config.guildId): Promise<RobrunSession | undefined> {
  const res = await dbClient.execute({
    sql: `SELECT s.*, (SELECT COUNT(*) FROM robrun_participants p WHERE p.session_id = s.id) AS participant_count
          FROM robrun_sessions s WHERE s.guild_id = ?
          ORDER BY s.id DESC LIMIT 1`,
    args: [guildId],
  });
  return res.rows[0] ? mapSession(res.rows[0] as unknown as Record<string, unknown>) : undefined;
}

export async function listRobrunSessions(guildId = config.guildId, limit = 100): Promise<RobrunSession[]> {
  const res = await dbClient.execute({
    sql: `SELECT s.*, (SELECT COUNT(*) FROM robrun_participants p WHERE p.session_id = s.id) AS participant_count
          FROM robrun_sessions s WHERE s.guild_id = ?
          ORDER BY s.id DESC LIMIT ?`,
    args: [guildId, Math.max(1, Math.min(500, limit))],
  });
  return res.rows.map((row) => mapSession(row as unknown as Record<string, unknown>));
}

export async function endRobrunSession(
  id: number,
  status: Exclude<RobrunSessionStatus, 'active'>,
  reason: string,
  endedAt?: number,
): Promise<void> {
  await dbClient.execute({
    sql: `UPDATE robrun_sessions
          SET status = ?, ended_at = ?, end_reason = ?
          WHERE id = ? AND status = 'active'`,
    args: [status, endedAt ?? nowMs(), reason, id],
  });
}

/** Marks every active session whose 7-day window elapsed as expired. */
export async function expireDueRobrunSessions(now = nowMs()): Promise<number> {
  const res = await dbClient.execute({
    sql: `UPDATE robrun_sessions
          SET status = 'expired', ended_at = expires_at, end_reason = 'expired'
          WHERE status = 'active' AND expires_at <= ?`,
    args: [now],
  });
  return Number(res.rowsAffected ?? 0);
}

export async function updateRobrunSessionPanel(
  id: number,
  channelId: string,
  messageId: string,
): Promise<void> {
  await dbClient.execute({
    sql: 'UPDATE robrun_sessions SET panel_channel_id = ?, panel_message_id = ? WHERE id = ?',
    args: [channelId, messageId, id],
  });
}

export async function updateRobrunSessionCode(id: number, code: string): Promise<void> {
  await dbClient.execute({
    sql: 'UPDATE robrun_sessions SET server_code = ? WHERE id = ?',
    args: [code, id],
  });
}

/** Admin-only testing helper: force the active session's expiry into the past. */
export async function forceExpireRobrunSession(id: number, expireAt = Date.now() - 1_000): Promise<void> {
  await dbClient.execute({
    sql: `UPDATE robrun_sessions SET expires_at = ? WHERE id = ? AND status = 'active'`,
    args: [expireAt, id],
  });
}

// ============================================================
// Participants
// ============================================================
export async function addRobrunParticipant(input: {
  sessionId: number;
  guildId?: string;
  userId: string;
  username?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  addedBy?: string | null;
  source?: 'join' | 'dashboard';
  maxParticipants?: number;
}): Promise<'added' | 'duplicate' | 'full'> {
  const max = Math.max(0, Math.trunc(input.maxParticipants ?? 0));
  const res = await dbClient.execute({
    sql: `INSERT OR IGNORE INTO robrun_participants
      (session_id, guild_id, user_id, username, display_name, avatar_url, joined_at, added_by, registration_source)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?
      WHERE (? = 0 OR (SELECT COUNT(*) FROM robrun_participants WHERE session_id = ?) < ?)`,
    args: [
      input.sessionId,
      input.guildId ?? config.guildId,
      input.userId,
      input.username ?? null,
      input.displayName ?? null,
      input.avatarUrl ?? null,
      nowMs(),
      input.addedBy ?? null,
      input.source ?? 'join',
      max,
      input.sessionId,
      max,
    ],
  });

  if (Number(res.rowsAffected ?? 0) > 0) return 'added';

  const existing = await getRobrunParticipant(input.sessionId, input.userId);
  return existing ? 'duplicate' : 'full';
}

export async function getRobrunParticipant(
  sessionId: number,
  userId: string,
): Promise<RobrunParticipant | undefined> {
  const res = await dbClient.execute({
    sql: 'SELECT * FROM robrun_participants WHERE session_id = ? AND user_id = ?',
    args: [sessionId, userId],
  });
  return res.rows[0] ? mapParticipant(res.rows[0] as unknown as Record<string, unknown>) : undefined;
}

export async function removeRobrunParticipant(sessionId: number, userId: string): Promise<boolean> {
  const res = await dbClient.execute({
    sql: 'DELETE FROM robrun_participants WHERE session_id = ? AND user_id = ?',
    args: [sessionId, userId],
  });
  return Number(res.rowsAffected ?? 0) > 0;
}

export async function listRobrunParticipants(sessionId: number): Promise<RobrunParticipant[]> {
  const res = await dbClient.execute({
    sql: 'SELECT * FROM robrun_participants WHERE session_id = ? ORDER BY joined_at ASC, id ASC',
    args: [sessionId],
  });
  return res.rows.map((row) => mapParticipant(row as unknown as Record<string, unknown>));
}

export async function countRobrunParticipants(sessionId: number): Promise<number> {
  const res = await dbClient.execute({
    sql: 'SELECT COUNT(*) AS n FROM robrun_participants WHERE session_id = ?',
    args: [sessionId],
  });
  return Number(res.rows[0]?.n ?? 0);
}

/** Exports a complete session snapshot for history/details screens. */
export async function getRobrunSessionDetails(id: number): Promise<{
  session: RobrunSession;
  participants: RobrunParticipant[];
} | null> {
  const session = await getRobrunSession(id);
  if (!session) return null;
  return { session, participants: await listRobrunParticipants(id) };
}
```

### `src/robrun/panel.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · Discord panel renderer
// ============================================================
import {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  MessageFlags,
  SeparatorBuilder,
  TextDisplayBuilder,
  type Client,
} from 'discord.js';
import { config } from '../config.js';
import {
  ROBRUN_DURATION_MS,
  type RobrunSession,
  type RobrunSettings,
} from './types.js';

export interface RobrunPanelView {
  container: ContainerBuilder;
  files: AttachmentBuilder[];
  isActive: boolean;
}

type RobrunEffectiveStatus = 'active' | 'expired' | 'ended' | 'unavailable';

function getGuild(client: Client) {
  return client?.guilds?.cache?.get(config.guildId);
}

/** Resolves a Unicode emoji, raw snowflake or <:name:id> to a real Discord emoji markup. */
export function resolveEmoji(client: Client, raw: string | null | undefined): string {
  const value = (raw ?? '').trim();
  if (!value) return '';
  if (/^<a?:[A-Za-z0-9_~]+:\d{17,20}>$/.test(value)) return value;
  if (/^\d{17,20}$/.test(value)) {
    const guild = getGuild(client);
    const emoji = guild?.emojis.cache.get(value);
    if (!emoji) return '';
    return `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`;
  }
  return value;
}

/** Replaces {variables}; unknown variables and null/undefined become empty strings. */
export function renderTemplate(template: string, vars: Record<string, string | number | null | undefined>): string {
  if (!template) return '';
  const replaced = template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(vars, key)) return '';
    const value = vars[key];
    if (value === undefined || value === null) return '';
    return String(value);
  });
  // Collapse accidental blank lines caused by empty variables.
  return replaced.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function formatAgeAndRemaining(ageMs: number, remainingMs: number): {
  age: string;
  remaining: string;
  ageDays: number;
  ageHours: number;
  remainingDays: number;
  remainingHours: number;
} {
  const safeAge = Math.max(0, ageMs);
  const safeRemaining = Math.max(0, remainingMs);
  const ageDays = Math.floor(safeAge / 86_400_000);
  const ageHours = Math.floor((safeAge % 86_400_000) / 3_600_000);
  const remainingDays = Math.floor(safeRemaining / 86_400_000);
  const remainingHours = Math.floor((safeRemaining % 86_400_000) / 3_600_000);
  return {
    age: `${ageDays} Days, ${ageHours} Hours`,
    remaining: `${remainingDays} Days, ${remainingHours} Hours`,
    ageDays,
    ageHours,
    remainingDays,
    remainingHours,
  };
}

function formatUtc(ms: number): string {
  if (!ms) return '—';
  const iso = new Date(ms).toISOString();
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

export function getEffectiveStatus(
  session: RobrunSession | null | undefined,
  now = Date.now(),
): RobrunEffectiveStatus {
  if (!session) return 'unavailable';
  if (session.status === 'active' && session.expires_at <= now) return 'expired';
  if (session.status === 'expired') return 'expired';
  if (session.status === 'ended') return 'ended';
  return 'active';
}

export function buildSessionVariables(input: {
  client: Client;
  settings: RobrunSettings;
  session: RobrunSession | null;
  joinedCount: number;
  status: RobrunEffectiveStatus;
  now?: number;
}): Record<string, string | number> {
  const now = input.now ?? Date.now();
  const { session, settings, joinedCount, status } = input;
  const startedAt = session?.started_at ?? 0;
  const expiresAt = session?.expires_at ?? 0;
  const endAt = session?.ended_at ?? (status === 'expired' ? expiresAt : now);
  const ageMs = session ? Math.max(0, endAt - startedAt) : 0;
  const remainingMs = session ? Math.max(0, expiresAt - now) : 0;
  const times = formatAgeAndRemaining(ageMs, remainingMs);

  const statusEmoji = resolveEmoji(
    input.client,
    settings.emojis[`status_${status}`] ?? settings.emojis.status_unavailable,
  );
  const membersEmoji = resolveEmoji(input.client, settings.emojis.members);
  const timeEmoji = resolveEmoji(input.client, settings.emojis.time);
  const codeEmoji = resolveEmoji(input.client, settings.emojis.code);
  const guild = getGuild(input.client);

  return {
    server_code: session?.server_code || settings.server_code || '',
    joined_count: joinedCount,
    server_age: times.age,
    remaining_time: times.remaining,
    started_at: formatUtc(startedAt),
    expires_at: formatUtc(expiresAt),
    server_status: renderTemplate(settings.texts[`status_${status}`] ?? '', {}),
    status_emoji: statusEmoji,
    members_emoji: membersEmoji,
    time_emoji: timeEmoji,
    code_emoji: codeEmoji,
    title: settings.title || 'Robrun',
    guild_name: guild?.name ?? '',
    bot_name: config.botName,
    max_participants: settings.max_participants,
    session_id: session?.id ?? 0,
    age_days: times.ageDays,
    age_hours: times.ageHours,
    remaining_days: times.remainingDays,
    remaining_hours: times.remainingHours,
  };
}

function toButtonStyle(raw: string): ButtonStyle {
  switch ((raw || '').toLowerCase()) {
    case 'secondary': return ButtonStyle.Secondary;
    case 'success': return ButtonStyle.Success;
    case 'danger': return ButtonStyle.Danger;
    default: return ButtonStyle.Primary;
  }
}

function imageExtension(mime: string | null): string {
  switch ((mime ?? '').toLowerCase()) {
    case 'image/jpeg': return 'jpg';
    case 'image/webp': return 'webp';
    case 'image/gif': return 'gif';
    default: return 'png';
  }
}

export function buildRobrunPanelPayload(input: {
  client: Client;
  settings: RobrunSettings;
  session: RobrunSession | null;
  joinedCount: number;
  image: { data: Buffer | null; mime: string | null };
  now?: number;
}): RobrunPanelView {
  const { client, settings, session, joinedCount, image } = input;
  const now = input.now ?? Date.now();
  const status = getEffectiveStatus(session, now);
  const vars = buildSessionVariables({ client, settings, session, joinedCount, status, now });
  const isActive = status === 'active';
  const files: AttachmentBuilder[] = [];

  const container = new ContainerBuilder();
  container.setAccentColor(isActive ? 0x57f287 : status === 'unavailable' ? 0x636366 : 0xed4245);

  // 1) Header
  const titleEmoji = resolveEmoji(client, settings.title_emoji || settings.emojis.title);
  const title = (settings.title || 'Robrun').slice(0, 256);
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(titleEmoji ? `## ${titleEmoji} ${title}` : `## ${title}`),
  );

  // 2) Description
  const description = renderTemplate(settings.description, vars);
  if (description) {
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(description.slice(0, 3900)));
  }

  // 3) Image directly below the header/description
  let mediaUrl: string | null = null;
  if (image.data && image.data.length > 0) {
    const ext = imageExtension(image.mime);
    const fileName = `robrun-image.${ext}`;
    files.push(new AttachmentBuilder(image.data, { name: fileName }));
    mediaUrl = `attachment://${fileName}`;
  } else if (settings.image_url && /^https?:\/\//i.test(settings.image_url)) {
    mediaUrl = settings.image_url;
  }

  if (mediaUrl) {
    try {
      container.addMediaGalleryComponents(
        new MediaGalleryBuilder().addItems(
          new MediaGalleryItemBuilder().setURL(mediaUrl).setDescription('Robrun'),
        ),
      );
    } catch (e) {
      console.warn('[Robrun] ⚠️ تعذّر إضافة الصورة للوحة:', e);
    }
  }

  container.addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(1));

  // 4) Details
  const lines: string[] = [];

  if (isActive) {
    const code = (session?.server_code || settings.server_code || '').replace(/```/g, '').trim();
    if (code) {
      const codeText = renderTemplate(settings.texts.code, { ...vars, server_code: code });
      if (codeText) lines.push(codeText);
    }
  }

  if (status !== 'unavailable') {
    const membersLine = renderTemplate(settings.texts.members, vars);
    const ageLine = renderTemplate(settings.texts.age, vars);
    const remainingLine = renderTemplate(settings.texts.remaining, vars);
    const statusLine = renderTemplate(settings.texts.status, vars);
    for (const line of [membersLine, ageLine, remainingLine, statusLine]) {
      if (line) lines.push(line);
    }
  } else {
    const statusLine = renderTemplate(settings.texts.status, vars);
    if (statusLine) lines.push(statusLine);
    const unavailable = renderTemplate(settings.texts.unavailable, vars);
    if (unavailable) lines.push(unavailable);
  }

  if (status === 'expired') {
    const expired = renderTemplate(settings.texts.expired, vars);
    if (expired) lines.push(expired);
  } else if (status === 'ended') {
    const ended = renderTemplate(settings.texts.ended, vars);
    if (ended) lines.push(ended);
  }

  const details = lines.filter(Boolean).join('\n\n').slice(0, 3900);
  if (details) {
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(details));
  }

  container.addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(1));

  // 5) Join button (fixed customId — never user-configurable)
  const label = (isActive ? settings.button_label : settings.button_inactive_label || settings.button_label || 'Join Server').slice(0, 80);
  const emojiRaw = isActive ? (settings.button_emoji || settings.emojis.join) : (settings.button_inactive_emoji || '');
  const emoji = resolveEmoji(client, emojiRaw);
  const button = new ButtonBuilder()
    .setCustomId('robrun:join')
    .setLabel(label || 'Join Server')
    .setStyle(isActive ? toButtonStyle(settings.button_style) : ButtonStyle.Secondary)
    .setDisabled(!isActive);
  if (emoji) {
    try { button.setEmoji(emoji); } catch { /* ignore invalid emoji */ }
  }
  container.addActionRowComponents(new ActionRowBuilder<ButtonBuilder>().addComponents(button));

  // 6) Footer
  const footer = renderTemplate(settings.footer_text || settings.texts.panel_footer || '', vars);
  if (footer) {
    container.addSeparatorComponents(new SeparatorBuilder().setDivider(false).setSpacing(1));
    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(footer.startsWith('-#') ? footer.slice(0, 4000) : `-# ${footer}`.slice(0, 4000)),
    );
  }

  return { container, files, isActive };
}

export function buildRobrunPayload(view: RobrunPanelView): Record<string, unknown> {
  return {
    components: [view.container],
    flags: MessageFlags.IsComponentsV2,
    files: view.files,
    allowedMentions: { parse: [] as string[] },
  };
}

/** Formats a session duration for history screens. */
export function formatSessionDuration(session: RobrunSession): string {
  const end = session.ended_at ?? (session.status === 'active' ? Date.now() : session.expires_at);
  const ms = Math.max(0, end - session.started_at);
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export { ROBRUN_DURATION_MS };
```

### `src/robrun/manager.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · Lifecycle & orchestration
// ============================================================
// Source of truth is always Turso (started_at / expires_at / status).
// In-memory timers only trigger refreshes — they never own the state.
// ============================================================
import type { Client, Guild, GuildMember, TextChannel } from 'discord.js';
import { config } from '../config.js';
import {
  addRobrunParticipant,
  countRobrunParticipants,
  createRobrunSession,
  endRobrunSession,
  expireDueRobrunSessions,
  getActiveRobrunSession,
  getLatestRobrunSession,
  getRobrunImage,
  getRobrunSession,
  getRobrunSettings,
  listRobrunParticipants,
  listRobrunSessions,
  removeRobrunParticipant,
  saveRobrunSettings,
  updateRobrunSessionCode,
  updateRobrunSessionPanel,
} from './database.js';
import {
  buildRobrunPanelPayload,
  buildRobrunPayload,
  buildSessionVariables,
  formatAgeAndRemaining,
  formatSessionDuration,
  getEffectiveStatus,
  renderTemplate,
  type RobrunPanelView,
} from './panel.js';
import {
  ROBRUN_DURATION_MS,
  type RobrunSession,
  type RobrunSettings,
  type RobrunSessionStatus,
} from './types.js';

type EffectiveStatus = 'active' | 'expired' | 'ended' | 'unavailable';

export interface RobrunOperationResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

export interface RobrunChannelValidation {
  ok: boolean;
  error?: string;
  missing?: string[];
  channelId?: string;
  channelName?: string;
}

export interface RobrunStateSnapshot {
  now: number;
  status: EffectiveStatus;
  activeSession: RobrunSession | null;
  latestSession: RobrunSession | null;
  currentSession: RobrunSession | null;
  joinedCount: number;
  age: string;
  remaining: string;
  ageMs: number;
  remainingMs: number;
  startedAt: number | null;
  expiresAt: number | null;
  endedAt: number | null;
  panelUrl: string | null;
  settings: RobrunSettings;
}

// ============================================================
// Serialize all panel writes to prevent duplicate messages
// when several participants click Join at the same moment.
// ============================================================
let panelQueue: Promise<unknown> = Promise.resolve();
function withPanelLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = panelQueue.then(fn, fn);
  panelQueue = run.then(() => undefined, () => undefined);
  return run;
}

export function getGuild(client: Client): Guild | undefined {
  return client?.guilds?.cache?.get(config.guildId);
}

export function validateRobrunChannel(client: Client, channelId: string | null): RobrunChannelValidation {
  if (!channelId || !/^\d{17,20}$/.test(channelId)) {
    return { ok: false, error: 'اختر قناة Discord صالحة أولًا. / Choose a valid Discord channel first.' };
  }
  const guild = getGuild(client);
  if (!guild) return { ok: false, error: 'السيرفر غير متاح — البوت غير جاهز.' };

  const channel = guild.channels.cache.get(channelId) as TextChannel | undefined;
  if (!channel) return { ok: false, error: 'القناة غير موجودة أو لا يراها البوت.' };
  if (typeof channel.isTextBased === 'function' && !channel.isTextBased()) {
    return { ok: false, error: 'القناة المحددة ليست قناة نصية.' };
  }
  if (typeof channel.isDMBased === 'function' && channel.isDMBased()) {
    return { ok: false, error: 'لا يمكن استخدام قناة خاصة (DM).' };
  }

  const me = guild.members.me;
  const perms = me && typeof channel.permissionsFor === 'function' ? channel.permissionsFor(me) : null;
  const missing: string[] = [];
  if (!perms?.has('ViewChannel')) missing.push('ViewChannel');
  if (!perms?.has('SendMessages')) missing.push('SendMessages');
  if (!perms?.has('ReadMessageHistory')) missing.push('ReadMessageHistory');
  if (missing.length > 0) {
    return {
      ok: false,
      error: `البوت يفتقد صلاحيات في القناة: ${missing.join(', ')}`,
      missing,
      channelId,
      channelName: channel.name,
    };
  }
  return { ok: true, channelId, channelName: channel.name };
}

async function fetchTextChannel(client: Client, channelId: string): Promise<TextChannel | null> {
  const guild = getGuild(client);
  const channel = guild?.channels.cache.get(channelId);
  if (!channel || !channel.isTextBased() || channel.isDMBased()) return null;
  return channel as TextChannel;
}

// ============================================================
// Panel publish / update
// ============================================================
let lastPanelSignature: string | null = null;

/** Content-only signature: skips redundant edits when nothing visible changed. */
function panelContentSignature(
  settings: RobrunSettings,
  session: RobrunSession,
  joinedCount: number,
  now = Date.now(),
): string {
  // Age/remaining are displayed in days + hours, so refresh when the
  // rendered hour changes even if no other field changed.
  const endAt = session.ended_at ?? (session.status === 'active' ? Math.min(now, session.expires_at) : session.expires_at);
  const ageHours = Math.floor(Math.max(0, endAt - session.started_at) / 3_600_000);
  const remainingHours = Math.floor(Math.max(0, session.expires_at - now) / 3_600_000);
  return JSON.stringify({
    s: session.id,
    st: session.status,
    a: session.started_at,
    e: session.expires_at,
    c: session.server_code,
    n: joinedCount,
    ah: ageHours,
    rh: remainingHours,
    t: settings.title,
    te: settings.title_emoji,
    d: settings.description,
    f: settings.footer_text,
    b: [
      settings.button_label,
      settings.button_emoji,
      settings.button_style,
      settings.button_inactive_label,
      settings.button_inactive_emoji,
    ],
    m: settings.max_participants,
    i: [settings.has_image, settings.image_url],
    tx: settings.texts,
    em: settings.emojis,
  });
}

async function publishPanelInner(
  client: Client,
  session: RobrunSession,
  opts: {
    targetChannelId?: string | null;
    forceNew?: boolean;
    previousChannelId?: string | null;
    previousMessageId?: string | null;
  } = {},
): Promise<{ ok: boolean; error?: string; messageId?: string; channelId?: string; created?: boolean }> {
  const settings = await getRobrunSettings();
  const targetChannelId = opts.targetChannelId || session.panel_channel_id || settings.channel_id;
  const validation = validateRobrunChannel(client, targetChannelId ?? null);
  if (!validation.ok || !validation.channelId) return { ok: false, error: validation.error };

  const channel = await fetchTextChannel(client, validation.channelId);
  if (!channel) return { ok: false, error: 'تعذّر الوصول إلى القناة النصية.' };

  const [joinedCount, image] = await Promise.all([
    countRobrunParticipants(session.id),
    getRobrunImage(),
  ]);

  const freshSession = (await getRobrunSession(session.id)) ?? session;

  const view: RobrunPanelView = buildRobrunPanelPayload({
    client,
    settings,
    session: freshSession,
    joinedCount,
    image,
  });
  const payload = buildRobrunPayload(view);

  const sameChannel = validation.channelId === session.panel_channel_id;
  const candidateIds = [
    session.panel_message_id,
    settings.panel_message_id,
  ].filter((v, i, arr): v is string => !!v && arr.indexOf(v) === i);

  let existingMessage = null;
  if (!opts.forceNew) {
    for (const id of candidateIds) {
      const msg = await channel.messages.fetch(id).catch(() => null);
      if (msg) { existingMessage = msg; break; }
    }
  }

  let messageId: string;
  let created = false;
  try {
    if (existingMessage) {
      await existingMessage.edit({
        ...(payload as any),
        attachments: [],
      });
      messageId = existingMessage.id;
    } else {
      const sent = await channel.send(payload as any);
      messageId = sent.id;
      created = true;
    }
  } catch (e: any) {
    console.error('[Robrun] ❌ panel publish failed:', e);
    return { ok: false, error: e?.message ?? 'failed to publish panel' };
  }

  await updateRobrunSessionPanel(session.id, validation.channelId, messageId);
  await saveRobrunSettings({ panel_message_id: messageId, channel_id: validation.channelId });
  lastPanelSignature = panelContentSignature(settings, freshSession, joinedCount);

  // Channel move: remove only the previously-known Robrun panel message.
  if (
    opts.previousMessageId &&
    opts.previousMessageId !== messageId &&
    opts.previousChannelId &&
    opts.previousChannelId !== validation.channelId
  ) {
    try {
      const oldChannel = await fetchTextChannel(client, opts.previousChannelId);
      const oldMsg = await oldChannel?.messages.fetch(opts.previousMessageId).catch(() => null);
      if (oldMsg) await oldMsg.delete().catch(() => {});
    } catch {
      /* never delete anything else */
    }
  }

  return { ok: true, messageId, channelId: validation.channelId, created };
}

export async function publishRobrunPanel(
  client: Client,
  session: RobrunSession,
  opts: Parameters<typeof publishPanelInner>[2] = {},
): Promise<{ ok: boolean; error?: string; messageId?: string; channelId?: string; created?: boolean }> {
  return withPanelLock(() => publishPanelInner(client, session, opts));
}

export async function refreshRobrunPanel(client: Client): Promise<RobrunOperationResult<{
  messageId?: string;
  channelId?: string;
  status?: string;
}>> {
  await expireDueRobrunSessions();
  const latest = await getLatestRobrunSession();
  if (!latest) return { ok: false, error: 'لا توجد جلسة Robrun لنشر لوحتها. ابدأ سيرفرًا أولًا.' };
  const res = await publishRobrunPanel(client, latest);
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, data: { messageId: res.messageId, channelId: res.channelId, status: latest.status } };
}

export async function moveRobrunPanel(
  client: Client,
  channelId: string,
): Promise<RobrunOperationResult<{ messageId?: string; channelId: string; created?: boolean }>> {
  const validation = validateRobrunChannel(client, channelId);
  if (!validation.ok) return { ok: false, error: validation.error };

  const settings = await getRobrunSettings();
  const previousChannelId = settings.channel_id;
  const previousMessageId = settings.panel_message_id;
  const latest = await getLatestRobrunSession();

  if (!latest) {
    await saveRobrunSettings({ channel_id: channelId, panel_message_id: null });
    return { ok: true, data: { channelId } };
  }

  const res = await publishRobrunPanel(client, latest, {
    targetChannelId: channelId,
    forceNew: previousChannelId !== channelId,
    previousChannelId,
    previousMessageId,
  });
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, data: { messageId: res.messageId, channelId, created: res.created } };
}

// ============================================================
// Lifecycle
// ============================================================
// Serializes start/end/restart so two admins clicking at once can never
// create two active sessions (or two panels) for the same guild.
let lifecycleQueue: Promise<unknown> = Promise.resolve();
function withLifecycleLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = lifecycleQueue.then(fn, fn);
  lifecycleQueue = run.then(() => undefined, () => undefined);
  return run;
}

export async function startRobrunServer(
  client: Client,
  actor: string | null,
): Promise<RobrunOperationResult<{ session: RobrunSession; messageId?: string }>> {
  return withLifecycleLock(() => startRobrunServerInner(client, actor));
}

async function startRobrunServerInner(
  client: Client,
  actor: string | null,
): Promise<RobrunOperationResult<{ session: RobrunSession; messageId?: string }>> {
  await expireDueRobrunSessions();
  const existing = await getActiveRobrunSession();
  if (existing) {
    return { ok: false, error: 'يوجد سيرفر Robrun نشط بالفعل. استخدم Restart أو End أولًا.' };
  }

  const settings = await getRobrunSettings();
  const channelId = settings.channel_id;
  const check = validateRobrunChannel(client, channelId);
  if (!check.ok) return { ok: false, error: check.error };

  const session = await createRobrunSession({
    guildId: config.guildId,
    serverCode: settings.server_code,
    createdBy: actor,
    panelChannelId: channelId,
  });

  const res = await publishRobrunPanel(client, session, { targetChannelId: channelId, forceNew: true });
  if (!res.ok) {
    await endRobrunSession(session.id, 'ended', 'publish_failed');
    return { ok: false, error: `تم إنشاء الجلسة لكن فشل نشر اللوحة: ${res.error}` };
  }

  scheduleExpiryCheck(client, session);
  return { ok: true, data: { session: (await getRobrunSession(session.id)) ?? session, messageId: res.messageId } };
}

export async function endRobrunServer(
  client: Client,
  reason: 'manual' | 'restarted' = 'manual',
  actor: string | null = null,
): Promise<RobrunOperationResult<{ session: RobrunSession }>> {
  return withLifecycleLock(() => endRobrunServerInner(client, reason, actor));
}

async function endRobrunServerInner(
  client: Client,
  reason: 'manual' | 'restarted' = 'manual',
  actor: string | null = null,
): Promise<RobrunOperationResult<{ session: RobrunSession }>> {
  await expireDueRobrunSessions();
  const active = await getActiveRobrunSession();
  if (!active) return { ok: false, error: 'لا يوجد سيرفر نشط لإنهائه.' };

  await endRobrunSession(active.id, 'ended', reason === 'restarted' ? 'restarted' : `manual:${actor ?? 'dashboard'}`);
  const ended = (await getRobrunSession(active.id)) ?? active;

  const refresh = await publishRobrunPanel(client, ended);
  if (!refresh.ok) {
    console.warn('[Robrun] ⚠️ end succeeded but panel refresh failed:', refresh.error);
  }
  scheduleExpiryCheck(client, ended);
  return { ok: true, data: { session: ended } };
}

export async function restartRobrunServer(
  client: Client,
  actor: string | null,
): Promise<RobrunOperationResult<{ session: RobrunSession; messageId?: string }>> {
  return withLifecycleLock(() => restartRobrunServerInner(client, actor));
}

async function restartRobrunServerInner(
  client: Client,
  actor: string | null,
): Promise<RobrunOperationResult<{ session: RobrunSession; messageId?: string }>> {
  await expireDueRobrunSessions();
  const active = await getActiveRobrunSession();
  if (active) {
    await endRobrunSession(active.id, 'ended', 'restarted');
    const ended = await getRobrunSession(active.id);
    if (ended) await publishRobrunPanel(client, ended).catch(() => undefined);
  }

  const settings = await getRobrunSettings();
  const check = validateRobrunChannel(client, settings.channel_id);
  if (!check.ok) return { ok: false, error: check.error };

  const session = await createRobrunSession({
    guildId: config.guildId,
    serverCode: settings.server_code,
    createdBy: actor,
    panelChannelId: settings.channel_id,
  });

  const res = await publishRobrunPanel(client, session, { targetChannelId: settings.channel_id, forceNew: true });
  if (!res.ok) {
    await endRobrunSession(session.id, 'ended', 'publish_failed');
    return { ok: false, error: `تم إنشاء الجلسة لكن فشل نشر اللوحة: ${res.error}` };
  }
  scheduleExpiryCheck(client, session);
  return { ok: true, data: { session: (await getRobrunSession(session.id)) ?? session, messageId: res.messageId } };
}

export async function setRobrunServerCode(
  client: Client,
  code: string,
): Promise<RobrunOperationResult<{ panelUpdated: boolean; panelError?: string }>> {
  const clean = (code ?? '').slice(0, 100);
  await saveRobrunSettings({ server_code: clean });
  const latest = await getLatestRobrunSession();
  if (latest && latest.status === 'active') {
    await updateRobrunSessionCode(latest.id, clean);
  }
  let panelUpdated = false;
  let panelError: string | undefined;
  if (latest) {
    const res = await publishRobrunPanel(client, latest);
    panelUpdated = res.ok;
    if (!res.ok) panelError = res.error;
  }
  return { ok: true, data: { panelUpdated, panelError } };
}

// ============================================================
// Join flow (Discord button)
// ============================================================
export type JoinOutcome = 'added' | 'duplicate' | 'full' | 'expired' | 'ended' | 'unavailable' | 'stale' | 'error';

export interface JoinResult {
  outcome: JoinOutcome;
  joinedCount: number;
  sessionId?: number;
  message: string;
}

/**
 * Renders a join-result text with the same variables used by the panel.
 * Without this, `{joined_count}` would be shown literally to the member.
 */
function renderJoinMessage(
  client: Client,
  settings: RobrunSettings,
  session: RobrunSession | null,
  joinedCount: number,
  status: 'active' | 'expired' | 'ended' | 'unavailable',
  key: string,
): string {
  const template = settings.texts[key] ?? '';
  if (!template) return '';
  const vars = buildSessionVariables({ client, settings, session, joinedCount, status });
  return renderTemplate(template, vars);
}

export async function joinRobrunSession(
  client: Client,
  input: {
    userId: string;
    username?: string | null;
    displayName?: string | null;
    avatarUrl?: string | null;
    messageId?: string | null;
    isBot?: boolean;
  },
): Promise<JoinResult> {
  if (input.isBot) {
    return { outcome: 'error', joinedCount: 0, message: 'البوتات لا يمكنها التسجيل.' };
  }

  await expireDueRobrunSessions();
  const settings = await getRobrunSettings();
  const active = await getActiveRobrunSession();
  if (!active) {
    const latest = await getLatestRobrunSession();
    const outcome: JoinOutcome = latest ? (latest.status === 'expired' ? 'expired' : 'ended') : 'unavailable';
    const status = outcome === 'unavailable' ? 'unavailable' : outcome === 'ended' ? 'ended' : 'expired';
    return {
      outcome,
      joinedCount: latest?.participant_count ?? 0,
      message: renderJoinMessage(
        client,
        settings,
        latest ?? null,
        latest?.participant_count ?? 0,
        status,
        outcome === 'unavailable' ? 'join_unavailable' : 'join_expired',
      ),
    };
  }

  if (active.expires_at <= Date.now()) {
    await endRobrunSession(active.id, 'expired', 'expired', active.expires_at);
    const ended = (await getRobrunSession(active.id)) ?? active;
    await publishRobrunPanel(client, ended).catch(() => undefined);
    const joinedCount = await countRobrunParticipants(active.id);
    return {
      outcome: 'expired',
      joinedCount,
      sessionId: active.id,
      message: renderJoinMessage(client, settings, ended, joinedCount, 'expired', 'join_expired'),
    };
  }

  // Reject buttons that belong to an older panel/session.
  if (active.panel_message_id && input.messageId && input.messageId !== active.panel_message_id) {
    const joinedCount = await countRobrunParticipants(active.id);
    return {
      outcome: 'stale',
      joinedCount,
      sessionId: active.id,
      message: renderJoinMessage(client, settings, active, joinedCount, 'active', 'join_unavailable'),
    };
  }

  const result = await addRobrunParticipant({
    sessionId: active.id,
    userId: input.userId,
    username: input.username ?? null,
    displayName: input.displayName ?? null,
    avatarUrl: input.avatarUrl ?? null,
    addedBy: null,
    source: 'join',
    maxParticipants: settings.max_participants,
  });

  const joinedCount = await countRobrunParticipants(active.id);
  if (result === 'added') {
    await publishRobrunPanel(client, active).catch((e) => console.error('[Robrun] panel refresh after join:', e));
    return {
      outcome: 'added',
      joinedCount,
      sessionId: active.id,
      message: renderJoinMessage(client, settings, active, joinedCount, 'active', 'join_success'),
    };
  }
  if (result === 'duplicate') {
    return {
      outcome: 'duplicate',
      joinedCount,
      sessionId: active.id,
      message: renderJoinMessage(client, settings, active, joinedCount, 'active', 'join_already'),
    };
  }
  return {
    outcome: 'full',
    joinedCount,
    sessionId: active.id,
    message: renderJoinMessage(client, settings, active, joinedCount, 'active', 'join_full'),
  };
}

// ============================================================
// Dashboard participant management (same storage/logic as Join)
// ============================================================
export async function addParticipantFromDashboard(
  client: Client,
  userId: string,
  actor: string | null,
): Promise<RobrunOperationResult<{ joinedCount: number }>> {
  if (!/^\d{17,20}$/.test(userId)) return { ok: false, error: 'User ID غير صالح.' };
  await expireDueRobrunSessions();
  const active = await getActiveRobrunSession();
  if (!active) return { ok: false, error: 'لا يوجد سيرفر نشط. ابدأ سيرفرًا أولًا.' };
  if (active.expires_at <= Date.now()) return { ok: false, error: 'انتهت مدة الجلسة.' };

  const settings = await getRobrunSettings();
  let member: GuildMember | null = null;
  try {
    const guild = getGuild(client);
    member = guild ? await guild.members.fetch(userId).catch(() => null) : null;
  } catch { member = null; }

  const result = await addRobrunParticipant({
    sessionId: active.id,
    userId,
    username: member?.user.username ?? null,
    displayName: member?.displayName ?? null,
    avatarUrl: member?.user.displayAvatarURL({ size: 128, extension: 'png' }) ?? null,
    addedBy: actor ?? 'dashboard',
    source: 'dashboard',
    maxParticipants: settings.max_participants,
  });

  const joinedCount = await countRobrunParticipants(active.id);
  if (result === 'added') {
    await publishRobrunPanel(client, active).catch(() => undefined);
    return { ok: true, data: { joinedCount } };
  }
  if (result === 'duplicate') return { ok: false, error: settings.texts.add_duplicate || 'العضو مضاف بالفعل.' };
  return { ok: false, error: settings.texts.add_full || 'اكتمل العدد.' };
}

export async function removeParticipantFromDashboard(
  client: Client,
  userId: string,
): Promise<RobrunOperationResult<{ joinedCount: number }>> {
  const latest = await getLatestRobrunSession();
  if (!latest) return { ok: false, error: 'لا توجد جلسة.' };
  const removed = await removeRobrunParticipant(latest.id, userId);
  if (!removed) return { ok: false, error: 'العضو غير موجود في الجلسة.' };
  const joinedCount = await countRobrunParticipants(latest.id);
  if (latest.status === 'active') {
    await publishRobrunPanel(client, latest).catch(() => undefined);
  }
  return { ok: true, data: { joinedCount } };
}

// ============================================================
// State for Dashboard
// ============================================================
export async function getRobrunState(): Promise<RobrunStateSnapshot> {
  await expireDueRobrunSessions();
  const now = Date.now();
  const settings = await getRobrunSettings();
  const active = (await getActiveRobrunSession()) ?? null;
  const latest = (await getLatestRobrunSession()) ?? null;
  const current = active ?? latest;
  const status = getEffectiveStatus(current, now);
  const joinedCount = current ? await countRobrunParticipants(current.id) : 0;

  const startedAt = current?.started_at ?? null;
  const expiresAt = current?.expires_at ?? null;
  const endedAt = current?.ended_at ?? (status === 'expired' ? expiresAt : null);
  const ageMs = startedAt ? Math.max(0, (endedAt ?? now) - startedAt) : 0;
  const remainingMs = expiresAt ? Math.max(0, expiresAt - now) : 0;

  const vars = buildSessionVariables({
    client: (globalThis as any).__bladeClient as Client,
    settings,
    session: current,
    joinedCount,
    status,
  });

  const panelUrl = current?.panel_channel_id && current?.panel_message_id
    ? `https://discord.com/channels/${config.guildId}/${current.panel_channel_id}/${current.panel_message_id}`
    : null;

  return {
    now,
    status,
    activeSession: active,
    latestSession: latest,
    currentSession: current,
    joinedCount,
    age: String(vars.server_age ?? ''),
    remaining: String(vars.remaining_time ?? ''),
    ageMs,
    remainingMs,
    startedAt,
    expiresAt,
    endedAt,
    panelUrl,
    settings,
  };
}

export interface RobrunLiveState {
  now: number;
  status: EffectiveStatus;
  session: RobrunSession | null;
  joinedCount: number;
  age: string;
  remaining: string;
  ageMs: number;
  remainingMs: number;
  statusText: string;
  serverCode: string;
  channelId: string | null;
  panelUrl: string | null;
  maxParticipants: number;
}

/**
 * Lightweight snapshot for automatic dashboard polling.
 * Read-only (no expiry writes): the effective status is derived from
 * `expires_at`, so a session shows Expired the moment the window ends.
 */
export async function getRobrunLiveState(): Promise<RobrunLiveState> {
  const now = Date.now();
  const [settings, active] = await Promise.all([getRobrunSettings(), getActiveRobrunSession()]);
  const session = active ?? (await getLatestRobrunSession()) ?? null;
  const status = getEffectiveStatus(session, now);
  const joinedCount = session ? await countRobrunParticipants(session.id) : 0;

  const endAt = session?.ended_at ?? (status === 'active' ? now : session?.expires_at ?? now);
  const ageMs = session ? Math.max(0, endAt - session.started_at) : 0;
  const remainingMs = session ? Math.max(0, session.expires_at - now) : 0;
  const times = formatAgeAndRemaining(ageMs, remainingMs);

  const panelUrl = session?.panel_channel_id && session?.panel_message_id
    ? `https://discord.com/channels/${config.guildId}/${session.panel_channel_id}/${session.panel_message_id}`
    : null;

  return {
    now,
    status,
    session,
    joinedCount,
    age: times.age,
    remaining: times.remaining,
    ageMs,
    remainingMs,
    statusText: renderTemplate(settings.texts[`status_${status}`] ?? '', {}),
    serverCode: session?.server_code || settings.server_code || '',
    channelId: settings.channel_id,
    panelUrl,
    maxParticipants: settings.max_participants,
  };
}

export async function getFullRobrunState(): Promise<{
  state: RobrunStateSnapshot;
  sessions: Array<RobrunSession & { duration: string }>;
  currentParticipants: Awaited<ReturnType<typeof listRobrunParticipants>>;
}> {
  const state = await getRobrunState();
  const sessions = await listRobrunSessions(config.guildId, 100);
  const currentParticipants = state.currentSession
    ? await listRobrunParticipants(state.currentSession.id)
    : [];
  return {
    state,
    sessions: sessions.map((s) => ({ ...s, duration: formatSessionDuration(s) })),
    currentParticipants,
  };
}

// ============================================================
// Scheduler — DB is the source of truth, timer only refreshes UI
// ============================================================
let scheduler: NodeJS.Timeout | null = null;
let schedulerRunning = false;
let expiryTimer: NodeJS.Timeout | null = null;

/**
 * Wakes up exactly when the active session's 7-day window ends, so the
 * Discord panel switches to Expired without waiting for the 5-minute sweep.
 */
function scheduleExpiryCheck(client: Client, session: RobrunSession | null): void {
  if (expiryTimer) { clearTimeout(expiryTimer); expiryTimer = null; }
  if (!session || session.status !== 'active') return;
  const delay = Math.min(
    Math.max(session.expires_at - Date.now() + 1_500, 1_500),
    24 * 60 * 60_000,
  );
  expiryTimer = setTimeout(() => {
    expiryTimer = null;
    void runRobrunMaintenance(client, true);
  }, delay);
  expiryTimer.unref?.();
}

export async function runRobrunMaintenance(client: Client, forceRefresh = false): Promise<void> {
  if (schedulerRunning) return;
  if (!client.isReady()) return;
  schedulerRunning = true;
  try {
    const expiredCount = await expireDueRobrunSessions();
    const latest = await getLatestRobrunSession();
    if (!latest) { lastPanelSignature = null; scheduleExpiryCheck(client, null); return; }
    scheduleExpiryCheck(client, latest);

    const settings = await getRobrunSettings();
    const joinedCount = latest.participant_count ?? (await countRobrunParticipants(latest.id));

    // A deleted panel must be recreated exactly once, not duplicated.
    let panelMissing = false;
    if (latest.panel_message_id && latest.panel_channel_id) {
      const channel = await fetchTextChannel(client, latest.panel_channel_id);
      if (!channel) panelMissing = true;
      else {
        const msg = await channel.messages.fetch(latest.panel_message_id).catch(() => null);
        if (!msg) panelMissing = true;
      }
    } else if (settings.channel_id) {
      panelMissing = true;
    }

    const signature = panelContentSignature(settings, latest, joinedCount);
    const shouldRefresh =
      forceRefresh || expiredCount > 0 || panelMissing || signature !== lastPanelSignature;

    if (shouldRefresh) {
      const res = await publishRobrunPanel(client, latest);
      if (!res.ok) console.warn('[Robrun] ⚠️ maintenance panel refresh:', res.error);
    }
  } catch (e) {
    console.error('[Robrun] ❌ maintenance failed:', e);
  } finally {
    schedulerRunning = false;
  }
}

export function startRobrunScheduler(client: Client): void {
  if (scheduler) return;
  // Restore/verify the existing panel once the bot is ready, then keep it fresh.
  setTimeout(() => { void runRobrunMaintenance(client, true); }, 3_000);
  scheduler = setInterval(() => { void runRobrunMaintenance(client); }, 5 * 60_000);
  scheduler.unref?.();
  console.log('[Blade X] ✅ Robrun Manager scheduler started (5m)');
}

export function stopRobrunScheduler(): void {
  if (scheduler) clearInterval(scheduler);
  scheduler = null;
  if (expiryTimer) clearTimeout(expiryTimer);
  expiryTimer = null;
}

export { ROBRUN_DURATION_MS };
export type { RobrunSessionStatus, EffectiveStatus };
```

### `src/robrun/interactions.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · Discord interactions
// ============================================================
import {
  Events,
  MessageFlags,
  type ButtonInteraction,
  type Client,
  type Interaction,
} from 'discord.js';
import { config } from '../config.js';
import { joinRobrunSession, startRobrunScheduler } from './manager.js';

const JOIN_CUSTOM_ID = 'robrun:join';

async function handleJoin(interaction: ButtonInteraction, client: Client): Promise<void> {
  if (interaction.guildId !== config.guildId) {
    await interaction.reply({ content: '❌ هذا الزر لا يخص هذا السيرفر.', flags: MessageFlags.Ephemeral });
    return;
  }

  const result = await joinRobrunSession(client, {
    userId: interaction.user.id,
    username: interaction.user.username,
    displayName: interaction.member && 'displayName' in interaction.member
      ? String((interaction.member as any).displayName ?? interaction.user.username)
      : interaction.user.username,
    avatarUrl: interaction.user.displayAvatarURL({ size: 128, extension: 'png' }),
    messageId: interaction.message?.id ?? null,
    isBot: interaction.user.bot,
  });

  const fallback: Record<string, string> = {
    added: `✅ تم تسجيلك. عدد المشاركين الآن: ${result.joinedCount}`,
    duplicate: '⚠️ أنت مسجل بالفعل في هذه الجلسة.',
    full: '❌ اكتمل عدد المشاركين.',
    expired: '❌ انتهت مدة هذه الجلسة.',
    ended: '❌ تم إنهاء هذه الجلسة.',
    unavailable: '❌ لا يوجد سيرفر Robrun متاح حاليًا.',
    stale: '❌ هذه اللوحة لم تعد فعالة.',
    error: '❌ تعذّر إكمال التسجيل.',
  };

  const content = (result.message || '').trim() || fallback[result.outcome] || fallback.error;
  await interaction.reply({ content, flags: MessageFlags.Ephemeral });
}

export function registerRobrun(client: Client): void {
  client.on(Events.InteractionCreate, async (interaction: Interaction) => {
    if (!interaction.isButton()) return;
    if (interaction.customId !== JOIN_CUSTOM_ID) return;

    try {
      await handleJoin(interaction, client);
    } catch (e) {
      console.error('[Robrun] ❌ join interaction failed:', e);
      if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: '❌ حدث خطأ أثناء التسجيل.', flags: MessageFlags.Ephemeral }).catch(() => {});
      }
    }
  });

  if (client.isReady()) {
    startRobrunScheduler(client);
  } else {
    client.once(Events.ClientReady, () => startRobrunScheduler(client));
  }

  console.log('[Blade X] ✅ Robrun Manager interactions registered');
}

export { JOIN_CUSTOM_ID };
```

### `src/robrun/dashboard.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · Dashboard API routes
// ============================================================
// All routes are mounted on the existing Express app and protected
// by the existing session auth + an explicit Administrator check.
// ============================================================
import express, { type Express, type Request, type RequestHandler, type Response } from 'express';
import { config } from '../config.js';
import { validateEmojiInput } from '../emojiRegistry.js';
import {
  forceExpireRobrunSession,
  getActiveRobrunSession,
  getLatestRobrunSession,
  getRobrunImage,
  getRobrunSessionDetails,
  listRobrunParticipants,
  listRobrunSessions,
  saveRobrunSettings,
  setRobrunImage,
} from './database.js';
import {
  addParticipantFromDashboard,
  endRobrunServer,
  getFullRobrunState,
  getRobrunLiveState,
  getRobrunState,
  joinRobrunSession,
  moveRobrunPanel,
  refreshRobrunPanel,
  removeParticipantFromDashboard,
  restartRobrunServer,
  setRobrunServerCode,
  startRobrunServer,
  validateRobrunChannel,
} from './manager.js';
import { formatSessionDuration } from './panel.js';
import {
  BUTTON_STYLES,
  DEFAULT_EMOJIS,
  DEFAULT_TEXTS,
  ROBRUN_VARIABLES,
  type RobrunSettingsPatch,
} from './types.js';

function getClient(): any {
  return (globalThis as any).__bladeClient;
}

function sessionUser(req: Request): { id: string; username: string } | null {
  const user = (req.session as any)?.user;
  if (!user || typeof user.id !== 'string') return null;
  return { id: user.id, username: user.username ?? 'dashboard' };
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function detectImage(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length >= 8 &&
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (buffer.length >= 6) {
    const head = buffer.subarray(0, 6).toString('ascii');
    if (head === 'GIF87a' || head === 'GIF89a') return { mime: 'image/gif', ext: 'gif' };
  }
  if (buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

function csvEscape(value: string): string {
  const s = value ?? '';
  return `"${s.replace(/"/g, '""')}"`;
}

export function registerRobrunRoutes(app: Express, requireAuth: RequestHandler): void {
  const requireRobrunAdmin: RequestHandler = (req, res, next) => {
    const user = sessionUser(req);
    if (!user) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const client = getClient();
    if (!client || !client.isReady?.()) { next(); return; }

    const guild = client.guilds?.cache?.get(config.guildId);
    if (!guild) { next(); return; }

    const cached = guild.members?.cache?.get(user.id);
    if (cached) {
      if (!cached.permissions?.has?.('Administrator')) {
        res.status(403).json({ error: 'Administrator permission required' });
        return;
      }
      next();
      return;
    }

    guild.members.fetch(user.id)
      .then((member: any) => {
        if (!member.permissions?.has?.('Administrator')) {
          res.status(403).json({ error: 'Administrator permission required' });
          return;
        }
        next();
      })
      .catch(() => next());
  };

  const guards = [requireAuth, requireRobrunAdmin];

  // ----------------------------------------------------------
  // State
  // ----------------------------------------------------------
  app.get('/api/robrun/state', ...guards, async (_req: Request, res: Response) => {
    try {
      const payload = await getFullRobrunState();
      const client = getClient();
      const guild = client?.guilds?.cache?.get(config.guildId);
      const guildEmojis = guild
        ? Array.from(guild.emojis.cache.values()).map((emoji: any) => ({
            id: emoji.id,
            name: emoji.name,
            animated: !!emoji.animated,
            url: `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? 'gif' : 'png'}`,
          }))
        : [];
      const channelValidation = payload.state.settings.channel_id
        ? validateRobrunChannel(client, payload.state.settings.channel_id)
        : { ok: false, error: 'لم يتم اختيار قناة بعد.' };
      res.json({
        ok: true,
        ...payload,
        variables: ROBRUN_VARIABLES,
        buttonStyles: BUTTON_STYLES,
        channelValidation,
        guildEmojis,
        now: Date.now(),
      });
    } catch (e: any) {
      console.error('[Robrun] ❌ state:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.get('/api/robrun/live', ...guards, async (_req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      res.json({ ok: true, ...(await getRobrunLiveState()) });
    } catch (e: any) {
      console.error('[Robrun] ❌ live:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.get('/api/robrun/channel-check', ...guards, (req: Request, res: Response) => {
    const channelId = String(req.query.channelId ?? '').trim();
    const client = getClient();
    if (!client || !client.isReady?.()) { res.status(503).json({ ok: false, error: 'البوت غير جاهز.' }); return; }
    res.json(validateRobrunChannel(client, channelId));
  });

  // ----------------------------------------------------------
  // Settings
  // ----------------------------------------------------------
  app.put('/api/robrun/settings', ...guards, async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const patch: RobrunSettingsPatch = {};
    const errors: string[] = [];

    const readString = (key: string, max: number): string | undefined => {
      if (!(key in body)) return undefined;
      if (typeof body[key] !== 'string') { errors.push(`${key} must be a string`); return undefined; }
      const value = String(body[key]);
      if (value.length > max) { errors.push(`${key} exceeds ${max} characters`); return undefined; }
      return value;
    };

    const title = readString('title', 200);
    if (title !== undefined) patch.title = title.trim() || 'Robrun';

    const titleEmoji = readString('title_emoji', 100);
    if (titleEmoji !== undefined) {
      const check = validateEmojiInput(titleEmoji.trim());
      if (!check.valid) errors.push(`title_emoji: ${check.reason}`);
      else patch.title_emoji = titleEmoji.trim();
    }

    const description = readString('description', 1900);
    if (description !== undefined) patch.description = description;

    const buttonLabel = readString('button_label', 80);
    if (buttonLabel !== undefined) patch.button_label = buttonLabel.trim() || 'Join Server';

    const buttonEmoji = readString('button_emoji', 100);
    if (buttonEmoji !== undefined) {
      const check = validateEmojiInput(buttonEmoji.trim());
      if (!check.valid) errors.push(`button_emoji: ${check.reason}`);
      else patch.button_emoji = buttonEmoji.trim();
    }

    const inactiveLabel = readString('button_inactive_label', 80);
    if (inactiveLabel !== undefined) patch.button_inactive_label = inactiveLabel.trim() || 'Join Server';

    const inactiveEmoji = readString('button_inactive_emoji', 100);
    if (inactiveEmoji !== undefined) {
      const check = validateEmojiInput(inactiveEmoji.trim());
      if (!check.valid) errors.push(`button_inactive_emoji: ${check.reason}`);
      else patch.button_inactive_emoji = inactiveEmoji.trim();
    }

    const buttonStyle = readString('button_style', 20);
    if (buttonStyle !== undefined) {
      const normalized = BUTTON_STYLES.find((s) => s.toLowerCase() === buttonStyle.toLowerCase());
      if (!normalized) errors.push('button_style must be Primary, Secondary, Success or Danger');
      else patch.button_style = normalized;
    }

    const footer = readString('footer_text', 1000);
    if (footer !== undefined) patch.footer_text = footer;

    const serverCode = readString('server_code', 100);

    if ('max_participants' in body) {
      const n = Number(body.max_participants);
      if (!Number.isFinite(n) || n < 0 || n > 100_000) errors.push('max_participants must be 0..100000');
      else patch.max_participants = Math.trunc(n);
    }

    if ('image_url' in body) {
      if (body.image_url === null || body.image_url === '') {
        patch.image_url = null;
      } else if (typeof body.image_url !== 'string' || body.image_url.length > 2000 || !isHttpUrl(body.image_url.trim())) {
        errors.push('image_url must be a valid http(s) URL');
      } else {
        patch.image_url = body.image_url.trim();
      }
    }

    if (body.texts !== undefined) {
      if (!body.texts || typeof body.texts !== 'object' || Array.isArray(body.texts)) {
        errors.push('texts must be an object');
      } else {
        const texts: Record<string, string> = {};
        for (const [key, value] of Object.entries(body.texts as Record<string, unknown>)) {
          if (!(key in DEFAULT_TEXTS)) continue;
          if (typeof value !== 'string') { errors.push(`text.${key} must be a string`); continue; }
          if (value.length > 1900) { errors.push(`text.${key} exceeds 1900 characters`); continue; }
          texts[key] = value;
        }
        patch.texts = texts;
      }
    }

    if (body.emojis !== undefined) {
      if (!body.emojis || typeof body.emojis !== 'object' || Array.isArray(body.emojis)) {
        errors.push('emojis must be an object');
      } else {
        const emojis: Record<string, string> = {};
        for (const [key, value] of Object.entries(body.emojis as Record<string, unknown>)) {
          if (!(key in DEFAULT_EMOJIS)) continue;
          if (typeof value !== 'string') { errors.push(`emoji.${key} must be a string`); continue; }
          if (value.length > 100) { errors.push(`emoji.${key} is too long`); continue; }
          const check = validateEmojiInput(value.trim());
          if (!check.valid) { errors.push(`emoji.${key}: ${check.reason}`); continue; }
          emojis[key] = value.trim();
        }
        patch.emojis = emojis;
      }
    }

    if (errors.length > 0) {
      res.status(400).json({ ok: false, error: errors[0], errors });
      return;
    }

    try {
      let panelUpdated = false;
      let panelError: string | undefined;

      if (patch.image_url) {
        // An explicit URL replaces any uploaded asset.
        await setRobrunImage(null, null);
      }

      await saveRobrunSettings(patch);

      // Server code is saved separately so active sessions stay in sync.
      if (serverCode !== undefined) {
        const codeResult = await setRobrunServerCode(getClient(), serverCode);
        panelUpdated = !!codeResult.data?.panelUpdated;
        panelError = codeResult.data?.panelError;
      } else {
        const latest = await getLatestRobrunSession();
        if (latest) {
          const result = await refreshRobrunPanel(getClient());
          panelUpdated = result.ok;
          panelError = result.error;
        }
      }

      const state = await getRobrunState();
      res.json({ ok: true, state, panelUpdated, panelError });
    } catch (e: any) {
      console.error('[Robrun] ❌ save settings:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // ----------------------------------------------------------
  // Server controls
  // ----------------------------------------------------------
  app.post('/api/robrun/server/start', ...guards, async (req: Request, res: Response) => {
    const user = sessionUser(req);
    try {
      const result = await startRobrunServer(getClient(), user?.username ?? null);
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, state: await getRobrunState(), session: result.data?.session });
    } catch (e: any) {
      console.error('[Robrun] ❌ start:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.post('/api/robrun/server/end', ...guards, async (req: Request, res: Response) => {
    const user = sessionUser(req);
    try {
      const result = await endRobrunServer(getClient(), 'manual', user?.username ?? null);
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, state: await getRobrunState(), session: result.data?.session });
    } catch (e: any) {
      console.error('[Robrun] ❌ end:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.post('/api/robrun/server/restart', ...guards, async (req: Request, res: Response) => {
    const user = sessionUser(req);
    try {
      const result = await restartRobrunServer(getClient(), user?.username ?? null);
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, state: await getRobrunState(), session: result.data?.session });
    } catch (e: any) {
      console.error('[Robrun] ❌ restart:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.post('/api/robrun/panel/refresh', ...guards, async (_req: Request, res: Response) => {
    try {
      const result = await refreshRobrunPanel(getClient());
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, panel: result.data, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.post('/api/robrun/panel/channel', ...guards, async (req: Request, res: Response) => {
    const channelId = String((req.body ?? {}).channelId ?? '').trim();
    try {
      const result = await moveRobrunPanel(getClient(), channelId);
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, panel: result.data, channelValidation: validateRobrunChannel(getClient(), channelId), state: await getRobrunState() });
    } catch (e: any) {
      console.error('[Robrun] ❌ move channel:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.post('/api/robrun/code', ...guards, async (req: Request, res: Response) => {
    const code = typeof (req.body ?? {}).code === 'string' ? String((req.body ?? {}).code) : '';
    if (code.length > 100) { res.status(400).json({ ok: false, error: 'الكود طويل جدًا (الحد 100 حرف).' }); return; }
    try {
      const result = await setRobrunServerCode(getClient(), code);
      res.json({ ok: true, panelUpdated: result.data?.panelUpdated, panelError: result.data?.panelError, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // ----------------------------------------------------------
  // Participants
  // ----------------------------------------------------------
  app.get('/api/robrun/participants', ...guards, async (req: Request, res: Response) => {
    try {
      const requested = Number(req.query.sessionId);
      const session = Number.isFinite(requested) && requested > 0
        ? (await getRobrunSessionDetails(requested))?.session
        : ((await getActiveRobrunSession()) ?? (await getLatestRobrunSession()));
      if (!session) { res.json({ ok: true, session: null, participants: [] }); return; }

      const participants = await listRobrunParticipants(session.id);
      const client = getClient();
      const guild = client?.guilds?.cache?.get(config.guildId);
      const enriched = participants.map((p) => {
        const member = guild?.members?.cache?.get(p.user_id);
        return {
          ...p,
          username: member?.user?.username ?? p.username,
          display_name: member?.displayName ?? p.display_name,
          avatar_url: member?.user?.displayAvatarURL?.({ size: 128, extension: 'png' }) ?? p.avatar_url,
          currently_in_guild: !!member,
        };
      });
      res.json({ ok: true, session, participants: enriched });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.post('/api/robrun/participants', ...guards, async (req: Request, res: Response) => {
    const userId = String((req.body ?? {}).userId ?? '').trim();
    const actor = sessionUser(req)?.username ?? 'dashboard';
    try {
      const result = await addParticipantFromDashboard(getClient(), userId, actor);
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, joinedCount: result.data?.joinedCount, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.delete('/api/robrun/participants/:userId', ...guards, async (req: Request, res: Response) => {
    try {
      const result = await removeParticipantFromDashboard(getClient(), String(req.params.userId));
      if (!result.ok) { res.status(400).json({ ok: false, error: result.error }); return; }
      res.json({ ok: true, joinedCount: result.data?.joinedCount, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // ----------------------------------------------------------
  // Session history
  // ----------------------------------------------------------
  app.get('/api/robrun/history', ...guards, async (_req: Request, res: Response) => {
    try {
      const sessions = await listRobrunSessions(config.guildId, 200);
      res.json({
        ok: true,
        sessions: sessions.map((s) => ({ ...s, duration: formatSessionDuration(s) })),
      });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.get('/api/robrun/history/:id', ...guards, async (req: Request, res: Response) => {
    try {
      const details = await getRobrunSessionDetails(Number(req.params.id));
      if (!details) { res.status(404).json({ ok: false, error: 'not found' }); return; }
      res.json({
        ok: true,
        session: { ...details.session, duration: formatSessionDuration(details.session) },
        participants: details.participants,
      });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.get('/api/robrun/history/:id/export', ...guards, async (req: Request, res: Response) => {
    try {
      const details = await getRobrunSessionDetails(Number(req.params.id));
      if (!details) { res.status(404).json({ ok: false, error: 'not found' }); return; }
      const rows = [
        ['user_id', 'username', 'display_name', 'joined_at', 'source', 'added_by'].map(csvEscape).join(','),
        ...details.participants.map((p) => [
          p.user_id,
          p.username ?? '',
          p.display_name ?? '',
          p.joined_at ? new Date(p.joined_at).toISOString() : '',
          p.registration_source,
          p.added_by ?? '',
        ].map(csvEscape).join(',')),
      ];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="robrun-session-${details.session.id}.csv"`);
      res.send('\uFEFF' + rows.join('\r\n'));
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // ----------------------------------------------------------
  // Image upload / preview (raw body, no new dependency)
  // ----------------------------------------------------------
  const rawImage = express.raw({
    type: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/octet-stream'],
    limit: '4mb',
  });

  app.post('/api/robrun/image', ...guards, rawImage, async (req: Request, res: Response) => {
    const body = req.body;
    if (!Buffer.isBuffer(body) || body.length === 0) {
      res.status(400).json({ ok: false, error: 'أرسل ملف صورة صالحًا (PNG/JPG/WEBP/GIF).' });
      return;
    }
    if (body.length > 4 * 1024 * 1024) {
      res.status(400).json({ ok: false, error: 'حجم الصورة يجب أن يكون أقل من 4MB.' });
      return;
    }
    const detected = detectImage(body);
    if (!detected) {
      res.status(400).json({ ok: false, error: 'نوع الملف غير مدعوم. استخدم PNG أو JPG أو WEBP أو GIF.' });
      return;
    }
    try {
      await setRobrunImage(body, detected.mime);
      await refreshRobrunPanel(getClient()).catch(() => undefined);
      res.json({ ok: true, mime: detected.mime, size: body.length, state: await getRobrunState() });
    } catch (e: any) {
      console.error('[Robrun] ❌ image upload:', e);
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.get('/api/robrun/image', ...guards, async (_req: Request, res: Response) => {
    try {
      const image = await getRobrunImage();
      if (!image.data || image.data.length === 0) { res.status(404).json({ error: 'no image' }); return; }
      res.setHeader('Content-Type', image.mime || 'image/png');
      res.setHeader('Content-Length', String(image.data.length));
      res.setHeader('Cache-Control', 'private, max-age=60');
      res.send(image.data);
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  app.delete('/api/robrun/image', ...guards, async (_req: Request, res: Response) => {
    try {
      await setRobrunImage(null, null);
      await refreshRobrunPanel(getClient()).catch(() => undefined);
      res.json({ ok: true, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // ----------------------------------------------------------
  // Admin test helpers (real state changes, admin only)
  // ----------------------------------------------------------
  app.post('/api/robrun/test/expire', ...guards, async (req: Request, res: Response) => {
    if ((req.body ?? {}).confirm !== true) {
      res.status(400).json({ ok: false, error: 'أرسل { "confirm": true } لتأكيد محاكاة انتهاء المدة.' });
      return;
    }
    try {
      const active = await getActiveRobrunSession();
      if (!active) { res.status(400).json({ ok: false, error: 'لا توجد جلسة نشطة.' }); return; }
      await forceExpireRobrunSession(active.id, Date.now() - 1_000);
      const refresh = await refreshRobrunPanel(getClient());
      res.json({ ok: true, panelUpdated: refresh.ok, panelError: refresh.error, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // Join simulation from dashboard (same code path as Discord button).
  app.post('/api/robrun/test/join', ...guards, async (req: Request, res: Response) => {
    const userId = String((req.body ?? {}).userId ?? '').trim();
    const user = sessionUser(req);
    try {
      const result = await joinRobrunSession(getClient(), {
        userId: userId || user?.id || '',
        username: user?.username ?? null,
        displayName: user?.username ?? null,
        avatarUrl: null,
        messageId: null,
      });
      res.json({ ok: result.outcome === 'added', outcome: result.outcome, joinedCount: result.joinedCount, message: result.message, state: await getRobrunState() });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e?.message ?? 'failed' });
    }
  });

  // Keep imports used for settings introspection routes.
  app.get('/api/robrun/defaults', ...guards, (_req: Request, res: Response) => {
    res.json({ ok: true, texts: DEFAULT_TEXTS, emojis: DEFAULT_EMOJIS, variables: ROBRUN_VARIABLES, buttonStyles: BUTTON_STYLES });
  });
}
```

### `src/robrun/index.ts`

```ts
// ============================================================
// Blade X — Robrun Manager · module entrypoint
// ============================================================
import { initRobrunDatabase } from './database.js';

export async function initRobrun(): Promise<void> {
  await initRobrunDatabase();
  console.log('[Blade X] ✅ Robrun Manager tables ready');
}

export { registerRobrun } from './interactions.js';
export { registerRobrunRoutes } from './dashboard.js';
export { stopRobrunScheduler } from './manager.js';
```

### `scripts/test-robrun.ts`

```ts
// ============================================================
// Robrun Manager — integration tests (isolated local libSQL file)
// Run with: npm run test:robrun
// ============================================================
// SAFETY: this test never touches the production Turso database.
// It points TURSO_DATABASE_URL at a temporary local `file:` database
// before importing any project module, so initDatabase() creates its
// schema there instead.
// ============================================================
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tempDir = mkdtempSync(join(tmpdir(), 'bladex-robrun-test-'));
const dbFile = join(tempDir, 'robrun-test.db').replace(/\\/g, '/');
process.env.TURSO_DATABASE_URL = `file:${dbFile}`;
process.env.TURSO_AUTH_TOKEN = 'local-test-token';

const { initDatabase } = await import('../src/database.js');
const robrunDb = await import('../src/robrun/database.js');
const panel = await import('../src/robrun/panel.js');
const manager = await import('../src/robrun/manager.js');
const types = await import('../src/robrun/types.js');

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

let passed = 0;
function test(name: string, fn: () => Promise<void> | void): Promise<void> {
  return Promise.resolve(fn()).then(() => {
    passed++;
    console.log(`  ✅ ${name}`);
  });
}

function cleanup(): void {
  // libSQL may keep the file handle open on Windows; deletion is best-effort.
  try {
    rmSync(tempDir, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    console.log(`   (temp dir left behind: ${tempDir})`);
  }
}

async function main(): Promise<void> {
  console.log('🧪 Robrun Manager — isolated database + panel tests');
  console.log(`   DB: ${dbFile}`);

  await initDatabase();
  await robrunDb.initRobrunDatabase();

  await test('idempotent init: running the migration twice is safe', async () => {
    await robrunDb.initRobrunDatabase();
  });

  await test('default settings are seeded and merge with defaults', async () => {
    const s = await robrunDb.getRobrunSettings();
    assert.equal(s.title, 'Robrun');
    assert.equal(s.max_participants, 0);
    assert.equal(s.has_image, false);
    assert.equal(s.texts.code, types.DEFAULT_TEXTS.code);
    assert.equal(s.emojis.title, types.DEFAULT_EMOJIS.title);
  });

  await test('settings patch persists text, emoji, button and limit changes', async () => {
    const s = await robrunDb.saveRobrunSettings({
      title: 'Blade Robrun',
      title_emoji: '<:rb:123456789012345678>',
      description: 'Test description {server_code}',
      footer_text: '-# Test Footer',
      button_label: 'Join Now',
      button_emoji: '🎮',
      button_style: 'Success',
      button_inactive_label: 'Closed',
      button_inactive_emoji: '🔒',
      server_code: 'TEST-777',
      max_participants: 2,
      texts: { members: 'Members: {joined_count}', status_active: 'مفتوح' },
      emojis: { members: '👥', time: '⏳' },
    });
    assert.equal(s.title, 'Blade Robrun');
    assert.equal(s.button_style, 'Success');
    assert.equal(s.server_code, 'TEST-777');
    assert.equal(s.max_participants, 2);
    assert.equal(s.texts.members, 'Members: {joined_count}');
    assert.equal(s.texts.status_active, 'مفتوح');
    assert.equal(s.emojis.members, '👥');
    // untouched defaults survive the merge
    assert.equal(s.texts.age, types.DEFAULT_TEXTS.age);
  });

  await test('image bytes round-trip through Turso BLOB and clear cleanly', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
    await robrunDb.setRobrunImage(png, 'image/png');
    const loaded = await robrunDb.getRobrunImage();
    assert.equal(loaded.mime, 'image/png');
    assert.ok(loaded.data && Buffer.compare(loaded.data, png) === 0);
    const withImage = await robrunDb.getRobrunSettings();
    assert.equal(withImage.has_image, true);
    assert.equal(withImage.image_url, null);
    await robrunDb.setRobrunImage(null, null);
    assert.equal((await robrunDb.getRobrunSettings()).has_image, false);
  });

  const startedAt = Date.UTC(2026, 0, 1, 0, 0, 0);
  let sessionId = 0;

  await test('session start stores started_at and expires_at exactly 168h later', async () => {
    const s = await robrunDb.createRobrunSession({
      guildId: process.env.GUILD_ID!,
      serverCode: 'TEST-777',
      startedAt,
      createdBy: 'tester',
      panelChannelId: '123456789012345678',
    });
    sessionId = s.id;
    assert.equal(s.started_at, startedAt);
    assert.equal(s.expires_at, startedAt + 7 * DAY);
    assert.equal(s.expires_at - s.started_at, 168 * HOUR);
    assert.equal(s.status, 'active');
    const active = await robrunDb.getActiveRobrunSession();
    assert.equal(active?.id, s.id);
  });

  await test('participants: unique per session, capacity enforced, count from DB', async () => {
    const base = { sessionId, maxParticipants: 2 };
    assert.equal(await robrunDb.addRobrunParticipant({ ...base, userId: '111111111111111111', username: 'a' }), 'added');
    assert.equal(await robrunDb.addRobrunParticipant({ ...base, userId: '111111111111111111', username: 'a' }), 'duplicate');
    assert.equal(await robrunDb.addRobrunParticipant({ ...base, userId: '222222222222222222', username: 'b' }), 'added');
    assert.equal(await robrunDb.addRobrunParticipant({ ...base, userId: '333333333333333333', username: 'c' }), 'full');
    assert.equal(await robrunDb.countRobrunParticipants(sessionId), 2);
    const list = await robrunDb.listRobrunParticipants(sessionId);
    assert.deepEqual(list.map((p) => p.username), ['a', 'b']);
  });

  await test('participant removal only affects the given session', async () => {
    assert.equal(await robrunDb.removeRobrunParticipant(sessionId, '222222222222222222'), true);
    assert.equal(await robrunDb.removeRobrunParticipant(sessionId, '222222222222222222'), false);
    assert.equal(await robrunDb.countRobrunParticipants(sessionId), 1);
  });

  await test('expiry reconciliation flips active sessions to expired from DB state', async () => {
    await robrunDb.forceExpireRobrunSession(sessionId, Date.now() - 1000);
    const flipped = await robrunDb.expireDueRobrunSessions();
    assert.equal(flipped, 1);
    const s = await robrunDb.getRobrunSession(sessionId);
    assert.equal(s?.status, 'expired');
    assert.equal(s?.ended_at, s?.expires_at);
    assert.equal(await robrunDb.expireDueRobrunSessions(), 0);
    assert.equal(await robrunDb.getActiveRobrunSession(), undefined);
  });

  await test('end + history keep full session snapshots', async () => {
    const second = await robrunDb.createRobrunSession({
      guildId: process.env.GUILD_ID!,
      serverCode: 'SECOND',
      startedAt: startedAt + 8 * DAY,
    });
    await robrunDb.endRobrunSession(second.id, 'ended', 'manual:tester');
    const details = await robrunDb.getRobrunSessionDetails(second.id);
    assert.equal(details?.session.status, 'ended');
    assert.equal(details?.session.end_reason, 'manual:tester');
    assert.ok(details?.session.ended_at);

    const history = await robrunDb.listRobrunSessions(process.env.GUILD_ID!, 100);
    assert.equal(history.length, 2);
    assert.equal(history[0].id, second.id); // newest first
    const duration = panel.formatSessionDuration(details!.session);
    assert.match(duration, /^\d+[dhm]/);
  });

  await test('database reuses one panel message id per session', async () => {
    const latest = await robrunDb.getLatestRobrunSession();
    assert.ok(latest);
    await robrunDb.updateRobrunSessionPanel(latest!.id, '123456789012345678', '111111111111111111');
    await robrunDb.setRobrunPanelMessageId('111111111111111111');
    await robrunDb.updateRobrunSessionPanel(latest!.id, '123456789012345678', '999999999999999999');
    const after = await robrunDb.getRobrunSession(latest!.id);
    assert.equal(after?.panel_message_id, '999999999999999999');
    assert.equal((await robrunDb.getRobrunSettings()).panel_message_id, '111111111111111111');
  });

  await test('join messages render variables instead of literal {joined_count}', async () => {
    const active = await robrunDb.createRobrunSession({
      guildId: process.env.GUILD_ID!,
      serverCode: 'JOIN-1',
      startedAt: Date.now(),
    });
    const fakeClient = {
      guilds: {
        cache: new Map([[process.env.GUILD_ID!, {
          name: 'Test Guild',
          emojis: { cache: new Map() },
        }]]),
      },
    } as any;

    const first = await manager.joinRobrunSession(fakeClient, {
      userId: '444444444444444444',
      username: 'joiner',
      displayName: 'Joiner',
    });
    assert.equal(first.outcome, 'added');
    assert.equal(first.joinedCount, 1);
    assert.doesNotMatch(first.message, /\{joined_count\}/);
    assert.match(first.message, /Members Joined:\*\* 1/);

    const again = await manager.joinRobrunSession(fakeClient, {
      userId: '444444444444444444',
      username: 'joiner',
    });
    assert.equal(again.outcome, 'duplicate');
    assert.doesNotMatch(again.message, /\{\w+\}/);

    await robrunDb.endRobrunSession(active.id, 'ended', 'test_cleanup');
  });

  await test('renderTemplate removes unknown/null variables, keeps known ones', () => {
    const out = panel.renderTemplate('Hi {name} {missing} {empty}', { name: 'Blade', empty: null });
    assert.equal(out, 'Hi Blade');
    assert.equal(panel.renderTemplate('{a}-{b}', { a: 1, b: 2 }), '1-2');
  });

  await test('time maths: 7-day window renders age/remaining as days + hours', () => {
    const t = panel.formatAgeAndRemaining(3.5 * DAY, 3.5 * DAY);
    assert.equal(t.age, '3 Days, 12 Hours');
    assert.equal(t.remaining, '3 Days, 12 Hours');
    assert.equal(t.ageDays, 3);
    assert.equal(t.remainingHours, 12);
  });

  await test('effective status: time-based expiry does not need a scheduler', () => {
    const active = { id: 1, guild_id: 'g', server_code: 'x', status: 'active' as const, started_at: 0, expires_at: 100, ended_at: null, end_reason: null, panel_channel_id: null, panel_message_id: null, created_by: null, created_at: 0 };
    assert.equal(panel.getEffectiveStatus(active, 99), 'active');
    assert.equal(panel.getEffectiveStatus(active, 100), 'expired');
    assert.equal(panel.getEffectiveStatus({ ...active, status: 'ended' }, 50), 'ended');
    assert.equal(panel.getEffectiveStatus(null, 50), 'unavailable');
  });

  await test('only Robrun tables are added by the module', async () => {
    const { dbClient } = await import('../src/database.js');
    const tables = await dbClient.execute("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'robrun_%' ORDER BY name");
    assert.deepEqual(tables.rows.map((r) => String(r.name)), [
      'robrun_participants',
      'robrun_sessions',
      'robrun_settings',
    ]);
  });

  console.log(`\n✅ ${passed} Robrun tests passed.`);
  cleanup();
  process.exit(0);
}

main().catch((e) => {
  console.error('\n❌ Robrun tests FAILED:', e);
  cleanup();
  process.exit(1);
});
```

### `scripts/test-robrun-http.ts`

```ts
// ============================================================
// Robrun Manager — dashboard HTTP route tests (isolated)
// Run with: npm run test:robrun:http
// ============================================================
// No Discord client, no production Turso. A temporary local libSQL
// file + fake session auth exercise every Robrun endpoint, including
// the auth guard, validation, image upload/download and CSV export.
// ============================================================
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';

const tempDir = mkdtempSync(join(tmpdir(), 'bladex-robrun-http-'));
const dbFile = join(tempDir, 'robrun-http.db').replace(/\\/g, '/');
process.env.TURSO_DATABASE_URL = `file:${dbFile}`;
process.env.TURSO_AUTH_TOKEN = 'local-test-token';

const express = (await import('express')).default;
const { initDatabase } = await import('../src/database.js');
const robrunDb = await import('../src/robrun/database.js');
const { registerRobrunRoutes } = await import('../src/robrun/dashboard.js');

const AUTH_HEADER = 'x-test-user';

let passed = 0;
function test(name: string, fn: () => Promise<void> | void): Promise<void> {
  return Promise.resolve(fn()).then(() => {
    passed++;
    console.log(`  ✅ ${name}`);
  });
}

async function main(): Promise<void> {
  console.log('🧪 Robrun Manager — dashboard HTTP tests (fake auth, local DB)');

  await initDatabase();
  await robrunDb.initRobrunDatabase();
  await robrunDb.saveRobrunSettings({
    title: 'HTTP Robrun',
    description: 'Route test',
    server_code: 'HTTP-1',
    max_participants: 5,
  });

  const ended = await robrunDb.createRobrunSession({
    guildId: process.env.GUILD_ID!,
    serverCode: 'HTTP-1',
    startedAt: Date.now() - 2 * 86_400_000,
  });
  await robrunDb.addRobrunParticipant({
    sessionId: ended.id,
    userId: '111111111111111111',
    username: 'tester',
    displayName: 'Tester',
    maxParticipants: 5,
  });
  await robrunDb.endRobrunSession(ended.id, 'ended', 'manual:test');

  const app = express();
  app.use(express.json({ limit: '200kb' }));
  app.use((req, _res, next) => {
    const user = req.get(AUTH_HEADER);
    if (user) (req as any).session = { user: { id: user, username: 'apitester' } };
    next();
  });
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.session?.user) return next();
    res.status(401).json({ error: 'Unauthorized' });
  };
  registerRobrunRoutes(app, requireAuth);

  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const port = (server.address() as AddressInfo).port;
  const base = () => `http://127.0.0.1:${port}`;
  const admin = (user = '999999999999999999') => ({ [AUTH_HEADER]: user });

  const get = async (path: string, headers: Record<string, string> = admin()) => {
    const res = await fetch(base() + path, { headers });
    const text = await res.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch { /* csv/binary */ }
    return { status: res.status, json, text, headers: res.headers };
  };
  const send = async (method: string, path: string, body?: unknown, headers: Record<string, string> = admin()) => {
    const res = await fetch(base() + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch { /* ignore */ }
    return { status: res.status, json, text };
  };

  try {
    await test('protected routes reject anonymous requests', async () => {
      const res = await get('/api/robrun/state', {});
      assert.equal(res.status, 401);
    });

    await test('GET /api/robrun/state returns settings, sessions and variables', async () => {
      const res = await get('/api/robrun/state');
      assert.equal(res.status, 200);
      assert.equal(res.json.ok, true);
      assert.equal(res.json.state.settings.title, 'HTTP Robrun');
      assert.equal(res.json.state.status, 'ended');
      assert.equal(res.json.state.joinedCount, 1);
      assert.ok(Array.isArray(res.json.sessions));
      assert.equal(res.json.sessions.length, 1);
      assert.ok(Array.isArray(res.json.variables) && res.json.variables.length > 10);
      assert.deepEqual(res.json.buttonStyles, ['Primary', 'Secondary', 'Success', 'Danger']);
    });

    await test('GET /api/robrun/defaults exposes texts, emojis and variables', async () => {
      const res = await get('/api/robrun/defaults');
      assert.equal(res.status, 200);
      assert.ok(res.json.texts.join_success);
      assert.ok(res.json.emojis.title);
    });

    await test('PUT /api/robrun/settings rejects an over-long emoji value', async () => {
      const res = await send('PUT', '/api/robrun/settings', { title_emoji: 'x'.repeat(40) });
      assert.equal(res.status, 400);
      assert.equal(res.json.ok, false);
    });

    await test('PUT /api/robrun/settings rejects out-of-range limits', async () => {
      const res = await send('PUT', '/api/robrun/settings', { max_participants: -5 });
      assert.equal(res.status, 400);
      const longCode = await send('PUT', '/api/robrun/settings', { server_code: 'x'.repeat(101) });
      assert.equal(longCode.status, 400);
    });

    await test('PUT /api/robrun/settings validates image_url', async () => {
      const res = await send('PUT', '/api/robrun/settings', { image_url: 'javascript:alert(1)' });
      assert.equal(res.status, 400);
    });

    await test('PUT /api/robrun/settings saves valid values and survives reload', async () => {
      const res = await send('PUT', '/api/robrun/settings', {
        title: 'HTTP Robrun v2',
        title_emoji: '🎯',
        button_label: 'Enter',
        button_style: 'Success',
        max_participants: 9,
        texts: { members: 'Joined: {joined_count}' },
        emojis: { members: '👥' },
        image_url: 'https://example.com/robrun.png',
      });
      assert.equal(res.status, 200);
      assert.equal(res.json.ok, true);
      assert.equal(res.json.state.settings.title, 'HTTP Robrun v2');
      assert.equal(res.json.state.settings.max_participants, 9);
      assert.equal(res.json.state.settings.image_url, 'https://example.com/robrun.png');
      assert.equal(res.json.state.settings.texts.members, 'Joined: {joined_count}');
      assert.equal(res.json.state.settings.button_style, 'Success');
    });

    await test('GET /api/robrun/participants returns enriched rows for the current session', async () => {
      const res = await get(`/api/robrun/participants?sessionId=${ended.id}`);
      assert.equal(res.status, 200);
      assert.equal(res.json.session.id, ended.id);
      assert.equal(res.json.participants.length, 1);
      assert.equal(res.json.participants[0].user_id, '111111111111111111');
      assert.equal(res.json.participants[0].currently_in_guild, false);
    });

    await test('POST /api/robrun/participants refuses when no session is active', async () => {
      const res = await send('POST', '/api/robrun/participants', { userId: '222222222222222222' });
      assert.equal(res.status, 400);
    });

    await test('GET history + details + CSV export work', async () => {
      const list = await get('/api/robrun/history');
      assert.equal(list.status, 200);
      assert.equal(list.json.sessions.length, 1);
      assert.match(list.json.sessions[0].duration, /^\d+[dhm]/);

      const detail = await get(`/api/robrun/history/${ended.id}`);
      assert.equal(detail.status, 200);
      assert.equal(detail.json.session.id, ended.id);
      assert.equal(detail.json.participants.length, 1);

      const csv = await get(`/api/robrun/history/${ended.id}/export`);
      assert.equal(csv.status, 200);
      assert.match(csv.headers.get('content-type') || '', /text\/csv/);
      assert.match(csv.text, /user_id/);
      assert.match(csv.text, /111111111111111111/);

      const missing = await get('/api/robrun/history/999999');
      assert.equal(missing.status, 404);
    });

    await test('panel refresh without a bot client fails safely (no crash)', async () => {
      const res = await send('POST', '/api/robrun/panel/refresh', {});
      assert.equal(res.status, 400);
      assert.equal(res.json.ok, false);
    });

    await test('server start without a bot client fails safely', async () => {
      const res = await send('POST', '/api/robrun/server/start', {});
      assert.equal(res.status, 400);
      assert.equal(typeof res.json.error, 'string');
    });

    await test('image upload: PNG bytes stored, served and cleared', async () => {
      const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9, 9, 9]);
      const upload = await fetch(base() + '/api/robrun/image', {
        method: 'POST',
        headers: { ...admin(), 'Content-Type': 'image/png' },
        body: png,
      });
      assert.equal(upload.status, 200);
      const uploaded = await upload.json();
      assert.equal(uploaded.ok, true);
      assert.equal(uploaded.state.settings.has_image, true);

      const img = await fetch(base() + '/api/robrun/image', { headers: admin() });
      assert.equal(img.status, 200);
      assert.equal(img.headers.get('content-type'), 'image/png');
      const bytes = Buffer.from(await img.arrayBuffer());
      assert.equal(Buffer.compare(bytes, png), 0);

      const bad = await fetch(base() + '/api/robrun/image', {
        method: 'POST',
        headers: { ...admin(), 'Content-Type': 'image/png' },
        body: Buffer.from('this is not an image'),
      });
      assert.equal(bad.status, 400);

      const del = await send('DELETE', '/api/robrun/image');
      assert.equal(del.status, 200);
      assert.equal(del.json.state.settings.has_image, false);
    });

    await test('simulate-expiry requires confirmation and an active session', async () => {
      const noConfirm = await send('POST', '/api/robrun/test/expire', {});
      assert.equal(noConfirm.status, 400);
      const confirm = await send('POST', '/api/robrun/test/expire', { confirm: true });
      assert.equal(confirm.status, 400); // nothing active
    });

    await test('channel endpoints respond safely without a bot client', async () => {
      const check = await get('/api/robrun/channel-check?channelId=123456789012345678');
      assert.equal(check.status, 503);
      const move = await send('POST', '/api/robrun/panel/channel', { channelId: '123456789012345678' });
      assert.equal(move.status, 400);
    });

    await test('GET /api/robrun/live drives auto-refresh: joins, counts and time-based expiry', async () => {
      const anon = await get('/api/robrun/live', {});
      assert.equal(anon.status, 401);

      const liveSession = await robrunDb.createRobrunSession({
        guildId: process.env.GUILD_ID!,
        serverCode: 'LIVE-1',
        startedAt: Date.now() - 60 * 60_000,
      });
      const first = await get('/api/robrun/live');
      assert.equal(first.status, 200);
      assert.equal(first.json.ok, true);
      assert.equal(first.json.session.id, liveSession.id);
      assert.equal(first.json.status, 'active');
      assert.equal(first.json.joinedCount, 0);
      assert.match(first.json.age, /^\d+ Days, \d+ Hours$/);
      assert.match(first.json.remaining, /^\d+ Days, \d+ Hours$/);
      assert.equal(first.headers.get('cache-control'), 'no-store');

      await robrunDb.addRobrunParticipant({
        sessionId: liveSession.id,
        userId: '333333333333333333',
        username: 'livejoin',
        maxParticipants: 9,
      });
      const joined = await get('/api/robrun/live');
      assert.equal(joined.json.joinedCount, 1);
      assert.equal(joined.json.status, 'active');

      // Expiry is derived from expires_at, so the live endpoint flips to
      // Expired the moment the 7-day window ends — no scheduler needed.
      const stale = await robrunDb.createRobrunSession({
        guildId: process.env.GUILD_ID!,
        serverCode: 'LIVE-2',
        startedAt: Date.now() - 8 * 86_400_000,
      });
      const expired = await get('/api/robrun/live');
      assert.equal(expired.json.session.id, stale.id);
      assert.equal(expired.json.status, 'expired');
      assert.equal(expired.json.remaining, '0 Days, 0 Hours');
    });
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  console.log(`\n✅ ${passed} Robrun HTTP tests passed.`);
  try {
    rmSync(tempDir, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    console.log(`   (temp dir left behind: ${tempDir})`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error('\n❌ Robrun HTTP tests FAILED:', e);
  process.exit(1);
});
```

### `docs/ROBRUN-MANAGER.md`

```markdown
# Robrun Manager — دليل الاستخدام / Usage Guide

نظام مستقل لإدارة سيرفر Robrun داخل Blade X، بدورة حياة **7 أيام (168 ساعة)** تُحسب من وقت الضغط على **Start Server**، مع لوحة Discord دائمة واحدة، تسجيل مشاركين حقيقي في Turso، سجل جلسات كامل، وتخصيص كامل للنصوص والإيموجيات والصورة والأزرار.

> لا يعدّل هذا النظام أي جدول أو إعداد أو نظام موجود. كل بياناته في جداول مستقلة تبدأ بـ `robrun_`.

---

## 1. التشغيل السريع

1. افتح لوحة التحكم → قسم **Robrun** في الشريط الجانبي.
2. اذهب إلى **Robrun Customization** واختر:
   - عنوان اللوحة + إيموجي العنوان (Unicode أو `ID` أو `<:name:id>`).
   - صورة (رابط مباشر أو رفع صورة ≤ 4MB تُحفظ في Turso).
   - كود السيرفر.
   - نصوص اللوحة، إيموجيات الحالة، ونص زر الانضمام.
   - (اختياري) حد أقصى للمشاركين — `0` = بلا حد.
3. من **Robrun Manager** اختر قناة اللوحة ثم اضغط **Start Server**.
4. ستُنشر لوحة Discord في القناة ويبدأ العد من الصفر لمدة 7 أيام.

## 2. لوحة Discord

تتضمن (من الأعلى للأسفل):

| العنصر | الوصف |
|---|---|
| العنوان | نص + إيموجي مخصص (يدعم إيموجي السيرفر الحقيقي) |
| الوصف | نص قابل للتعديل ويدعم المتغيرات |
| الصورة | مباشرة أسفل العنوان/الوصف |
| كود السيرفر | داخل `code block` ويظهر في حالة Active فقط |
| عدد المشاركين | من قاعدة البيانات مباشرة (وليس عدّادًا محليًا) |
| عمر السيرفر | `X Days, Y Hours` منذ `started_at` |
| الوقت المتبقي | `X Days, Y Hours` حتى `expires_at` |
| الحالة | Active / Expired / Ended Manually / No Server Available |
| زر الانضمام | `Join Server` (Custom ID ثابت: `robrun:join`) |
| الفوتر | نص مخصص |

- عند الانتهاء أو الإنهاء اليدوي **يتحول الزر تلقائيًا** إلى تعطيل + النص/الإيموجي غير النشط.
- الضغط على الزر يعطي ردًا خاصًا (Ephemeral) فقط للعضو، إما نجاح أو سبب الرفض (مكرر / مكتمل / منتهي / لا يوجد سيرفر).

## 3. دورة الحياة والحالة

- **Start Server**: ينشئ جلسة جديدة `active` مع `started_at = now (UTC)` و`expires_at = started_at + 168h`، وينشر لوحة جديدة لهذه الجلسة.
- **End Server**: يحوّل الحالة إلى `ended` ويحدّث نفس رسالة اللوحة إلى «Ended Manually» مع الاحتفاظ بكل المشاركين.
- **Restart / Start New Cycle**: ينهي الجلسة الحالية (ويُبقي لوحتها في السجل) ثم يبدأ جلسة جديدة من الصفر.
- **Refresh Discord Panel**: يعيد تحديث رسالة اللوحة الحالية (ولا ينشئ نسخة جديدة).
- **Change Channel**: ينقل اللوحة إلى قناة أخرى. تُحذف رسالة Robrun القديمة فقط — لا تُحذف أي رسالة أخرى.
- **Simulate 7-Day Expiry**: أداة إدارية للاختبار تضع `expires_at` في الماضي لتتحول الجلسة إلى `expired` فورًا.

المصدر الوحيد للحقيقة هو Turso:
- إذا كان البوت متوقفًا عند لحظة الانتهاء، فأول تشغيل (خلال 3 ثوانٍ من الجاهزية) يستدعي `expireDueRobrunSessions()` ويحدّث اللوحة.
- كل قراءة للحالة / محاولة انضمام تتحقق أيضًا من `expires_at`، لذا لا يعتمد الانتهاء على مؤقت الذاكرة إطلاقًا.
- إذا حُذفت رسالة اللوحة، يكتشفها الفحص الدوري (كل 5 دقائق) ويعيد إنشاءها مرة واحدة لنفس الجلسة.
- عند تغيّر لا يستحق تحديث اللوحة، يتخطى الفحص الدوري التعديل (توقيع محتوى) لتقليل استهلاك Discord API.

## 4. المشاركون

- Join من Discord و«Add Participant» من لوحة التحكم يستخدمان نفس طبقة البيانات.
- قيد فريد في قاعدة البيانات: `UNIQUE(session_id, user_id)` يمنع التكرار حتى مع الضغط المتزامن.
- العدّاد يُقرأ دائمًا من `robrun_participants` (COUNT).
- لوحة التحكم تدعم البحث عن عضو بالاسم أو لصق `User ID`، مع إظهار من غادر السيرفر لاحقًا.
- إزالة العضو تحذف سجل المشاركة في الجلسة فقط، ولا تمس حسابه أو رتبه.

## 5. السجل (History)

- كل جلسة تبقى في `robrun_sessions` ولا تُحذف عند بدء جلسة جديدة.
- تظهر: الرقم، الكود، وقت البداية/النهاية، المدة، الحالة، عدد المشاركين.
- زر **تفاصيل** يعرض قائمة المشاركين لتلك الجلسة.
- زر **CSV** يصدّر المشاركين (يدعم العربية عبر BOM).

## 6. التخصيص والمتغيرات

كل النصوص في **Robrun Customization** قابلة للتعديل، وتدعم المتغيرات:

`{server_code}` `{joined_count}` `{server_age}` `{remaining_time}` `{started_at}` `{expires_at}` `{server_status}` `{status_emoji}` `{members_emoji}` `{time_emoji}` `{code_emoji}` `{title}` `{guild_name}` `{bot_name}` `{max_participants}` `{session_id}` `{age_days}` `{age_hours}` `{remaining_days}` `{remaining_hours}`

- الإيموجي المخصص: أدخل `ID` إيموجي من السيرفر، أو `<:name:id>` / `<a:name:id>`، أو إيموجي Unicode.
- أي متغير غير معروف أو قيمته فارغة يُحذف تلقائيًا (لا يظهر `{token}` أو `undefined`).
- **Live Preview** يعرض النتيجة كما ستظهر في Discord (بدون إرسال أي رسالة) ويمكن تجربة الحالات الأربع.

## 7. الأمان

- جميع مسارات `/api/robrun/*` محمية بجلسة الدخول الحالية **وأيضًا** بفحص صلاحية `Administrator` للعضو في السيرفر.
- لا يستطيع المتصفح أو أي مستخدم غير أدمن تنفيذ Start/End/Restart أو تعديل الإعدادات أو إدارة المشاركين.
- الكود يُعرض داخل `code block` ولا يُخزَّن أي توكن أو سر في جداول Robrun.
- رفع الصور يتحقق من التوقيع الحقيقي للملف (PNG/JPEG/WEBP/GIF) وبحد أقصى 4MB، ويُرفض أي نوع آخر.

## 8. الجداول

| الجدول | الغرض |
|---|---|
| `robrun_settings` | إعدادات السيرفر الواحد: القناة، رسالة اللوحة، النصوص، الإيموجيات، الصورة، الزر |
| `robrun_sessions` | كل جلسات Robrun: `started_at` / `expires_at` / `status` / `ended_at` / رسالة اللوحة |
| `robrun_participants` | مشاركو كل جلسة + قيد فريد `(session_id, user_id)` |

الترحيل idempotent (`CREATE TABLE/INDEX IF NOT EXISTS`) ويُنفَّذ عند كل إقلاع.

## 9. الاختبارات

```bash
npm run build              # TypeScript
npm run test:robrun        # 14 اختبار قاعدة بيانات + منطق اللوحة (DB محلية معزولة)
npm run test:robrun:http   # 15 اختبار HTTP للمسارات + الصلاحيات + رفع الصور
npm run test:turso         # فحص قراءة فقط لاتصال Turso الحقيقي
npm run test:speaking
npm run test:navigation
```

اختبارات Robrun تستخدم قاعدة `file:` مؤقتة ولا تلمس قاعدة الإنتاج.

## 10. القيود المعروفة

- اللوحة تفترض سيرفر Discord واحد (`GUILD_ID`) كما هو معمار المشروع الحالي.
- الصورة المرفوعة تُخزَّن كـ BLOB داخل Turso (حد 4MB)؛ الصور الكبيرة جدًا يُفضَّل استخدام رابط مباشر.
- دقة عرض الوقت «أيام/ساعات»، لذا قد يبدو الوقت المتبقي ثابتًا خلال الساعة نفسها حتى التحديث الدوري.
- يلزم أن يملك البوت في قناة اللوحة: View Channel / Send Messages / Read Message History.
- لا توجد أوامر Slash جديدة، ولم يتم تغيير تسجيل الأوامر.
```

## 7. الفروقات الكاملة للملفات المعدّلة

### `package.json`

```diff
diff --git a/package.json b/package.json
index c2ca5b3..194cb6f 100644
--- a/package.json
+++ b/package.json
@@ -14,7 +14,9 @@
     "deploy:commands": "tsx src/index.ts --deploy-commands",
     "test:turso": "tsx scripts/test-turso.ts",
     "test:speaking": "tsx scripts/test-speaking.ts",
-    "test:navigation": "tsx scripts/test-navigation.ts"
+    "test:navigation": "tsx scripts/test-navigation.ts",
+    "test:robrun": "tsx scripts/test-robrun.ts",
+    "test:robrun:http": "tsx scripts/test-robrun-http.ts"
   },
   "dependencies": {
     "@libsql/client": "^0.18.0",
```

### `public/app.js`

```diff
diff --git a/public/app.js b/public/app.js
index 249dd15..427494c 100644
--- a/public/app.js
+++ b/public/app.js
@@ -2541,6 +2541,951 @@ async function saveSettings(btn) {
   finally { btn.disabled = false; btn.textContent = orig; }
 }
 
+// ============================================================
+// Robrun Manager
+// ============================================================
+let robrunCache = null;
+let robrunTickTimer = null;
+let robrunLiveTimer = null;
+let robrunLiveState = null;
+let robrunMemberSearchTimer = null;
+let robrunMemberResults = [];
+let robrunSelectedMember = null;
+let robrunPreviewTimer = null;
+
+const ROBRUN_STATUS_META = {
+  active: { cls: 'success', ar: 'نشط', en: 'Active' },
+  expired: { cls: 'danger', ar: 'منتهي', en: 'Expired' },
+  ended: { cls: 'warn', ar: 'مغلق يدويًا', en: 'Ended' },
+  unavailable: { cls: 'muted', ar: 'غير متاح', en: 'Unavailable' },
+};
+
+const ROBRUN_TEXT_META = [
+  ['code', 'نص كود السيرفر (يظهر عند Active فقط)', 'server_code, code_emoji'],
+  ['members', 'سطر عدد المشاركين', 'joined_count, members_emoji'],
+  ['age', 'سطر عمر السيرفر', 'server_age, time_emoji'],
+  ['remaining', 'سطر الوقت المتبقي', 'remaining_time, time_emoji'],
+  ['status', 'سطر الحالة', 'server_status, status_emoji'],
+  ['status_active', 'تسمية الحالة Active', ''],
+  ['status_expired', 'تسمية الحالة Expired', ''],
+  ['status_ended', 'تسمية الحالة Ended Manually', ''],
+  ['status_unavailable', 'تسمية حالة عدم التوفر', ''],
+  ['unavailable', 'رسالة عدم توفر سيرفر', 'guild_name, bot_name'],
+  ['expired', 'رسالة انتهاء المدة', 'server_code, guild_name'],
+  ['ended', 'رسالة الإنهاء اليدوي', 'server_code, guild_name'],
+  ['join_success', 'رسالة نجاح الانضمام', 'joined_count, server_code'],
+  ['join_already', 'رسالة مسجل مسبقًا', 'joined_count'],
+  ['join_expired', 'رسالة رفض: منتهي', ''],
+  ['join_unavailable', 'رسالة رفض: لا يوجد سيرفر', ''],
+  ['join_full', 'رسالة رفض: مكتمل', 'max_participants'],
+  ['join_error', 'رسالة رفض: خطأ', ''],
+  ['start_success', 'رسالة بدء السيرفر (Dashboard)', 'server_code'],
+  ['end_success', 'رسالة إنهاء السيرفر (Dashboard)', 'server_code'],
+  ['restart_success', 'رسالة إعادة التشغيل (Dashboard)', 'server_code'],
+  ['add_success', 'رسالة إضافة عضو (Dashboard)', 'joined_count'],
+  ['add_duplicate', 'رسالة عضو مكرر', ''],
+  ['add_full', 'رسالة اكتمال العدد', 'max_participants'],
+  ['remove_success', 'رسالة إزالة عضو', 'joined_count'],
+  ['remove_missing', 'رسالة عضو غير موجود', ''],
+  ['panel_footer', 'نص فوتر اللوحة', 'bot_name, guild_name'],
+  ['no_code', 'بديل عند عدم وجود كود', ''],
+  ['unknown_member', 'بديل عند عدم معرفة اسم العضو', ''],
+];
+
+const ROBRUN_EMOJI_META = [
+  ['title', 'إيموجي العنوان'],
+  ['status_active', 'إيموجي Active'],
+  ['status_expired', 'إيموجي Expired'],
+  ['status_ended', 'إيموجي Ended'],
+  ['status_unavailable', 'إيموجي Unavailable'],
+  ['members', 'إيموجي عدد المشاركين'],
+  ['time', 'إيموجي الوقت'],
+  ['code', 'إيموجي الكود'],
+  ['join', 'إيموجي زر الانضمام'],
+];
+
+function robrunClearTimers() {
+  if (robrunTickTimer) { clearInterval(robrunTickTimer); robrunTickTimer = null; }
+  if (robrunLiveTimer) { clearInterval(robrunLiveTimer); robrunLiveTimer = null; }
+  if (robrunMemberSearchTimer) { clearTimeout(robrunMemberSearchTimer); robrunMemberSearchTimer = null; }
+  if (robrunPreviewTimer) { clearTimeout(robrunPreviewTimer); robrunPreviewTimer = null; }
+}
+
+function robrunFormatMs(ms) {
+  const safe = Math.max(0, Number(ms) || 0);
+  const days = Math.floor(safe / 86400000);
+  const hours = Math.floor((safe % 86400000) / 3600000);
+  return { text: `${days} Days, ${hours} Hours`, days, hours, ms: safe };
+}
+
+function robrunSessionTimes(session) {
+  if (!session) return { age: '0 Days, 0 Hours', remaining: '0 Days, 0 Hours', remainingMs: 0 };
+  const now = Date.now();
+  const start = Number(session.started_at) || 0;
+  const expires = Number(session.expires_at) || 0;
+  const ended = session.ended_at ? Number(session.ended_at) : (session.status === 'active' && now < expires ? now : expires);
+  return {
+    age: robrunFormatMs(ended - start).text,
+    remaining: robrunFormatMs(expires - now).text,
+    remainingMs: Math.max(0, expires - now),
+  };
+}
+
+function robrunEffectiveStatus(session) {
+  if (!session) return 'unavailable';
+  if (session.status === 'active') return Number(session.expires_at) <= Date.now() ? 'expired' : 'active';
+  if (session.status === 'expired') return 'expired';
+  if (session.status === 'ended') return 'ended';
+  return 'unavailable';
+}
+
+function robrunStatusBadge(status) {
+  const meta = ROBRUN_STATUS_META[status] || ROBRUN_STATUS_META.unavailable;
+  return `<span class="badge ${meta.cls}">${meta.en} · ${meta.ar}</span>`;
+}
+
+function robrunStatusLabel(settings, status) {
+  const value = settings?.texts?.[`status_${status}`];
+  if (value) return value;
+  return (ROBRUN_STATUS_META[status] || ROBRUN_STATUS_META.unavailable).en;
+}
+
+function robrunEmojiToken(raw) {
+  const value = String(raw || '').trim();
+  if (!value) return '';
+  const m = value.match(/^<a?:([A-Za-z0-9_~]+):(\d{17,20})>$/);
+  if (m) {
+    return `<img class="rb-emoji" src="https://cdn.discordapp.com/emojis/${m[2]}.${value.startsWith('<a:') ? 'gif' : 'png'}" alt="${escapeHtml(m[1])}">`;
+  }
+  if (/^\d{17,20}$/.test(value)) {
+    const found = (robrunCache?.guildEmojis || []).find((e) => e.id === value);
+    if (found) return `<img class="rb-emoji" src="${found.url}" alt="${escapeHtml(found.name)}">`;
+    return '';
+  }
+  return escapeHtml(value);
+}
+
+function robrunMd(text) {
+  const tokens = [];
+  let out = String(text == null ? '' : text).replace(/<a?:[A-Za-z0-9_~]+:\d{17,20}>/g, (match) => {
+    tokens.push(robrunEmojiToken(match));
+    return `\u0000${tokens.length - 1}\u0000`;
+  });
+  out = escapeHtml(out);
+  out = out.replace(/```([\s\S]*?)```/g, (_m, code) => `<pre class="rb-code">${code}</pre>`);
+  out = out.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
+  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
+  out = out.replace(/\n/g, '<br>');
+  out = out.replace(/\u0000(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || '');
+  return out;
+}
+
+function robrunRenderTemplate(template, vars) {
+  return String(template == null ? '' : template).replace(/\{(\w+)\}/g, (_m, key) => {
+    if (!Object.prototype.hasOwnProperty.call(vars, key)) return '';
+    const value = vars[key];
+    if (value === undefined || value === null) return '';
+    return String(value);
+  });
+}
+
+function robrunChannelOptions(selectedId) {
+  const channels = (discordChannels || []).filter((c) => c.type === 0 || c.type === 5);
+  if (channels.length === 0) return '<option value="">— لا توجد قنوات نصية —</option>';
+  return channels.map((c) => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>#${escapeHtml(c.name)}</option>`).join('');
+}
+
+function robrunStartTicker() {
+  if (robrunTickTimer) clearInterval(robrunTickTimer);
+  robrunTickTimer = setInterval(() => {
+    const session = robrunCache?.state?.currentSession;
+    const ageEl = document.getElementById('rb-age');
+    const remEl = document.getElementById('rb-remaining');
+    // Only stop the ticker here — the live poll must keep running so a
+    // server started elsewhere still appears without a manual refresh.
+    if (!ageEl && !remEl) {
+      if (robrunTickTimer) { clearInterval(robrunTickTimer); robrunTickTimer = null; }
+      return;
+    }
+    if (!session) return;
+    const times = robrunSessionTimes(session);
+    if (ageEl) ageEl.textContent = times.age;
+    if (remEl) remEl.textContent = times.remaining;
+    const pill = document.getElementById('rb-status-pill');
+    if (pill && robrunEffectiveStatus(session) === 'expired' && session.status === 'active') {
+      pill.className = 'badge danger';
+      pill.textContent = 'Expired · منتهي';
+    }
+  }, 1000);
+}
+
+function robrunStartLivePoll(handler) {
+  if (robrunLiveTimer) clearInterval(robrunLiveTimer);
+  robrunLiveTimer = setInterval(() => {
+    handler().catch((e) => console.warn('[Robrun] live poll failed:', e.message));
+  }, 3000);
+}
+
+function robrunSetText(id, text) {
+  const el = document.getElementById(id);
+  if (el) el.textContent = text;
+}
+
+/**
+ * Polls the lightweight live endpoint and patches the manager page in place.
+ * A full re-render only happens when the session itself or its effective
+ * status changes (start/end/restart/expiry), so typing is never disturbed
+ * by ordinary count/time updates.
+ */
+async function robrunPollManager() {
+  if (!document.getElementById('rb-manager-page')) { robrunClearTimers(); return; }
+  const live = await api('/api/robrun/live');
+  const prev = robrunLiveState;
+  const sessionId = live.session ? live.session.id : null;
+  const structChanged = !prev
+    || prev.sessionId !== sessionId
+    || prev.status !== live.status
+    || prev.hasSession !== !!live.session
+    || prev.channelId !== live.channelId
+    || prev.panelUrl !== live.panelUrl;
+
+  if (structChanged) {
+    await pageRobrun();
+    return;
+  }
+
+  robrunLiveState = {
+    sessionId,
+    status: live.status,
+    hasSession: !!live.session,
+    joinedCount: live.joinedCount,
+    channelId: live.channelId,
+    panelUrl: live.panelUrl,
+  };
+
+  if (robrunCache?.state) {
+    robrunCache.state.joinedCount = live.joinedCount;
+    robrunCache.state.status = live.status;
+    if (robrunCache.state.currentSession && live.session) {
+      Object.assign(robrunCache.state.currentSession, live.session);
+    }
+  }
+
+  robrunSetText('rb-joined-count', String(live.joinedCount));
+  robrunSetText('rb-age', live.age);
+  robrunSetText('rb-remaining', live.remaining);
+  robrunSetText('rb-status-label', live.statusText);
+  robrunSetText('rb-code-value', live.serverCode || '—');
+  const participantsBtn = document.getElementById('rb-participants-btn');
+  if (participantsBtn) participantsBtn.textContent = `👥 Participants (${live.joinedCount})`;
+}
+
+async function pageRobrun() {
+  robrunClearTimers();
+  contentArea.innerHTML = '<div class="loader">جارٍ تحميل Robrun Manager...</div>';
+  const data = await api('/api/robrun/state');
+  robrunCache = data;
+  const state = data.state;
+  const settings = state.settings;
+  const session = state.currentSession;
+  const status = state.status;
+  const times = session ? robrunSessionTimes(session) : { age: '0 Days, 0 Hours', remaining: '0 Days, 0 Hours' };
+  const channelKnown = !!(settings.channel_id && data.channelValidation?.ok);
+  const channelWarning = settings.channel_id && !data.channelValidation?.ok
+    ? `<div class="panel-desc" style="color:var(--warning)">⚠️ ${escapeHtml(data.channelValidation?.error || 'قناة اللوحة غير صالحة')}</div>`
+    : '';
+
+  const sessionCards = session ? `
+    <div class="grid">
+      <div class="card"><div class="label">📡 الحالة</div><div class="value" style="font-size:18px"><span id="rb-status-pill">${robrunStatusBadge(status)}</span></div><div class="sub" id="rb-status-label">${escapeHtml(robrunStatusLabel(settings, status))}</div></div>
+      <div class="card"><div class="label">🔑 كود السيرفر</div><div class="value" id="rb-code-value" style="font-size:16px;font-family:monospace">${escapeHtml(session.server_code || settings.server_code || '—')}</div><div class="sub">Session #${session.id}</div></div>
+      <div class="card"><div class="label">👥 المشاركون</div><div class="value" id="rb-joined-count">${state.joinedCount}</div><div class="sub">${settings.max_participants > 0 ? `الحد الأقصى: ${settings.max_participants}` : 'بلا حد أقصى'}</div></div>
+      <div class="card"><div class="label">⏳ عمر السيرفر</div><div class="value" id="rb-age" style="font-size:18px">${escapeHtml(times.age)}</div></div>
+      <div class="card"><div class="label">⌛ المتبقي</div><div class="value" id="rb-remaining" style="font-size:18px">${escapeHtml(times.remaining)}</div></div>
+      <div class="card"><div class="label">📁 القناة</div><div class="value" style="font-size:16px">${settings.channel_id ? escapeHtml(channelName(settings.channel_id)) : '—'}</div><div class="sub">${escapeHtml(settings.channel_id || '')}</div></div>
+      <div class="card"><div class="label">🚀 بدأ في</div><div class="value" style="font-size:14px">${formatDate(session.started_at)}</div></div>
+      <div class="card"><div class="label">🏁 ينتهي في</div><div class="value" style="font-size:14px">${formatDate(session.expires_at)}</div></div>
+    </div>` : `
+    <div class="panel">
+      <div class="panel-header"><div class="panel-title">🎯 لا يوجد سيرفر متاح حاليًا</div></div>
+      <div class="panel-desc">No Server Available — ابدأ سيرفر Robrun جديدًا من الزر أدناه. سيبدأ العداد من الصفر ويستمر 7 أيام كاملة.</div>
+      <div class="btn-row">
+        <button class="btn-primary" ${channelKnown ? '' : 'disabled'} onclick="robrunStartServer()">▶️ Start Server</button>
+        <button class="btn-secondary" onclick="navigate('robrun-customize')">🎨 تخصيص اللوحة أولًا</button>
+      </div>
+    </div>`;
+
+  contentArea.innerHTML = `
+    <div class="panel" id="rb-manager-page">
+      <div class="panel-header">
+        <div class="panel-title">🎯 Robrun Manager</div>
+        <div class="btn-row" style="margin:0">
+          <button class="btn-secondary" onclick="navigate('robrun')">🔄 تحديث</button>
+        </div>
+      </div>
+      <div class="panel-desc">
+        تحكم كامل في سيرفر Robrun: بدء/إنهاء/إعادة تشغيل، مدة 7 أيام محسوبة من وقت البدء، لوحة Discord دائمة واحدة، وتسجيل مشاركين حقيقي في Turso.
+      </div>
+      ${channelWarning}
+      ${!settings.channel_id ? '<div class="panel-desc" style="color:var(--warning)">⚠️ اختر قناة اللوحة أولًا قبل بدء السيرفر.</div>' : ''}
+      <div class="btn-row">
+        ${status === 'active' ? `
+          <button class="btn-danger" onclick="robrunEndServer()">⏹️ End Server</button>
+          <button class="btn-secondary" onclick="robrunRestartServer()">🔄 Restart Server</button>
+        ` : `
+          <button class="btn-primary" ${channelKnown ? '' : 'disabled'} onclick="robrunStartServer()">▶️ Start Server</button>
+          <button class="btn-secondary" ${channelKnown ? '' : 'disabled'} onclick="robrunRestartServer()">🔄 Start New Cycle</button>
+        `}
+        <button class="btn-secondary" ${session ? '' : 'disabled'} onclick="robrunRefreshPanel()">📡 Refresh Discord Panel</button>
+        ${state.panelUrl ? `<a class="btn-secondary" href="${escapeHtml(state.panelUrl)}" target="_blank" rel="noopener">↗️ فتح اللوحة في Discord</a>` : ''}
+        <button class="btn-secondary" onclick="navigate('robrun-customize')">🎨 Customization</button>
+        <button class="btn-secondary" id="rb-participants-btn" onclick="navigate('robrun-participants')">👥 Participants (${state.joinedCount})</button>
+        <button class="btn-secondary" onclick="navigate('robrun-history')">🕘 Session History</button>
+      </div>
+    </div>
+
+    ${sessionCards}
+
+    <div class="panel">
+      <div class="panel-header"><div class="panel-title">⚙️ إدارة سريعة</div></div>
+      <div class="form-grid">
+        <div class="form-row">
+          <label>قناة لوحة Robrun</label>
+          <div style="display:flex;gap:8px;flex-wrap:wrap">
+            <select id="rb-channel-select" style="flex:1;min-width:220px">${robrunChannelOptions(settings.channel_id)}</select>
+            <button class="btn-primary" onclick="robrunChangeChannel()">💾 حفظ القناة</button>
+          </div>
+          <span class="hint">عند تغيير القناة تُنشر لوحة جديدة هناك وتُحذف لوحة Robrun القديمة فقط — بدون حذف أي رسائل أخرى.</span>
+        </div>
+        <div class="form-row">
+          <label>كود السيرفر</label>
+          <div style="display:flex;gap:8px;flex-wrap:wrap">
+            <input id="rb-code-input" value="${escapeHtml(settings.server_code || '')}" maxlength="100" placeholder="مثال: Test" style="flex:1;min-width:220px">
+            <button class="btn-primary" onclick="robrunSaveCode()">💾 حفظ الكود</button>
+          </div>
+          <span class="hint">يتحدّث كود Session النشطة ولوحة Discord فورًا. اتركه فارغًا لإخفاء الكود.</span>
+        </div>
+        <div class="form-row">
+          <label>حالة اللوحة</label>
+          <div class="hint">${robrunStatusBadge(status)} ${session ? `— Session #${session.id}` : '— لا توجد جلسة'}</div>
+        </div>
+      </div>
+    </div>
+
+    <div class="panel">
+      <div class="panel-header"><div class="panel-title">🧪 أداة اختبار إدارية</div></div>
+      <div class="panel-desc">محاكاة انقضاء 7 أيام فورًا للجلسة النشطة (لتغيير حالتها إلى Expired واختبار تعطيل Join). هذه العملية حقيقية وتُحفظ في Turso.</div>
+      <div class="btn-row">
+        <button class="btn-secondary" ${status === 'active' ? '' : 'disabled'} onclick="robrunTestExpire()">⏱️ Simulate 7-Day Expiry</button>
+      </div>
+    </div>`;
+
+  robrunStartTicker();
+  robrunLiveState = {
+    sessionId: session ? session.id : null,
+    status,
+    hasSession: !!session,
+    joinedCount: state.joinedCount,
+    channelId: settings.channel_id,
+    panelUrl: state.panelUrl,
+  };
+  robrunStartLivePoll(robrunPollManager);
+}
+
+async function robrunStartServer() {
+  try {
+    await api('/api/robrun/server/start', { method: 'POST', body: JSON.stringify({}) });
+    toast('تم بدء سيرفر Robrun', 'success');
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunEndServer() {
+  if (!(await confirmModal('إنهاء Robrun', 'سيتم إغلاق الجلسة الحالية ومنع تسجيل أعضاء جدد، مع الاحتفاظ بكل المشاركين والسجل. هل تريد المتابعة؟'))) return;
+  try {
+    await api('/api/robrun/server/end', { method: 'POST', body: JSON.stringify({}) });
+    toast('تم إنهاء السيرفر', 'success');
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunRestartServer() {
+  if (!(await confirmModal('إعادة تشغيل Robrun', 'سيتم إنهاء الجلسة الحالية (مع حفظ سجلها) وبدء دورة جديدة من الصفر لمدة 7 أيام. هل تريد المتابعة؟'))) return;
+  try {
+    await api('/api/robrun/server/restart', { method: 'POST', body: JSON.stringify({}) });
+    toast('تم بدء دورة جديدة', 'success');
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunRefreshPanel() {
+  try {
+    await api('/api/robrun/panel/refresh', { method: 'POST', body: JSON.stringify({}) });
+    toast('تم تحديث لوحة Discord', 'success');
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunSaveCode() {
+  const input = document.getElementById('rb-code-input');
+  try {
+    const res = await api('/api/robrun/code', { method: 'POST', body: JSON.stringify({ code: input?.value || '' }) });
+    toast(res.panelUpdated ? 'تم حفظ الكود وتحديث اللوحة' : 'تم حفظ الكود', 'success');
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunChangeChannel() {
+  const select = document.getElementById('rb-channel-select');
+  const channelId = select?.value || '';
+  if (!channelId) { toast('اختر قناة أولًا', 'error'); return; }
+  try {
+    await api('/api/robrun/panel/channel', { method: 'POST', body: JSON.stringify({ channelId }) });
+    toast('تم حفظ القناة ونقل اللوحة', 'success');
+    await loadDiscordData();
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunTestExpire() {
+  if (!(await confirmModal('محاكاة الانتهاء', 'سيتم تعيين expires_at إلى الماضي فورًا وتتحول الجلسة إلى Expired. هل تريد المتابعة؟'))) return;
+  try {
+    await api('/api/robrun/test/expire', { method: 'POST', body: JSON.stringify({ confirm: true }) });
+    toast('تم محاكاة انتهاء المدة', 'success');
+    navigate('robrun');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+// ------------------------------------------------------------
+// Robrun Customization
+// ------------------------------------------------------------
+async function pageRobrunCustomize() {
+  robrunClearTimers();
+  contentArea.innerHTML = '<div class="loader">جارٍ تحميل التخصيصات...</div>';
+  const data = await api('/api/robrun/state');
+  robrunCache = data;
+  const state = data.state;
+  const settings = state.settings;
+  const imageSrc = settings.image_url || (settings.has_image ? `/api/robrun/image?t=${Date.now()}` : '');
+  const variables = (data.variables || []).map((v) => `<code>{${v.key}}</code>`).join(' ');
+
+  const textRows = ROBRUN_TEXT_META.filter(([key]) => key in settings.texts).map(([key, label, vars]) => `
+    <tr>
+      <td style="font-size:12px">${escapeHtml(label)}<br><code style="font-size:10px;color:#8e8e8e">${key}</code></td>
+      <td style="min-width:340px">
+        <textarea data-rb-text="${key}" rows="2" style="width:100%;font-family:monospace" oninput="robrunPreviewFromForm()">${escapeHtml(settings.texts[key] || '')}</textarea>
+        <div class="rb-var-hint">${vars ? vars.split(',').map((v) => `<code>{${v.trim()}}</code>`).join(' ') : '—'}</div>
+      </td>
+    </tr>`).join('');
+
+  const emojiRows = ROBRUN_EMOJI_META.filter(([key]) => key in settings.emojis).map(([key, label]) => `
+    <div class="form-row">
+      <label>${escapeHtml(label)} <code style="font-size:10px">{${key}}</code></label>
+      <div style="display:flex;gap:8px;align-items:center">
+        <input data-rb-emoji="${key}" value="${escapeHtml(settings.emojis[key] || '')}" maxlength="100" oninput="robrunPreviewFromForm()" style="flex:1">
+        <span class="rb-emoji-preview" data-rb-emoji-preview="${key}"></span>
+      </div>
+    </div>`).join('');
+
+  contentArea.innerHTML = `
+    <div class="panel">
+      <div class="panel-header">
+        <div class="panel-title">🎨 Robrun Customization</div>
+        <div class="btn-row" style="margin:0"><button class="btn-primary" onclick="robrunSaveSettings(this)">💾 Save All</button></div>
+      </div>
+      <div class="panel-desc">كل النصوص والإيموجيات قابلة للتعديل. المتغيرات المتاحة: ${variables}</div>
+    </div>
+
+    <div class="rb-custom-layout">
+      <div>
+        <div class="panel">
+          <div class="panel-header"><div class="panel-title">🪧 الهيدر والوصف</div></div>
+          <div class="form-grid">
+            <div class="form-row"><label>عنوان Robrun</label><input id="rb-title" value="${escapeHtml(settings.title)}" maxlength="200" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>إيموجي العنوان (Unicode / ID / &lt;:name:id&gt;)</label><input id="rb-title-emoji" value="${escapeHtml(settings.title_emoji)}" maxlength="100" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>الوصف</label><textarea id="rb-description" rows="3" oninput="robrunPreviewFromForm()">${escapeHtml(settings.description)}</textarea></div>
+            <div class="form-row"><label>فوتر اللوحة</label><input id="rb-footer" value="${escapeHtml(settings.footer_text)}" maxlength="1000" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>كود السيرفر</label><input id="rb-code" value="${escapeHtml(settings.server_code)}" maxlength="100" oninput="robrunPreviewFromForm()"><span class="hint">يُعرض داخل code block عند الحالة Active. لا تضع Tokens هنا.</span></div>
+          </div>
+        </div>
+
+        <div class="panel">
+          <div class="panel-header"><div class="panel-title">🖼️ الصورة</div></div>
+          <div class="form-grid">
+            <div class="form-row"><label>رابط صورة مباشر (PNG/JPG/WEBP)</label><input id="rb-image-url" value="${escapeHtml(settings.image_url || '')}" placeholder="https://..." oninput="robrunUpdateImagePreview(); robrunPreviewFromForm()"></div>
+            <div class="form-row">
+              <label>أو ارفع صورة من الجهاز (≤ 4MB)</label>
+              <input id="rb-image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange="robrunUploadImage(this)">
+              <span class="hint">تُحفظ الصورة داخل Turso وتُرفق فعليًا في رسالة Discord، لذلك تبقى بعد إعادة نشر البوت.</span>
+            </div>
+            <div class="form-row">
+              <label>معاينة الصورة</label>
+              <div class="rb-image-preview-box"><img id="rb-image-preview" src="${escapeHtml(imageSrc)}" alt="Robrun image" style="${imageSrc ? '' : 'display:none'}"></div>
+              <div class="btn-row">
+                <button class="btn-danger-ghost" onclick="robrunRemoveImage()">🗑️ إزالة الصورة</button>
+              </div>
+            </div>
+          </div>
+        </div>
+
+        <div class="panel">
+          <div class="panel-header"><div class="panel-title">🔘 زر الانضمام</div></div>
+          <div class="form-grid">
+            <div class="form-row"><label>نص الزر</label><input id="rb-button-label" value="${escapeHtml(settings.button_label)}" maxlength="80" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>إيموجي الزر</label><input id="rb-button-emoji" value="${escapeHtml(settings.button_emoji)}" maxlength="100" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>نمط الزر</label><select id="rb-button-style" onchange="robrunPreviewFromForm()">
+              ${(data.buttonStyles || ['Primary']).map((s) => `<option value="${s}" ${settings.button_style === s ? 'selected' : ''}>${s}</option>`).join('')}
+            </select></div>
+            <div class="form-row"><label>نص الزر عند عدم التوفر/الانتهاء</label><input id="rb-button-inactive-label" value="${escapeHtml(settings.button_inactive_label)}" maxlength="80" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>إيموجي الزر غير النشط</label><input id="rb-button-inactive-emoji" value="${escapeHtml(settings.button_inactive_emoji)}" maxlength="100" oninput="robrunPreviewFromForm()"></div>
+            <div class="form-row"><label>الحد الأقصى للمشاركين (0 = بلا حد)</label><input id="rb-max-participants" type="number" min="0" max="100000" value="${settings.max_participants}" oninput="robrunPreviewFromForm()"></div>
+          </div>
+        </div>
+
+        <div class="panel">
+          <div class="panel-header"><div class="panel-title">🔣 الإيموجيات</div></div>
+          <div class="form-grid">${emojiRows}</div>
+        </div>
+
+        <div class="panel">
+          <div class="panel-header"><div class="panel-title">📝 النصوص</div></div>
+          <div style="overflow:auto"><table class="table"><thead><tr><th>الحقل</th><th>القيمة (تدعم المتغيرات)</th></tr></thead><tbody>${textRows}</tbody></table></div>
+        </div>
+
+        <div class="panel">
+          <div class="btn-row" style="margin:0"><button class="btn-primary" onclick="robrunSaveSettings(this)">💾 Save All Settings</button></div>
+        </div>
+      </div>
+
+      <div class="rb-preview-column">
+        <div class="panel">
+          <div class="panel-header"><div class="panel-title">👁️ Live Preview</div></div>
+          <div class="rb-preview-toolbar">
+            <label>حالة المعاينة:</label>
+            <select id="rb-preview-mode" onchange="robrunPreviewFromForm()">
+              <option value="active">Active</option>
+              <option value="expired">Expired</option>
+              <option value="ended">Ended Manually</option>
+              <option value="unavailable">Unavailable</option>
+            </select>
+          </div>
+          <div id="rb-preview-body" class="rb-preview"></div>
+          <div class="hint">المعاينة تستخدم بيانات تجريبية ولا ترسل أي رسالة إلى Discord.</div>
+        </div>
+      </div>
+    </div>`;
+
+  ROBRUN_EMOJI_META.forEach(([key]) => robrunUpdateEmojiPreview(key));
+  robrunPreviewFromForm();
+}
+
+function robrunUpdateImagePreview() {
+  const input = document.getElementById('rb-image-url');
+  const img = document.getElementById('rb-image-preview');
+  if (!img) return;
+  const hasUpload = !!robrunCache?.state?.settings?.has_image;
+  const src = (input?.value || '').trim() || (hasUpload ? `/api/robrun/image?t=${Date.now()}` : '');
+  if (src) { img.src = src; img.style.display = ''; }
+  else { img.removeAttribute('src'); img.style.display = 'none'; }
+}
+
+function robrunUpdateEmojiPreview(key) {
+  const input = document.querySelector(`[data-rb-emoji="${key}"]`);
+  const target = document.querySelector(`[data-rb-emoji-preview="${key}"]`);
+  if (!target) return;
+  target.innerHTML = robrunEmojiToken(input?.value || '');
+}
+
+function robrunFormValue(id, fallback) {
+  const el = document.getElementById(id);
+  return el ? el.value : (fallback ?? '');
+}
+
+function robrunPreviewFromForm() {
+  const box = document.getElementById('rb-preview-body');
+  if (!box) return;
+  const status = robrunFormValue('rb-preview-mode', 'active') || 'active';
+  const texts = {};
+  document.querySelectorAll('[data-rb-text]').forEach((el) => { texts[el.getAttribute('data-rb-text')] = el.value; });
+  const emojis = {};
+  document.querySelectorAll('[data-rb-emoji]').forEach((el) => { emojis[el.getAttribute('data-rb-emoji')] = el.value; });
+
+  const title = robrunFormValue('rb-title', 'Robrun') || 'Robrun';
+  const code = (robrunFormValue('rb-code', '') || '').trim();
+  const description = robrunFormValue('rb-description', '');
+  const footer = robrunFormValue('rb-footer', '');
+  const buttonLabel = robrunFormValue('rb-button-label', 'Join Server') || 'Join Server';
+  const buttonEmoji = robrunFormValue('rb-button-emoji', '');
+  const inactiveLabel = robrunFormValue('rb-button-inactive-label', 'Join Server') || 'Join Server';
+  const inactiveEmoji = robrunFormValue('rb-button-inactive-emoji', '');
+  const imageUrl = (robrunFormValue('rb-image-url', '') || '').trim();
+  const hasUpload = !!robrunCache?.state?.settings?.has_image;
+
+  const statusEmoji = emojis[`status_${status}`] || '';
+  const vars = {
+    server_code: code || 'Test',
+    joined_count: 12,
+    server_age: '3 Days, 12 Hours',
+    remaining_time: status === 'active' ? '3 Days, 12 Hours' : '0 Days, 0 Hours',
+    started_at: '2026-12-06 12:00 UTC',
+    expires_at: '2026-12-13 12:00 UTC',
+    server_status: texts[`status_${status}`] || (ROBRUN_STATUS_META[status] || ROBRUN_STATUS_META.unavailable).en,
+    status_emoji: statusEmoji,
+    members_emoji: emojis.members || '',
+    time_emoji: emojis.time || '',
+    code_emoji: emojis.code || '',
+    title,
+    guild_name: 'Blade X',
+    bot_name: 'Blade X',
+    max_participants: robrunFormValue('rb-max-participants', '0') || '0',
+    session_id: 1,
+    age_days: 3,
+    age_hours: 12,
+    remaining_days: 3,
+    remaining_hours: 12,
+  };
+
+  const lines = [];
+  if (status === 'active' && code) {
+    const line = robrunRenderTemplate(texts.code || '', vars);
+    if (line) lines.push(line);
+  }
+  if (status !== 'unavailable') {
+    ['members', 'age', 'remaining', 'status'].forEach((key) => {
+      const line = robrunRenderTemplate(texts[key] || '', vars);
+      if (line) lines.push(line);
+    });
+  } else {
+    const statusLine = robrunRenderTemplate(texts.status || '', vars);
+    if (statusLine) lines.push(statusLine);
+    const unavailable = robrunRenderTemplate(texts.unavailable || '', vars);
+    if (unavailable) lines.push(unavailable);
+  }
+  if (status === 'expired') {
+    const expired = robrunRenderTemplate(texts.expired || '', vars);
+    if (expired) lines.push(expired);
+  } else if (status === 'ended') {
+    const ended = robrunRenderTemplate(texts.ended || '', vars);
+    if (ended) lines.push(ended);
+  }
+
+  const titleEmoji = robrunEmojiToken(robrunFormValue('rb-title-emoji', ''));
+  const imageSrc = imageUrl || (hasUpload ? `/api/robrun/image?t=${Date.now()}` : '');
+  const active = status === 'active';
+  const accent = active ? 'active' : (status === 'unavailable' ? 'unavailable' : 'inactive');
+  const btnEmoji = robrunEmojiToken(active ? buttonEmoji : inactiveEmoji);
+  const footerText = robrunRenderTemplate(footer || texts.panel_footer || '', vars);
+
+  box.innerHTML = `
+    <div class="rb-container rb-accent-${accent}">
+      <div class="rb-heading">${titleEmoji ? titleEmoji + ' ' : ''}${escapeHtml(title)}</div>
+      ${description ? `<div class="rb-desc">${robrunMd(robrunRenderTemplate(description, vars))}</div>` : ''}
+      ${imageSrc ? `<img class="rb-image" src="${escapeHtml(imageSrc)}" alt="Robrun">` : ''}
+      <div class="rb-divider"></div>
+      <div class="rb-details">${lines.map((l) => `<div class="rb-line">${robrunMd(l)}</div>`).join('')}</div>
+      <div class="rb-divider"></div>
+      <div class="rb-button ${active ? '' : 'disabled'}">${btnEmoji ? btnEmoji + ' ' : ''}${escapeHtml(active ? buttonLabel : inactiveLabel)}</div>
+      ${footerText ? `<div class="rb-footer">${robrunMd(footerText)}</div>` : ''}
+    </div>`;
+}
+
+async function robrunSaveSettings(btn) {
+  const orig = btn.textContent;
+  btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
+  try {
+    const texts = {};
+    document.querySelectorAll('[data-rb-text]').forEach((el) => { texts[el.getAttribute('data-rb-text')] = el.value; });
+    const emojis = {};
+    document.querySelectorAll('[data-rb-emoji]').forEach((el) => { emojis[el.getAttribute('data-rb-emoji')] = el.value; });
+
+    const body = {
+      title: robrunFormValue('rb-title'),
+      title_emoji: robrunFormValue('rb-title-emoji'),
+      description: robrunFormValue('rb-description'),
+      footer_text: robrunFormValue('rb-footer'),
+      server_code: robrunFormValue('rb-code'),
+      image_url: robrunFormValue('rb-image-url'),
+      button_label: robrunFormValue('rb-button-label'),
+      button_emoji: robrunFormValue('rb-button-emoji'),
+      button_style: robrunFormValue('rb-button-style'),
+      button_inactive_label: robrunFormValue('rb-button-inactive-label'),
+      button_inactive_emoji: robrunFormValue('rb-button-inactive-emoji'),
+      max_participants: Number(robrunFormValue('rb-max-participants', '0')) || 0,
+      texts,
+      emojis,
+    };
+    const res = await api('/api/robrun/settings', { method: 'PUT', body: JSON.stringify(body) });
+    toast(res.panelError ? `تم الحفظ، لكن تحديث اللوحة فشل: ${res.panelError}` : 'تم حفظ كل الإعدادات', res.panelError ? 'error' : 'success');
+    await loadDiscordData();
+    navigate('robrun-customize');
+  } catch (e) {
+    toast(e.message, 'error');
+  } finally {
+    btn.disabled = false; btn.textContent = orig;
+  }
+}
+
+async function robrunUploadImage(input) {
+  const file = input?.files && input.files[0];
+  if (!file) return;
+  if (file.size > 4 * 1024 * 1024) { toast('حجم الصورة أكبر من 4MB', 'error'); return; }
+  try {
+    const res = await fetch('/api/robrun/image', {
+      method: 'POST',
+      credentials: 'include',
+      headers: { 'Content-Type': file.type || 'application/octet-stream' },
+      body: file,
+    });
+    const data = await res.json().catch(() => ({ error: res.statusText }));
+    if (!res.ok) throw new Error(data.error || 'Upload failed');
+    toast('تم رفع الصورة وحفظها', 'success');
+    navigate('robrun-customize');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunRemoveImage() {
+  if (!(await confirmModal('إزالة الصورة', 'هل تريد إزالة صورة Robrun الحالية؟'))) return;
+  try {
+    await api('/api/robrun/image', { method: 'DELETE' });
+    toast('تمت إزالة الصورة', 'success');
+    navigate('robrun-customize');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+// ------------------------------------------------------------
+// Robrun Participants
+// ------------------------------------------------------------
+async function pageRobrunParticipants() {
+  robrunClearTimers();
+  contentArea.innerHTML = '<div class="loader">جارٍ تحميل المشاركين...</div>';
+  const [data, participantsData] = await Promise.all([
+    api('/api/robrun/state'),
+    api('/api/robrun/participants'),
+  ]);
+  robrunCache = data;
+  const state = data.state;
+  const session = participantsData.session || state.currentSession;
+  const participants = participantsData.participants || [];
+  const active = state.status === 'active';
+
+  contentArea.innerHTML = `
+    <div class="panel" id="rb-participants-page">
+      <div class="panel-header">
+        <div class="panel-title">👥 Participants Management</div>
+        <div class="btn-row" style="margin:0">
+          <button class="btn-secondary" onclick="navigate('robrun-participants')">🔄 تحديث</button>
+          <button class="btn-secondary" onclick="navigate('robrun')">🎯 Robrun Manager</button>
+        </div>
+      </div>
+      <div class="panel-desc">
+        ${session ? `الجلسة #${session.id} · ${robrunStatusBadge(robrunEffectiveStatus(session))} · العدد الحقيقي: <b>${participants.length}</b>` : 'لا توجد جلسة حالية.'}
+      </div>
+      ${!active ? '<div class="panel-desc" style="color:var(--warning)">⚠️ الجلسة غير نشطة — لا يمكن إضافة أعضاء جدد، لكن يمكن عرض السجل.</div>' : ''}
+
+      <div class="form-grid">
+        <div class="form-row">
+          <label>Add Participant — ابحث عن عضو أو الصق User ID</label>
+          <div style="display:flex;gap:8px;flex-wrap:wrap">
+            <input id="rb-member-search" placeholder="اسم العضو أو User ID" style="flex:1;min-width:240px" ${active ? '' : 'disabled'} oninput="robrunSearchMembers(this.value)">
+            <button class="btn-primary" ${active ? '' : 'disabled'} onclick="robrunAddParticipant()">➕ Add Participant</button>
+          </div>
+          <div id="rb-member-results" class="rb-member-results"></div>
+          <div id="rb-selected-member" class="rb-selected-member"></div>
+        </div>
+      </div>
+    </div>
+
+    <div class="panel">
+      <div class="panel-header"><div class="panel-title">📋 قائمة المشاركين</div></div>
+      ${participants.length === 0
+        ? '<div class="empty">لا يوجد مشاركون في هذه الجلسة بعد.</div>'
+        : `<table class="table"><thead><tr><th>العضو</th><th>Username</th><th>User ID</th><th>تاريخ الانضمام</th><th>المصدر</th><th>الحالة</th><th></th></tr></thead><tbody>
+          ${participants.map((p) => `<tr>
+            <td style="display:flex;align-items:center;gap:8px">
+              ${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="" style="width:28px;height:28px;border-radius:50%">` : '<span class="rb-avatar-fallback">👤</span>'}
+              <span>${escapeHtml(p.display_name || p.username || p.user_id)}</span>
+            </td>
+            <td>${p.username ? '@' + escapeHtml(p.username) : '—'}</td>
+            <td><code>${escapeHtml(p.user_id)}</code></td>
+            <td>${formatDate(p.joined_at)}</td>
+            <td><span class="badge ${p.registration_source === 'dashboard' ? 'info' : 'success'}">${p.registration_source === 'dashboard' ? 'Dashboard' : 'Join'}</span></td>
+            <td>${p.currently_in_guild === false ? '<span class="badge muted">غادر السيرفر</span>' : '<span class="badge success">مسجل</span>'}</td>
+            <td><button class="btn-danger-ghost" onclick="robrunRemoveParticipant('${escapeHtml(p.user_id)}')">إزالة</button></td>
+          </tr>`).join('')}
+        </tbody></table>`}
+    </div>`;
+
+  robrunSelectedMember = null;
+  robrunLiveState = {
+    sessionId: session ? session.id : null,
+    status: state.status,
+    hasSession: !!session,
+    joinedCount: participants.length,
+    channelId: state.settings.channel_id,
+    panelUrl: state.panelUrl,
+  };
+  robrunStartLivePoll(robrunPollParticipants);
+}
+
+/** Refreshes the list when someone joins/leaves via Discord, keeping the search box intact. */
+async function robrunPollParticipants() {
+  if (!document.getElementById('rb-participants-page')) { robrunClearTimers(); return; }
+  const live = await api('/api/robrun/live');
+  const prev = robrunLiveState;
+  const sessionId = live.session ? live.session.id : null;
+  const changed = !prev
+    || prev.status !== live.status
+    || prev.sessionId !== sessionId
+    || prev.joinedCount !== live.joinedCount;
+  if (!changed) return;
+
+  const query = document.getElementById('rb-member-search')?.value || '';
+  const selectedId = robrunSelectedMember?.id || null;
+  await pageRobrunParticipants();
+  const input = document.getElementById('rb-member-search');
+  if (input && query) input.value = query;
+  if (selectedId) robrunPickMember(selectedId);
+}
+
+async function robrunSearchMembers(query) {
+  const q = String(query || '').trim();
+  const resultsBox = document.getElementById('rb-member-results');
+  robrunSelectedMember = null;
+  const selectedBox = document.getElementById('rb-selected-member');
+  if (selectedBox) selectedBox.innerHTML = '';
+  if (!resultsBox) return;
+  if (robrunMemberSearchTimer) clearTimeout(robrunMemberSearchTimer);
+  if (q.length < 2) { resultsBox.innerHTML = ''; return; }
+  robrunMemberSearchTimer = setTimeout(async () => {
+    try {
+      const members = await api(`/api/discord/members?q=${encodeURIComponent(q)}`);
+      robrunMemberResults = Array.isArray(members) ? members : [];
+      if (robrunMemberResults.length === 0) {
+        resultsBox.innerHTML = '<div class="hint">لا توجد نتائج — يمكنك لصق User ID مباشرة.</div>';
+        return;
+      }
+      resultsBox.innerHTML = robrunMemberResults.map((m) => `
+        <div class="rb-member-item" onclick="robrunPickMember('${m.id}')">
+          <img src="${escapeHtml(m.avatar)}" alt="" class="rb-member-avatar">
+          <div><div class="rb-member-name">${escapeHtml(m.displayName)}</div><div class="rb-member-user">@${escapeHtml(m.username)}</div></div>
+        </div>`).join('');
+    } catch (e) {
+      resultsBox.innerHTML = `<div class="hint" style="color:var(--danger)">${escapeHtml(e.message)}</div>`;
+    }
+  }, 300);
+}
+
+function robrunPickMember(id) {
+  const member = robrunMemberResults.find((m) => m.id === id);
+  if (!member) return;
+  robrunSelectedMember = member;
+  const box = document.getElementById('rb-selected-member');
+  const search = document.getElementById('rb-member-search');
+  if (search) search.value = member.displayName;
+  if (box) {
+    box.innerHTML = `<div class="rb-selected-chip"><img src="${escapeHtml(member.avatar)}" alt="" class="rb-member-avatar"> <b>${escapeHtml(member.displayName)}</b> <span>@${escapeHtml(member.username)} · ${escapeHtml(member.id)}</span></div>`;
+  }
+}
+
+async function robrunAddParticipant() {
+  const input = document.getElementById('rb-member-search');
+  const raw = robrunSelectedMember?.id || (input?.value || '').trim();
+  if (!/^\d{17,20}$/.test(raw)) { toast('اختر عضوًا من النتائج أو الصق User ID صالحًا', 'error'); return; }
+  try {
+    await api('/api/robrun/participants', { method: 'POST', body: JSON.stringify({ userId: raw }) });
+    toast('تمت إضافة العضو وتحديث اللوحة', 'success');
+    navigate('robrun-participants');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+async function robrunRemoveParticipant(userId) {
+  if (!(await confirmModal('إزالة مشارك', 'سيتم إزالة العضو من قائمة المشاركين فقط، دون حذف حسابه أو رتبه أو أي صلاحيات Discord. هل تريد المتابعة؟'))) return;
+  try {
+    await api(`/api/robrun/participants/${encodeURIComponent(userId)}`, { method: 'DELETE' });
+    toast('تمت إزالة العضو وتحديث العدد', 'success');
+    navigate('robrun-participants');
+  } catch (e) { toast(e.message, 'error'); }
+}
+
+// ------------------------------------------------------------
+// Robrun History
+// ------------------------------------------------------------
+async function pageRobrunHistory() {
+  robrunClearTimers();
+  contentArea.innerHTML = '<div class="loader">جارٍ تحميل سجل الجلسات...</div>';
+  const data = await api('/api/robrun/history');
+  const sessions = data.sessions || [];
+
+  contentArea.innerHTML = `
+    <div class="panel">
+      <div class="panel-header">
+        <div class="panel-title">🕘 Session History</div>
+        <div class="btn-row" style="margin:0">
+          <button class="btn-secondary" onclick="navigate('robrun-history')">🔄 تحديث</button>
+          <button class="btn-secondary" onclick="navigate('robrun')">🎯 Robrun Manager</button>
+        </div>
+      </div>
+      <div class="panel-desc">سجل دائم لكل دورات Robrun. الجلسات السابقة لا تُحذف عند بدء جلسة جديدة، ولا يمكن تحويل جلسة منتهية إلى نشطة.</div>
+      ${sessions.length === 0 ? '<div class="empty">لا توجد جلسات سابقة بعد.</div>' : `
+      <table class="table">
+        <thead><tr><th>#</th><th>الكود</th><th>البداية</th><th>النهاية</th><th>المدة</th><th>الحالة</th><th>المشاركون</th><th></th></tr></thead>
+        <tbody>
+          ${sessions.map((s) => `<tr>
+            <td>${s.id}</td>
+            <td><code>${escapeHtml(s.server_code || '—')}</code></td>
+            <td>${formatDate(s.started_at)}</td>
+            <td>${s.ended_at ? formatDate(s.ended_at) : '—'}</td>
+            <td>${escapeHtml(s.duration || '—')}</td>
+            <td>${robrunStatusBadge(s.status)}</td>
+            <td>${s.participant_count ?? 0}</td>
+            <td style="white-space:nowrap">
+              <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="robrunShowSession(${s.id})">👁️ تفاصيل</button>
+              <a class="btn-secondary" style="padding:5px 10px;font-size:12px" href="/api/robrun/history/${s.id}/export">⬇️ CSV</a>
+            </td>
+          </tr>`).join('')}
+        </tbody>
+      </table>`}
+      <div id="rb-session-details" style="margin-top:16px"></div>
+    </div>`;
+
+  robrunCache = await api('/api/robrun/state');
+}
+
+async function robrunShowSession(id) {
+  const box = document.getElementById('rb-session-details');
+  if (!box) return;
+  box.innerHTML = '<div class="loader">جارٍ تحميل التفاصيل...</div>';
+  try {
+    const data = await api(`/api/robrun/history/${id}`);
+    const s = data.session;
+    const participants = data.participants || [];
+    box.innerHTML = `
+      <div class="panel" style="background:var(--bg-elev-2)">
+        <div class="panel-header"><div class="panel-title">الجلسة #${s.id} · ${robrunStatusBadge(s.status)}</div></div>
+        <div class="grid">
+          <div class="card"><div class="label">🔑 الكود</div><div class="value" style="font-size:16px;font-family:monospace">${escapeHtml(s.server_code || '—')}</div></div>
+          <div class="card"><div class="label">🚀 البداية</div><div class="value" style="font-size:13px">${formatDate(s.started_at)}</div></div>
+          <div class="card"><div class="label">🏁 النهاية</div><div class="value" style="font-size:13px">${s.ended_at ? formatDate(s.ended_at) : '—'}</div></div>
+          <div class="card"><div class="label">⏱️ المدة</div><div class="value" style="font-size:16px">${escapeHtml(s.duration || '—')}</div></div>
+          <div class="card"><div class="label">👥 المشاركون</div><div class="value">${participants.length}</div></div>
+        </div>
+        ${participants.length === 0 ? '<div class="empty">لا يوجد مشاركون في هذه الجلسة.</div>' : `
+        <table class="table" style="margin-top:12px"><thead><tr><th>العضو</th><th>Username</th><th>User ID</th><th>الانضمام</th><th>المصدر</th></tr></thead><tbody>
+          ${participants.map((p) => `<tr>
+            <td>${escapeHtml(p.display_name || p.username || p.user_id)}</td>
+            <td>${p.username ? '@' + escapeHtml(p.username) : '—'}</td>
+            <td><code>${escapeHtml(p.user_id)}</code></td>
+            <td>${formatDate(p.joined_at)}</td>
+            <td>${escapeHtml(p.registration_source)}</td>
+          </tr>`).join('')}
+        </tbody></table>`}
+      </div>`;
+    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
+  } catch (e) {
+    box.innerHTML = `<div class="panel-desc" style="color:var(--danger)">${escapeHtml(e.message)}</div>`;
+  }
+}
+
 // ============================================================
 // Router
 // ============================================================
@@ -2564,6 +3509,10 @@ const pages = {
   emojis: { title: 'Emoji Manager', subtitle: 'إدارة الإيموجيات', fn: pageEmojis },
   builder: { title: 'Message Builder', subtitle: 'إنشاء رسائل Discord', fn: pageBuilder },
     'movie-customizer': { title: 'Movie Night Customizer', subtitle: 'تخصيص رسائل وإيموجيات السينما', fn: pageMovieCustomizer },
+  robrun: { title: 'Robrun Manager', subtitle: 'إدارة سيرفر Robrun بدورة 7 أيام', fn: pageRobrun },
+  'robrun-customize': { title: 'Robrun Customization', subtitle: 'تخصيص نصوص وإيموجيات وصورة اللوحة', fn: pageRobrunCustomize },
+  'robrun-participants': { title: 'Robrun Participants', subtitle: 'إدارة المشاركين', fn: pageRobrunParticipants },
+  'robrun-history': { title: 'Robrun History', subtitle: 'سجل الجلسات السابقة', fn: pageRobrunHistory },
   settings: { title: 'Settings', subtitle: 'معلومات النظام', fn: pageSettings },
 };
 
```

### `public/index.html`

```diff
diff --git a/public/index.html b/public/index.html
index 91b5078..3b0673b 100644
--- a/public/index.html
+++ b/public/index.html
@@ -110,6 +110,26 @@
           </a>
         </div>
 
+        <div class="nav-section">
+          <span class="nav-label">Robrun</span>
+          <a href="#" data-section="robrun">
+            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M8 13h5"/><circle cx="17" cy="15" r="2"/></svg>
+            <span>Robrun Manager</span>
+          </a>
+          <a href="#" data-section="robrun-customize">
+            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
+            <span>Robrun Customization</span>
+          </a>
+          <a href="#" data-section="robrun-participants">
+            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><circle cx="18" cy="9" r="2.5"/><path d="M22 21v-1.5a3.5 3.5 0 0 0-3-3.4"/></svg>
+            <span>Robrun Participants</span>
+          </a>
+          <a href="#" data-section="robrun-history">
+            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>
+            <span>Robrun History</span>
+          </a>
+        </div>
+
         <div class="nav-section">
           <span class="nav-label">النظام</span>
           <a href="#" data-section="texts">
```

### `public/styles.css`

```diff
diff --git a/public/styles.css b/public/styles.css
index 8e470db..7456337 100644
--- a/public/styles.css
+++ b/public/styles.css
@@ -846,4 +846,166 @@ button {
   height: 28px;
   border-radius: 50%;
   object-fit: cover;
-}
\ No newline at end of file
+}
+/* ============================================================
+   Robrun Manager
+   ============================================================ */
+.rb-emoji {
+  width: 1.15em;
+  height: 1.15em;
+  vertical-align: -0.2em;
+  margin: 0 1px;
+}
+.rb-custom-layout {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
+  gap: 16px;
+  align-items: start;
+}
+@media (max-width: 1100px) {
+  .rb-custom-layout { grid-template-columns: 1fr; }
+}
+.rb-preview-column { position: sticky; top: 16px; }
+.rb-preview-toolbar {
+  display: flex;
+  align-items: center;
+  gap: 8px;
+  margin-bottom: 12px;
+  font-size: 13px;
+  color: var(--text-dim);
+}
+.rb-preview-toolbar select {
+  padding: 6px 10px;
+  border-radius: 6px;
+  border: 1px solid var(--border);
+  background: var(--bg-elev-2);
+  color: inherit;
+}
+.rb-preview {
+  background: #2b2d31;
+  border-radius: 10px;
+  padding: 4px;
+}
+.rb-container {
+  background: #313338;
+  border-left: 4px solid var(--accent);
+  border-radius: 8px;
+  padding: 16px;
+  color: #dbdee1;
+  font-family: 'gg sans', 'Segoe UI', sans-serif;
+  font-size: 14px;
+  overflow-wrap: anywhere;
+}
+.rb-container.rb-accent-active { border-left-color: #57f287; }
+.rb-container.rb-accent-inactive { border-left-color: #ed4245; }
+.rb-container.rb-accent-unavailable { border-left-color: #636366; }
+.rb-heading {
+  font-size: 19px;
+  font-weight: 700;
+  color: #f2f3f5;
+  margin-bottom: 10px;
+}
+.rb-desc { white-space: normal; margin-bottom: 10px; line-height: 1.45; }
+.rb-divider {
+  height: 1px;
+  background: rgba(255, 255, 255, .09);
+  margin: 12px 0;
+}
+.rb-details { display: flex; flex-direction: column; gap: 10px; }
+.rb-line { line-height: 1.45; }
+.rb-code, .rb-line pre.rb-code {
+  background: #1e1f22;
+  border-radius: 6px;
+  padding: 8px 10px;
+  margin: 4px 0;
+  font-family: Consolas, 'Courier New', monospace;
+  font-size: 13px;
+  white-space: pre-wrap;
+  display: block;
+}
+.rb-image {
+  max-width: 100%;
+  border-radius: 8px;
+  display: block;
+  margin: 4px 0;
+  max-height: 260px;
+  object-fit: cover;
+}
+.rb-button {
+  display: inline-block;
+  background: #5865f2;
+  color: #fff;
+  padding: 8px 16px;
+  border-radius: 4px;
+  font-weight: 600;
+  font-size: 14px;
+  cursor: default;
+}
+.rb-button.disabled { background: #4e5058; color: #b5bac1; }
+.rb-footer { margin-top: 12px; font-size: 12px; color: #949ba4; }
+.rb-var-hint { font-size: 11px; color: var(--text-dim); margin-top: 4px; }
+.rb-var-hint code, .rb-preview-toolbar code {
+  font-size: 10px;
+  background: var(--bg-elev-2);
+  padding: 1px 4px;
+  border-radius: 3px;
+}
+.rb-emoji-preview {
+  min-width: 32px;
+  text-align: center;
+  font-size: 20px;
+}
+.rb-image-preview-box {
+  background: var(--bg-elev-2);
+  border: 1px dashed var(--border);
+  border-radius: 8px;
+  padding: 12px;
+  min-height: 80px;
+  display: flex;
+  align-items: center;
+  justify-content: center;
+}
+.rb-image-preview-box img { max-width: 100%; max-height: 200px; border-radius: 6px; }
+.rb-member-results { margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
+.rb-member-item {
+  display: flex;
+  align-items: center;
+  gap: 10px;
+  padding: 8px 10px;
+  border-radius: 6px;
+  background: var(--bg-elev-2);
+  cursor: pointer;
+  transition: background .12s;
+}
+.rb-member-item:hover { background: var(--bg-hover, #4a4a4a); }
+.rb-member-avatar {
+  width: 32px;
+  height: 32px;
+  border-radius: 50%;
+  object-fit: cover;
+  flex: none;
+}
+.rb-member-name { font-weight: 600; font-size: 13px; }
+.rb-member-user { font-size: 11px; color: var(--text-dim); }
+.rb-selected-member { margin-top: 8px; }
+.rb-selected-chip {
+  display: flex;
+  align-items: center;
+  gap: 8px;
+  background: var(--bg-elev-2);
+  border: 1px solid var(--border);
+  border-radius: 8px;
+  padding: 8px 12px;
+  font-size: 13px;
+}
+.rb-selected-chip span { color: var(--text-dim); font-size: 12px; }
+.rb-avatar-fallback {
+  width: 28px;
+  height: 28px;
+  border-radius: 50%;
+  background: var(--bg-elev-2);
+  display: inline-flex;
+  align-items: center;
+  justify-content: center;
+  font-size: 14px;
+}
```

### `src/dashboard.ts`

```diff
diff --git a/src/dashboard.ts b/src/dashboard.ts
index 7b64aa6..03aad2c 100644
--- a/src/dashboard.ts
+++ b/src/dashboard.ts
@@ -40,6 +40,7 @@ import { saveConfig as saveNukeConfig, runAntiNukeSimulation } from './antiNuke.
 import { updateSelfRoleFull, publishRolePanel } from './selfRoles.js';
 import { getStorageUsage } from './mediaStorage.js';
 import { invalidateMediaEmojiCache } from './mediaShow.js';
+import { registerRobrunRoutes } from './robrun/dashboard.js';
 
 const app = express();
 app.set('trust proxy', 1);
@@ -980,6 +981,11 @@ app.get('/api/spam/session/:id', requireAuth, async (req: Request, res: Response
   } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
 });
 
+// ============================================================
+// Robrun Manager (independent module — mounted before SPA fallback)
+// ============================================================
+registerRobrunRoutes(app, requireAuth);
+
 // ============================================================
 // SPA fallback
 // ============================================================
```

### `src/index.ts`

```diff
diff --git a/src/index.ts b/src/index.ts
index 06f570f..4617ac2 100644
--- a/src/index.ts
+++ b/src/index.ts
@@ -26,6 +26,7 @@ import { TEXT_REGISTRY, COLOR_REGISTRY, initTextRegistry } from './textRegistry.
 import { seedEmojiDefaults, setEmojiClient, initEmojiRegistry } from './emojiRegistry.js';
 import { startDashboard } from './dashboard.js';
 import { amongUsCommand, initAmongUs, registerAmongUs } from './amongus/index.js';
+import { initRobrun, registerRobrun } from './robrun/index.js';
 
 const client = new Client({
   intents: [
@@ -212,6 +213,7 @@ async function main(): Promise<void> {
   console.log('[Blade X] Starting application...');
   await initDatabase();
   await initAmongUs();
+  await initRobrun();
 
   if (process.argv.includes('--deploy-commands')) {
     await deployCommands();
@@ -242,6 +244,7 @@ async function main(): Promise<void> {
   registerMediaShow(client);
   registerSupport(client);
   registerAmongUs(client);
+  registerRobrun(client);
   setMovieClient(client);
   setWelcomeClient(client);
 
```

## 8. المحتوى الكامل للملفات المعدّلة (بدون اختصار)

### `package.json`

```json
{
  "name": "blade-x",
  "version": "1.0.0",
  "description": "Blade X - Discord bot",
  "type": "module",
  "main": "dist/index.js",
  "engines": {
    "node": ">=22"
  },
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "deploy:commands": "tsx src/index.ts --deploy-commands",
    "test:turso": "tsx scripts/test-turso.ts",
    "test:speaking": "tsx scripts/test-speaking.ts",
    "test:navigation": "tsx scripts/test-navigation.ts",
    "test:robrun": "tsx scripts/test-robrun.ts",
    "test:robrun:http": "tsx scripts/test-robrun-http.ts"
  },
  "dependencies": {
    "@libsql/client": "^0.18.0",
    "@napi-rs/canvas": "^0.1.69",
    "csrf-csrf": "^3.0.6",
    "discord.js": "^14.26.4",
    "dotenv": "^16.4.5",
    "express": "^5.0.0",
    "express-rate-limit": "^7.4.0",
    "express-session": "^1.18.0",
    "helmet": "^8.0.0"
  },
  "devDependencies": {
    "@types/express": "^5.0.0",
    "@types/express-session": "^1.18.0",
    "@types/node": "^22.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.6.0"
  }
}
```

### `public/app.js`

```js
// ============================================================
// Blade X · Dashboard app.js
// Complete consolidated file.
// All functions listed in HTML onclick handlers are defined at
// top-level scope here. If any show "not defined", the file has
// a syntax error somewhere — check the browser Console for the
// exact line and fix it, don't just re-add the function.
// ============================================================

const $ = (id) => document.getElementById(id);
const contentArea = $('content-area');
const pageTitle = $('page-title');
const pageSubtitle = $('page-subtitle');
const statusPill = $('bot-status-pill');
const userChip = $('user-chip');
const userName = $('user-name');

let discordChannels = [];
let discordRoles = [];

// ============================================================
// Global error handlers
// ============================================================
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Blade X] Unhandled rejection:', event.reason);
  showGlobalError(`خطأ غير متوقع: ${event.reason?.message || event.reason}`);
});
window.addEventListener('error', (event) => {
  console.error('[Blade X] Uncaught error:', event.error || event.message);
  showGlobalError(`خطأ: ${event.message}`);
});

function showGlobalError(msg) {
  try {
    const container = $('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast error';
    el.textContent = `❌ ${msg}`;
    el.style.cursor = 'pointer';
    el.title = 'اضغط للإغلاق';
    el.onclick = () => el.remove();
    container.appendChild(el);
    setTimeout(() => el.remove(), 10000);
  } catch { /* ignore */ }
}

// ============================================================
// HTTP with timeout
// ============================================================
async function api(path, opts = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(path, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...opts,
    });
    if (res.status === 401) {
      window.location.href = '/auth/login';
      throw new Error('Unauthorized');
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return await res.json();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(`انتهت مهلة الطلب: ${path} (15s)`);
    throw e;
  } finally {
    clearTimeout(timeoutId);
  }
}

function toast(msg, type = 'info') {
  const container = $('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = { success: '✅', error: '❌', info: 'ℹ️' }[type] || '';
  el.textContent = `${icon} ${msg}`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function confirmModal(title, body) {
  return new Promise((resolve) => {
    $('modal-title').textContent = title;
    $('modal-body').textContent = body;
    $('modal-overlay').classList.remove('hidden');
    const cleanup = () => {
      $('modal-overlay').classList.add('hidden');
      $('modal-confirm').onclick = null;
      $('modal-cancel').onclick = null;
    };
    $('modal-confirm').onclick = () => { cleanup(); resolve(true); };
    $('modal-cancel').onclick = () => { cleanup(); resolve(false); };
  });
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatDate(ms) {
  if (!ms) return '—';
  return new Date(Number(ms)).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' });
}

function channelName(id) {
  if (!id) return 'غير مضبوط';
  const ch = discordChannels.find((c) => c.id === id);
  return ch ? `#${ch.name}` : id;
}

function roleName(id) {
  if (!id) return '—';
  const r = discordRoles.find((x) => x.id === id);
  return r ? r.name : id;
}

function channelSelect(id, settingKey, opts = {}) {
  const types = opts.types || null;
  let channels = discordChannels;
  if (types) channels = channels.filter((c) => types.includes(c.type));
  const options = channels.map((c) => `<option value="${c.id}" ${c.id === id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
  return `<select data-setting="${settingKey}"><option value="">— بدون —</option>${options}</select>`;
}

// ============================================================
// Loaders
// ============================================================
async function loadMe() {
  try {
    const me = await api('/api/me');
    if (userName) userName.textContent = me.username || 'Admin';
    if (userChip) {
      const avatar = userChip.querySelector('.avatar');
      if (avatar) avatar.textContent = (me.username || 'A')[0].toUpperCase();
    }
  } catch (e) { console.warn('[Blade X] /api/me failed:', e.message); }
}

async function loadDiscordData() {
  try {
    const [ch, ro] = await Promise.all([api('/api/discord/channels'), api('/api/discord/roles')]);
    discordChannels = Array.isArray(ch) ? ch : [];
    discordRoles = Array.isArray(ro) ? ro : [];
  } catch (e) {
    console.warn('[Blade X] Discord data load failed:', e.message);
    discordChannels = [];
    discordRoles = [];
  }
}

async function refreshStatus() {
  try {
    const s = await api('/api/stats');
    statusPill.classList.toggle('online', s.botOnline);
    statusPill.classList.toggle('offline', !s.botOnline);
    const label = statusPill.querySelector('span:last-child');
    if (label) label.textContent = s.botOnline ? `متصل · ${s.guildName || 'Guild'}` : 'غير متصل';
  } catch {
    statusPill.classList.add('offline');
    const label = statusPill.querySelector('span:last-child');
    if (label) label.textContent = 'خطأ في الاتصال';
  }
}

// ============================================================
// Overview
// ============================================================
async function pageOverview() {
  let s;
  try { s = await api('/api/stats'); }
  catch (e) {
    contentArea.innerHTML = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">❌ فشل تحميل الإحصاءات</div></div>
        <div class="panel-desc">${escapeHtml(e.message)}</div>
        <div class="btn-row"><button class="btn-primary" onclick="navigate('overview')">🔄 إعادة المحاولة</button></div>
      </div>`;
    return;
  }

  const serverStats = await api('/api/server-stats').catch((e) => ({ available: false, reason: e.message }));
  const activity = s.recentActivity || [];
  const movie = s.activeMovie;

  let serverCards = '';
  if (serverStats.available) {
    const c = serverStats.counts, g = serverStats.guild, b = serverStats.bot;
    serverCards = `
      <div class="grid">
        <div class="card"><div class="label">🌐 السيرفر</div><div class="value" style="font-size:18px">${escapeHtml(g.name)}</div><div class="sub">${escapeHtml(g.id)}</div></div>
        <div class="card"><div class="label">👥 الأعضاء</div><div class="value">${c.members}</div><div class="sub">${c.humans} بشر · ${c.bots} بوت</div></div>
        <div class="card"><div class="label">🎙️ في الصوت</div><div class="value">${c.inVoice}</div></div>
        <div class="card"><div class="label">📁 القنوات</div><div class="value">${c.channels}</div><div class="sub">${c.textChannels} نصية · ${c.voiceChannels} صوتية</div></div>
        <div class="card"><div class="label">🎭 الرولات</div><div class="value">${c.roles}</div></div>
        <div class="card"><div class="label">😀 الإيموجيات</div><div class="value">${c.emojis}</div></div>
        <div class="card"><div class="label">🚀 التعزيزات</div><div class="value">${g.boosts}</div><div class="sub">Level ${g.boostTier}</div></div>
        <div class="card"><div class="label">⏱️ Uptime</div><div class="value" style="font-size:18px">${b.uptimeText}</div></div>
        <div class="card"><div class="label">📡 Ping</div><div class="value">${b.ping}ms</div></div>
      </div>`;
  } else {
    serverCards = `<div class="panel"><div class="empty">⚠️ إحصائيات السيرفر غير متاحة: ${escapeHtml(serverStats.reason || 'unknown')}</div></div>`;
  }

  contentArea.innerHTML = `
    ${serverCards}
    <div class="grid">
      <div class="card"><div class="label">👋 الترحيب</div><div class="value">${s.welcomeEnabled ? 'مفعّل' : 'معطّل'}</div><div class="sub">${channelName(s.welcomeChannel)}</div></div>
      <div class="card"><div class="label">💬 عبارات الترحيب</div><div class="value">${s.phrasesCount}</div></div>
      <div class="card"><div class="label">🎭 Self Roles</div><div class="value">${s.selfRolesCount}</div></div>
      <div class="card"><div class="label">📸 Media Show</div><div class="value">${s.mediaChannelsCount ?? 0}</div><div class="sub">قنوات</div></div>
      <div class="card"><div class="label">🎬 Movie Night</div><div class="value">${movie ? movie.ratings : '—'}</div><div class="sub">${movie ? escapeHtml(movie.movie) : 'لا توجد جلسة'}</div></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📜 آخر الأحداث</div></div>
      ${activity.length === 0 ? '<div class="empty">لا توجد أحداث.</div>' :
      `<table class="table"><thead><tr><th>الحدث</th><th>التفاصيل</th><th>الوقت</th></tr></thead><tbody>
        ${activity.slice(0, 20).map((e) => `<tr>
          <td><span class="badge info">${escapeHtml(e.event_type)}</span></td>
          <td>${escapeHtml(e.details || '—')}</td>
          <td>${formatDate(e.created_at)}</td>
        </tr>`).join('')}
      </tbody></table>`}
    </div>`;
}

// ============================================================
// Welcome
// ============================================================
async function pageWelcome() {
  const settings = await api('/api/settings');
  const phrases = await api('/api/welcome/phrases');
  let welcomeTexts = [];
  try {
    const reg = await api('/api/texts/registry');
    welcomeTexts = (reg.texts || []).filter(t => t.category === 'welcome');
  } catch (e) { console.warn('[Welcome] failed:', e); }

  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">👋 إعدادات الترحيب</div></div>
      <div class="form-grid">
        <div class="form-row">
          <label>الحالة</label>
          <label class="switch">
            <input type="checkbox" data-setting="welcome_enabled" data-type="bool" ${settings.welcome_enabled !== 'false' ? 'checked' : ''}>
            <span class="track"></span>
            <span class="label-text">تفعيل نظام الترحيب</span>
          </label>
        </div>
        <div class="form-row"><label>قناة الترحيب</label>${channelSelect(settings.welcome_channel_id, 'welcome_channel_id', { types: [0] })}</div>
      </div>
      <div class="btn-row">
        <button class="btn-primary" onclick="saveSettings(this)">💾 حفظ</button>
        <button class="btn-secondary" onclick="previewWelcome()">🖼️ معاينة الصورة</button>
      </div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">✏️ نصوص الترحيب (${welcomeTexts.length})</div></div>
      ${renderWelcomeTextsSection(welcomeTexts)}
    </div>
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">💬 عبارات الترحيب (${phrases.length})</div>
        <button class="btn-secondary" onclick="addPhrase()">➕ إضافة عبارة</button>
      </div>
      <div id="phrases-list" class="chip-list">
        ${phrases.map((p) => `<span class="chip">${escapeHtml(p.text)}<span class="x" onclick="deletePhrase(${p.id})">✕</span></span>`).join('')}
      </div>
    </div>`;
  attachSettingListeners();
  document.querySelectorAll('[data-welcome-text-key]').forEach(el => {
    el.addEventListener('input', () => { el.style.borderColor = 'var(--warning)'; });
  });
}

function renderWelcomeTextsSection(texts) {
  if (!texts || texts.length === 0) {
    return '<div class="empty">لا توجد نصوص مسجّلة في فئة welcome.</div>';
  }
  return `
    <table class="table">
      <thead><tr><th>المفتاح</th><th>الوصف</th><th>القيمة</th><th>الحالة</th><th></th></tr></thead>
      <tbody>${texts.map(t => {
        const val = t.currentValue ?? '';
        const isLong = val.includes('\n') || val.length > 80;
        return `
          <tr>
            <td><code style="font-size:11px">${escapeHtml(t.key)}</code></td>
            <td style="font-size:12px">${escapeHtml(t.description || '—')}</td>
            <td style="min-width:280px">${isLong
              ? `<textarea data-welcome-text-key="${escapeHtml(t.key)}" rows="3" style="width:100%">${escapeHtml(val)}</textarea>`
              : `<input type="text" value="${escapeHtml(val)}" data-welcome-text-key="${escapeHtml(t.key)}" style="width:100%">`}</td>
            <td>${t.isCustomized ? '<span class="badge success">مُخصَّص</span>' : '<span class="badge muted">افتراضي</span>'}</td>
            <td style="white-space:nowrap">
              <button class="btn-success" style="padding:5px 10px;font-size:12px" onclick="saveWelcomeText('${escapeHtml(t.key)}')">💾</button>
              <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="resetWelcomeText('${escapeHtml(t.key)}')">↺</button>
            </td>
          </tr>`;
      }).join('')}</tbody>
    </table>`;
}

async function saveWelcomeText(key) {
  const input = document.querySelector(`[data-welcome-text-key="${key}"]`);
  if (!input) return;
  try {
    await api('/api/texts/registry/save', { method: 'POST', body: JSON.stringify({ key, value: input.value }) });
    toast('✅ تم حفظ النص', 'success'); pageWelcome();
  } catch (e) { toast(e.message || 'فشل', 'error'); }
}

async function resetWelcomeText(key) {
  if (!(await confirmModal('تأكيد', 'إعادة هذا النص إلى القيمة الافتراضية؟'))) return;
  try {
    await api('/api/texts/registry/reset', { method: 'POST', body: JSON.stringify({ key }) });
    toast('✅ تمت الاستعادة', 'success'); pageWelcome();
  } catch (e) { toast(e.message || 'فشل', 'error'); }
}

async function addPhrase() {
  const text = prompt('النص:');
  if (!text) return;
  try {
    await api('/api/welcome/phrases', { method: 'POST', body: JSON.stringify({ text }) });
    toast('تم إضافة العبارة', 'success'); pageWelcome();
  } catch (e) { toast(e.message, 'error'); }
}

async function deletePhrase(id) {
  if (!(await confirmModal('تأكيد', 'حذف هذه العبارة؟'))) return;
  try {
    await api(`/api/welcome/phrases/${id}`, { method: 'DELETE' });
    toast('تم الحذف', 'success'); pageWelcome();
  } catch (e) { toast(e.message, 'error'); }
}

async function previewWelcome() {
  const w = window.open('', '_blank');
  w.document.write('<p style="font-family:sans-serif;padding:20px">جارٍ التوليد...</p>');
  try {
    const res = await fetch('/api/welcome/preview', { credentials: 'include' });
    if (!res.ok) throw new Error('فشل التوليد');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    w.document.body.innerHTML = `<img src="${url}" style="max-width:100%">`;
  } catch (e) {
    w.document.body.innerHTML = `<p style="color:red;font-family:sans-serif;padding:20px">❌ ${e.message}</p>`;
  }
}

// ============================================================
// Image Editor
// ============================================================
let weState = {
  canvas: null, ctx: null, template: null, demoAvatar: null,
  demoName: 'Suli', selectedLayer: 'text',
  layers: {
    text:   { x: 839, y: 510,   size: 109, visible: true, locked: false },
    avatar: { x: 416, y: 512.5, size: 550, visible: true, locked: false },
    background: { visible: true, locked: true },
  },
  outline: { color: '#484848', strength: 40 },
  gradient: { from: '#e8e8e8', to: '#ffffff' },
  shadow: { directionDeg: -45, offsetPx: 40, blurPx: 40, opacity: 0.75, color: '#000000' },
  showUsername: true, dirty: false, drag: null,
  defaults: { text: { x: 839, y: 510, size: 109 }, avatar: { x: 416, y: 512.5, size: 550 } },
};

function weInjectStyles() {
  if (document.getElementById('we-styles')) return;
  const style = document.createElement('style');
  style.id = 'we-styles';
  style.textContent = `
    @font-face { font-family: 'RH Zak'; src: url('/assets/ArbFONTS-RH-Zak-Bold.otf') format('opentype'); font-display: swap; }
    .we-root { display: flex; flex-direction: column; gap: 16px; }
    .we-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; background: var(--bg-elev-2, #2a2a2a); border-radius: 10px; }
    .we-toolbar-status { font-size: 13px; color: #8e8e8e; display: flex; align-items: center; gap: 8px; }
    .we-toolbar-status .we-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; }
    .we-toolbar-status.dirty .we-dot { background: #f59e0b; }
    .we-toolbar-status.dirty .we-status-text { color: #f59e0b; }
    .we-toolbar-buttons { display: flex; gap: 8px; }
    .we-main { display: grid; grid-template-columns: 1fr 340px; gap: 16px; }
    @media (max-width: 1100px) { .we-main { grid-template-columns: 1fr; } }
    .we-canvas-wrapper { background: var(--bg-elev-2, #2a2a2a); border-radius: 10px; padding: 16px; display: flex; align-items: flex-start; justify-content: center; }
    .we-canvas-container { position: relative; width: 100%; max-width: 960px; background: #0f0f10; border-radius: 8px; overflow: hidden; user-select: none; }
    .we-canvas-container canvas { display: block; width: 100%; height: auto; cursor: default; }
    .we-canvas-container.layer-text canvas, .we-canvas-container.layer-avatar canvas { cursor: move; }
    .we-sidebar { display: flex; flex-direction: column; gap: 14px; }
    .we-section { background: var(--bg-elev-2, #2a2a2a); border-radius: 10px; padding: 14px; }
    .we-section-title { font-size: 14px; font-weight: 600; color: #fff; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
    .we-layer-row { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; cursor: pointer; border: 1px solid transparent; margin-bottom: 4px; transition: background 0.15s, border-color 0.15s; }
    .we-layer-row:hover { background: rgba(255,255,255,0.04); }
    .we-layer-row.active { background: rgba(88,101,242,0.15); border-color: rgba(88,101,242,0.5); }
    .we-layer-row .we-layer-icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 14px; }
    .we-layer-row .we-layer-name { flex: 1; font-size: 13px; color: #dbdee1; }
    .we-layer-row .we-layer-btn { background: none; border: none; cursor: pointer; font-size: 14px; padding: 3px 6px; border-radius: 4px; opacity: 0.7; color: #dbdee1; }
    .we-layer-row .we-layer-btn:hover { opacity: 1; background: rgba(255,255,255,0.08); }
    .we-layer-row .we-layer-btn.hidden { opacity: 0.35; }
    .we-form-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .we-form-row label { flex: 1; font-size: 12px; color: #b5bac1; }
    .we-form-row input[type="number"], .we-form-row input[type="text"] { width: 80px; padding: 5px 8px; background: #1e1f22; color: #dbdee1; border: 1px solid #3a3c42; border-radius: 5px; font-size: 12px; }
    .we-form-row input[type="color"] { width: 42px; height: 26px; padding: 0; border: 1px solid #3a3c42; border-radius: 5px; cursor: pointer; }
    .we-form-row input[type="range"] { flex: 1; }
    .we-switch { position: relative; display: inline-block; width: 40px; height: 22px; flex-shrink: 0; }
    .we-switch input { opacity: 0; width: 0; height: 0; }
    .we-switch .we-slider { position: absolute; cursor: pointer; inset: 0; background: #4f545c; border-radius: 22px; transition: 0.2s; }
    .we-switch .we-slider:before { content: ""; position: absolute; height: 16px; width: 16px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.2s; }
    .we-switch input:checked + .we-slider { background: #5865f2; }
    .we-switch input:checked + .we-slider:before { transform: translateX(18px); }
    .we-empty { font-size: 12px; color: #6d6f78; text-align: center; padding: 10px; }
    .we-btn { padding: 8px 14px; border-radius: 6px; font-size: 13px; cursor: pointer; border: none; font-weight: 600; transition: 0.15s; }
    .we-btn-save { background: #5865f2; color: #fff; }
    .we-btn-save:hover { background: #4752c4; }
    .we-btn-secondary { background: #4f545c; color: #fff; }
    .we-btn-secondary:hover { background: #5d6269; }
    .we-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  `;
  document.head.appendChild(style);
}

async function weLoadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

async function pageImageEditor() {
  weInjectStyles();
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل المحرر...</div>';
  const settings = await api('/api/settings');
  const we = weState;
  we.layers.text.x = Number(settings.welcome_name_x ?? 839);
  we.layers.text.y = Number(settings.welcome_name_y ?? 510);
  we.layers.text.size = Number(settings.welcome_name_size ?? 109);
  we.layers.avatar.x = Number(settings.welcome_avatar_x ?? 416);
  we.layers.avatar.y = Number(settings.welcome_avatar_y ?? 512.5);
  we.layers.avatar.size = Number(settings.welcome_avatar_size ?? 550);
  we.showUsername = settings.welcome_show_username !== 'false';
  we.outline.color = settings['welcome.outline.color'] || '#484848';
  we.outline.strength = Number(settings.welcome_outline_strength ?? 40);
  we.gradient.from = settings['welcome.gradient.from'] || '#e8e8e8';
  we.gradient.to = settings['welcome.gradient.to'] || '#ffffff';
  try { we.shadow = { ...we.shadow, ...JSON.parse(settings.welcome_shadow || '{}') }; } catch { /* ignore */ }
  we.dirty = false; we.selectedLayer = 'text';
  we.layers.text.visible = true; we.layers.text.locked = false;
  we.layers.avatar.visible = true; we.layers.avatar.locked = false;

  try {
    const me = await api('/api/me');
    if (me?.id && me?.avatar) we.demoAvatar = await weLoadImage(`https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png?size=256`);
    if (me?.username) we.demoName = me.username;
  } catch { /* ignore */ }
  if (!we.demoAvatar) { try { we.demoAvatar = await weLoadImage('/assets/logo.png'); } catch { /* ignore */ } }

  try { we.template = await weLoadImage('/assets/welcome.png'); }
  catch (e) {
    contentArea.innerHTML = `<div class="panel"><div class="empty">❌ فشل تحميل قالب الترحيب (assets/welcome.png)</div></div>`;
    return;
  }
  try { await document.fonts.load('bold 100px "RH Zak"'); } catch { /* ignore */ }

  contentArea.innerHTML = `
    <div class="we-root">
      <div class="we-toolbar">
        <div class="we-toolbar-status" id="we-status"><span class="we-dot"></span><span class="we-status-text">محفوظ</span></div>
        <div class="we-toolbar-buttons">
          <button class="we-btn we-btn-secondary" id="we-reset-btn">↺ إعادة ضبط الكل</button>
          <button class="we-btn we-btn-save" id="we-save-btn">💾 حفظ التغييرات</button>
        </div>
      </div>
      <div class="we-main">
        <div class="we-canvas-wrapper">
          <div class="we-canvas-container" id="we-canvas-container"><canvas id="we-canvas" width="1920" height="1080"></canvas></div>
        </div>
        <div class="we-sidebar">
          <div class="we-section"><div class="we-section-title">📚 الطبقات</div><div id="we-layers-list"></div></div>
          <div class="we-section" id="we-props-section"></div>
        </div>
      </div>
    </div>`;

  we.canvas = $('we-canvas');
  we.ctx = we.canvas.getContext('2d');
  weAttachListeners(); weDraw(); weRenderLayers(); weRenderProps();
}

function weOutlineToPixel(strength, fontSize) { return (strength / 200) * (fontSize * 0.46); }
function weHexToRgba(hex, alpha) {
  try { const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16); return `rgba(${r},${g},${b},${alpha})`; }
  catch { return `rgba(0,0,0,${alpha})`; }
}

function weDraw() {
  const { canvas, ctx, template, layers, showUsername, outline, gradient, shadow } = weState;
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (template) ctx.drawImage(template, 0, 0, canvas.width, canvas.height);
  else { ctx.fillStyle = '#1e1f22'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (layers.avatar.visible && weState.demoAvatar) {
    const a = layers.avatar, r = a.size / 2;
    ctx.save(); ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#1e2024'; ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
    ctx.drawImage(weState.demoAvatar, a.x - r, a.y - r, r * 2, r * 2); ctx.restore();
  }
  if (layers.text.visible && showUsername) {
    const t = layers.text, fontSize = t.size, nx = t.x, ny = t.y;
    ctx.save();
    ctx.font = `${fontSize}px "RH Zak", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    const rad = ((shadow.directionDeg || 0) * Math.PI) / 180;
    ctx.shadowColor = weHexToRgba(shadow.color || '#000000', shadow.opacity ?? 0.75);
    ctx.shadowBlur = shadow.blurPx ?? 40;
    ctx.shadowOffsetX = Math.cos(rad) * (shadow.offsetPx ?? 40);
    ctx.shadowOffsetY = Math.sin(rad) * (shadow.offsetPx ?? 40);
    ctx.fillStyle = '#000000'; ctx.fillText(weState.demoName, nx, ny);
    ctx.restore();
    ctx.save();
    ctx.font = `${fontSize}px "RH Zak", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    ctx.lineWidth = weOutlineToPixel(outline.strength, fontSize); ctx.lineJoin = 'round'; ctx.strokeStyle = outline.color;
    ctx.strokeText(weState.demoName, nx, ny);
    ctx.restore();
    ctx.save();
    ctx.font = `${fontSize}px "RH Zak", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    const grd = ctx.createLinearGradient(nx, ny - fontSize / 2, nx, ny + fontSize / 2);
    grd.addColorStop(0, gradient.from); grd.addColorStop(1, gradient.to);
    ctx.fillStyle = grd; ctx.fillText(weState.demoName, nx, ny);
    ctx.restore();
  }
  weDrawSelection(ctx);
}

function weDrawSelection(ctx) {
  const sel = weState.selectedLayer;
  if (sel === 'background') return;
  const layer = weState.layers[sel];
  if (!layer || !layer.visible) return;
  if (sel === 'text' && !weState.showUsername) return;
  const lw = 4;
  if (sel === 'text') {
    const fontSize = layer.size;
    ctx.save(); ctx.font = `${fontSize}px "RH Zak", sans-serif`; ctx.direction = 'rtl';
    const w = ctx.measureText(weState.demoName).width, h = fontSize;
    const x = layer.x - lw, y = layer.y - h / 2 - lw;
    ctx.restore();
    ctx.save(); ctx.strokeStyle = '#5865f2'; ctx.lineWidth = lw; ctx.setLineDash([12, 8]);
    ctx.strokeRect(x, y, w + lw * 2, h + lw * 2); ctx.setLineDash([]);
    weDrawHandle(ctx, x + w + lw * 2, y + h + lw * 2, '#5865f2'); ctx.restore();
  }
  if (sel === 'avatar') {
    const r = layer.size / 2;
    ctx.save(); ctx.strokeStyle = '#5865f2'; ctx.lineWidth = lw; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.arc(layer.x, layer.y, r + lw, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    weDrawHandle(ctx, layer.x + r, layer.y + r, '#5865f2'); ctx.restore();
  }
}

function weDrawHandle(ctx, x, y, color) {
  const size = 20;
  ctx.fillStyle = color; ctx.fillRect(x - size / 2, y - size / 2, size, size);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x - size / 2, y - size / 2, size, size);
}

function weRenderLayers() {
  const container = $('we-layers-list');
  if (!container) return;
  const rows = [
    { id: 'text', icon: 'T', name: 'Text' },
    { id: 'avatar', icon: '🖼️', name: 'Avatar' },
    { id: 'background', icon: '🌄', name: 'Background' },
  ];
  container.innerHTML = rows.map(r => {
    const layer = weState.layers[r.id];
    const active = weState.selectedLayer === r.id ? 'active' : '';
    const visIcon = layer.visible ? '👁️' : '🚫';
    const lockIcon = layer.locked ? '🔒' : '🔓';
    const isBackground = r.id === 'background';
    return `
      <div class="we-layer-row ${active}" data-layer="${r.id}">
        <span class="we-layer-icon">${r.icon}</span>
        <span class="we-layer-name">${r.name}</span>
        ${!isBackground ? `<button class="we-layer-btn ${layer.visible ? '' : 'hidden'}" data-action="visibility" data-layer="${r.id}">${visIcon}</button>` : ''}
        ${!isBackground ? `<button class="we-layer-btn ${layer.locked ? '' : 'hidden'}" data-action="lock" data-layer="${r.id}">${lockIcon}</button>` : ''}
        ${!isBackground ? `<button class="we-layer-btn" data-action="reset" data-layer="${r.id}">↺</button>` : ''}
      </div>`;
  }).join('');
  container.querySelectorAll('.we-layer-row').forEach(el => {
    el.addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') return; weSelectLayer(el.dataset.layer); });
  });
  container.querySelectorAll('[data-action="visibility"]').forEach(el => {
    el.addEventListener('click', (e) => { e.stopPropagation(); weToggleVisibility(el.dataset.layer); });
  });
  container.querySelectorAll('[data-action="lock"]').forEach(el => {
    el.addEventListener('click', (e) => { e.stopPropagation(); weToggleLock(el.dataset.layer); });
  });
  container.querySelectorAll('[data-action="reset"]').forEach(el => {
    el.addEventListener('click', (e) => { e.stopPropagation(); weResetLayer(el.dataset.layer); });
  });
}

function weRenderProps() {
  const container = $('we-props-section');
  if (!container) return;
  const sel = weState.selectedLayer;
  if (sel === 'background') {
    container.innerHTML = `<div class="we-section-title">🌄 الخلفية</div><div class="we-empty">الخلفية ثابتة.</div>`;
    return;
  }
  if (sel === 'text') {
    const t = weState.layers.text;
    container.innerHTML = `
      <div class="we-section-title">✏️ إعدادات النص</div>
      <div class="we-form-row"><label>إظهار اسم العضو</label><label class="we-switch"><input type="checkbox" id="we-show-username" ${weState.showUsername ? 'checked' : ''}><span class="we-slider"></span></label></div>
      <div class="we-form-row"><label>الموضع X</label><input type="number" id="we-tx" value="${Math.round(t.x)}"></div>
      <div class="we-form-row"><label>الموضع Y</label><input type="number" id="we-ty" value="${Math.round(t.y)}"></div>
      <div class="we-form-row"><label>حجم الخط</label><input type="number" id="we-ts" value="${Math.round(t.size)}"></div>
      <div class="we-form-row"><label>لون المخطط</label><input type="color" id="we-oc" value="${weState.outline.color}"></div>
      <div class="we-form-row"><label>شدة المخطط</label><input type="range" id="we-os" value="${weState.outline.strength}" min="0" max="200"></div>
      <div class="we-form-row"><label>تدرج من</label><input type="color" id="we-gf" value="${weState.gradient.from}"></div>
      <div class="we-form-row"><label>تدرج إلى</label><input type="color" id="we-gt" value="${weState.gradient.to}"></div>`;
    weBindTextProps();
    return;
  }
  if (sel === 'avatar') {
    const a = weState.layers.avatar;
    container.innerHTML = `
      <div class="we-section-title">🖼️ إعدادات الصورة</div>
      <div class="we-form-row"><label>الموضع X</label><input type="number" id="we-ax" value="${Math.round(a.x)}"></div>
      <div class="we-form-row"><label>الموضع Y</label><input type="number" id="we-ay" value="${Math.round(a.y)}"></div>
      <div class="we-form-row"><label>الحجم</label><input type="number" id="we-as" value="${Math.round(a.size)}"></div>`;
    weBindAvatarProps();
  }
}

function weBindTextProps() {
  const su = $('we-show-username'); if (su) su.addEventListener('change', (e) => { weState.showUsername = e.target.checked; weMarkDirty(); weDraw(); });
  const tx = $('we-tx'); if (tx) tx.addEventListener('input', (e) => { weState.layers.text.x = Number(e.target.value) || 0; weMarkDirty(); weDraw(); });
  const ty = $('we-ty'); if (ty) ty.addEventListener('input', (e) => { weState.layers.text.y = Number(e.target.value) || 0; weMarkDirty(); weDraw(); });
  const ts = $('we-ts'); if (ts) ts.addEventListener('input', (e) => { weState.layers.text.size = Number(e.target.value) || 20; weMarkDirty(); weDraw(); });
  const oc = $('we-oc'); if (oc) oc.addEventListener('input', (e) => { weState.outline.color = e.target.value; weMarkDirty(); weDraw(); });
  const os = $('we-os'); if (os) os.addEventListener('input', (e) => { weState.outline.strength = Number(e.target.value) || 0; weMarkDirty(); weDraw(); });
  const gf = $('we-gf'); if (gf) gf.addEventListener('input', (e) => { weState.gradient.from = e.target.value; weMarkDirty(); weDraw(); });
  const gt = $('we-gt'); if (gt) gt.addEventListener('input', (e) => { weState.gradient.to = e.target.value; weMarkDirty(); weDraw(); });
}

function weBindAvatarProps() {
  const ax = $('we-ax'); if (ax) ax.addEventListener('input', (e) => { weState.layers.avatar.x = Number(e.target.value) || 0; weMarkDirty(); weDraw(); });
  const ay = $('we-ay'); if (ay) ay.addEventListener('input', (e) => { weState.layers.avatar.y = Number(e.target.value) || 0; weMarkDirty(); weDraw(); });
  const as = $('we-as'); if (as) as.addEventListener('input', (e) => { weState.layers.avatar.size = Number(e.target.value) || 50; weMarkDirty(); weDraw(); });
}

function weSelectLayer(name) {
  if (!['text', 'avatar', 'background'].includes(name)) return;
  weState.selectedLayer = name; weRenderLayers(); weRenderProps(); weDraw(); weUpdateCursor();
}
function weToggleVisibility(name) {
  if (name === 'background') return;
  weState.layers[name].visible = !weState.layers[name].visible; weMarkDirty(); weRenderLayers(); weDraw();
}
function weToggleLock(name) {
  if (name === 'background') return;
  weState.layers[name].locked = !weState.layers[name].locked; weMarkDirty(); weRenderLayers();
}
function weResetLayer(name) {
  if (name === 'text') {
    weState.layers.text.x = weState.defaults.text.x;
    weState.layers.text.y = weState.defaults.text.y;
    weState.layers.text.size = weState.defaults.text.size;
  } else if (name === 'avatar') {
    weState.layers.avatar.x = weState.defaults.avatar.x;
    weState.layers.avatar.y = weState.defaults.avatar.y;
    weState.layers.avatar.size = weState.defaults.avatar.size;
  }
  weMarkDirty(); weRenderProps(); weDraw();
}

function weAttachListeners() {
  const canvas = weState.canvas;
  if (!canvas) return;
  canvas.addEventListener('mousedown', weOnMouseDown);
  document.addEventListener('mousemove', weOnMouseMove);
  document.addEventListener('mouseup', weOnMouseUp);
  const saveBtn = $('we-save-btn'); if (saveBtn) saveBtn.addEventListener('click', () => weSave(saveBtn));
  const resetBtn = $('we-reset-btn'); if (resetBtn) resetBtn.addEventListener('click', () => weResetAll());
  weUpdateCursor();
}

function weGetCanvasCoords(e) {
  const canvas = weState.canvas, rect = canvas.getBoundingClientRect();
  const scale = rect.width / canvas.width;
  return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
}

function weOnMouseDown(e) {
  const { x, y } = weGetCanvasCoords(e);
  const candidates = [];
  if (weState.showUsername && weState.layers.text.visible && !weState.layers.text.locked) candidates.push('text');
  if (weState.layers.avatar.visible && !weState.layers.avatar.locked) candidates.push('avatar');
  for (const c of candidates) {
    if (c === 'text') {
      const t = weState.layers.text, fs = t.size, ctx = weState.ctx;
      ctx.save(); ctx.font = `${fs}px "RH Zak", sans-serif`; ctx.direction = 'rtl';
      const w = ctx.measureText(weState.demoName).width; ctx.restore();
      if (x >= t.x && x <= t.x + w && y >= t.y - fs / 2 && y <= t.y + fs / 2) {
        weSelectLayer('text');
        weState.drag = { layerName: 'text', mode: 'move', offsetX: x - t.x, offsetY: y - t.y };
        e.preventDefault(); return;
      }
    }
    if (c === 'avatar') {
      const a = weState.layers.avatar, r = a.size / 2;
      if ((x - a.x) ** 2 + (y - a.y) ** 2 <= r * r) {
        weSelectLayer('avatar');
        weState.drag = { layerName: 'avatar', mode: 'move', offsetX: x - a.x, offsetY: y - a.y };
        e.preventDefault(); return;
      }
    }
  }
}

function weOnMouseMove(e) {
  if (!weState.drag) return;
  const { x, y } = weGetCanvasCoords(e);
  const layer = weState.layers[weState.drag.layerName];
  if (!layer) return;
  layer.x = Math.max(0, Math.min(1920, x - weState.drag.offsetX));
  layer.y = Math.max(0, Math.min(1080, y - weState.drag.offsetY));
  weMarkDirty(); weDraw(); weUpdatePropsValues(); e.preventDefault();
}

function weOnMouseUp() { weState.drag = null; }

function weUpdatePropsValues() {
  const sel = weState.selectedLayer;
  if (sel === 'text') {
    const tx = $('we-tx'), ty = $('we-ty'), ts = $('we-ts');
    if (tx) tx.value = Math.round(weState.layers.text.x);
    if (ty) ty.value = Math.round(weState.layers.text.y);
    if (ts) ts.value = Math.round(weState.layers.text.size);
  } else if (sel === 'avatar') {
    const ax = $('we-ax'), ay = $('we-ay'), as = $('we-as');
    if (ax) ax.value = Math.round(weState.layers.avatar.x);
    if (ay) ay.value = Math.round(weState.layers.avatar.y);
    if (as) as.value = Math.round(weState.layers.avatar.size);
  }
}

function weUpdateCursor() {
  const container = $('we-canvas-container');
  if (!container) return;
  container.className = 'we-canvas-container';
  const sel = weState.selectedLayer;
  if (sel === 'text' || sel === 'avatar') container.classList.add(`layer-${sel}`);
}

function weMarkDirty() {
  weState.dirty = true;
  const s = $('we-status');
  if (s) {
    s.classList.add('dirty');
    const t = s.querySelector('.we-status-text'); if (t) t.textContent = 'تغييرات غير محفوظة';
  }
}
function weMarkSaved() {
  weState.dirty = false;
  const s = $('we-status');
  if (s) {
    s.classList.remove('dirty');
    const t = s.querySelector('.we-status-text'); if (t) t.textContent = 'محفوظ';
  }
}

async function weSave(btn) {
  btn.disabled = true; btn.textContent = '...';
  try {
    const values = {
      welcome_avatar_x: String(Math.round(weState.layers.avatar.x)),
      welcome_avatar_y: String(Math.round(weState.layers.avatar.y)),
      welcome_avatar_size: String(Math.round(weState.layers.avatar.size)),
      welcome_name_x: String(Math.round(weState.layers.text.x)),
      welcome_name_y: String(Math.round(weState.layers.text.y)),
      welcome_name_size: String(Math.round(weState.layers.text.size)),
      'welcome.outline.color': weState.outline.color,
      welcome_outline_strength: String(weState.outline.strength),
      'welcome.gradient.from': weState.gradient.from,
      'welcome.gradient.to': weState.gradient.to,
      welcome_shadow: JSON.stringify(weState.shadow),
      welcome_show_username: weState.showUsername ? 'true' : 'false',
    };
    await api('/api/settings', { method: 'POST', body: JSON.stringify({ values }) });
    weMarkSaved(); toast('✅ تم حفظ تصميم الترحيب', 'success');
  } catch (e) { toast('❌ فشل الحفظ: ' + e.message, 'error'); }
  finally { btn.disabled = false; btn.textContent = '💾 حفظ التغييرات'; }
}

async function weResetAll() {
  if (!(await confirmModal('تأكيد', 'إعادة جميع الإعدادات إلى الوضع الافتراضي؟'))) return;
  weState.layers.text = { ...weState.defaults.text, visible: true, locked: false };
  weState.layers.avatar = { ...weState.defaults.avatar, visible: true, locked: false };
  weState.showUsername = true;
  weState.outline = { color: '#484848', strength: 40 };
  weState.gradient = { from: '#e8e8e8', to: '#ffffff' };
  weState.shadow = { directionDeg: -45, offsetPx: 40, blurPx: 40, opacity: 0.75, color: '#000000' };
  weMarkDirty(); weRenderLayers(); weRenderProps(); weDraw();
}

// ============================================================
// Welcome Buttons
// ============================================================
async function pageButtons() {
  const buttons = await api('/api/welcome/buttons');
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🔘 أزرار الترحيب</div></div>
      ${buttons.map((b) => `
        <div class="panel" style="background:var(--bg-elev-2);margin-bottom:12px">
          <div class="form-grid">
            <div class="form-row"><label>النوع</label><input type="text" value="${escapeHtml(b.button_id)}" disabled></div>
            <div class="form-row"><label>Label</label><input type="text" value="${escapeHtml(b.label ?? '')}" data-btn="${b.button_id}" data-field="label"></div>
            <div class="form-row"><label>Emoji ID</label><input type="text" value="${escapeHtml(b.emoji_id || '')}" data-btn="${b.button_id}" data-field="emoji_id"></div>
            ${b.button_id !== 'welcome' ? `<div class="form-row"><label>URL</label><input type="url" value="${escapeHtml(b.url || '')}" data-btn="${b.button_id}" data-field="url"></div>` : ''}
            <div class="form-row"><label>الحالة</label><label class="switch"><input type="checkbox" ${b.enabled ? 'checked' : ''} data-btn="${b.button_id}" data-field="enabled" data-type="bool"><span class="track"></span><span class="label-text">${b.enabled ? 'مفعّل' : 'معطّل'}</span></label></div>
          </div>
        </div>
      `).join('')}
      <div class="btn-row"><button class="btn-primary" onclick="saveButtons(this)">💾 حفظ الكل</button></div>
    </div>`;
}

async function saveButtons(btn) {
  btn.disabled = true;
  try {
    const grouped = {};
    document.querySelectorAll('[data-btn]').forEach((el) => {
      const id = el.dataset.btn;
      if (!grouped[id]) grouped[id] = {};
      const f = el.dataset.field;
      if (el.type === 'checkbox') grouped[id][f] = el.checked ? 1 : 0;
      else grouped[id][f] = el.value;
    });
    for (const [id, data] of Object.entries(grouped)) {
      await api(`/api/welcome/buttons/${id}`, { method: 'POST', body: JSON.stringify(data) });
    }
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

// ============================================================
// Logs, Activity, Moderation
// ============================================================
const LOG_KEYS = [
  { key: 'logs_join_channel_id', label: '👋 Join Logs' },
  { key: 'logs_leave_channel_id', label: '🚪 Leave Logs' },
  { key: 'logs_voice_channel_id', label: '🎙️ Voice Logs' },
  { key: 'logs_message_channel_id', label: '💬 Message Logs' },
  { key: 'logs_channel_channel_id', label: '📁 Channel Logs' },
  { key: 'logs_role_channel_id', label: '🎭 Role Create/Delete' },
  { key: 'logs_role_added_channel_id', label: '✅ Role Added' },
  { key: 'logs_role_removed_channel_id', label: '❌ Role Removed' },
  { key: 'logs_moderation_channel_id', label: '🔨 Moderation Logs' },
  { key: 'logs_security_channel_id', label: '🛡️ Security Logs' },
  { key: 'logs_ban_channel_id', label: '🔨 Ban Logs' },
  { key: 'logs_unban_channel_id', label: '🔓 Unban Logs' },
  { key: 'logs_timeout_channel_id', label: '⏱️ Timeout Logs' },
  { key: 'logs_untimeout_channel_id', label: '🔓 Untimeout Logs' },
];

async function pageLogs() {
  const settings = await api('/api/settings');
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 قنوات اللوجز</div></div>
      <div class="form-grid">
        ${LOG_KEYS.map((l) => `<div class="form-row"><label>${l.label}</label>${channelSelect(settings[l.key], l.key, { types: [0] })}</div>`).join('')}
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="saveSettings(this)">💾 حفظ</button></div>
    </div>`;
  attachSettingListeners();
}

async function pageActivity() {
  const list = await api('/api/activity');
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📜 سجل الأحداث (${list.length})</div></div>
      ${list.length === 0 ? '<div class="empty">لا توجد أحداث.</div>' :
      `<table class="table">
        <thead><tr><th>النوع</th><th>المستخدم</th><th>التفاصيل</th><th>الوقت</th></tr></thead>
        <tbody>${list.map((e) => `<tr>
          <td><span class="badge info">${escapeHtml(e.event_type)}</span></td>
          <td>${e.user_id ? `<code>${e.user_id}</code>` : '—'}</td>
          <td>${escapeHtml(e.details || '—')}</td>
          <td>${formatDate(e.created_at)}</td>
        </tr>`).join('')}</tbody></table>`}
    </div>`;
}

async function pageModeration() {
  const list = await api('/api/moderation');
  const events = await api('/api/moderation/events').catch(() => []);
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🔨 سجل العقوبات (${list.length})</div></div>
      ${list.length === 0 ? '<div class="empty">لا توجد عقوبات.</div>' :
      `<table class="table">
        <thead><tr><th>الإجراء</th><th>المستهدف</th><th>المشرف</th><th>السبب</th><th>DM</th><th>الوقت</th></tr></thead>
        <tbody>${list.map((m) => `<tr>
          <td><span class="badge ${m.action.includes('ban') ? 'danger' : m.action.includes('warn') ? 'warn' : 'info'}">${escapeHtml(m.action)}</span></td>
          <td><code>${m.target_id}</code></td>
          <td>${m.moderator_id ? `<code>${m.moderator_id}</code>` : '—'}</td>
          <td>${escapeHtml(m.reason || '—')}</td>
          <td><span class="badge ${m.dm_status === 'sent' ? 'success' : 'muted'}">${m.dm_status || '—'}</span></td>
          <td>${formatDate(m.created_at)}</td>
        </tr>`).join('')}</tbody></table>`}
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 أحداث الإشراف (${events.length})</div></div>
      ${events.length === 0 ? '<div class="empty">لا توجد أحداث.</div>' :
      `<table class="table">
        <thead><tr><th>الإجراء</th><th>الهدف</th><th>المنفذ</th><th>الثقة</th><th>الوقت</th></tr></thead>
        <tbody>${events.slice(0, 40).map((e) => `<tr>
          <td><span class="badge info">${escapeHtml(e.action)}</span></td>
          <td><code>${e.target_id}</code></td>
          <td>${e.moderator_id ? `<code>${e.moderator_id}</code>` : '—'}</td>
          <td>${escapeHtml(e.actor_confidence)}</td>
          <td>${formatDate(e.created_at)}</td>
        </tr>`).join('')}</tbody></table>`}
    </div>`;
}

// ============================================================
// Anti-Spam
// ============================================================
async function pageAntiSpam() {
  const settings = await api('/api/settings');
  let cfg = { enabled: false, maxMessages: 8, intervalMs: 7000, punishment: 'timeout', timeoutMs: 600000, deleteMessages: true, maxDeleteCount: 20 };
  try { cfg = { ...cfg, ...JSON.parse(settings.antispam_config || '{}') }; } catch { /* ignore */ }
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🛡️ Anti-Spam</div></div>
      <div class="form-grid">
        <div class="form-row"><label>الحالة</label><label class="switch"><input type="checkbox" id="as-enabled" ${cfg.enabled ? 'checked' : ''}><span class="track"></span><span class="label-text">تفعيل</span></label></div>
        <div class="form-row"><label>الحد الأقصى للرسائل</label><input type="number" id="as-max" value="${cfg.maxMessages}"></div>
        <div class="form-row"><label>الفترة (ms)</label><input type="number" id="as-interval" value="${cfg.intervalMs}"></div>
        <div class="form-row"><label>العقوبة</label><select id="as-pun">
          <option value="none" ${cfg.punishment === 'none' ? 'selected' : ''}>None</option>
          <option value="warn" ${cfg.punishment === 'warn' ? 'selected' : ''}>Warn</option>
          <option value="timeout" ${cfg.punishment === 'timeout' ? 'selected' : ''}>Timeout</option>
          <option value="kick" ${cfg.punishment === 'kick' ? 'selected' : ''}>Kick</option>
          <option value="ban" ${cfg.punishment === 'ban' ? 'selected' : ''}>Ban</option>
        </select></div>
        <div class="form-row"><label>مدة Timeout (ms)</label><input type="number" id="as-tmo" value="${cfg.timeoutMs}"></div>
        <div class="form-row"><label>حذف الرسائل</label><label class="switch"><input type="checkbox" id="as-delete" ${cfg.deleteMessages ? 'checked' : ''}><span class="track"></span><span class="label-text">${cfg.deleteMessages ? 'مفعّل' : 'معطّل'}</span></label></div>
        <div class="form-row"><label>الحد الأقصى للحذف</label><input type="number" id="as-max-del" value="${cfg.maxDeleteCount}"></div>
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="saveAntiSpam(this)">💾 حفظ</button></div>
    </div>`;
}

async function saveAntiSpam(btn) {
  btn.disabled = true;
  try {
    const cfg = {
      enabled: $('as-enabled').checked,
      maxMessages: Number($('as-max').value),
      intervalMs: Number($('as-interval').value),
      punishment: $('as-pun').value,
      timeoutMs: Number($('as-tmo').value),
      maxDuplicates: 4, maxMentions: 5, checkLinks: false, checkInvites: true,
      excludedChannels: [], excludedRoles: [], sendDM: true, logChannelId: null,
      deleteMessages: $('as-delete').checked,
      maxDeleteCount: Number($('as-max-del').value),
    };
    await api('/api/settings/antispam_config', { method: 'POST', body: JSON.stringify({ value: JSON.stringify(cfg) }) });
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

// ============================================================
// Anti-Raid
// ============================================================
async function pageAntiRaid() {
  const settings = await api('/api/settings');
  let cfg = { enabled: false, joinThreshold: 10, intervalMs: 60000, alertOnly: true, alertChannelId: null };
  try { cfg = { ...cfg, ...JSON.parse(settings.antiraid_config || '{}') }; } catch { /* ignore */ }
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🚨 Anti-Raid</div></div>
      <div class="form-grid">
        <div class="form-row"><label>الحالة</label><label class="switch"><input type="checkbox" id="ar-enabled" ${cfg.enabled ? 'checked' : ''}><span class="track"></span><span class="label-text">تفعيل</span></label></div>
        <div class="form-row"><label>عدد الدخول</label><input type="number" id="ar-threshold" value="${cfg.joinThreshold}"></div>
        <div class="form-row"><label>الفترة (ms)</label><input type="number" id="ar-interval" value="${cfg.intervalMs}"></div>
        <div class="form-row"><label>قناة التنبيهات</label>${channelSelect(cfg.alertChannelId, 'ar-channel', { types: [0] })}</div>
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="saveAntiRaid(this)">💾 حفظ</button></div>
    </div>`;
}

async function saveAntiRaid(btn) {
  btn.disabled = true;
  try {
    const cfg = {
      enabled: $('ar-enabled').checked,
      joinThreshold: Number($('ar-threshold').value),
      intervalMs: Number($('ar-interval').value),
      alertOnly: true,
      alertChannelId: document.querySelector('[data-setting="ar-channel"]').value || null,
    };
    await api('/api/settings/antiraid_config', { method: 'POST', body: JSON.stringify({ value: JSON.stringify(cfg) }) });
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

// ============================================================
// Anti-Nuke + test
// ============================================================
async function pageAntiNuke() {
  const cfg = await api('/api/antinuke/config').catch(() => ({}));
  const events = await api('/api/antinuke/events').catch(() => []);
  const rules = cfg.rules || {};
  const ruleLabels = {
    channel_delete: '🗑️ حذف القنوات', channel_create: '📁 إنشاء القنوات',
    role_delete: '🗑️ حذف الرولات', role_create: '🎭 إنشاء الرولات',
    ban_add: '🔨 موجات الحظر', kick_add: '👢 موجات الطرد', webhook_delete: '🪝 حذف Webhooks',
  };

  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🛡️ Anti-Nuke</div></div>
      <div class="form-grid">
        <div class="form-row"><label>الحالة</label><label class="switch"><input type="checkbox" id="an-enabled" ${cfg.enabled ? 'checked' : ''}><span class="track"></span><span class="label-text">${cfg.enabled ? 'مفعّل' : 'معطّل'}</span></label></div>
        <div class="form-row"><label>وضع المراقبة (dry run)</label><label class="switch"><input type="checkbox" id="an-dryrun" ${cfg.dryRun !== false ? 'checked' : ''}><span class="track"></span><span class="label-text">${cfg.dryRun !== false ? 'لا يُنفذ عقوبات' : 'ينفذ عقوبات'}</span></label></div>
        <div class="form-row"><label>قناة السجلات</label>${channelSelect(cfg.logChannelId, 'an-log', { types: [0] })}</div>
        <div class="form-row"><label>Trusted Users</label><input type="text" id="an-users" value="${(cfg.trustedUsers || []).join(',')}"></div>
        <div class="form-row"><label>Trusted Roles</label><input type="text" id="an-roles" value="${(cfg.trustedRoles || []).join(',')}"></div>
      </div>
      <div style="margin-top:20px">
        <div class="panel-title" style="font-size:14px;margin-bottom:12px">قواعد الكشف</div>
        ${Object.keys(ruleLabels).map(key => {
          const r = rules[key] || { enabled: false, threshold: 3, windowMs: 10000, action: 'alert', severity: 'medium' };
          return `
            <div class="panel" style="background:var(--bg-elev-2); margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <strong>${ruleLabels[key]}</strong>
                <label class="switch"><input type="checkbox" data-an-rule="${key}" data-an-field="enabled" ${r.enabled ? 'checked' : ''}><span class="track"></span><span class="label-text">${r.enabled ? 'مفعّل' : 'معطّل'}</span></label>
              </div>
              <div class="form-grid">
                <div class="form-row"><label>الحد</label><input type="number" value="${r.threshold}" data-an-rule="${key}" data-an-field="threshold"></div>
                <div class="form-row"><label>الفترة (ms)</label><input type="number" value="${r.windowMs}" data-an-rule="${key}" data-an-field="windowMs" step="1000"></div>
                <div class="form-row"><label>الإجراء</label><select data-an-rule="${key}" data-an-field="action">
                  ${['alert','none','remove_roles','kick','ban'].map(a => `<option value="${a}" ${r.action === a ? 'selected' : ''}>${a}</option>`).join('')}
                </select></div>
                <div class="form-row"><label>الخطورة</label><select data-an-rule="${key}" data-an-field="severity">
                  ${['low','medium','high','critical'].map(s => `<option value="${s}" ${r.severity === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select></div>
              </div>
            </div>`;
        }).join('')}
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="saveAntiNuke(this)">💾 حفظ</button></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🧪 اختبار Anti-Nuke</div></div>
      <div class="panel-desc" style="margin-bottom:12px">يختبر منطق الكشف الفعلي دون إنشاء/حذف موارد حقيقية.</div>
      <div class="btn-row"><button class="btn-primary" id="an-test-btn" onclick="anRunTest(this)">▶️ بدء الاختبار الآمن</button></div>
      <div id="an-test-result" style="margin-top:14px"></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📜 آخر الأحداث (${events.length})</div></div>
      ${events.length === 0 ? '<div class="empty">لا توجد أحداث.</div>' :
      `<table class="table">
        <thead><tr><th>النوع</th><th>الخطورة</th><th>المنفذ</th><th>الإجراء</th><th>الوقت</th></tr></thead>
        <tbody>${events.slice(0, 30).map(e => `<tr>
          <td>${escapeHtml(e.event_type)}</td>
          <td><span class="badge ${e.severity === 'critical' ? 'danger' : e.severity === 'high' ? 'warn' : 'info'}">${e.severity}</span></td>
          <td>${e.executor_id ? `<code>${e.executor_id}</code>` : '—'}</td>
          <td><span class="badge muted">${e.action_taken || 'logged'}</span></td>
          <td>${formatDate(e.created_at)}</td>
        </tr>`).join('')}</tbody>
      </table>`}
    </div>`;
  attachSettingListeners();
}

async function anRunTest(btn) {
  btn.disabled = true;
  const orig = btn.textContent;
  btn.textContent = '⏳ جارٍ...';
  const resultBox = document.getElementById('an-test-result');
  if (resultBox) resultBox.innerHTML = '<div class="loader">جارٍ تنفيذ المحاكاة...</div>';
  try {
    const res = await api('/api/antinuke/test', { method: 'POST' });
    if (!res.ok) {
      if (resultBox) resultBox.innerHTML = `<div class="panel-desc" style="color:#ef4444">❌ ${escapeHtml(res.error || 'فشل')}</div>`;
      return;
    }
    const r = res.report;
    const rows = r.results.map(x => `
      <tr>
        <td>${escapeHtml(x.rule)}</td>
        <td>${x.enabled ? '✅' : '⏭️'}</td>
        <td>${x.threshold}</td>
        <td>${x.windowMs / 1000}s</td>
        <td>${x.countBefore} → ${x.countAfter}</td>
        <td>${x.wouldTrigger ? '⚡' : '—'}</td>
        <td>${x.pass ? '<span class="badge success">نجح</span>' : '<span class="badge danger">فشل</span>'}</td>
      </tr>`).join('');
    const notesHtml = r.notes.map(n => `<li>${escapeHtml(n)}</li>`).join('');
    if (resultBox) resultBox.innerHTML = `
      <div class="panel" style="background:var(--bg-elev); padding:14px; border-radius:10px">
        <div style="margin-bottom:10px">
          <strong>النتيجة:</strong>
          <span class="badge ${r.summary.failed === 0 ? 'success' : 'warn'}" style="margin-right:8px">${r.summary.passed} / ${r.summary.total} نجح</span>
          <span class="badge muted">${r.durationMs}ms</span>
        </div>
        <table class="table">
          <thead><tr><th>القاعدة</th><th>مفعّل</th><th>الحد</th><th>النافذة</th><th>العد</th><th>تنبيه</th><th>النتيجة</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div style="margin-top:12px; font-size:12px; color:var(--text-mute)">
          <strong>ملاحظات:</strong><ul style="padding-right:20px; margin:6px 0">${notesHtml}</ul>
        </div>
        ${r.errors?.length > 0 ? `<div style="margin-top:8px; color:#ef4444"><strong>أخطاء:</strong> ${r.errors.map(escapeHtml).join('، ')}</div>` : ''}
      </div>`;
    toast(`✅ اكتمل الاختبار: ${r.summary.passed}/${r.summary.total}`, 'success');
  } catch (e) {
    if (resultBox) resultBox.innerHTML = `<div class="panel-desc" style="color:#ef4444">❌ ${escapeHtml(e.message)}</div>`;
    toast('❌ ' + e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

async function saveAntiNuke(btn) {
  btn.disabled = true;
  try {
    const rules = {};
    document.querySelectorAll('[data-an-rule]').forEach(el => {
      const key = el.dataset.anRule, field = el.dataset.anField;
      if (!rules[key]) rules[key] = {};
      if (el.type === 'checkbox') rules[key][field] = el.checked;
      else if (field === 'threshold' || field === 'windowMs') rules[key][field] = Number(el.value);
      else rules[key][field] = el.value;
    });
    const cfg = {
      enabled: $('an-enabled').checked,
      dryRun: $('an-dryrun').checked,
      logChannelId: document.querySelector('[data-setting="an-log"]').value || null,
      trustedUsers: $('an-users').value.split(',').map(s => s.trim()).filter(Boolean),
      trustedRoles: $('an-roles').value.split(',').map(s => s.trim()).filter(Boolean),
      rules,
    };
    await api('/api/antinuke/config', { method: 'POST', body: JSON.stringify(cfg) });
    toast('✅ تم الحفظ', 'success');
    pageAntiNuke();
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

// ============================================================
// Spam Trap
// ============================================================
async function pageSpamTrap() {
  const cfg = await api('/api/spamtrap');
  const logs = await api('/api/spamtrap/log').catch(() => []);
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🕳️ Spam Trap</div></div>
      <div class="form-grid">
        <div class="form-row"><label>الحالة</label><label class="switch"><input type="checkbox" id="st-enabled" ${cfg.enabled ? 'checked' : ''}><span class="track"></span><span class="label-text">${cfg.enabled ? 'مفعّل' : 'معطّل'}</span></label></div>
        <div class="form-row"><label>قناة المصيدة</label>${channelSelect(cfg.channelId, 'st-channel', { types: [0] })}</div>
        <div class="form-row"><label>قناة السجلات</label>${channelSelect(cfg.logChannelId, 'st-log', { types: [0] })}</div>
        <div class="form-row"><label>العقوبة</label><select id="st-pun">
          <option value="ban" ${cfg.punishment === 'ban' ? 'selected' : ''}>Ban</option>
          <option value="timeout" ${cfg.punishment === 'timeout' ? 'selected' : ''}>Timeout</option>
          <option value="kick" ${cfg.punishment === 'kick' ? 'selected' : ''}>Kick</option>
        </select></div>
        <div class="form-row"><label>مدة Timeout</label><select id="st-tmo">
          <option value="60000" ${cfg.timeoutMs === 60000 ? 'selected' : ''}>دقيقة</option>
          <option value="3600000" ${cfg.timeoutMs === 3600000 ? 'selected' : ''}>ساعة</option>
          <option value="86400000" ${cfg.timeoutMs === 86400000 ? 'selected' : ''}>يوم</option>
          <option value="604800000" ${cfg.timeoutMs === 604800000 ? 'selected' : ''}>أسبوع</option>
          <option value="2419200000" ${cfg.timeoutMs === 2419200000 ? 'selected' : ''}>28 يوم</option>
        </select></div>
        <div class="form-row"><label>تجاهل البوتات</label><label class="switch"><input type="checkbox" id="st-ignore-bots" ${cfg.ignoreBots ? 'checked' : ''}><span class="track"></span><span class="label-text">${cfg.ignoreBots ? 'مفعّل' : 'معطّل'}</span></label></div>
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="saveSpamTrap(this)">💾 حفظ</button></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 سجل الحوادث (${logs.length})</div></div>
      ${logs.length === 0 ? '<div class="empty">لا توجد حوادث.</div>' :
      `<table class="table">
        <thead><tr><th>المستخدم</th><th>القناة</th><th>العقوبة</th><th>النتيجة</th><th>الوقت</th></tr></thead>
        <tbody>${logs.map(l => `<tr>
          <td><code>${l.user_id}</code></td><td><code>${l.channel_id}</code></td>
          <td><span class="badge warn">${l.punishment}</span></td>
          <td><span class="badge ${l.success ? 'success' : 'danger'}">${l.success ? 'نجح' : 'فشل'}</span></td>
          <td>${formatDate(l.created_at)}</td>
        </tr>`).join('')}</tbody>
      </table>`}
    </div>`;
  attachSettingListeners();
}

async function saveSpamTrap(btn) {
  btn.disabled = true;
  try {
    const cfg = {
      enabled: $('st-enabled').checked,
      channelId: document.querySelector('[data-setting="st-channel"]').value || null,
      logChannelId: document.querySelector('[data-setting="st-log"]').value || null,
      punishment: $('st-pun').value,
      timeoutMs: Number($('st-tmo').value),
      ignoreBots: $('st-ignore-bots').checked,
    };
    await api('/api/spamtrap', { method: 'POST', body: JSON.stringify(cfg) });
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

// ============================================================
// Self Roles
// ============================================================
async function pageSelfRoles() {
  const roles = await api('/api/selfroles');
  const settings = await api('/api/settings');
  const roleOptions = discordRoles.map((r) => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('');
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🎭 قناة لوحة الرولات</div></div>
      <div class="form-row"><label>القناة</label>${channelSelect(settings.self_roles_channel_id, 'self_roles_channel_id', { types: [0] })}</div>
      <div class="btn-row"><button class="btn-primary" onclick="saveSettings(this)">💾 حفظ</button></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 الرولات (${roles.length})</div></div>
      <div class="form-grid">
        <div class="form-row"><label>الرول</label><select id="sr-role">${roleOptions}</select></div>
        <div class="form-row"><label>Label</label><input type="text" id="sr-label"></div>
        <div class="form-row"><label>Emoji ID</label><input type="text" id="sr-emoji"></div>
        <div class="form-row"><label>الوصف</label><input type="text" id="sr-desc"></div>
      </div>
      <div class="btn-row"><button class="btn-success" onclick="addSelfRole()">➕ إضافة</button></div>
      <table class="table" style="margin-top:20px">
        <thead><tr><th>الرول</th><th>Label</th><th>Emoji</th><th>الحالة</th><th></th></tr></thead>
        <tbody>${roles.map((r) => `<tr>
          <td>${escapeHtml(roleName(r.role_id))}</td>
          <td>${escapeHtml(r.label)}</td>
          <td>${r.emoji_id ? `<code>${r.emoji_id}</code>` : '—'}</td>
          <td><span class="badge ${r.enabled ? 'success' : 'muted'}">${r.enabled ? 'مفعّل' : 'معطّل'}</span></td>
          <td><button class="btn-danger" style="padding:5px 10px;font-size:12px" onclick="removeSelfRole(${r.id})">حذف</button></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>`;
  attachSettingListeners();
}

async function addSelfRole() {
  const role_id = $('sr-role').value;
  const label = $('sr-label').value || roleName(role_id);
  const emoji_id = $('sr-emoji').value || null;
  const description = $('sr-desc').value || null;
  if (!role_id) { toast('اختر رولًا', 'error'); return; }
  try {
    await api('/api/selfroles', { method: 'POST', body: JSON.stringify({ role_id, label, emoji_id, description }) });
    toast('تمت الإضافة', 'success'); pageSelfRoles();
  } catch (e) { toast(e.message, 'error'); }
}

async function removeSelfRole(id) {
  if (!(await confirmModal('تأكيد', 'حذف هذا الرول من اللوحة؟'))) return;
  try {
    await api(`/api/selfroles/${id}`, { method: 'DELETE' });
    toast('تم الحذف', 'success'); pageSelfRoles();
  } catch (e) { toast(e.message, 'error'); }
}

// ============================================================
// Movie Night
// ============================================================
async function pageMovie() {
  const data = await api('/api/movie/status');
  const settings = await api('/api/settings');
  const active = data.active;
  const recent = data.recent || [];
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🎬 إعدادات Movie Night</div></div>
      <div class="form-grid">
        <div class="form-row"><label>قناة السينما الصوتية</label>${channelSelect(settings.movie_voice_channel_id, 'movie_voice_channel_id', { types: [2, 13] })}</div>
        <div class="form-row"><label>قناة المراجعات</label>${channelSelect(settings.movie_reviews_channel_id, 'movie_reviews_channel_id', { types: [0] })}</div>
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="saveSettings(this)">💾 حفظ</button></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🎥 ${active ? 'جلسة نشطة' : 'بدء جلسة'}</div></div>
      ${active ? `
        <div class="grid">
          <div class="card"><div class="label">🎥 الفيلم</div><div class="value" style="font-size:18px">${escapeHtml(active.movie_name)}</div></div>
          <div class="card"><div class="label">👥 المستلمون</div><div class="value">${active.recipientsCount}</div></div>
          <div class="card"><div class="label">⭐ المقيّمون</div><div class="value">${active.stats.count}</div></div>
          <div class="card"><div class="label">📊 المتوسط</div><div class="value">${active.stats.count > 0 ? active.stats.average.toFixed(2) + ' / 5' : '—'}</div></div>
        </div>
        <div class="btn-row"><button class="btn-danger" onclick="closeMovie()">🛑 إغلاق</button></div>
      ` : `
        <div class="form-row"><label>اسم الفيلم</label><input type="text" id="movie-name" placeholder="Interstellar"></div>
        <div class="btn-row"><button class="btn-primary" onclick="startMovie(this)">▶️ بدء</button></div>
      `}
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📅 الجلسات (${recent.length})</div></div>
      ${recent.length === 0 ? '<div class="empty">لا توجد جلسات.</div>' :
      `<table class="table"><thead><tr><th>الفيلم</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>
        ${recent.map((s) => `<tr>
          <td>${escapeHtml(s.movie_name)}</td>
          <td><span class="badge ${s.status === 'open' ? 'success' : 'muted'}">${s.status}</span></td>
          <td>${formatDate(s.started_at)}</td>
        </tr>`).join('')}
      </tbody></table>`}
    </div>`;
  attachSettingListeners();
}

async function startMovie(btn) {
  const name = $('movie-name')?.value?.trim();
  if (!name) { toast('أدخل اسم الفيلم', 'error'); return; }
  if (!(await confirmModal('تأكيد', `بدء "${name}"؟`))) return;
  btn.disabled = true;
  try {
    const res = await api('/api/movie/start', { method: 'POST', body: JSON.stringify({ movie: name }) });
    if (res.error) { toast(res.error, 'error'); return; }
    toast(`أُرسل لـ ${res.sent}/${res.total}`, 'success'); pageMovie();
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

async function closeMovie() {
  if (!(await confirmModal('تأكيد', 'إغلاق الجلسة؟'))) return;
  try {
    await api('/api/movie/close', { method: 'POST' });
    toast('تم الإغلاق', 'success'); pageMovie();
  } catch (e) { toast(e.message, 'error'); }
}

// ============================================================
// Media Show — with all customization + msAddChannel
// ============================================================
async function pageMediaShow() {
  const channels = await api('/api/media/channels');
  const archive = await api('/api/media/archive').catch(() => ({ channelId: null, valid: false, reason: 'unknown' }));
  const storage = await api('/api/media/storage').catch(() => null);
  const allChannels = discordChannels.filter(c => c.type === 0 || c.type === 5);
  const usedIds = new Set(channels.map(c => c.channel_id));
  const available = allChannels.filter(c => !usedIds.has(c.id));

  let archiveCard = '';
  {
    const statusIcon = archive.valid ? '✅' : (archive.channelId ? '⚠️' : '⛔');
    const statusText = archive.valid
      ? `متصل · #${escapeHtml(archive.channelName || '')}`
      : (archive.channelId ? `غير صالح — ${escapeHtml(archive.reason || '')}` : 'غير مضبوط (يستخدم القرص)');
    const permRows = archive.permissions
      ? `<div style="display:flex;gap:12px;flex-wrap:wrap;font-size:12px;margin-top:8px">
          ${['viewChannel','sendMessages','attachFiles','readMessageHistory'].map(k => {
            const ok = archive.permissions[k];
            return `<span class="badge ${ok ? 'success' : 'danger'}">${ok ? '✅' : '❌'} ${k}</span>`;
          }).join('')}
        </div>` : '';
    archiveCard = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">📦 قناة أرشيف الوسائط</div></div>
        <div class="panel-desc" style="margin-bottom:10px">تُخزَّن الصور والفيديوهات الجديدة في هذه القناة بدل تخزينها على القرص.</div>
        <div class="panel-desc" style="font-size:12px;margin-bottom:12px">
          ${statusIcon} <strong>الحالة:</strong> ${statusText}${permRows}
        </div>
        <div class="form-grid">
          <div class="form-row">
            <label>اختر قناة الأرشيف</label>
            <select id="ms-archive-channel">
              <option value="">— بدون (استخدام القرص) —</option>
              ${allChannels.map(c => `<option value="${c.id}" ${archive.channelId === c.id ? 'selected' : ''}>#${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn-primary" onclick="msSaveArchive(this)">💾 حفظ قناة الأرشيف</button>
        </div>
      </div>`;
  }

  let storageCard = '';
  if (storage && storage.ok) {
    const diskMb = (storage.disk.actualBytes / (1024 * 1024)).toFixed(2);
    storageCard = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">💾 إحصاءات التخزين</div></div>
        <div class="grid">
          <div class="card"><div class="label">📁 على القرص</div><div class="value">${diskMb} MB</div><div class="sub">${storage.disk.actualFiles} ملف · ${storage.disk.posts} منشور</div></div>
          <div class="card"><div class="label">📦 في الأرشيف</div><div class="value">${storage.archive.files}</div><div class="sub">ملف · لا يستهلك VPS</div></div>
          <div class="card"><div class="label">📊 الإجمالي</div><div class="value">${storage.total.dbFiles}</div><div class="sub">ملف · ${storage.total.posts} منشور</div></div>
        </div>
      </div>`;
  }

  contentArea.innerHTML = `
    ${archiveCard}
    ${storageCard}
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📸 إضافة قناة Media Show</div></div>
      <div class="form-grid">
        <div class="form-row">
          <label>القناة</label>
          <select id="ms-add-channel">
            <option value="">— اختر قناة —</option>
            ${available.map(c => `<option value="${c.id}">#${escapeHtml(c.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="btn-row"><button class="btn-success" onclick="msAddChannel(this)">➕ إضافة قناة</button></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 قنوات Media Show (${channels.length})</div></div>
      ${channels.length === 0 ? '<div class="empty">لا توجد قنوات مضافة بعد.</div>' : channels.map(ch => renderMediaChannel(ch)).join('')}
    </div>`;
  attachSettingListeners();
}

async function msSaveArchive(btn) {
  btn.disabled = true;
  const orig = btn.textContent;
  btn.textContent = '...';
  try {
    const sel = $('ms-archive-channel');
    const channelId = sel?.value || '';
    await api('/api/media/archive', { method: 'POST', body: JSON.stringify({ channelId }) });
    toast('✅ تم حفظ قناة الأرشيف', 'success');
    pageMediaShow();
  } catch (e) {
    toast('❌ ' + e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

async function msAddChannel(btn) {
  const sel = $('ms-add-channel');
  const id = sel?.value;
  if (!id) { toast('اختر قناة', 'error'); return; }
  btn.disabled = true;
  try {
    await api('/api/media/channels', { method: 'POST', body: JSON.stringify({ channelId: id }) });
    toast('✅ تم إضافة القناة', 'success');
    pageMediaShow();
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

async function msToggle(id, enabled) {
  try {
    await api(`/api/media/channels/${id}`, { method: 'PUT', body: JSON.stringify({ enabled }) });
    toast(enabled ? '✅ مفعّل' : '⏸️ معطّل', 'success');
    pageMediaShow();
  } catch (e) { toast(e.message, 'error'); }
}

async function msRemove(id) {
  if (!(await confirmModal('تأكيد', 'حذف هذه القناة؟'))) return;
  try {
    await api(`/api/media/channels/${id}`, { method: 'DELETE' });
    toast('تم الحذف', 'success');
    pageMediaShow();
  } catch (e) { toast(e.message, 'error'); }
}

async function msSave(channelId, btn) {
  btn.disabled = true;
  const orig = btn.textContent;
  btn.textContent = '...';
  try {
    const values = {};
    document.querySelectorAll(`[data-ms-ch="${channelId}"][data-ms-field]`).forEach(el => {
      const key = el.dataset.msField;
      if (el.type === 'checkbox') values[key] = el.checked ? 1 : 0;
      else values[key] = el.value;
    });
    const emojiFields = [
      'author_emoji', 'reaction_emoji', 'comment_emoji', 'delete_emoji', 'viewall_emoji', 'share_emoji',
      'share_title_emoji', 'share_confirm_emoji', 'share_cancel_emoji',
      'button_open_post_emoji', 'viewall_prev_emoji', 'viewall_next_emoji',
    ];
    const looksInvalid = (v) => {
      if (!v || !v.trim()) return false;
      const t = v.trim();
      if (/^<a?:\w+:\d{17,20}>$/.test(t)) return false;
      if (/^\d{17,20}$/.test(t)) return false;
      return !/\p{Extended_Pictographic}/u.test(t) && !/[\u{1F1E6}-\u{1F1FF}]/u.test(t);
    };
    const badFields = emojiFields.filter(f => looksInvalid(values[f]));
    if (badFields.length > 0) {
      toast(`⚠️ حقول إيموجي مشبوهة: ${badFields.join(', ')} — ستُستبدل بالافتراضي`, 'info');
    }
    await api(`/api/media/channels/${channelId}`, { method: 'PUT', body: JSON.stringify(values) });
    toast('✅ تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; btn.textContent = orig; }
}

function renderMediaChannel(ch) {
  const chInfo = discordChannels.find(c => c.id === ch.channel_id);
  const name = chInfo ? `#${chInfo.name}` : ch.channel_id;
  const enabled = ch.enabled === 1;
  const authorEmoji = ch.author_emoji ?? '';
  const reactionEmoji = ch.reaction_emoji ?? '🎃';
  const commentEmoji = ch.comment_emoji ?? '💬';
  const deleteEmoji = ch.delete_emoji ?? '🗑️';
  const viewallEmoji = ch.viewall_emoji ?? '👥';
  const shareEmoji = ch.share_emoji ?? '📤';

  // Share interface
  const shareTitle = ch.share_title ?? 'مشاركة المنشور';
  const shareHint = ch.share_hint ?? 'اختر المستلمين ثم اضغط تأكيد.';
  const shareNote = ch.share_note ?? 'سيتم إرسال المنشور إلى المستلمين المحددين عبر رسالة خاصة.';
  const shareSelectPlaceholder = ch.share_select_placeholder ?? 'اختر مستلمًا أو أكثر...';
  const shareConfirmLabel = ch.share_confirm_label ?? 'تأكيد الإرسال';
  const shareCancelLabel = ch.share_cancel_label ?? 'إلغاء';
  const shareTitleEmoji = ch.share_title_emoji ?? '📤';
  const shareConfirmEmoji = ch.share_confirm_emoji ?? '✅';
  const shareCancelEmoji = ch.share_cancel_emoji ?? '❌';
  const shareColor = ch.share_color ?? '#f59e0b';
  const shareDmTitle = ch.share_dm_title ?? '📤 تمت مشاركة منشور معك';
  const shareSuccessMsg = ch.share_success_msg ?? '✅ تم الإرسال';
  const sharePartialMsg = ch.share_partial_msg ?? '⚠️ تعذّر إرسال رسالة خاصة إلى بعض المستلمين';
  const shareNoneMsg = ch.share_none_msg ?? '⚠️ لم تختر مستلمين';

  // View All buttons
  const btnOpenPostEmoji = ch.button_open_post_emoji ?? '🎃';
  const viewallPrevLabel = ch.viewall_prev_label ?? '';
  const viewallPrevEmoji = ch.viewall_prev_emoji ?? '◀️';
  const viewallNextLabel = ch.viewall_next_label ?? '';
  const viewallNextEmoji = ch.viewall_next_emoji ?? '▶️';

  return `
    <div class="panel" style="background:var(--bg-elev-2); margin-bottom:14px">
      <div class="panel-header" style="margin-bottom:14px">
        <div class="panel-title" style="font-size:15px">${enabled ? '✅' : '⏸️'} ${escapeHtml(name)}</div>
        <div class="btn-row" style="margin:0">
          <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="msToggle('${ch.channel_id}', ${enabled ? 0 : 1})">${enabled ? '⏸️ إيقاف' : '▶️ تفعيل'}</button>
          <button class="btn-danger" style="padding:5px 10px;font-size:12px" onclick="msRemove('${ch.channel_id}')">🗑️ حذف</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="form-row"><label>عنوان المنشور (يدعم {user})</label><input type="text" value="${escapeHtml(ch.title_format)}" data-ms-field="title_format" data-ms-ch="${ch.channel_id}"></div>
        <div class="form-row"><label>لون الـ Embed</label><input type="color" value="${escapeHtml(ch.color)}" data-ms-field="color" data-ms-ch="${ch.channel_id}"></div>
        <div class="form-row"><label>بادئة المتفاعلين</label><input type="text" value="${escapeHtml(ch.footer_from_label)}" data-ms-field="footer_from_label" data-ms-ch="${ch.channel_id}"></div>
        <div class="form-row"><label>نص "و N آخرين"</label><input type="text" value="${escapeHtml(ch.footer_others_label)}" data-ms-field="footer_others_label" data-ms-ch="${ch.channel_id}"></div>
        <div class="form-row"><label>اسم Thread</label><input type="text" value="${escapeHtml(ch.thread_name_format)}" data-ms-field="thread_name_format" data-ms-ch="${ch.channel_id}"></div>
      </div>

      <div class="panel" style="background:var(--bg-elev); margin-top:14px; padding:14px; border-radius:10px">
        <div style="font-size:13px; font-weight:600; color:#fff; margin-bottom:6px">🎨 تخصيص الإيموجيات</div>
        <div class="panel-desc" style="margin:0 0 12px; font-size:11px; color:var(--text-mute)">
          كل حقل يقبل: إيموجي Unicode واحد · <code>&lt;:name:id&gt;</code> · أو ID نقي. القيم غير الصالحة تُستبدل بالافتراضي.
        </div>
        <div class="form-grid">
          <div class="form-row"><label>إيموجي اسم الناشر</label><input type="text" value="${escapeHtml(authorEmoji)}" data-ms-field="author_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="🎃"></div>
          <div class="form-row"><label>إيموجي زر التفاعل</label><input type="text" value="${escapeHtml(reactionEmoji)}" data-ms-field="reaction_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="🎃"></div>
          <div class="form-row"><label>إيموجي زر التعليق</label><input type="text" value="${escapeHtml(commentEmoji)}" data-ms-field="comment_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="💬"></div>
          <div class="form-row"><label>إيموجي زر الحذف</label><input type="text" value="${escapeHtml(deleteEmoji)}" data-ms-field="delete_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="🗑️"></div>
          <div class="form-row"><label>إيموجي زر View All</label><input type="text" value="${escapeHtml(viewallEmoji)}" data-ms-field="viewall_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="👥"></div>
          <div class="form-row"><label>إيموجي زر المشاركة</label><input type="text" value="${escapeHtml(shareEmoji)}" data-ms-field="share_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="📤"></div>
        </div>
      </div>

      <div class="panel" style="background:var(--bg-elev); margin-top:14px; padding:14px; border-radius:10px">
        <div style="font-size:13px; font-weight:600; color:#fff; margin-bottom:6px">📤 تخصيص واجهة المشاركة</div>
        <div class="form-grid">
          <div class="form-row"><label>العنوان</label><input type="text" value="${escapeHtml(shareTitle)}" data-ms-field="share_title" data-ms-ch="${ch.channel_id}" maxlength="150"></div>
          <div class="form-row"><label>النص التوضيحي</label><input type="text" value="${escapeHtml(shareHint)}" data-ms-field="share_hint" data-ms-ch="${ch.channel_id}" maxlength="300"></div>
          <div class="form-row"><label>Placeholder القائمة</label><input type="text" value="${escapeHtml(shareSelectPlaceholder)}" data-ms-field="share_select_placeholder" data-ms-ch="${ch.channel_id}" maxlength="100"></div>
          <div class="form-row"><label>نص زر التأكيد</label><input type="text" value="${escapeHtml(shareConfirmLabel)}" data-ms-field="share_confirm_label" data-ms-ch="${ch.channel_id}" maxlength="80"></div>
          <div class="form-row"><label>نص زر الإلغاء</label><input type="text" value="${escapeHtml(shareCancelLabel)}" data-ms-field="share_cancel_label" data-ms-ch="${ch.channel_id}" maxlength="80"></div>
          <div class="form-row"><label>إيموجي العنوان</label><input type="text" value="${escapeHtml(shareTitleEmoji)}" data-ms-field="share_title_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="📤"></div>
          <div class="form-row"><label>إيموجي التأكيد</label><input type="text" value="${escapeHtml(shareConfirmEmoji)}" data-ms-field="share_confirm_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="✅"></div>
          <div class="form-row"><label>إيموجي الإلغاء</label><input type="text" value="${escapeHtml(shareCancelEmoji)}" data-ms-field="share_cancel_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="❌"></div>
          <div class="form-row"><label>لون واجهة المشاركة</label><input type="color" value="${escapeHtml(shareColor)}" data-ms-field="share_color" data-ms-ch="${ch.channel_id}"></div>
          <div class="form-row"><label>عنوان الـ DM</label><input type="text" value="${escapeHtml(shareDmTitle)}" data-ms-field="share_dm_title" data-ms-ch="${ch.channel_id}" maxlength="150"></div>
          <div class="form-row"><label>رسالة النجاح</label><input type="text" value="${escapeHtml(shareSuccessMsg)}" data-ms-field="share_success_msg" data-ms-ch="${ch.channel_id}" maxlength="200"></div>
          <div class="form-row"><label>رسالة الفشل الجزئي</label><input type="text" value="${escapeHtml(sharePartialMsg)}" data-ms-field="share_partial_msg" data-ms-ch="${ch.channel_id}" maxlength="200"></div>
          <div class="form-row"><label>رسالة عدم الاختيار</label><input type="text" value="${escapeHtml(shareNoneMsg)}" data-ms-field="share_none_msg" data-ms-ch="${ch.channel_id}" maxlength="200"></div>
        </div>
      </div>

      <div class="panel" style="background:var(--bg-elev); margin-top:14px; padding:14px; border-radius:10px">
        <div style="font-size:13px; font-weight:600; color:#fff; margin-bottom:6px">👁️ تخصيص أزرار View All</div>
        <div class="panel-desc" style="margin:0 0 12px; font-size:11px; color:var(--text-mute)">اترك الـ Label فارغًا لاستخدام الإيموجي فقط.</div>
        <div class="form-grid">
          <div class="form-row"><label>زر View All — النص</label><input type="text" value="${escapeHtml(ch.button_view_all_label)}" data-ms-field="button_view_all_label" data-ms-ch="${ch.channel_id}" maxlength="80"></div>
          <div class="form-row"><label>زر فتح المنشور — النص</label><input type="text" value="${escapeHtml(ch.button_open_post_label)}" data-ms-field="button_open_post_label" data-ms-ch="${ch.channel_id}" maxlength="80"></div>
          <div class="form-row"><label>زر فتح المنشور — الإيموجي</label><input type="text" value="${escapeHtml(btnOpenPostEmoji)}" data-ms-field="button_open_post_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="🎃"></div>
          <div class="form-row"><label>زر السابق — النص</label><input type="text" value="${escapeHtml(viewallPrevLabel)}" data-ms-field="viewall_prev_label" data-ms-ch="${ch.channel_id}" maxlength="80"></div>
          <div class="form-row"><label>زر السابق — الإيموجي</label><input type="text" value="${escapeHtml(viewallPrevEmoji)}" data-ms-field="viewall_prev_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="◀️"></div>
          <div class="form-row"><label>زر التالي — النص</label><input type="text" value="${escapeHtml(viewallNextLabel)}" data-ms-field="viewall_next_label" data-ms-ch="${ch.channel_id}" maxlength="80"></div>
          <div class="form-row"><label>زر التالي — الإيموجي</label><input type="text" value="${escapeHtml(viewallNextEmoji)}" data-ms-field="viewall_next_emoji" data-ms-ch="${ch.channel_id}" maxlength="100" placeholder="▶️"></div>
        </div>
      </div>

      <div class="form-grid" style="margin-top:12px">
        <div class="form-row"><label>سماح الإدارة بالتعديل</label><label class="switch"><input type="checkbox" ${ch.allow_admin_edit ? 'checked' : ''} data-ms-field="allow_admin_edit" data-ms-ch="${ch.channel_id}" data-type="bool"><span class="track"></span><span class="label-text">${ch.allow_admin_edit ? 'مفعّل' : 'معطّل'}</span></label></div>
        <div class="form-row"><label>سماح الإدارة بالحذف</label><label class="switch"><input type="checkbox" ${ch.allow_admin_delete ? 'checked' : ''} data-ms-field="allow_admin_delete" data-ms-ch="${ch.channel_id}" data-type="bool"><span class="track"></span><span class="label-text">${ch.allow_admin_delete ? 'مفعّل' : 'معطّل'}</span></label></div>
        <div class="form-row"><label>تجاهل البوتات</label><label class="switch"><input type="checkbox" ${ch.ignore_bots ? 'checked' : ''} data-ms-field="ignore_bots" data-ms-ch="${ch.channel_id}" data-type="bool"><span class="track"></span><span class="label-text">${ch.ignore_bots ? 'مفعّل' : 'معطّل'}</span></label></div>
      </div>
      <div class="btn-row" style="margin-top:14px"><button class="btn-primary" onclick="msSave('${ch.channel_id}', this)">💾 حفظ</button></div>
    </div>`;
}

// ============================================================
// Support
// ============================================================
async function pageSupport() {
  const settings = await api('/api/support/settings');
  const tickets = await api('/api/support/tickets').catch(() => []);
  const suggestions = await api('/api/support/suggestions').catch(() => []);
  const cfg = (k) => settings[k] ?? '';
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">🎫 Support Center (V2)</div>
        <button class="btn-primary" onclick="supportPublish(this)">📤 نشر/تحديث اللوحة</button>
      </div>
      <div class="form-grid">
        <div class="form-row"><label>الحالة</label><label class="switch"><input type="checkbox" id="sup-enabled" ${cfg('support_enabled') === 'true' ? 'checked' : ''}><span class="track"></span><span class="label-text">${cfg('support_enabled') === 'true' ? 'مفعّل' : 'معطّل'}</span></label></div>
        <div class="form-row"><label>قناة اللوحة</label>${channelSelect(cfg('support_panel_channel'), 'support_panel_channel', { types: [0] })}</div>
        <div class="form-row"><label>فئة التذاكر</label>${channelSelect(cfg('support_ticket_category'), 'support_ticket_category', { types: [4] })}</div>
        <div class="form-row"><label>قناة الاقتراحات</label>${channelSelect(cfg('support_suggestions_channel'), 'support_suggestions_channel', { types: [0] })}</div>
        <div class="form-row"><label>قناة الأرشفة</label>${channelSelect(cfg('support_transcript_channel'), 'support_transcript_channel', { types: [0] })}</div>
        <div class="form-row"><label>رول الإدارة</label><select data-setting="support_admin_role">
          <option value="">— بدون —</option>
          ${discordRoles.map(r => `<option value="${r.id}" ${cfg('support_admin_role') === r.id ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}
        </select></div>
        <div class="form-row"><label>الحد الأقصى للتذاكر</label><input type="number" id="sup-max" value="${cfg('support_max_open_per_user') || '3'}"></div>
      </div>
      <div class="form-grid" style="margin-top:14px">
        <div class="form-row"><label>عنوان اللوحة</label><input type="text" id="sup-title" value="${escapeHtml(cfg('support_title'))}"></div>
        <div class="form-row"><label>لون اللوحة</label><input type="color" id="sup-color" value="${cfg('support_color') || '#5865f2'}"></div>
      </div>
      <div class="form-row"><label>وصف اللوحة</label><textarea id="sup-desc" rows="4">${escapeHtml(cfg('support_description'))}</textarea></div>
      <div class="panel" style="background:var(--bg-elev-2); margin-top:14px; padding:14px; border-radius:10px">
        <div style="font-size:13px; font-weight:600; color:#fff; margin-bottom:12px">🎯 نص قائمة الخدمات</div>
        <div class="form-grid">
          <div class="form-row"><label>نص Placeholder</label><input type="text" id="sup-placeholder-text" value="${escapeHtml(cfg('support_select_placeholder'))}" maxlength="150"></div>
          <div class="form-row"><label>الإيموجي البادئ</label><input type="text" id="sup-placeholder-emoji" value="${escapeHtml(cfg('support_select_placeholder_emoji'))}" maxlength="40"></div>
        </div>
      </div>
      <div class="form-grid" style="margin-top:14px">
        <div class="form-row"><label>Support — Label</label><input type="text" id="sup-opt-sup-label" value="${escapeHtml(cfg('support_option_support_label'))}"></div>
        <div class="form-row"><label>Support — Emoji</label><input type="text" id="sup-opt-sup-emoji" value="${escapeHtml(cfg('support_option_support_emoji'))}"></div>
        <div class="form-row"><label>Suggestions — Label</label><input type="text" id="sup-opt-sg-label" value="${escapeHtml(cfg('support_option_suggestion_label'))}"></div>
        <div class="form-row"><label>Suggestions — Emoji</label><input type="text" id="sup-opt-sg-emoji" value="${escapeHtml(cfg('support_option_suggestion_emoji'))}"></div>
      </div>
      <div class="btn-row"><button class="btn-primary" onclick="supportSave(this)">💾 حفظ الإعدادات</button></div>
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 التذاكر (${tickets.length})</div></div>
      ${tickets.length === 0 ? '<div class="empty">لا توجد تذاكر.</div>' :
      `<table class="table">
        <thead><tr><th>#</th><th>صاحبها</th><th>الموضوع</th><th>الحالة</th><th>أرشفة</th><th>التاريخ</th></tr></thead>
        <tbody>${tickets.slice(0, 40).map(t => `<tr>
          <td><code>#${t.number}</code></td><td><code>${t.user_id}</code></td>
          <td>${escapeHtml(t.subject)}</td>
          <td><span class="badge ${t.status === 'open' ? 'success' : 'muted'}">${t.status}</span></td>
          <td>${t.transcript_sent ? '<span class="badge success">✅</span>' : '<span class="badge muted">—</span>'}</td>
          <td>${formatDate(t.created_at)}</td>
        </tr>`).join('')}</tbody></table>`}
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">💡 الاقتراحات (${suggestions.length})</div></div>
      ${suggestions.length === 0 ? '<div class="empty">لا توجد اقتراحات.</div>' :
      `<table class="table">
        <thead><tr><th>#</th><th>العنوان</th><th>الحالة</th><th>👍/👎</th><th>التاريخ</th></tr></thead>
        <tbody>${suggestions.slice(0, 40).map(s => `<tr>
          <td><code>#${s.id}</code></td><td>${escapeHtml(s.title)}</td>
          <td><span class="badge ${s.status === 'approved' ? 'success' : s.status === 'rejected' ? 'danger' : 'warn'}">${s.status}</span></td>
          <td>${s.votes.up} / ${s.votes.down}</td>
          <td>${formatDate(s.created_at)}</td>
        </tr>`).join('')}</tbody></table>`}
    </div>`;
  attachSettingListeners();
}

async function supportSave(btn) {
  btn.disabled = true;
  try {
    const values = {
      support_enabled: $('sup-enabled').checked ? 'true' : 'false',
      support_panel_channel: document.querySelector('[data-setting="support_panel_channel"]').value,
      support_ticket_category: document.querySelector('[data-setting="support_ticket_category"]').value,
      support_suggestions_channel: document.querySelector('[data-setting="support_suggestions_channel"]').value,
      support_transcript_channel: document.querySelector('[data-setting="support_transcript_channel"]').value,
      support_admin_role: document.querySelector('[data-setting="support_admin_role"]').value,
      support_max_open_per_user: $('sup-max').value,
      support_title: $('sup-title').value,
      support_description: $('sup-desc').value,
      support_color: $('sup-color').value,
      support_select_placeholder: ($('sup-placeholder-text')?.value ?? '').trim(),
      support_select_placeholder_emoji: ($('sup-placeholder-emoji')?.value ?? '').trim(),
      support_option_support_label: $('sup-opt-sup-label').value,
      support_option_support_emoji: $('sup-opt-sup-emoji').value,
      support_option_suggestion_label: $('sup-opt-sg-label').value,
      support_option_suggestion_emoji: $('sup-opt-sg-emoji').value,
    };
    await api('/api/settings', { method: 'POST', body: JSON.stringify({ values }) });
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; }
}

async function supportPublish(btn) {
  btn.disabled = true; btn.textContent = '...';
  try {
    const res = await api('/api/support/publish', { method: 'POST' });
    if (res.ok) toast('✅ تم نشر اللوحة', 'success');
    else toast(res.error || 'فشل', 'error');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; btn.textContent = '📤 نشر/تحديث اللوحة'; }
}

// ============================================================
// Text Customizer
// ============================================================
let textRegistryState = { texts: [], categories: [], colors: [], filter: 'all', search: '', editBuffer: {}, diagnostics: null, loadingError: null };

async function pageTexts() {
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل النصوص...</div>';
  textRegistryState.loadingError = null;
  try {
    const data = await api('/api/texts/registry');
    textRegistryState.texts = Array.isArray(data.texts) ? data.texts : [];
    textRegistryState.categories = Array.isArray(data.categories) ? data.categories : [];
    textRegistryState.colors = Array.isArray(data.colors) ? data.colors : [];
    textRegistryState.diagnostics = data.diagnostics || null;
    textRegistryState.editBuffer = {};
    contentArea.innerHTML = renderTextsPage();
    attachTextsListeners();
  } catch (e) {
    contentArea.innerHTML = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">✏️ Text Customizer</div></div>
        <div class="panel-desc" style="color:#ef4444">❌ فشل: <code>${escapeHtml(e.message)}</code></div>
        <div class="btn-row"><button class="btn-primary" onclick="pageTexts()">🔄 إعادة المحاولة</button></div>
      </div>`;
  }
}

function renderTextsPage() {
  const { texts, categories, colors, filter, search, diagnostics } = textRegistryState;
  let filtered = [...texts];
  if (filter !== 'all') filtered = filtered.filter(t => t.category === filter);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(t =>
      t.key.toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q) ||
      (t.defaultValue || '').toLowerCase().includes(q) ||
      (t.currentValue || '').toLowerCase().includes(q)
    );
  }
  const customized = texts.filter(t => t.isCustomized).length;
  return `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">✏️ Text Customizer</div>
        <div class="btn-row" style="margin:0">
          <input type="text" id="text-search" placeholder="🔍 بحث..." value="${escapeHtml(search)}" style="min-width:200px">
          <select id="text-filter">
            <option value="all" ${filter === 'all' ? 'selected' : ''}>جميع الفئات</option>
            ${categories.map(c => `<option value="${c}" ${filter === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
          <button class="btn-secondary" onclick="pageTexts()">🔄</button>
        </div>
      </div>
      <div class="panel-desc">📝 <strong>${texts.length}</strong> نص · <strong>${customized}</strong> مُخصَّص · <strong>${colors.length}</strong> لون</div>
      ${colors.length > 0 ? `
        <div class="panel" style="background:var(--bg-elev); margin-top:14px; padding:14px; border-radius:10px">
          <div style="font-size:14px; font-weight:600; color:#fff; margin-bottom:12px">🎨 ألوان Container</div>
          <div class="form-grid">
            ${colors.map(c => `
              <div class="form-row">
                <label>${escapeHtml(c.description)} <small style="color:#8e8e8e">(${escapeHtml(c.key)})</small></label>
                <div style="display:flex;gap:8px;align-items:center">
                  <input type="color" value="${c.currentValue}" data-color-key="${c.key}" style="width:60px;height:36px">
                  <input type="text" value="${c.currentValue}" data-color-text="${c.key}" style="flex:1">
                  <button class="btn-success" style="padding:5px 10px;font-size:12px" onclick="saveColor('${c.key}')">💾</button>
                  <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="resetColorKey('${c.key}')">↺</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>` : ''}
    </div>
    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 النصوص (${filtered.length})</div></div>
      ${filtered.length === 0 ? `<div class="empty">لا توجد نصوص مطابقة.</div>` : `
        <table class="table">
          <thead><tr><th>المفتاح</th><th>الوصف</th><th>القيمة</th><th>المتغيرات</th><th>الحالة</th><th></th></tr></thead>
          <tbody>${filtered.map(t => {
            const value = textRegistryState.editBuffer[t.key] ?? t.currentValue;
            const isLong = value.includes('\n') || value.length > 80;
            return `
              <tr>
                <td><code style="font-size:11px">${escapeHtml(t.key)}</code></td>
                <td style="font-size:12px">${escapeHtml(t.description || '—')}</td>
                <td style="min-width:280px">${isLong
                  ? `<textarea data-text-key="${escapeHtml(t.key)}" rows="3" style="width:100%">${escapeHtml(value)}</textarea>`
                  : `<input type="text" value="${escapeHtml(value)}" data-text-key="${escapeHtml(t.key)}" style="width:100%">`}</td>
                <td style="font-size:11px">${(t.variables || []).length > 0 ? (t.variables || []).map(v => `<code>{${escapeHtml(v)}}</code>`).join(' ') : '—'}</td>
                <td>${t.isCustomized ? '<span class="badge success">مُخصَّص</span>' : '<span class="badge muted">افتراضي</span>'}</td>
                <td style="white-space:nowrap">
                  <button class="btn-success" style="padding:5px 10px;font-size:12px" onclick="saveTextKey('${escapeHtml(t.key)}')">💾</button>
                  <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="resetTextKey('${escapeHtml(t.key)}')">↺</button>
                </td>
              </tr>`;
          }).join('')}</tbody>
        </table>`}
    </div>`;
}

function attachTextsListeners() {
  const search = $('text-search');
  if (search) search.addEventListener('input', (e) => {
    textRegistryState.search = e.target.value;
    clearTimeout(window.__textsDebounce);
    window.__textsDebounce = setTimeout(() => {
      contentArea.innerHTML = renderTextsPage(); attachTextsListeners();
    }, 300);
  });
  const filter = $('text-filter');
  if (filter) filter.addEventListener('change', (e) => {
    textRegistryState.filter = e.target.value;
    contentArea.innerHTML = renderTextsPage(); attachTextsListeners();
  });
  document.querySelectorAll('[data-text-key]').forEach(el => {
    el.addEventListener('input', (e) => { textRegistryState.editBuffer[e.target.dataset.textKey] = e.target.value; });
  });
  document.querySelectorAll('[data-color-key]').forEach(el => {
    el.addEventListener('input', (e) => {
      const key = e.target.dataset.colorKey;
      const textEl = document.querySelector(`[data-color-text="${key}"]`);
      if (textEl) textEl.value = e.target.value;
    });
  });
}

async function saveTextKey(key) {
  const input = document.querySelector(`[data-text-key="${key}"]`);
  if (!input) return;
  try {
    await api('/api/texts/registry/save', { method: 'POST', body: JSON.stringify({ key, value: input.value }) });
    toast('✅ تم الحفظ', 'success');
    delete textRegistryState.editBuffer[key];
    pageTexts();
  } catch (e) { toast(e.message, 'error'); }
}

async function resetTextKey(key) {
  if (!(await confirmModal('تأكيد', 'إعادة هذا النص إلى القيمة الافتراضية؟'))) return;
  try {
    await api('/api/texts/registry/reset', { method: 'POST', body: JSON.stringify({ key }) });
    toast('✅ تمت الاستعادة', 'success'); pageTexts();
  } catch (e) { toast(e.message, 'error'); }
}

async function saveColor(key) {
  const textInput = document.querySelector(`[data-color-text="${key}"]`);
  if (!textInput) return;
  const value = textInput.value.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(value)) { toast('صيغة اللون غير صحيحة', 'error'); return; }
  try {
    await api('/api/texts/registry/color', { method: 'POST', body: JSON.stringify({ key, value }) });
    toast('✅ تم حفظ اللون', 'success'); pageTexts();
  } catch (e) { toast(e.message, 'error'); }
}

async function resetColorKey(key) {
  if (!(await confirmModal('تأكيد', 'إعادة اللون إلى الافتراضي؟'))) return;
  try {
    await api('/api/texts/registry/color/reset', { method: 'POST', body: JSON.stringify({ key }) });
    toast('✅ تمت الاستعادة', 'success'); pageTexts();
  } catch (e) { toast(e.message, 'error'); }
}

// ============================================================
// Emoji Manager
// ============================================================
async function pageEmojis() {
  const list = await api('/api/emojis');
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">😀 إدارة الإيموجيات</div>
        <button class="btn-secondary" onclick="resetAllEmojis()">↺ استعادة الكل</button>
      </div>
      <table class="table">
        <thead><tr><th>المعاينة</th><th>المفتاح</th><th>الوصف</th><th>القيمة</th><th></th></tr></thead>
        <tbody>${list.map(e => `
          <tr>
            <td style="font-size:22px">${escapeHtml(e.resolved || e.value)}</td>
            <td><code>${escapeHtml(e.key)}</code></td>
            <td>${escapeHtml(e.description || '—')}</td>
            <td><input type="text" value="${escapeHtml(e.value)}" data-emoji-key="${escapeHtml(e.key)}" style="min-width:200px"></td>
            <td>
              <button class="btn-success" style="padding:5px 10px;font-size:12px" onclick="saveEmoji('${escapeHtml(e.key)}')">حفظ</button>
              <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="resetEmoji('${escapeHtml(e.key)}')">↺</button>
            </td>
          </tr>`).join('')}</tbody>
      </table>
    </div>`;
}

async function saveEmoji(key) {
  const input = document.querySelector(`[data-emoji-key="${key}"]`);
  if (!input) return;
  try {
    await api(`/api/emojis/${key}`, { method: 'POST', body: JSON.stringify({ value: input.value }) });
    toast('تم الحفظ', 'success'); pageEmojis();
  } catch (e) { toast(e.message, 'error'); }
}

async function resetEmoji(key) {
  try {
    await api(`/api/emojis/${key}/reset`, { method: 'POST' });
    toast('تمت الاستعادة', 'success'); pageEmojis();
  } catch (e) { toast(e.message, 'error'); }
}

async function resetAllEmojis() {
  if (!(await confirmModal('تأكيد', 'استعادة جميع الإيموجيات الافتراضية؟'))) return;
  try {
    await api('/api/emojis/reset-all', { method: 'POST' });
    toast('تمت الاستعادة', 'success'); pageEmojis();
  } catch (e) { toast(e.message, 'error'); }
}

// ============================================================
// Message Builder
// ============================================================
let builderState = { 
  mode: 'classic',
  content: '', 
  embeds: [], 
  buttons: [], 
  v2Components: [],
  v2Content: '',
  v2Color: '#5865f2',
  channelId: '' 
};

async function pageBuilder() {
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">🛠️ Message Builder</div>
        <div class="btn-row" style="margin:0">
          <button class="btn-secondary" onclick="mbLoadDrafts()">📁 المسودات</button>
          <button class="btn-secondary" onclick="mbImportJSON()">⬆️ استيراد</button>
          <button class="btn-secondary" onclick="mbExportJSON()">⬇️ تصدير</button>
        </div>
      </div>
      
      <div class="form-row" style="margin-bottom: 20px;">
        <label>نمط الرسالة (Mode)</label>
        <select id="mb-mode" onchange="mbSetMode(this.value)" style="max-width: 300px;">
          <option value="classic" ${builderState.mode === 'classic' ? 'selected' : ''}>Classic (Embeds & Buttons)</option>
          <option value="v2" ${builderState.mode === 'v2' ? 'selected' : ''}>Components V2 (Modern UI)</option>
        </select>
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items:start">
        <div>
          <div class="form-row"><label>القناة</label><select id="mb-channel">${discordChannels.filter(c=>c.type===0||c.type===5).map(c=>`<option value="${c.id}">#${escapeHtml(c.name)}</option>`).join('')}</select></div>
          
          <div id="mb-classic-editor" style="display: ${builderState.mode === 'classic' ? 'block' : 'none'};">
            <div class="form-row"><label>المحتوى (Content)</label><textarea id="mb-content" rows="4" oninput="mbUpdate('content', this.value)">${escapeHtml(builderState.content)}</textarea></div>
            <div class="form-row"><label>Allowed Mentions</label><label class="switch"><input type="checkbox" id="mb-allow-everyone"><span class="track"></span><span class="label-text">السماح بـ @everyone</span></label></div>
            
            <div class="panel" style="background:var(--bg-elev-2); margin-top:14px">
              <div class="panel-header" style="margin-bottom:10px"><div class="panel-title" style="font-size:14px">Embeds</div><button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="mbAddEmbed()">+ إضافة</button></div>
              <div id="mb-embeds-list"></div>
            </div>

            <div class="panel" style="background:var(--bg-elev-2); margin-top:14px">
              <div class="panel-header" style="margin-bottom:10px"><div class="panel-title" style="font-size:14px">Buttons</div><button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="mbAddButton()">+ إضافة</button></div>
              <div id="mb-buttons-list"></div>
            </div>
          </div>

          <div id="mb-v2-editor" style="display: ${builderState.mode === 'v2' ? 'block' : 'none'};">
            
            <div class="panel" style="background:var(--bg-elev-2); margin-bottom:14px">
              <div class="panel-header" style="margin-bottom:10px"><div class="panel-title" style="font-size:14px">إعدادات الحاوية (Container)</div></div>
              
              <!-- ✅ هنا تم إضافة حقل المنشن -->
              <div class="form-row" style="position: relative;">
                <label>المحتوى العلوي (Content)</label>
                <textarea id="mb-v2-content-input" rows="3" oninput="builderState.v2Content=this.value; renderBuilderPreview(); mbHandleMentionInput(this);">${escapeHtml(builderState.v2Content)}</textarea>
                <div id="mb-mention-dropdown" class="mention-dropdown hidden"></div>
              </div>
              <!-- ============================== -->

              <div class="form-row">
                <label>لون طرف الحاوية (Accent Color)</label>
                <div style="display:flex; gap:8px;">
                  <input type="color" value="${builderState.v2Color}" oninput="builderState.v2Color=this.value; $('mb-v2-color-hex').value=this.value; renderBuilderPreview();" style="width:50px;">
                  <input type="text" id="mb-v2-color-hex" value="${builderState.v2Color}" oninput="builderState.v2Color=this.value; renderBuilderPreview();" style="flex:1;">
                </div>
              </div>
            </div>

            <div class="panel" style="background:var(--bg-elev-2); margin-bottom:14px">
              <div class="panel-header" style="margin-bottom:10px"><div class="panel-title" style="font-size:14px">إضافة عنصر (V2)</div></div>
              <div class="btn-row" style="margin-top:0">
                <button class="btn-secondary" onclick="mbAddV2('text')">+ نص / عنوان</button>
                <button class="btn-secondary" onclick="mbAddV2('separator')">+ فاصل (Separator)</button>
                <button class="btn-secondary" onclick="mbAddV2('section')">+ قسم مع صورة (Section)</button>
                <button class="btn-secondary" onclick="mbAddV2('gallery')">+ معرض صور (Gallery)</button>
                <button class="btn-success" onclick="mbAddV2('link_button')">+ زر رابط (Link Button)</button>
              </div>
            </div>
            <div id="mb-v2-list"></div>
          </div>

          <div class="btn-row" style="margin-top:20px">
            <button class="btn-primary" onclick="mbSend(this)">📤 إرسال</button>
            <button class="btn-secondary" onclick="mbSaveDraft()">💾 حفظ كمسودة</button>
            <button class="btn-danger" onclick="mbReset()">🗑️ مسح</button>
          </div>
        </div>
        
        <div>
          <div class="panel-header"><div class="panel-title">👁️ المعاينة الحية</div></div>
          <div id="mb-preview" style="background:#1e1f22; border-radius:8px; padding:16px; min-height:400px; display:flex; flex-direction:column; gap:8px;"></div>
        </div>
      </div>
    </div>`;
  
  $('mb-channel').addEventListener('change', (e) => { builderState.channelId = e.target.value; });
  builderState.channelId = $('mb-channel').value || '';
  
  if (builderState.mode === 'classic') {
    renderBuilderEmbeds(); 
    renderBuilderButtons();
  } else {
    renderBuilderV2();
  }
  renderBuilderPreview();
}

function mbSetMode(mode) {
  builderState.mode = mode;
  $('mb-classic-editor').style.display = mode === 'classic' ? 'block' : 'none';
  $('mb-v2-editor').style.display = mode === 'v2' ? 'block' : 'none';
  if (mode === 'classic') { 
    renderBuilderEmbeds(); 
    renderBuilderButtons(); 
  } else { 
    renderBuilderV2(); 
  }
  renderBuilderPreview();
}

// ===== V2 Functions =====
function mbAddV2(type) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2,5);
  if (type === 'text') builderState.v2Components.push({ id, type, content: 'نص جديد...' });
  if (type === 'separator') builderState.v2Components.push({ id, type, divider: true, spacing: 'small' });
  if (type === 'section') builderState.v2Components.push({ id, type, content: 'عنوان القسم', accessoryUrl: '' });
  if (type === 'gallery') builderState.v2Components.push({ id, type, imageUrls: '' });
  if (type === 'link_button') builderState.v2Components.push({ id, type: 'link_button', label: 'الموقع', url: 'https://example.com', emoji: '🔗' });
  renderBuilderV2(); renderBuilderPreview();
}

function mbMoveV2(id, dir) {
  const idx = builderState.v2Components.findIndex(c => c.id === id);
  if (idx < 0) return;
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= builderState.v2Components.length) return;
  const temp = builderState.v2Components[idx];
  builderState.v2Components[idx] = builderState.v2Components[newIdx];
  builderState.v2Components[newIdx] = temp;
  renderBuilderV2(); renderBuilderPreview();
}

function mbRemoveV2(id) {
  builderState.v2Components = builderState.v2Components.filter(c => c.id !== id);
  renderBuilderV2(); renderBuilderPreview();
}

function mbUpdateV2(id, field, value) {
  const c = builderState.v2Components.find(x => x.id === id);
  if (c) { c[field] = value; renderBuilderPreview(); }
}

function renderBuilderV2() {
  const box = $('mb-v2-list');
  if (!box) return;
  if (builderState.v2Components.length === 0) {
    box.innerHTML = '<div class="empty">لا توجد عناصر. أضف نصاً أو فاصلاً للبدء.</div>';
    return;
  }
  
  box.innerHTML = builderState.v2Components.map((c, i) => {
    let innerHtml = '';
    if (c.type === 'text') {
      innerHtml = `<textarea rows="3" style="width:100%" oninput="mbUpdateV2('${c.id}', 'content', this.value)">${escapeHtml(c.content||'')}</textarea>`;
    } else if (c.type === 'separator') {
      innerHtml = `
        <div class="form-grid" style="margin:0">
          <div class="form-row"><label>خط الفصل (Divider)</label>
            <select onchange="mbUpdateV2('${c.id}', 'divider', this.value === 'true')">
              <option value="true" ${c.divider ? 'selected' : ''}>مفعّل (خط)</option>
              <option value="false" ${!c.divider ? 'selected' : ''}>معطّل (فراغ فقط)</option>
            </select>
          </div>
          <div class="form-row"><label>المسافة (Spacing)</label>
            <select onchange="mbUpdateV2('${c.id}', 'spacing', this.value)">
              <option value="small" ${c.spacing === 'small' ? 'selected' : ''}>صغيرة (Small)</option>
              <option value="large" ${c.spacing === 'large' ? 'selected' : ''}>كبيرة (Large)</option>
            </select>
          </div>
        </div>`;
    } else if (c.type === 'section') {
      innerHtml = `
        <textarea rows="2" style="width:100%;margin-bottom:8px;" placeholder="نص القسم..." oninput="mbUpdateV2('${c.id}', 'content', this.value)">${escapeHtml(c.content||'')}</textarea>
        <input type="url" style="width:100%" placeholder="رابط الصورة المصغرة (Thumbnail URL)" value="${escapeHtml(c.accessoryUrl||'')}" oninput="mbUpdateV2('${c.id}', 'accessoryUrl', this.value)">
      `;
    } else if (c.type === 'gallery') {
      innerHtml = `<input type="text" style="width:100%" placeholder="روابط الصور مفصولة بفاصلة ," value="${escapeHtml(c.imageUrls||'')}" oninput="mbUpdateV2('${c.id}', 'imageUrls', this.value)">`;
    } else if (c.type === 'link_button') {
      innerHtml = `
        <div class="form-grid" style="margin:0">
          <div class="form-row"><label>نص الزر (Label)</label><input type="text" value="${escapeHtml(c.label||'')}" oninput="mbUpdateV2('${c.id}', 'label', this.value)"></div>
          <div class="form-row"><label>الرابط (URL)</label><input type="url" value="${escapeHtml(c.url||'')}" oninput="mbUpdateV2('${c.id}', 'url', this.value)"></div>
          <div class="form-row"><label>الإيموجي (Emoji)</label><input type="text" value="${escapeHtml(c.emoji||'')}" oninput="mbUpdateV2('${c.id}', 'emoji', this.value)"></div>
        </div>`;
    }

    return `
      <div class="panel" style="background:var(--bg-elev);margin-bottom:10px;border:1px solid var(--border);">
        <div class="panel-header" style="margin-bottom:8px;padding-bottom:8px;">
          <div class="panel-title" style="font-size:13px; text-transform:uppercase; color:#8e8e8e;">
            ${c.type === 'text' ? '📝 نص / Text' : c.type === 'separator' ? '➖ فاصل / Separator' : c.type === 'section' ? '🖼️ قسم / Section' : c.type === 'gallery' ? '🌄 معرض / Gallery' : '🔗 زر رابط / Link Button'}
          </div>
          <div>
            <button class="btn-secondary" style="padding:2px 6px;font-size:11px" onclick="mbMoveV2('${c.id}', -1)" ${i === 0 ? 'disabled' : ''}>⬆️</button>
            <button class="btn-secondary" style="padding:2px 6px;font-size:11px" onclick="mbMoveV2('${c.id}', 1)" ${i === builderState.v2Components.length - 1 ? 'disabled' : ''}>⬇️</button>
            <button class="btn-danger" style="padding:2px 6px;font-size:11px" onclick="mbRemoveV2('${c.id}')">✕</button>
          </div>
        </div>
        ${innerHtml}
      </div>`;
  }).join('');
}

// ===== CLASSIC FUNCTIONS (RESTORED) =====
function mbUpdate(field, value) { builderState[field] = value; renderBuilderPreview(); }

function mbAddEmbed() {
  if (builderState.embeds.length >= 10) { toast('الحد الأقصى 10 Embeds', 'error'); return; }
  builderState.embeds.push({ title: '', description: '', color: '#5865f2', fields: [], timestamp: false });
  renderBuilderEmbeds(); renderBuilderPreview();
}

function mbRemoveEmbed(i) { builderState.embeds.splice(i, 1); renderBuilderEmbeds(); renderBuilderPreview(); }
function mbUpdateEmbed(i, field, value) { builderState.embeds[i][field] = value; renderBuilderPreview(); }

function mbAddField(i) {
  if (!builderState.embeds[i].fields) builderState.embeds[i].fields = [];
  if (builderState.embeds[i].fields.length >= 25) { toast('الحد الأقصى 25 حقل', 'error'); return; }
  builderState.embeds[i].fields.push({ name: '', value: '', inline: false });
  renderBuilderEmbeds(); renderBuilderPreview();
}

function mbUpdateField(i, j, field, value) { builderState.embeds[i].fields[j][field] = value; renderBuilderPreview(); }
function mbRemoveField(i, j) { builderState.embeds[i].fields.splice(j, 1); renderBuilderEmbeds(); renderBuilderPreview(); }

function renderBuilderEmbeds() {
  const box = $('mb-embeds-list');
  if (!box) return;
  if (builderState.embeds.length === 0) { box.innerHTML = '<div class="empty" style="padding:14px">لا توجد Embeds</div>'; return; }
  box.innerHTML = builderState.embeds.map((e, i) => `
    <div class="panel" style="background:var(--bg-elev);margin-bottom:10px">
      <div class="panel-header" style="margin-bottom:8px"><div class="panel-title" style="font-size:13px">Embed #${i+1}</div><button class="btn-danger" style="padding:4px 8px;font-size:12px" onclick="mbRemoveEmbed(${i})">✕</button></div>
      <div class="form-row"><label>العنوان</label><input type="text" value="${escapeHtml(e.title||'')}" oninput="mbUpdateEmbed(${i},'title',this.value)"></div>
      <div class="form-row"><label>الوصف</label><textarea rows="3" oninput="mbUpdateEmbed(${i},'description',this.value)">${escapeHtml(e.description||'')}</textarea></div>
      <div class="form-grid">
        <div class="form-row"><label>اللون</label><input type="color" value="${e.color||'#5865f2'}" oninput="mbUpdateEmbed(${i},'color',this.value)"></div>
        <div class="form-row"><label>URL</label><input type="url" value="${escapeHtml(e.url||'')}" oninput="mbUpdateEmbed(${i},'url',this.value)"></div>
      </div>
      <div class="form-row"><label>Author name</label><input type="text" value="${escapeHtml(e.author?.name||'')}" oninput="mbUpdateEmbed(${i},'author',{name:this.value})"></div>
      <div class="form-grid">
        <div class="form-row"><label>Thumbnail URL</label><input type="url" value="${escapeHtml(e.thumbnail?.url||'')}" oninput="mbUpdateEmbed(${i},'thumbnail',{url:this.value})"></div>
        <div class="form-row"><label>Image URL</label><input type="url" value="${escapeHtml(e.image?.url||'')}" oninput="mbUpdateEmbed(${i},'image',{url:this.value})"></div>
      </div>
      <div class="form-row"><label>Footer</label><input type="text" value="${escapeHtml(e.footer?.text||'')}" oninput="mbUpdateEmbed(${i},'footer',{text:this.value})"></div>
      <div class="form-row"><label class="switch"><input type="checkbox" ${e.timestamp?'checked':''} onchange="mbUpdateEmbed(${i},'timestamp',this.checked)"><span class="track"></span><span class="label-text">Timestamp</span></label></div>
      <div class="panel-header" style="margin:10px 0 6px"><div style="font-size:12px;color:var(--text-dim)">الحقول</div><button class="btn-secondary" style="padding:3px 8px;font-size:11px" onclick="mbAddField(${i})">+</button></div>
      ${(e.fields||[]).map((f,j)=>`
        <div class="form-grid" style="margin-bottom:6px">
          <input type="text" placeholder="Name" value="${escapeHtml(f.name||'')}" oninput="mbUpdateField(${i},${j},'name',this.value)">
          <input type="text" placeholder="Value" value="${escapeHtml(f.value||'')}" oninput="mbUpdateField(${i},${j},'value',this.value)">
          <label class="switch" style="font-size:12px"><input type="checkbox" ${f.inline?'checked':''} onchange="mbUpdateField(${i},${j},'inline',this.checked)"><span class="track"></span><span class="label-text">inline</span></label>
          <button class="btn-danger" style="padding:4px 8px;font-size:11px" onclick="mbRemoveField(${i},${j})">✕</button>
        </div>`).join('')}
    </div>`).join('');
}

function mbAddButton() {
  if (builderState.buttons.length >= 25) { toast('الحد الأقصى 25 زر', 'error'); return; }
  builderState.buttons.push({ type: 'secondary', label: 'زر', emoji: '', url: '' });
  renderBuilderButtons(); renderBuilderPreview();
}

function mbUpdateButton(i, field, value) { builderState.buttons[i][field] = value; renderBuilderPreview(); }
function mbRemoveButton(i) { builderState.buttons.splice(i, 1); renderBuilderButtons(); renderBuilderPreview(); }

function renderBuilderButtons() {
  const box = $('mb-buttons-list');
  if (!box) return;
  if (builderState.buttons.length === 0) { box.innerHTML = '<div class="empty" style="padding:14px">لا توجد أزرار</div>'; return; }
  box.innerHTML = builderState.buttons.map((b, i) => `
    <div class="form-grid" style="margin-bottom:8px">
      <select onchange="mbUpdateButton(${i},'type',this.value)">
        ${['primary','secondary','success','danger','link'].map(t=>`<option value="${t}" ${b.type===t?'selected':''}>${t}</option>`).join('')}
      </select>
      <input type="text" placeholder="Label" value="${escapeHtml(b.label||'')}" oninput="mbUpdateButton(${i},'label',this.value)">
      <input type="text" placeholder="Emoji" value="${escapeHtml(b.emoji||'')}" oninput="mbUpdateButton(${i},'emoji',this.value)">
      ${b.type === 'link' ? `<input type="url" placeholder="URL" value="${escapeHtml(b.url||'')}" oninput="mbUpdateButton(${i},'url',this.value)">` : ''}
      <button class="btn-danger" style="padding:4px 8px;font-size:11px" onclick="mbRemoveButton(${i})">✕</button>
    </div>`).join('');
}

// ===== PREVIEW & ACTIONS =====
function renderBuilderPreview() {
  const box = $('mb-preview');
  if (!box) return;
  
  if (builderState.mode === 'v2') {
    let html = '';
    
    // ✅ 1. عرض النص العلوي خارج الحاوية
    if (builderState.v2Content) {
      html += `<div style="font-family:Tajawal,sans-serif; color:#dbdee1; font-size:15px; white-space:pre-wrap; margin-bottom:8px;">${escapeHtml(builderState.v2Content)}</div>`;
    }

    // ✅ 2. عرض الحاوية الداخلية
    let borderStyle = `border-left:4px solid ${builderState.v2Color || '#5865f2'};`;
    html += `<div style="background:#2b2d31; border-radius:8px; ${borderStyle} padding:12px; display:flex; flex-direction:column; gap:8px;">`;

    for (const c of builderState.v2Components) {
      if (c.type === 'text') {
        html += `<div style="font-family:Tajawal,sans-serif; color:#dbdee1; font-size:15px; white-space:pre-wrap;">${escapeHtml(c.content || ' ')}</div>`;
      } else if (c.type === 'separator') {
        const margin = c.spacing === 'large' ? '16px' : '8px';
        if (c.divider) html += `<div style="height:1px; background:#3f4147; margin:${margin} 0;"></div>`;
        else html += `<div style="height:1px; opacity:0; margin:${margin} 0;"></div>`;
      } else if (c.type === 'section') {
        html += `
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
            <div style="flex:1; font-family:Tajawal,sans-serif; color:#dbdee1; font-size:15px; white-space:pre-wrap;">${escapeHtml(c.content || ' ')}</div>
            ${c.accessoryUrl ? `<img src="${escapeHtml(c.accessoryUrl)}" style="width:64px;height:64px;border-radius:8px;object-fit:cover;">` : ''}
          </div>`;
      } else if (c.type === 'gallery') {
        const urls = (c.imageUrls || '').split(',').map(u=>u.trim()).filter(u=>u.startsWith('http'));
        if (urls.length > 0) {
          html += `<div style="display:grid; grid-template-columns:repeat(${Math.min(urls.length, 3)}, 1fr); gap:4px;">`;
          for (const u of urls.slice(0, 3)) html += `<img src="${escapeHtml(u)}" style="width:100%;border-radius:4px;max-height:150px;object-fit:cover;">`;
          html += `</div>`;
        } else html += `<div style="color:#8e8e8e;font-size:12px;">لا توجد صور صالحة</div>`;
      } else if (c.type === 'link_button') {
        html += `<div style="display:flex; gap:4px; margin-top:4px;">
            <div style="padding:8px 14px; border-radius:4px; background:#4e5058; color:#fff; font-size:13px; font-weight:600; display:flex; align-items:center; gap:6px;">
                ${c.emoji ? escapeHtml(c.emoji) : ''} ${escapeHtml(c.label || '')}
            </div>
        </div>`;
      }
    }
    
    if (builderState.v2Components.length === 0 && !builderState.v2Content) {
      html += '<div style="color:#6e6e6e;text-align:center;padding:20px">أضف عناصر للمعاينة</div>';
    }
    
    html += '</div>';
    box.innerHTML = html;
    return;
  }

  // Classic Preview (لم يتغير)
  const content = builderState.content || '';
  const embeds = builderState.embeds || [];
  const buttons = builderState.buttons || [];
  let html = '<div style="font-family:Tajawal,sans-serif;color:#e6e8eb">';
  if (content) html += `<div style="background:#2a2a2a;padding:14px 16px;border-radius:12px;margin-bottom:12px;white-space:pre-wrap">${escapeHtml(content)}</div>`;
  for (const e of embeds) {
    const borderColor = e.color || '#5865f2';
    html += `<div style="background:#2a2a2a;border-right:4px solid ${borderColor};border-radius:8px;padding:14px 16px;margin-bottom:12px">`;
    if (e.author?.name) html += `<div style="font-size:13px;font-weight:600;color:#fff;margin-bottom:6px">${escapeHtml(e.author.name)}</div>`;
    if (e.title) html += `<div style="font-size:16px;font-weight:700;color:#fff;margin-bottom:6px">${escapeHtml(e.title)}</div>`;
    if (e.description) html += `<div style="font-size:14px;color:#dbdee1;margin-bottom:10px;white-space:pre-wrap">${escapeHtml(e.description)}</div>`;
    if (e.fields && e.fields.length > 0) {
      html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
      for (const f of e.fields) html += `<div style="${f.inline?'':'grid-column:1/-1'}"><div style="font-size:12px;font-weight:700;color:#fff">${escapeHtml(f.name||'—')}</div><div style="font-size:13px;color:#dbdee1">${escapeHtml(f.value||'—')}</div></div>`;
      html += '</div>';
    }
    if (e.image?.url) html += `<img src="${escapeHtml(e.image.url)}" style="max-width:100%;border-radius:6px;margin-top:8px">`;
    if (e.footer?.text) html += `<div style="font-size:12px;color:#8e8e8e;margin-top:8px">${escapeHtml(e.footer.text)}</div>`;
    html += '</div>';
  }
  if (buttons.length > 0) {
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap">';
    for (const b of buttons) {
      const colors = { primary:'#5865f2', secondary:'#4f545c', success:'#22c55e', danger:'#ef4444', link:'#4f545c' };
      html += `<div style="padding:8px 14px;border-radius:6px;background:${colors[b.type]||'#4f545c'};color:#fff;font-size:13px;font-weight:600">${b.emoji?escapeHtml(b.emoji)+' ':''}${escapeHtml(b.label||'')}</div>`;
    }
    html += '</div>';
  }
  if (!content && embeds.length === 0 && buttons.length === 0) html += '<div style="color:#6e6e6e;text-align:center;padding:40px">اكتب شيئًا لتراه هنا</div>';
  html += '</div>';
  box.innerHTML = html;
}

function mbBuildPayload() {
  const allowEveryone = $('mb-allow-everyone')?.checked;
  const payload = {
    mode: builderState.mode,
    allowedMentions: allowEveryone ? { parse: ['everyone', 'roles', 'users'] } : { parse: [] }
  };
  
  if (builderState.mode === 'v2') {
    payload.v2Content = builderState.v2Content || undefined;
    payload.v2Color = builderState.v2Color || undefined;
    payload.v2Components = builderState.v2Components;
    return payload;
  }

  payload.content = builderState.content || undefined;
  payload.embeds = builderState.embeds.length > 0 ? builderState.embeds.map(e => ({
    title: e.title || undefined, description: e.description || undefined,
    url: e.url || undefined, color: e.color || undefined,
    author: e.author?.name ? e.author : undefined,
    thumbnail: e.thumbnail?.url ? e.thumbnail : undefined,
    image: e.image?.url ? e.image : undefined,
    footer: e.footer?.text ? e.footer : undefined,
    timestamp: !!e.timestamp,
    fields: (e.fields || []).filter(f => f.name || f.value),
  })) : undefined;
  payload.buttons = builderState.buttons.length > 0 ? builderState.buttons.filter(b => b.label) : undefined;
  
  return payload;
}

async function mbSend(btn) {
  if (!builderState.channelId) { toast('اختر قناة', 'error'); return; }
  
  // ✅ التحقق من المنشن الجماعي في وضع Components V2
  if (builderState.mode === 'v2') {
    const textToCheck = (builderState.v2Content || '') + ' ' + (builderState.v2Components || []).map(c => c.content || '').join(' ');
    if (textToCheck.includes('@everyone') || textToCheck.includes('@here')) {
      const confirmed = await confirmModal(
        '⚠️ تحذير: منشن جماعي', 
        'الرسالة تحتوي على منشن جماعي (@everyone أو @here). هل أنت متأكد من الإرسال؟ قد يؤدي هذا إلى إزعاج الأعضاء.'
      );
      if (!confirmed) return;
    }
  }

  const payload = mbBuildPayload();
  
  if (builderState.mode === 'v2' && payload.v2Components.length === 0 && !payload.v2Content?.trim()) {
    toast('❌ الرسالة فارغة (V2)', 'error'); return;
  }
  
  if (builderState.mode === 'classic' && !payload.content && (!payload.embeds || payload.embeds.length===0) && (!payload.buttons || payload.buttons.length===0)) {
    toast('❌ الرسالة فارغة (Classic)', 'error'); return;
  }
  
  // التحقق من @everyone في وضع Classic (الزر القديم)
  if (builderState.mode === 'classic' && $('mb-allow-everyone')?.checked) {
    const confirmed = await confirmModal('تأكيد', 'الرسالة تحتوي على @everyone. متأكد؟');
    if (!confirmed) return;
  }

  btn.disabled = true; 
  btn.textContent = '...';
  
  try {
    const res = await api('/api/builder/send', { 
      method: 'POST', 
      body: JSON.stringify({ channelId: builderState.channelId, payload }) 
    });
    
    if (res.ok) {
      toast(`تم الإرسال! ID: ${res.messageId}`, 'success');
    } else {
      toast(res.error || 'فشل الإرسال', 'error');
    }
  } catch (e) { 
    toast(e.message, 'error'); 
  } finally { 
    btn.disabled = false; 
    btn.textContent = '📤 إرسال'; 
  }
}

async function mbSaveDraft() {
  const name = prompt('اسم المسودة:');
  if (!name) return;
  try {
    await api('/api/builder/drafts', { method: 'POST', body: JSON.stringify({ name, payload: mbBuildPayload() }) });
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
}

async function mbLoadDrafts() {
  const list = await api('/api/builder/drafts');
  if (list.length === 0) { toast('لا توجد مسودات', 'info'); return; }
  const pick = prompt('اختر رقم المسودة:\n' + list.map((d,i) => `${i+1}. ${d.name}`).join('\n'));
  if (!pick) return;
  const idx = parseInt(pick, 10) - 1;
  if (!list[idx]) return;
  const full = await api(`/api/builder/drafts/${list[idx].id}`);
  
  builderState.mode = full.payload.mode || 'classic';
  builderState.content = full.payload.content || '';
  builderState.embeds = full.payload.embeds || [];
  builderState.buttons = full.payload.buttons || [];
  builderState.v2Components = full.payload.v2Components || [];
  builderState.v2Content = full.payload.v2Content || '';
  builderState.v2Color = full.payload.v2Color || '#5865f2';
  
  pageBuilder();
  toast('تم التحميل', 'success');
}

function mbExportJSON() {
  const blob = new Blob([JSON.stringify(mbBuildPayload(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'bladex-message.json'; a.click();
}

function mbImportJSON() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'application/json';
  input.onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      builderState.mode = payload.mode || 'classic';
      builderState.content = payload.content || '';
      builderState.embeds = payload.embeds || [];
      builderState.buttons = payload.buttons || [];
      builderState.v2Components = payload.v2Components || [];
      builderState.v2Content = payload.v2Content || '';
      builderState.v2Color = payload.v2Color || '#5865f2';
      pageBuilder();
      toast('تم الاستيراد', 'success');
    } catch { toast('JSON غير صالح', 'error'); }
  };
  input.click();
}

function mbReset() {
  builderState = { mode: builderState.mode, content: '', embeds: [], buttons: [], v2Components: [], v2Content: '', v2Color: '#5865f2', channelId: builderState.channelId };
  pageBuilder();
}

// ============================================================
// Settings
// ============================================================
async function pageSettings() {
  const s = await api('/api/stats');
  const me = await api('/api/me').catch(() => null);
  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">⚙️ معلومات النظام</div></div>
      <table class="table">
        <tbody>
          <tr><td>البوت</td><td>${s.botOnline ? '✅ متصل' : '❌ غير متصل'}</td></tr>
          <tr><td>السيرفر</td><td>${escapeHtml(s.guildName || '—')} (<code>${s.guildId}</code>)</td></tr>
          <tr><td>الأعضاء</td><td>${s.memberCount ?? '—'}</td></tr>
          ${me ? `<tr><td>المستخدم</td><td>${escapeHtml(me.username)}</td></tr>
          <tr><td>انتهاء الجلسة</td><td>${me.expiresAt ? formatDate(me.expiresAt) : '—'}</td></tr>` : ''}
        </tbody>
      </table>
    </div>`;
}

// ============================================================
// Shared helpers
// ============================================================
function attachSettingListeners() {
  document.querySelectorAll('[data-setting][data-type="bool"]').forEach((el) => {
    el.addEventListener('change', () => {
      const lbl = el.parentElement.querySelector('.label-text');
      if (lbl) lbl.textContent = el.checked ? 'مفعّل' : 'معطّل';
    });
  });
}

async function saveSettings(btn) {
  btn.disabled = true;
  const orig = btn.textContent;
  btn.textContent = '...';
  try {
    const values = {};
    document.querySelectorAll('[data-setting]').forEach((el) => {
      const k = el.dataset.setting;
      if (el.type === 'checkbox') values[k] = el.checked ? 'true' : 'false';
      else values[k] = el.value;
    });
    await api('/api/settings', { method: 'POST', body: JSON.stringify({ values }) });
    toast('تم الحفظ', 'success');
  } catch (e) { toast(e.message, 'error'); }
  finally { btn.disabled = false; btn.textContent = orig; }
}

// ============================================================
// Robrun Manager
// ============================================================
let robrunCache = null;
let robrunTickTimer = null;
let robrunLiveTimer = null;
let robrunLiveState = null;
let robrunMemberSearchTimer = null;
let robrunMemberResults = [];
let robrunSelectedMember = null;
let robrunPreviewTimer = null;

const ROBRUN_STATUS_META = {
  active: { cls: 'success', ar: 'نشط', en: 'Active' },
  expired: { cls: 'danger', ar: 'منتهي', en: 'Expired' },
  ended: { cls: 'warn', ar: 'مغلق يدويًا', en: 'Ended' },
  unavailable: { cls: 'muted', ar: 'غير متاح', en: 'Unavailable' },
};

const ROBRUN_TEXT_META = [
  ['code', 'نص كود السيرفر (يظهر عند Active فقط)', 'server_code, code_emoji'],
  ['members', 'سطر عدد المشاركين', 'joined_count, members_emoji'],
  ['age', 'سطر عمر السيرفر', 'server_age, time_emoji'],
  ['remaining', 'سطر الوقت المتبقي', 'remaining_time, time_emoji'],
  ['status', 'سطر الحالة', 'server_status, status_emoji'],
  ['status_active', 'تسمية الحالة Active', ''],
  ['status_expired', 'تسمية الحالة Expired', ''],
  ['status_ended', 'تسمية الحالة Ended Manually', ''],
  ['status_unavailable', 'تسمية حالة عدم التوفر', ''],
  ['unavailable', 'رسالة عدم توفر سيرفر', 'guild_name, bot_name'],
  ['expired', 'رسالة انتهاء المدة', 'server_code, guild_name'],
  ['ended', 'رسالة الإنهاء اليدوي', 'server_code, guild_name'],
  ['join_success', 'رسالة نجاح الانضمام', 'joined_count, server_code'],
  ['join_already', 'رسالة مسجل مسبقًا', 'joined_count'],
  ['join_expired', 'رسالة رفض: منتهي', ''],
  ['join_unavailable', 'رسالة رفض: لا يوجد سيرفر', ''],
  ['join_full', 'رسالة رفض: مكتمل', 'max_participants'],
  ['join_error', 'رسالة رفض: خطأ', ''],
  ['start_success', 'رسالة بدء السيرفر (Dashboard)', 'server_code'],
  ['end_success', 'رسالة إنهاء السيرفر (Dashboard)', 'server_code'],
  ['restart_success', 'رسالة إعادة التشغيل (Dashboard)', 'server_code'],
  ['add_success', 'رسالة إضافة عضو (Dashboard)', 'joined_count'],
  ['add_duplicate', 'رسالة عضو مكرر', ''],
  ['add_full', 'رسالة اكتمال العدد', 'max_participants'],
  ['remove_success', 'رسالة إزالة عضو', 'joined_count'],
  ['remove_missing', 'رسالة عضو غير موجود', ''],
  ['panel_footer', 'نص فوتر اللوحة', 'bot_name, guild_name'],
  ['no_code', 'بديل عند عدم وجود كود', ''],
  ['unknown_member', 'بديل عند عدم معرفة اسم العضو', ''],
];

const ROBRUN_EMOJI_META = [
  ['title', 'إيموجي العنوان'],
  ['status_active', 'إيموجي Active'],
  ['status_expired', 'إيموجي Expired'],
  ['status_ended', 'إيموجي Ended'],
  ['status_unavailable', 'إيموجي Unavailable'],
  ['members', 'إيموجي عدد المشاركين'],
  ['time', 'إيموجي الوقت'],
  ['code', 'إيموجي الكود'],
  ['join', 'إيموجي زر الانضمام'],
];

function robrunClearTimers() {
  if (robrunTickTimer) { clearInterval(robrunTickTimer); robrunTickTimer = null; }
  if (robrunLiveTimer) { clearInterval(robrunLiveTimer); robrunLiveTimer = null; }
  if (robrunMemberSearchTimer) { clearTimeout(robrunMemberSearchTimer); robrunMemberSearchTimer = null; }
  if (robrunPreviewTimer) { clearTimeout(robrunPreviewTimer); robrunPreviewTimer = null; }
}

function robrunFormatMs(ms) {
  const safe = Math.max(0, Number(ms) || 0);
  const days = Math.floor(safe / 86400000);
  const hours = Math.floor((safe % 86400000) / 3600000);
  return { text: `${days} Days, ${hours} Hours`, days, hours, ms: safe };
}

function robrunSessionTimes(session) {
  if (!session) return { age: '0 Days, 0 Hours', remaining: '0 Days, 0 Hours', remainingMs: 0 };
  const now = Date.now();
  const start = Number(session.started_at) || 0;
  const expires = Number(session.expires_at) || 0;
  const ended = session.ended_at ? Number(session.ended_at) : (session.status === 'active' && now < expires ? now : expires);
  return {
    age: robrunFormatMs(ended - start).text,
    remaining: robrunFormatMs(expires - now).text,
    remainingMs: Math.max(0, expires - now),
  };
}

function robrunEffectiveStatus(session) {
  if (!session) return 'unavailable';
  if (session.status === 'active') return Number(session.expires_at) <= Date.now() ? 'expired' : 'active';
  if (session.status === 'expired') return 'expired';
  if (session.status === 'ended') return 'ended';
  return 'unavailable';
}

function robrunStatusBadge(status) {
  const meta = ROBRUN_STATUS_META[status] || ROBRUN_STATUS_META.unavailable;
  return `<span class="badge ${meta.cls}">${meta.en} · ${meta.ar}</span>`;
}

function robrunStatusLabel(settings, status) {
  const value = settings?.texts?.[`status_${status}`];
  if (value) return value;
  return (ROBRUN_STATUS_META[status] || ROBRUN_STATUS_META.unavailable).en;
}

function robrunEmojiToken(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  const m = value.match(/^<a?:([A-Za-z0-9_~]+):(\d{17,20})>$/);
  if (m) {
    return `<img class="rb-emoji" src="https://cdn.discordapp.com/emojis/${m[2]}.${value.startsWith('<a:') ? 'gif' : 'png'}" alt="${escapeHtml(m[1])}">`;
  }
  if (/^\d{17,20}$/.test(value)) {
    const found = (robrunCache?.guildEmojis || []).find((e) => e.id === value);
    if (found) return `<img class="rb-emoji" src="${found.url}" alt="${escapeHtml(found.name)}">`;
    return '';
  }
  return escapeHtml(value);
}

function robrunMd(text) {
  const tokens = [];
  let out = String(text == null ? '' : text).replace(/<a?:[A-Za-z0-9_~]+:\d{17,20}>/g, (match) => {
    tokens.push(robrunEmojiToken(match));
    return `\u0000${tokens.length - 1}\u0000`;
  });
  out = escapeHtml(out);
  out = out.replace(/```([\s\S]*?)```/g, (_m, code) => `<pre class="rb-code">${code}</pre>`);
  out = out.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  out = out.replace(/\n/g, '<br>');
  out = out.replace(/\u0000(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || '');
  return out;
}

function robrunRenderTemplate(template, vars) {
  return String(template == null ? '' : template).replace(/\{(\w+)\}/g, (_m, key) => {
    if (!Object.prototype.hasOwnProperty.call(vars, key)) return '';
    const value = vars[key];
    if (value === undefined || value === null) return '';
    return String(value);
  });
}

function robrunChannelOptions(selectedId) {
  const channels = (discordChannels || []).filter((c) => c.type === 0 || c.type === 5);
  if (channels.length === 0) return '<option value="">— لا توجد قنوات نصية —</option>';
  return channels.map((c) => `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>#${escapeHtml(c.name)}</option>`).join('');
}

function robrunStartTicker() {
  if (robrunTickTimer) clearInterval(robrunTickTimer);
  robrunTickTimer = setInterval(() => {
    const session = robrunCache?.state?.currentSession;
    const ageEl = document.getElementById('rb-age');
    const remEl = document.getElementById('rb-remaining');
    // Only stop the ticker here — the live poll must keep running so a
    // server started elsewhere still appears without a manual refresh.
    if (!ageEl && !remEl) {
      if (robrunTickTimer) { clearInterval(robrunTickTimer); robrunTickTimer = null; }
      return;
    }
    if (!session) return;
    const times = robrunSessionTimes(session);
    if (ageEl) ageEl.textContent = times.age;
    if (remEl) remEl.textContent = times.remaining;
    const pill = document.getElementById('rb-status-pill');
    if (pill && robrunEffectiveStatus(session) === 'expired' && session.status === 'active') {
      pill.className = 'badge danger';
      pill.textContent = 'Expired · منتهي';
    }
  }, 1000);
}

function robrunStartLivePoll(handler) {
  if (robrunLiveTimer) clearInterval(robrunLiveTimer);
  robrunLiveTimer = setInterval(() => {
    handler().catch((e) => console.warn('[Robrun] live poll failed:', e.message));
  }, 3000);
}

function robrunSetText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/**
 * Polls the lightweight live endpoint and patches the manager page in place.
 * A full re-render only happens when the session itself or its effective
 * status changes (start/end/restart/expiry), so typing is never disturbed
 * by ordinary count/time updates.
 */
async function robrunPollManager() {
  if (!document.getElementById('rb-manager-page')) { robrunClearTimers(); return; }
  const live = await api('/api/robrun/live');
  const prev = robrunLiveState;
  const sessionId = live.session ? live.session.id : null;
  const structChanged = !prev
    || prev.sessionId !== sessionId
    || prev.status !== live.status
    || prev.hasSession !== !!live.session
    || prev.channelId !== live.channelId
    || prev.panelUrl !== live.panelUrl;

  if (structChanged) {
    await pageRobrun();
    return;
  }

  robrunLiveState = {
    sessionId,
    status: live.status,
    hasSession: !!live.session,
    joinedCount: live.joinedCount,
    channelId: live.channelId,
    panelUrl: live.panelUrl,
  };

  if (robrunCache?.state) {
    robrunCache.state.joinedCount = live.joinedCount;
    robrunCache.state.status = live.status;
    if (robrunCache.state.currentSession && live.session) {
      Object.assign(robrunCache.state.currentSession, live.session);
    }
  }

  robrunSetText('rb-joined-count', String(live.joinedCount));
  robrunSetText('rb-age', live.age);
  robrunSetText('rb-remaining', live.remaining);
  robrunSetText('rb-status-label', live.statusText);
  robrunSetText('rb-code-value', live.serverCode || '—');
  const participantsBtn = document.getElementById('rb-participants-btn');
  if (participantsBtn) participantsBtn.textContent = `👥 Participants (${live.joinedCount})`;
}

async function pageRobrun() {
  robrunClearTimers();
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل Robrun Manager...</div>';
  const data = await api('/api/robrun/state');
  robrunCache = data;
  const state = data.state;
  const settings = state.settings;
  const session = state.currentSession;
  const status = state.status;
  const times = session ? robrunSessionTimes(session) : { age: '0 Days, 0 Hours', remaining: '0 Days, 0 Hours' };
  const channelKnown = !!(settings.channel_id && data.channelValidation?.ok);
  const channelWarning = settings.channel_id && !data.channelValidation?.ok
    ? `<div class="panel-desc" style="color:var(--warning)">⚠️ ${escapeHtml(data.channelValidation?.error || 'قناة اللوحة غير صالحة')}</div>`
    : '';

  const sessionCards = session ? `
    <div class="grid">
      <div class="card"><div class="label">📡 الحالة</div><div class="value" style="font-size:18px"><span id="rb-status-pill">${robrunStatusBadge(status)}</span></div><div class="sub" id="rb-status-label">${escapeHtml(robrunStatusLabel(settings, status))}</div></div>
      <div class="card"><div class="label">🔑 كود السيرفر</div><div class="value" id="rb-code-value" style="font-size:16px;font-family:monospace">${escapeHtml(session.server_code || settings.server_code || '—')}</div><div class="sub">Session #${session.id}</div></div>
      <div class="card"><div class="label">👥 المشاركون</div><div class="value" id="rb-joined-count">${state.joinedCount}</div><div class="sub">${settings.max_participants > 0 ? `الحد الأقصى: ${settings.max_participants}` : 'بلا حد أقصى'}</div></div>
      <div class="card"><div class="label">⏳ عمر السيرفر</div><div class="value" id="rb-age" style="font-size:18px">${escapeHtml(times.age)}</div></div>
      <div class="card"><div class="label">⌛ المتبقي</div><div class="value" id="rb-remaining" style="font-size:18px">${escapeHtml(times.remaining)}</div></div>
      <div class="card"><div class="label">📁 القناة</div><div class="value" style="font-size:16px">${settings.channel_id ? escapeHtml(channelName(settings.channel_id)) : '—'}</div><div class="sub">${escapeHtml(settings.channel_id || '')}</div></div>
      <div class="card"><div class="label">🚀 بدأ في</div><div class="value" style="font-size:14px">${formatDate(session.started_at)}</div></div>
      <div class="card"><div class="label">🏁 ينتهي في</div><div class="value" style="font-size:14px">${formatDate(session.expires_at)}</div></div>
    </div>` : `
    <div class="panel">
      <div class="panel-header"><div class="panel-title">🎯 لا يوجد سيرفر متاح حاليًا</div></div>
      <div class="panel-desc">No Server Available — ابدأ سيرفر Robrun جديدًا من الزر أدناه. سيبدأ العداد من الصفر ويستمر 7 أيام كاملة.</div>
      <div class="btn-row">
        <button class="btn-primary" ${channelKnown ? '' : 'disabled'} onclick="robrunStartServer()">▶️ Start Server</button>
        <button class="btn-secondary" onclick="navigate('robrun-customize')">🎨 تخصيص اللوحة أولًا</button>
      </div>
    </div>`;

  contentArea.innerHTML = `
    <div class="panel" id="rb-manager-page">
      <div class="panel-header">
        <div class="panel-title">🎯 Robrun Manager</div>
        <div class="btn-row" style="margin:0">
          <button class="btn-secondary" onclick="navigate('robrun')">🔄 تحديث</button>
        </div>
      </div>
      <div class="panel-desc">
        تحكم كامل في سيرفر Robrun: بدء/إنهاء/إعادة تشغيل، مدة 7 أيام محسوبة من وقت البدء، لوحة Discord دائمة واحدة، وتسجيل مشاركين حقيقي في Turso.
      </div>
      ${channelWarning}
      ${!settings.channel_id ? '<div class="panel-desc" style="color:var(--warning)">⚠️ اختر قناة اللوحة أولًا قبل بدء السيرفر.</div>' : ''}
      <div class="btn-row">
        ${status === 'active' ? `
          <button class="btn-danger" onclick="robrunEndServer()">⏹️ End Server</button>
          <button class="btn-secondary" onclick="robrunRestartServer()">🔄 Restart Server</button>
        ` : `
          <button class="btn-primary" ${channelKnown ? '' : 'disabled'} onclick="robrunStartServer()">▶️ Start Server</button>
          <button class="btn-secondary" ${channelKnown ? '' : 'disabled'} onclick="robrunRestartServer()">🔄 Start New Cycle</button>
        `}
        <button class="btn-secondary" ${session ? '' : 'disabled'} onclick="robrunRefreshPanel()">📡 Refresh Discord Panel</button>
        ${state.panelUrl ? `<a class="btn-secondary" href="${escapeHtml(state.panelUrl)}" target="_blank" rel="noopener">↗️ فتح اللوحة في Discord</a>` : ''}
        <button class="btn-secondary" onclick="navigate('robrun-customize')">🎨 Customization</button>
        <button class="btn-secondary" id="rb-participants-btn" onclick="navigate('robrun-participants')">👥 Participants (${state.joinedCount})</button>
        <button class="btn-secondary" onclick="navigate('robrun-history')">🕘 Session History</button>
      </div>
    </div>

    ${sessionCards}

    <div class="panel">
      <div class="panel-header"><div class="panel-title">⚙️ إدارة سريعة</div></div>
      <div class="form-grid">
        <div class="form-row">
          <label>قناة لوحة Robrun</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <select id="rb-channel-select" style="flex:1;min-width:220px">${robrunChannelOptions(settings.channel_id)}</select>
            <button class="btn-primary" onclick="robrunChangeChannel()">💾 حفظ القناة</button>
          </div>
          <span class="hint">عند تغيير القناة تُنشر لوحة جديدة هناك وتُحذف لوحة Robrun القديمة فقط — بدون حذف أي رسائل أخرى.</span>
        </div>
        <div class="form-row">
          <label>كود السيرفر</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <input id="rb-code-input" value="${escapeHtml(settings.server_code || '')}" maxlength="100" placeholder="مثال: Test" style="flex:1;min-width:220px">
            <button class="btn-primary" onclick="robrunSaveCode()">💾 حفظ الكود</button>
          </div>
          <span class="hint">يتحدّث كود Session النشطة ولوحة Discord فورًا. اتركه فارغًا لإخفاء الكود.</span>
        </div>
        <div class="form-row">
          <label>حالة اللوحة</label>
          <div class="hint">${robrunStatusBadge(status)} ${session ? `— Session #${session.id}` : '— لا توجد جلسة'}</div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header"><div class="panel-title">🧪 أداة اختبار إدارية</div></div>
      <div class="panel-desc">محاكاة انقضاء 7 أيام فورًا للجلسة النشطة (لتغيير حالتها إلى Expired واختبار تعطيل Join). هذه العملية حقيقية وتُحفظ في Turso.</div>
      <div class="btn-row">
        <button class="btn-secondary" ${status === 'active' ? '' : 'disabled'} onclick="robrunTestExpire()">⏱️ Simulate 7-Day Expiry</button>
      </div>
    </div>`;

  robrunStartTicker();
  robrunLiveState = {
    sessionId: session ? session.id : null,
    status,
    hasSession: !!session,
    joinedCount: state.joinedCount,
    channelId: settings.channel_id,
    panelUrl: state.panelUrl,
  };
  robrunStartLivePoll(robrunPollManager);
}

async function robrunStartServer() {
  try {
    await api('/api/robrun/server/start', { method: 'POST', body: JSON.stringify({}) });
    toast('تم بدء سيرفر Robrun', 'success');
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunEndServer() {
  if (!(await confirmModal('إنهاء Robrun', 'سيتم إغلاق الجلسة الحالية ومنع تسجيل أعضاء جدد، مع الاحتفاظ بكل المشاركين والسجل. هل تريد المتابعة؟'))) return;
  try {
    await api('/api/robrun/server/end', { method: 'POST', body: JSON.stringify({}) });
    toast('تم إنهاء السيرفر', 'success');
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunRestartServer() {
  if (!(await confirmModal('إعادة تشغيل Robrun', 'سيتم إنهاء الجلسة الحالية (مع حفظ سجلها) وبدء دورة جديدة من الصفر لمدة 7 أيام. هل تريد المتابعة؟'))) return;
  try {
    await api('/api/robrun/server/restart', { method: 'POST', body: JSON.stringify({}) });
    toast('تم بدء دورة جديدة', 'success');
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunRefreshPanel() {
  try {
    await api('/api/robrun/panel/refresh', { method: 'POST', body: JSON.stringify({}) });
    toast('تم تحديث لوحة Discord', 'success');
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunSaveCode() {
  const input = document.getElementById('rb-code-input');
  try {
    const res = await api('/api/robrun/code', { method: 'POST', body: JSON.stringify({ code: input?.value || '' }) });
    toast(res.panelUpdated ? 'تم حفظ الكود وتحديث اللوحة' : 'تم حفظ الكود', 'success');
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunChangeChannel() {
  const select = document.getElementById('rb-channel-select');
  const channelId = select?.value || '';
  if (!channelId) { toast('اختر قناة أولًا', 'error'); return; }
  try {
    await api('/api/robrun/panel/channel', { method: 'POST', body: JSON.stringify({ channelId }) });
    toast('تم حفظ القناة ونقل اللوحة', 'success');
    await loadDiscordData();
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunTestExpire() {
  if (!(await confirmModal('محاكاة الانتهاء', 'سيتم تعيين expires_at إلى الماضي فورًا وتتحول الجلسة إلى Expired. هل تريد المتابعة؟'))) return;
  try {
    await api('/api/robrun/test/expire', { method: 'POST', body: JSON.stringify({ confirm: true }) });
    toast('تم محاكاة انتهاء المدة', 'success');
    navigate('robrun');
  } catch (e) { toast(e.message, 'error'); }
}

// ------------------------------------------------------------
// Robrun Customization
// ------------------------------------------------------------
async function pageRobrunCustomize() {
  robrunClearTimers();
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل التخصيصات...</div>';
  const data = await api('/api/robrun/state');
  robrunCache = data;
  const state = data.state;
  const settings = state.settings;
  const imageSrc = settings.image_url || (settings.has_image ? `/api/robrun/image?t=${Date.now()}` : '');
  const variables = (data.variables || []).map((v) => `<code>{${v.key}}</code>`).join(' ');

  const textRows = ROBRUN_TEXT_META.filter(([key]) => key in settings.texts).map(([key, label, vars]) => `
    <tr>
      <td style="font-size:12px">${escapeHtml(label)}<br><code style="font-size:10px;color:#8e8e8e">${key}</code></td>
      <td style="min-width:340px">
        <textarea data-rb-text="${key}" rows="2" style="width:100%;font-family:monospace" oninput="robrunPreviewFromForm()">${escapeHtml(settings.texts[key] || '')}</textarea>
        <div class="rb-var-hint">${vars ? vars.split(',').map((v) => `<code>{${v.trim()}}</code>`).join(' ') : '—'}</div>
      </td>
    </tr>`).join('');

  const emojiRows = ROBRUN_EMOJI_META.filter(([key]) => key in settings.emojis).map(([key, label]) => `
    <div class="form-row">
      <label>${escapeHtml(label)} <code style="font-size:10px">{${key}}</code></label>
      <div style="display:flex;gap:8px;align-items:center">
        <input data-rb-emoji="${key}" value="${escapeHtml(settings.emojis[key] || '')}" maxlength="100" oninput="robrunPreviewFromForm()" style="flex:1">
        <span class="rb-emoji-preview" data-rb-emoji-preview="${key}"></span>
      </div>
    </div>`).join('');

  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">🎨 Robrun Customization</div>
        <div class="btn-row" style="margin:0"><button class="btn-primary" onclick="robrunSaveSettings(this)">💾 Save All</button></div>
      </div>
      <div class="panel-desc">كل النصوص والإيموجيات قابلة للتعديل. المتغيرات المتاحة: ${variables}</div>
    </div>

    <div class="rb-custom-layout">
      <div>
        <div class="panel">
          <div class="panel-header"><div class="panel-title">🪧 الهيدر والوصف</div></div>
          <div class="form-grid">
            <div class="form-row"><label>عنوان Robrun</label><input id="rb-title" value="${escapeHtml(settings.title)}" maxlength="200" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>إيموجي العنوان (Unicode / ID / &lt;:name:id&gt;)</label><input id="rb-title-emoji" value="${escapeHtml(settings.title_emoji)}" maxlength="100" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>الوصف</label><textarea id="rb-description" rows="3" oninput="robrunPreviewFromForm()">${escapeHtml(settings.description)}</textarea></div>
            <div class="form-row"><label>فوتر اللوحة</label><input id="rb-footer" value="${escapeHtml(settings.footer_text)}" maxlength="1000" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>كود السيرفر</label><input id="rb-code" value="${escapeHtml(settings.server_code)}" maxlength="100" oninput="robrunPreviewFromForm()"><span class="hint">يُعرض داخل code block عند الحالة Active. لا تضع Tokens هنا.</span></div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header"><div class="panel-title">🖼️ الصورة</div></div>
          <div class="form-grid">
            <div class="form-row"><label>رابط صورة مباشر (PNG/JPG/WEBP)</label><input id="rb-image-url" value="${escapeHtml(settings.image_url || '')}" placeholder="https://..." oninput="robrunUpdateImagePreview(); robrunPreviewFromForm()"></div>
            <div class="form-row">
              <label>أو ارفع صورة من الجهاز (≤ 4MB)</label>
              <input id="rb-image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange="robrunUploadImage(this)">
              <span class="hint">تُحفظ الصورة داخل Turso وتُرفق فعليًا في رسالة Discord، لذلك تبقى بعد إعادة نشر البوت.</span>
            </div>
            <div class="form-row">
              <label>معاينة الصورة</label>
              <div class="rb-image-preview-box"><img id="rb-image-preview" src="${escapeHtml(imageSrc)}" alt="Robrun image" style="${imageSrc ? '' : 'display:none'}"></div>
              <div class="btn-row">
                <button class="btn-danger-ghost" onclick="robrunRemoveImage()">🗑️ إزالة الصورة</button>
              </div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header"><div class="panel-title">🔘 زر الانضمام</div></div>
          <div class="form-grid">
            <div class="form-row"><label>نص الزر</label><input id="rb-button-label" value="${escapeHtml(settings.button_label)}" maxlength="80" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>إيموجي الزر</label><input id="rb-button-emoji" value="${escapeHtml(settings.button_emoji)}" maxlength="100" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>نمط الزر</label><select id="rb-button-style" onchange="robrunPreviewFromForm()">
              ${(data.buttonStyles || ['Primary']).map((s) => `<option value="${s}" ${settings.button_style === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select></div>
            <div class="form-row"><label>نص الزر عند عدم التوفر/الانتهاء</label><input id="rb-button-inactive-label" value="${escapeHtml(settings.button_inactive_label)}" maxlength="80" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>إيموجي الزر غير النشط</label><input id="rb-button-inactive-emoji" value="${escapeHtml(settings.button_inactive_emoji)}" maxlength="100" oninput="robrunPreviewFromForm()"></div>
            <div class="form-row"><label>الحد الأقصى للمشاركين (0 = بلا حد)</label><input id="rb-max-participants" type="number" min="0" max="100000" value="${settings.max_participants}" oninput="robrunPreviewFromForm()"></div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header"><div class="panel-title">🔣 الإيموجيات</div></div>
          <div class="form-grid">${emojiRows}</div>
        </div>

        <div class="panel">
          <div class="panel-header"><div class="panel-title">📝 النصوص</div></div>
          <div style="overflow:auto"><table class="table"><thead><tr><th>الحقل</th><th>القيمة (تدعم المتغيرات)</th></tr></thead><tbody>${textRows}</tbody></table></div>
        </div>

        <div class="panel">
          <div class="btn-row" style="margin:0"><button class="btn-primary" onclick="robrunSaveSettings(this)">💾 Save All Settings</button></div>
        </div>
      </div>

      <div class="rb-preview-column">
        <div class="panel">
          <div class="panel-header"><div class="panel-title">👁️ Live Preview</div></div>
          <div class="rb-preview-toolbar">
            <label>حالة المعاينة:</label>
            <select id="rb-preview-mode" onchange="robrunPreviewFromForm()">
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="ended">Ended Manually</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
          <div id="rb-preview-body" class="rb-preview"></div>
          <div class="hint">المعاينة تستخدم بيانات تجريبية ولا ترسل أي رسالة إلى Discord.</div>
        </div>
      </div>
    </div>`;

  ROBRUN_EMOJI_META.forEach(([key]) => robrunUpdateEmojiPreview(key));
  robrunPreviewFromForm();
}

function robrunUpdateImagePreview() {
  const input = document.getElementById('rb-image-url');
  const img = document.getElementById('rb-image-preview');
  if (!img) return;
  const hasUpload = !!robrunCache?.state?.settings?.has_image;
  const src = (input?.value || '').trim() || (hasUpload ? `/api/robrun/image?t=${Date.now()}` : '');
  if (src) { img.src = src; img.style.display = ''; }
  else { img.removeAttribute('src'); img.style.display = 'none'; }
}

function robrunUpdateEmojiPreview(key) {
  const input = document.querySelector(`[data-rb-emoji="${key}"]`);
  const target = document.querySelector(`[data-rb-emoji-preview="${key}"]`);
  if (!target) return;
  target.innerHTML = robrunEmojiToken(input?.value || '');
}

function robrunFormValue(id, fallback) {
  const el = document.getElementById(id);
  return el ? el.value : (fallback ?? '');
}

function robrunPreviewFromForm() {
  const box = document.getElementById('rb-preview-body');
  if (!box) return;
  const status = robrunFormValue('rb-preview-mode', 'active') || 'active';
  const texts = {};
  document.querySelectorAll('[data-rb-text]').forEach((el) => { texts[el.getAttribute('data-rb-text')] = el.value; });
  const emojis = {};
  document.querySelectorAll('[data-rb-emoji]').forEach((el) => { emojis[el.getAttribute('data-rb-emoji')] = el.value; });

  const title = robrunFormValue('rb-title', 'Robrun') || 'Robrun';
  const code = (robrunFormValue('rb-code', '') || '').trim();
  const description = robrunFormValue('rb-description', '');
  const footer = robrunFormValue('rb-footer', '');
  const buttonLabel = robrunFormValue('rb-button-label', 'Join Server') || 'Join Server';
  const buttonEmoji = robrunFormValue('rb-button-emoji', '');
  const inactiveLabel = robrunFormValue('rb-button-inactive-label', 'Join Server') || 'Join Server';
  const inactiveEmoji = robrunFormValue('rb-button-inactive-emoji', '');
  const imageUrl = (robrunFormValue('rb-image-url', '') || '').trim();
  const hasUpload = !!robrunCache?.state?.settings?.has_image;

  const statusEmoji = emojis[`status_${status}`] || '';
  const vars = {
    server_code: code || 'Test',
    joined_count: 12,
    server_age: '3 Days, 12 Hours',
    remaining_time: status === 'active' ? '3 Days, 12 Hours' : '0 Days, 0 Hours',
    started_at: '2026-12-06 12:00 UTC',
    expires_at: '2026-12-13 12:00 UTC',
    server_status: texts[`status_${status}`] || (ROBRUN_STATUS_META[status] || ROBRUN_STATUS_META.unavailable).en,
    status_emoji: statusEmoji,
    members_emoji: emojis.members || '',
    time_emoji: emojis.time || '',
    code_emoji: emojis.code || '',
    title,
    guild_name: 'Blade X',
    bot_name: 'Blade X',
    max_participants: robrunFormValue('rb-max-participants', '0') || '0',
    session_id: 1,
    age_days: 3,
    age_hours: 12,
    remaining_days: 3,
    remaining_hours: 12,
  };

  const lines = [];
  if (status === 'active' && code) {
    const line = robrunRenderTemplate(texts.code || '', vars);
    if (line) lines.push(line);
  }
  if (status !== 'unavailable') {
    ['members', 'age', 'remaining', 'status'].forEach((key) => {
      const line = robrunRenderTemplate(texts[key] || '', vars);
      if (line) lines.push(line);
    });
  } else {
    const statusLine = robrunRenderTemplate(texts.status || '', vars);
    if (statusLine) lines.push(statusLine);
    const unavailable = robrunRenderTemplate(texts.unavailable || '', vars);
    if (unavailable) lines.push(unavailable);
  }
  if (status === 'expired') {
    const expired = robrunRenderTemplate(texts.expired || '', vars);
    if (expired) lines.push(expired);
  } else if (status === 'ended') {
    const ended = robrunRenderTemplate(texts.ended || '', vars);
    if (ended) lines.push(ended);
  }

  const titleEmoji = robrunEmojiToken(robrunFormValue('rb-title-emoji', ''));
  const imageSrc = imageUrl || (hasUpload ? `/api/robrun/image?t=${Date.now()}` : '');
  const active = status === 'active';
  const accent = active ? 'active' : (status === 'unavailable' ? 'unavailable' : 'inactive');
  const btnEmoji = robrunEmojiToken(active ? buttonEmoji : inactiveEmoji);
  const footerText = robrunRenderTemplate(footer || texts.panel_footer || '', vars);

  box.innerHTML = `
    <div class="rb-container rb-accent-${accent}">
      <div class="rb-heading">${titleEmoji ? titleEmoji + ' ' : ''}${escapeHtml(title)}</div>
      ${description ? `<div class="rb-desc">${robrunMd(robrunRenderTemplate(description, vars))}</div>` : ''}
      ${imageSrc ? `<img class="rb-image" src="${escapeHtml(imageSrc)}" alt="Robrun">` : ''}
      <div class="rb-divider"></div>
      <div class="rb-details">${lines.map((l) => `<div class="rb-line">${robrunMd(l)}</div>`).join('')}</div>
      <div class="rb-divider"></div>
      <div class="rb-button ${active ? '' : 'disabled'}">${btnEmoji ? btnEmoji + ' ' : ''}${escapeHtml(active ? buttonLabel : inactiveLabel)}</div>
      ${footerText ? `<div class="rb-footer">${robrunMd(footerText)}</div>` : ''}
    </div>`;
}

async function robrunSaveSettings(btn) {
  const orig = btn.textContent;
  btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
  try {
    const texts = {};
    document.querySelectorAll('[data-rb-text]').forEach((el) => { texts[el.getAttribute('data-rb-text')] = el.value; });
    const emojis = {};
    document.querySelectorAll('[data-rb-emoji]').forEach((el) => { emojis[el.getAttribute('data-rb-emoji')] = el.value; });

    const body = {
      title: robrunFormValue('rb-title'),
      title_emoji: robrunFormValue('rb-title-emoji'),
      description: robrunFormValue('rb-description'),
      footer_text: robrunFormValue('rb-footer'),
      server_code: robrunFormValue('rb-code'),
      image_url: robrunFormValue('rb-image-url'),
      button_label: robrunFormValue('rb-button-label'),
      button_emoji: robrunFormValue('rb-button-emoji'),
      button_style: robrunFormValue('rb-button-style'),
      button_inactive_label: robrunFormValue('rb-button-inactive-label'),
      button_inactive_emoji: robrunFormValue('rb-button-inactive-emoji'),
      max_participants: Number(robrunFormValue('rb-max-participants', '0')) || 0,
      texts,
      emojis,
    };
    const res = await api('/api/robrun/settings', { method: 'PUT', body: JSON.stringify(body) });
    toast(res.panelError ? `تم الحفظ، لكن تحديث اللوحة فشل: ${res.panelError}` : 'تم حفظ كل الإعدادات', res.panelError ? 'error' : 'success');
    await loadDiscordData();
    navigate('robrun-customize');
  } catch (e) {
    toast(e.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = orig;
  }
}

async function robrunUploadImage(input) {
  const file = input?.files && input.files[0];
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) { toast('حجم الصورة أكبر من 4MB', 'error'); return; }
  try {
    const res = await fetch('/api/robrun/image', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });
    const data = await res.json().catch(() => ({ error: res.statusText }));
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    toast('تم رفع الصورة وحفظها', 'success');
    navigate('robrun-customize');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunRemoveImage() {
  if (!(await confirmModal('إزالة الصورة', 'هل تريد إزالة صورة Robrun الحالية؟'))) return;
  try {
    await api('/api/robrun/image', { method: 'DELETE' });
    toast('تمت إزالة الصورة', 'success');
    navigate('robrun-customize');
  } catch (e) { toast(e.message, 'error'); }
}

// ------------------------------------------------------------
// Robrun Participants
// ------------------------------------------------------------
async function pageRobrunParticipants() {
  robrunClearTimers();
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل المشاركين...</div>';
  const [data, participantsData] = await Promise.all([
    api('/api/robrun/state'),
    api('/api/robrun/participants'),
  ]);
  robrunCache = data;
  const state = data.state;
  const session = participantsData.session || state.currentSession;
  const participants = participantsData.participants || [];
  const active = state.status === 'active';

  contentArea.innerHTML = `
    <div class="panel" id="rb-participants-page">
      <div class="panel-header">
        <div class="panel-title">👥 Participants Management</div>
        <div class="btn-row" style="margin:0">
          <button class="btn-secondary" onclick="navigate('robrun-participants')">🔄 تحديث</button>
          <button class="btn-secondary" onclick="navigate('robrun')">🎯 Robrun Manager</button>
        </div>
      </div>
      <div class="panel-desc">
        ${session ? `الجلسة #${session.id} · ${robrunStatusBadge(robrunEffectiveStatus(session))} · العدد الحقيقي: <b>${participants.length}</b>` : 'لا توجد جلسة حالية.'}
      </div>
      ${!active ? '<div class="panel-desc" style="color:var(--warning)">⚠️ الجلسة غير نشطة — لا يمكن إضافة أعضاء جدد، لكن يمكن عرض السجل.</div>' : ''}

      <div class="form-grid">
        <div class="form-row">
          <label>Add Participant — ابحث عن عضو أو الصق User ID</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <input id="rb-member-search" placeholder="اسم العضو أو User ID" style="flex:1;min-width:240px" ${active ? '' : 'disabled'} oninput="robrunSearchMembers(this.value)">
            <button class="btn-primary" ${active ? '' : 'disabled'} onclick="robrunAddParticipant()">➕ Add Participant</button>
          </div>
          <div id="rb-member-results" class="rb-member-results"></div>
          <div id="rb-selected-member" class="rb-selected-member"></div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header"><div class="panel-title">📋 قائمة المشاركين</div></div>
      ${participants.length === 0
        ? '<div class="empty">لا يوجد مشاركون في هذه الجلسة بعد.</div>'
        : `<table class="table"><thead><tr><th>العضو</th><th>Username</th><th>User ID</th><th>تاريخ الانضمام</th><th>المصدر</th><th>الحالة</th><th></th></tr></thead><tbody>
          ${participants.map((p) => `<tr>
            <td style="display:flex;align-items:center;gap:8px">
              ${p.avatar_url ? `<img src="${escapeHtml(p.avatar_url)}" alt="" style="width:28px;height:28px;border-radius:50%">` : '<span class="rb-avatar-fallback">👤</span>'}
              <span>${escapeHtml(p.display_name || p.username || p.user_id)}</span>
            </td>
            <td>${p.username ? '@' + escapeHtml(p.username) : '—'}</td>
            <td><code>${escapeHtml(p.user_id)}</code></td>
            <td>${formatDate(p.joined_at)}</td>
            <td><span class="badge ${p.registration_source === 'dashboard' ? 'info' : 'success'}">${p.registration_source === 'dashboard' ? 'Dashboard' : 'Join'}</span></td>
            <td>${p.currently_in_guild === false ? '<span class="badge muted">غادر السيرفر</span>' : '<span class="badge success">مسجل</span>'}</td>
            <td><button class="btn-danger-ghost" onclick="robrunRemoveParticipant('${escapeHtml(p.user_id)}')">إزالة</button></td>
          </tr>`).join('')}
        </tbody></table>`}
    </div>`;

  robrunSelectedMember = null;
  robrunLiveState = {
    sessionId: session ? session.id : null,
    status: state.status,
    hasSession: !!session,
    joinedCount: participants.length,
    channelId: state.settings.channel_id,
    panelUrl: state.panelUrl,
  };
  robrunStartLivePoll(robrunPollParticipants);
}

/** Refreshes the list when someone joins/leaves via Discord, keeping the search box intact. */
async function robrunPollParticipants() {
  if (!document.getElementById('rb-participants-page')) { robrunClearTimers(); return; }
  const live = await api('/api/robrun/live');
  const prev = robrunLiveState;
  const sessionId = live.session ? live.session.id : null;
  const changed = !prev
    || prev.status !== live.status
    || prev.sessionId !== sessionId
    || prev.joinedCount !== live.joinedCount;
  if (!changed) return;

  const query = document.getElementById('rb-member-search')?.value || '';
  const selectedId = robrunSelectedMember?.id || null;
  await pageRobrunParticipants();
  const input = document.getElementById('rb-member-search');
  if (input && query) input.value = query;
  if (selectedId) robrunPickMember(selectedId);
}

async function robrunSearchMembers(query) {
  const q = String(query || '').trim();
  const resultsBox = document.getElementById('rb-member-results');
  robrunSelectedMember = null;
  const selectedBox = document.getElementById('rb-selected-member');
  if (selectedBox) selectedBox.innerHTML = '';
  if (!resultsBox) return;
  if (robrunMemberSearchTimer) clearTimeout(robrunMemberSearchTimer);
  if (q.length < 2) { resultsBox.innerHTML = ''; return; }
  robrunMemberSearchTimer = setTimeout(async () => {
    try {
      const members = await api(`/api/discord/members?q=${encodeURIComponent(q)}`);
      robrunMemberResults = Array.isArray(members) ? members : [];
      if (robrunMemberResults.length === 0) {
        resultsBox.innerHTML = '<div class="hint">لا توجد نتائج — يمكنك لصق User ID مباشرة.</div>';
        return;
      }
      resultsBox.innerHTML = robrunMemberResults.map((m) => `
        <div class="rb-member-item" onclick="robrunPickMember('${m.id}')">
          <img src="${escapeHtml(m.avatar)}" alt="" class="rb-member-avatar">
          <div><div class="rb-member-name">${escapeHtml(m.displayName)}</div><div class="rb-member-user">@${escapeHtml(m.username)}</div></div>
        </div>`).join('');
    } catch (e) {
      resultsBox.innerHTML = `<div class="hint" style="color:var(--danger)">${escapeHtml(e.message)}</div>`;
    }
  }, 300);
}

function robrunPickMember(id) {
  const member = robrunMemberResults.find((m) => m.id === id);
  if (!member) return;
  robrunSelectedMember = member;
  const box = document.getElementById('rb-selected-member');
  const search = document.getElementById('rb-member-search');
  if (search) search.value = member.displayName;
  if (box) {
    box.innerHTML = `<div class="rb-selected-chip"><img src="${escapeHtml(member.avatar)}" alt="" class="rb-member-avatar"> <b>${escapeHtml(member.displayName)}</b> <span>@${escapeHtml(member.username)} · ${escapeHtml(member.id)}</span></div>`;
  }
}

async function robrunAddParticipant() {
  const input = document.getElementById('rb-member-search');
  const raw = robrunSelectedMember?.id || (input?.value || '').trim();
  if (!/^\d{17,20}$/.test(raw)) { toast('اختر عضوًا من النتائج أو الصق User ID صالحًا', 'error'); return; }
  try {
    await api('/api/robrun/participants', { method: 'POST', body: JSON.stringify({ userId: raw }) });
    toast('تمت إضافة العضو وتحديث اللوحة', 'success');
    navigate('robrun-participants');
  } catch (e) { toast(e.message, 'error'); }
}

async function robrunRemoveParticipant(userId) {
  if (!(await confirmModal('إزالة مشارك', 'سيتم إزالة العضو من قائمة المشاركين فقط، دون حذف حسابه أو رتبه أو أي صلاحيات Discord. هل تريد المتابعة؟'))) return;
  try {
    await api(`/api/robrun/participants/${encodeURIComponent(userId)}`, { method: 'DELETE' });
    toast('تمت إزالة العضو وتحديث العدد', 'success');
    navigate('robrun-participants');
  } catch (e) { toast(e.message, 'error'); }
}

// ------------------------------------------------------------
// Robrun History
// ------------------------------------------------------------
async function pageRobrunHistory() {
  robrunClearTimers();
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل سجل الجلسات...</div>';
  const data = await api('/api/robrun/history');
  const sessions = data.sessions || [];

  contentArea.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div class="panel-title">🕘 Session History</div>
        <div class="btn-row" style="margin:0">
          <button class="btn-secondary" onclick="navigate('robrun-history')">🔄 تحديث</button>
          <button class="btn-secondary" onclick="navigate('robrun')">🎯 Robrun Manager</button>
        </div>
      </div>
      <div class="panel-desc">سجل دائم لكل دورات Robrun. الجلسات السابقة لا تُحذف عند بدء جلسة جديدة، ولا يمكن تحويل جلسة منتهية إلى نشطة.</div>
      ${sessions.length === 0 ? '<div class="empty">لا توجد جلسات سابقة بعد.</div>' : `
      <table class="table">
        <thead><tr><th>#</th><th>الكود</th><th>البداية</th><th>النهاية</th><th>المدة</th><th>الحالة</th><th>المشاركون</th><th></th></tr></thead>
        <tbody>
          ${sessions.map((s) => `<tr>
            <td>${s.id}</td>
            <td><code>${escapeHtml(s.server_code || '—')}</code></td>
            <td>${formatDate(s.started_at)}</td>
            <td>${s.ended_at ? formatDate(s.ended_at) : '—'}</td>
            <td>${escapeHtml(s.duration || '—')}</td>
            <td>${robrunStatusBadge(s.status)}</td>
            <td>${s.participant_count ?? 0}</td>
            <td style="white-space:nowrap">
              <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="robrunShowSession(${s.id})">👁️ تفاصيل</button>
              <a class="btn-secondary" style="padding:5px 10px;font-size:12px" href="/api/robrun/history/${s.id}/export">⬇️ CSV</a>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>`}
      <div id="rb-session-details" style="margin-top:16px"></div>
    </div>`;

  robrunCache = await api('/api/robrun/state');
}

async function robrunShowSession(id) {
  const box = document.getElementById('rb-session-details');
  if (!box) return;
  box.innerHTML = '<div class="loader">جارٍ تحميل التفاصيل...</div>';
  try {
    const data = await api(`/api/robrun/history/${id}`);
    const s = data.session;
    const participants = data.participants || [];
    box.innerHTML = `
      <div class="panel" style="background:var(--bg-elev-2)">
        <div class="panel-header"><div class="panel-title">الجلسة #${s.id} · ${robrunStatusBadge(s.status)}</div></div>
        <div class="grid">
          <div class="card"><div class="label">🔑 الكود</div><div class="value" style="font-size:16px;font-family:monospace">${escapeHtml(s.server_code || '—')}</div></div>
          <div class="card"><div class="label">🚀 البداية</div><div class="value" style="font-size:13px">${formatDate(s.started_at)}</div></div>
          <div class="card"><div class="label">🏁 النهاية</div><div class="value" style="font-size:13px">${s.ended_at ? formatDate(s.ended_at) : '—'}</div></div>
          <div class="card"><div class="label">⏱️ المدة</div><div class="value" style="font-size:16px">${escapeHtml(s.duration || '—')}</div></div>
          <div class="card"><div class="label">👥 المشاركون</div><div class="value">${participants.length}</div></div>
        </div>
        ${participants.length === 0 ? '<div class="empty">لا يوجد مشاركون في هذه الجلسة.</div>' : `
        <table class="table" style="margin-top:12px"><thead><tr><th>العضو</th><th>Username</th><th>User ID</th><th>الانضمام</th><th>المصدر</th></tr></thead><tbody>
          ${participants.map((p) => `<tr>
            <td>${escapeHtml(p.display_name || p.username || p.user_id)}</td>
            <td>${p.username ? '@' + escapeHtml(p.username) : '—'}</td>
            <td><code>${escapeHtml(p.user_id)}</code></td>
            <td>${formatDate(p.joined_at)}</td>
            <td>${escapeHtml(p.registration_source)}</td>
          </tr>`).join('')}
        </tbody></table>`}
      </div>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    box.innerHTML = `<div class="panel-desc" style="color:var(--danger)">${escapeHtml(e.message)}</div>`;
  }
}

// ============================================================
// Router
// ============================================================
const pages = {
  overview: { title: 'Overview', subtitle: 'نظرة عامة', fn: pageOverview },
  welcome: { title: 'Welcome System', subtitle: 'إعدادات الترحيب', fn: pageWelcome },
  'image-editor': { title: 'Welcome Image Editor', subtitle: 'تخصيص صورة الترحيب', fn: pageImageEditor },
  buttons: { title: 'Welcome Buttons', subtitle: 'أزرار الترحيب', fn: pageButtons },
  logs: { title: 'Log Channels', subtitle: 'قنوات السجلات', fn: pageLogs },
  activity: { title: 'Activity Log', subtitle: 'سجل الأحداث', fn: pageActivity },
  moderation: { title: 'Moderation', subtitle: 'سجل العقوبات', fn: pageModeration },
  antispam: { title: 'Anti-Spam', subtitle: 'مكافحة السبام', fn: pageAntiSpam },
  antiraid: { title: 'Anti-Raid', subtitle: 'مكافحة موجات الدخول', fn: pageAntiRaid },
  antinuke: { title: 'Anti-Nuke', subtitle: 'حماية من التخريب', fn: pageAntiNuke },
  spamtrap: { title: 'Spam Trap', subtitle: 'مصيدة الحسابات المخترقة', fn: pageSpamTrap },
  selfroles: { title: 'Self Roles', subtitle: 'لوحة الرولات', fn: pageSelfRoles },
  movie: { title: 'Movie Night Review', subtitle: 'تقييم فعالية السينما', fn: pageMovie },
  media: { title: 'Media Show', subtitle: 'عرض الصور والفيديوهات', fn: pageMediaShow },
  support: { title: 'Support Center', subtitle: 'التذاكر والاقتراحات', fn: pageSupport },
  texts: { title: 'Text Customizer', subtitle: 'تخصيص النصوص والألوان', fn: pageTexts },
  emojis: { title: 'Emoji Manager', subtitle: 'إدارة الإيموجيات', fn: pageEmojis },
  builder: { title: 'Message Builder', subtitle: 'إنشاء رسائل Discord', fn: pageBuilder },
    'movie-customizer': { title: 'Movie Night Customizer', subtitle: 'تخصيص رسائل وإيموجيات السينما', fn: pageMovieCustomizer },
  robrun: { title: 'Robrun Manager', subtitle: 'إدارة سيرفر Robrun بدورة 7 أيام', fn: pageRobrun },
  'robrun-customize': { title: 'Robrun Customization', subtitle: 'تخصيص نصوص وإيموجيات وصورة اللوحة', fn: pageRobrunCustomize },
  'robrun-participants': { title: 'Robrun Participants', subtitle: 'إدارة المشاركين', fn: pageRobrunParticipants },
  'robrun-history': { title: 'Robrun History', subtitle: 'سجل الجلسات السابقة', fn: pageRobrunHistory },
  settings: { title: 'Settings', subtitle: 'معلومات النظام', fn: pageSettings },
};

async function navigate(section) {
  const page = pages[section] || pages.overview;
  pageTitle.textContent = page.title;
  pageSubtitle.textContent = page.subtitle;
  contentArea.innerHTML = '<div class="loader">جارٍ التحميل...</div>';
  document.querySelectorAll('#main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.section === section);
  });
  history.replaceState({}, '', `#${section}`);

  let done = false;
  const watchdog = setTimeout(() => {
    if (done) return;
    done = true;
    contentArea.innerHTML = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">⏱️ انتهت مهلة التحميل</div></div>
        <div class="btn-row"><button class="btn-primary" onclick="navigate('${section}')">🔄 إعادة المحاولة</button></div>
      </div>`;
  }, 20000);

  try {
    await page.fn();
    done = true;
    clearTimeout(watchdog);
  } catch (e) {
    done = true;
    clearTimeout(watchdog);
    console.error(`[Blade X] navigate('${section}') failed:`, e);
    contentArea.innerHTML = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">❌ خطأ في تحميل القسم</div></div>
        <div class="panel-desc">${escapeHtml(e?.message || 'خطأ غير معروف')}</div>
        <div class="btn-row"><button class="btn-primary" onclick="navigate('${section}')">🔄 إعادة المحاولة</button></div>
      </div>`;
  }
}

document.querySelectorAll('#main-nav a').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(link.dataset.section);
  });
});

$('logout-btn').addEventListener('click', async () => {
  await fetch('/auth/logout', { method: 'POST', credentials: 'include' });
  window.location.href = '/auth/login';
});

// ============================================================
// V2 Mention Autocomplete (Member Search)
// ============================================================
let mentionDebounce = null;
let currentMentionQuery = null;

function mbHandleMentionInput(textarea) {
  const textBeforeCursor = textarea.value.slice(0, textarea.selectionStart);
  const match = textBeforeCursor.match(/@([^\s@]*)$/);
  const dropdown = $('mb-mention-dropdown');
  
  if (!match) {
    dropdown.classList.add('hidden');
    currentMentionQuery = null;
    return;
  }

  const query = match[1];
  if (query.length === 0) {
     dropdown.classList.add('hidden');
     return;
  }

  currentMentionQuery = query;
  clearTimeout(mentionDebounce);
  mentionDebounce = setTimeout(async () => {
    try {
      const [members, roles] = await Promise.all([
        api(`/api/discord/members?q=${encodeURIComponent(query)}`),
        api('/api/discord/roles')
      ]);
      
      if (currentMentionQuery !== query) return;

      let html = '';

      // 1. خيارات @everyone و @here
      if ('everyone'.includes(query.toLowerCase())) {
        html += `<div class="mention-item" onclick="mbInsertMention('', '', 'everyone')" style="border-bottom:1px solid #1e1f22;">
                  <div style="font-weight:bold;color:#fff;font-size:13px;padding:4px 0;">@everyone</div>
                 </div>`;
      }
      if ('here'.includes(query.toLowerCase())) {
        html += `<div class="mention-item" onclick="mbInsertMention('', '', 'here')" style="border-bottom:1px solid #1e1f22;">
                  <div style="font-weight:bold;color:#fff;font-size:13px;padding:4px 0;">@here</div>
                 </div>`;
      }

      // 2. الرولات
      const matchingRoles = roles.filter(r => r.name.toLowerCase().includes(query.toLowerCase())).slice(0, 10);
      for (const r of matchingRoles) {
        const colorHex = r.color ? '#' + r.color.toString(16).padStart(6, '0') : '#99aab5';
        html += `
          <div class="mention-item" onclick="mbInsertMention('${r.id}', '${escapeHtml(r.name)}', 'role')">
            <div style="width:14px;height:14px;border-radius:50%;background:${colorHex};margin-right:8px;"></div>
            <div style="font-weight:bold;color:#fff;font-size:13px;">@${escapeHtml(r.name)}</div>
          </div>`;
      }

      // 3. الأعضاء
      for (const m of members) {
        html += `
          <div class="mention-item" onclick="mbInsertMention('${m.id}', '${escapeHtml(m.displayName)}', 'user')">
            <img src="${m.avatar}" class="mention-avatar" onerror="this.src='/assets/logo.png'">
            <div>
              <div style="font-weight:bold;color:#fff;font-size:13px;">${escapeHtml(m.displayName)}</div>
              <div style="font-size:11px;color:#b5bac1;">@${escapeHtml(m.username)}</div>
            </div>
          </div>`;
      }

      if (!html) {
        dropdown.classList.add('hidden');
        return;
      }

      dropdown.innerHTML = html;
      dropdown.classList.remove('hidden');
    } catch (e) {
      console.error(e);
    }
  }, 300);
}

function mbInsertMention(id, name, type) {
  const textarea = $('mb-v2-content-input');
  const textBeforeCursor = textarea.value.slice(0, textarea.selectionStart);
  const textAfterCursor = textarea.value.slice(textarea.selectionStart);
  
  const match = textBeforeCursor.match(/@([^\s@]*)$/);
  if (!match) return;

  let replacement = '';
  if (type === 'user') replacement = `<@${id}>`;
  else if (type === 'role') replacement = `<@&${id}>`;
  else if (type === 'everyone') replacement = '@everyone';
  else if (type === 'here') replacement = '@here';

  const textToReplace = match[0];
  const newTextBefore = textBeforeCursor.slice(0, -textToReplace.length) + replacement + ' ';
  
  textarea.value = newTextBefore + textAfterCursor;
  builderState.v2Content = textarea.value;
  
  textarea.selectionStart = textarea.selectionEnd = newTextBefore.length;
  textarea.focus();
  
  $('mb-mention-dropdown').classList.add('hidden');
  currentMentionQuery = null;
  renderBuilderPreview();
}

// إخفاء القائمة عند النقر خارجها
document.addEventListener('click', (e) => {
  const dropdown = $('mb-mention-dropdown');
  const textarea = $('mb-v2-content-input');
  if (dropdown && textarea && !dropdown.contains(e.target) && e.target !== textarea) {
    dropdown.classList.add('hidden');
  }
});

// ============================================================
// Init
// ============================================================
async function init() {
  console.log('[Blade X] init() starting');
  try {
    await loadMe();
    await loadDiscordData();
    await refreshStatus();
    setInterval(refreshStatus, 30_000);
    const hash = window.location.hash.replace('#', '');
    navigate(pages[hash] ? hash : 'overview');
  } catch (e) {
    console.error('[Blade X] init() failed:', e);
    contentArea.innerHTML = `
      <div class="panel">
        <div class="panel-header"><div class="panel-title">❌ خطأ في تحميل Dashboard</div></div>
        <div class="panel-desc">${escapeHtml(e?.message || 'خطأ')}</div>
        <div class="btn-row"><button class="btn-primary" onclick="location.reload()">🔄 إعادة المحاولة</button></div>
      </div>`;
  }
}

// ============================================================
// Movie Night Customizer
// ============================================================
async function pageMovieCustomizer() {
  contentArea.innerHTML = '<div class="loader">جارٍ تحميل التخصيصات...</div>';
  try {
    const data = await api('/api/texts/registry');
    const movieTexts = data.texts.filter(t => t.category === 'movie_night');
    
    const groups = {
      'بدء الجلسة والدعوة (DM)': movieTexts.filter(t => t.key.includes('dm.')),
      'رسائل الشكر والتقييم': movieTexts.filter(t => t.key.includes('thanks') || t.key.includes('review')),
      'الملخص والثريد': movieTexts.filter(t => t.key.includes('thread') || t.key.includes('summary')),
      'لوحة المسودة': movieTexts.filter(t => t.key.includes('draft')),
      'النوافذ المنبثقة (Modal)': movieTexts.filter(t => t.key.includes('modal')),
      'رسائل النجاح': movieTexts.filter(t => t.key.includes('success')),
      'رسائل الأخطاء': movieTexts.filter(t => t.key.includes('error')),
    };

    let html = `
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title">🎬 Movie Night Customizer</div>
          <div class="btn-row" style="margin:0">
            <button class="btn-secondary" onclick="pageMovieCustomizer()">🔄 تحديث</button>
          </div>
        </div>
        <div class="panel-desc">قم بتخصيص جميع النصوص والرسائل والإيموجيات الخاصة بنظام Movie Night. يمكنك استخدام المتغيرات مثل <code>{movie}</code> و <code>{user}</code> و <code>{stars}</code>.</div>
    `;

    for (const [groupName, texts] of Object.entries(groups)) {
      if (texts.length === 0) continue;
      html += `
        <div class="panel" style="background:var(--bg-elev-2); margin-top:20px">
          <div class="panel-header"><div class="panel-title" style="font-size:15px">${groupName}</div></div>
          <table class="table">
            <thead><tr><th>الوصف</th><th>القيمة (يدعم المتغيرات)</th><th>المتغيرات</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              ${texts.map(t => `
                <tr>
                  <td style="font-size:12px">${escapeHtml(t.description)}<br><code style="font-size:10px;color:#8e8e8e">${t.key}</code></td>
                  <td style="min-width:300px">
                    <textarea data-movie-text-key="${t.key}" rows="2" style="width:100%; font-family:monospace;">${escapeHtml(t.currentValue)}</textarea>
                  </td>
                  <td style="font-size:11px">${t.variables.length > 0 ? t.variables.map(v => `<code>{${v}}</code>`).join(' ') : '—'}</td>
                  <td>${t.isCustomized ? '<span class="badge success">مُخصَّص</span>' : '<span class="badge muted">افتراضي</span>'}</td>
                  <td style="white-space:nowrap">
                    <button class="btn-success" style="padding:5px 10px;font-size:12px" onclick="saveMovieText('${t.key}')">💾</button>
                    <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="resetMovieText('${t.key}')">↺</button>
                    <button class="btn-secondary" style="padding:5px 10px;font-size:12px" onclick="previewMovieText('${t.key}')">👁️</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }
    html += `</div>`;
    
    html += `
      <div id="movie-preview-modal" class="modal-overlay hidden">
        <div class="modal" style="max-width:600px">
          <h3 id="movie-preview-title">معاينة الرسالة</h3>
          <div id="movie-preview-body" style="background:#1e1f22; padding:16px; border-radius:8px; margin-bottom:16px; border-left:4px solid #e91e63; color:#dbdee1; font-family:Tajawal, sans-serif;"></div>
          <div class="modal-actions">
            <button class="btn-secondary" onclick="document.getElementById('movie-preview-modal').classList.add('hidden')">إغلاق</button>
          </div>
        </div>
      </div>
    `;

    contentArea.innerHTML = html;
  } catch (e) {
    contentArea.innerHTML = `<div class="panel"><div class="panel-desc" style="color:red">❌ فشل التحميل: ${escapeHtml(e.message)}</div></div>`;
  }
}

async function saveMovieText(key) {
  const input = document.querySelector(`[data-movie-text-key="${key}"]`);
  if (!input) return;
  try {
    await api('/api/texts/registry/save', { method: 'POST', body: JSON.stringify({ key, value: input.value }) });
    toast('✅ تم الحفظ', 'success'); pageMovieCustomizer();
  } catch (e) { toast(e.message, 'error'); }
}

async function resetMovieText(key) {
  if (!(await confirmModal('تأكيد', 'إعادة النص إلى الافتراضي؟'))) return;
  try {
    await api('/api/texts/registry/reset', { method: 'POST', body: JSON.stringify({ key }) });
    toast('✅ تمت الاستعادة', 'success'); pageMovieCustomizer();
  } catch (e) { toast(e.message, 'error'); }
}

function previewMovieText(key) {
  const input = document.querySelector(`[data-movie-text-key="${key}"]`);
  if (!input) return;
  let text = input.value;
  const vars = {
    movie: 'Inception', user: '<@1234567890>', rating: '5', average: '4.5', stars: '⭐⭐⭐⭐⭐', count: '10', reason: 'Error', sent: '5', failed: '0', total: '5', botName: 'Blade X', comment: 'فيلم رائع!'
  };
  text = text.replace(/\{(\w+)\}/g, (match, v) => vars[v] || match);
  text = escapeHtml(text).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>');
  document.getElementById('movie-preview-title').textContent = `معاينة: ${key}`;
  document.getElementById('movie-preview-body').innerHTML = text;
  document.getElementById('movie-preview-modal').classList.remove('hidden');
}

init();
```

### `public/index.html`

```html
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blade X | Server Management</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div id="toast-container"></div>

  <div id="app">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logo">
          <img src="/assets/logo.png" alt="Blade X"
               onerror="this.style.display='none'; this.parentElement.innerHTML='<span style=\'font-size:28px\'>⚔️</span>';">
        </div>
        <div class="brand-text">
          <h1>Blade X</h1>
          <span>Server Management</span>
        </div>
      </div>

      <nav id="main-nav">
        <div class="nav-section">
          <span class="nav-label">الرئيسية</span>
          <a href="#" data-section="overview" class="active">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            <span>Overview</span>
          </a>
        </div>

        <div class="nav-section">
          <span class="nav-label">الترحيب</span>
          <a href="#" data-section="welcome">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/><circle cx="12" cy="12" r="3"/></svg>
            <span>Welcome System</span>
          </a>
          <a href="#" data-section="image-editor">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            <span>Welcome Image</span>
          </a>
          <a href="#" data-section="buttons">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="3"/><circle cx="8" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="16" cy="12" r="1"/></svg>
            <span>Welcome Buttons</span>
          </a>
        </div>

        <div class="nav-section">
          <span class="nav-label">السجلات</span>
          <a href="#" data-section="logs">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>
            <span>Log Channels</span>
          </a>
          <a href="#" data-section="activity">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>
            <span>Activity Log</span>
          </a>
          <a href="#" data-section="moderation">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/></svg>
            <span>Moderation</span>
          </a>
        </div>

        <div class="nav-section">
          <span class="nav-label">الحماية</span>
          <a href="#" data-section="antispam">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/></svg>
            <span>Anti-Spam</span>
          </a>
          <a href="#" data-section="antiraid">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M12 8v4M12 16h.01"/></svg>
            <span>Anti-Raid</span>
          </a>
          <a href="#" data-section="antinuke">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/></svg>
            <span>Anti-Nuke</span>
          </a>
          <a href="#" data-section="spamtrap">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>
            <span>Spam Trap</span>
          </a>
        </div>

        <div class="nav-section">
          <span class="nav-label">الأدوات</span>
          <a href="#" data-section="selfroles">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M20.6 4.4a2 2 0 0 0-2.8 0L4 18.2V20h1.8l13.8-13.8a2 2 0 0 0 0-2.8z"/><path d="M14.5 6.5l3 3"/></svg>
            <span>Self Roles</span>
          </a>
          <a href="#" data-section="movie">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M2.5 9h19M7 4.5v15M17 4.5v15"/></svg>
            <span>Movie Night</span>
          </a>
          <a href="#" data-section="movie-customizer">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            <span>Movie Customizer</span>
          </a>
          <a href="#" data-section="media">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>
            <span>Media Show</span>
          </a>
          <a href="#" data-section="support">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span>Support Center</span>
          </a>
        </div>

        <div class="nav-section">
          <span class="nav-label">Robrun</span>
          <a href="#" data-section="robrun">
            <svg class="icon-svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M8 13h5"/><circle cx="17" cy="15" r="2"/></svg>
            <span>Robrun Manager</span>
          </a>
          <a href="#" data-section="robrun-customize">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
            <span>Robrun Customization</span>
          </a>
          <a href="#" data-section="robrun-participants">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><circle cx="18" cy="9" r="2.5"/><path d="M22 21v-1.5a3.5 3.5 0 0 0-3-3.4"/></svg>
            <span>Robrun Participants</span>
          </a>
          <a href="#" data-section="robrun-history">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>
            <span>Robrun History</span>
          </a>
        </div>

        <div class="nav-section">
          <span class="nav-label">النظام</span>
          <a href="#" data-section="texts">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M4 20l4-1L20 7l-3-3L5 16l-1 4z"/></svg>
            <span>Text Customizer</span>
          </a>
          <a href="#" data-section="emojis">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8.5 14c.9 1.2 2.1 2 3.5 2s2.6-.8 3.5-2"/></svg>
            <span>Emoji Manager</span>
          </a>
          <a href="#" data-section="builder">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M4 10h16M10 4v16"/></svg>
            <span>Message Builder</span>
          </a>
          <a href="#" data-section="settings">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            <span>Settings</span>
          </a>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="user-chip" id="user-chip">
          <span class="avatar">👤</span>
          <span id="user-name">...</span>
        </div>
        <button id="logout-btn" class="btn-danger-ghost">تسجيل الخروج</button>
      </div>
    </aside>

    <main class="content">
      <header class="topbar">
        <div>
          <h2 id="page-title">Overview</h2>
          <p id="page-subtitle" class="subtitle">نظرة عامة على حالة Blade X</p>
        </div>
        <div class="status-pill" id="bot-status-pill">
          <span class="dot"></span>
          <span>جارٍ التحقق...</span>
        </div>
      </header>

      <section id="content-area" class="content-area">
        <div class="loader">جارٍ التحميل...</div>
      </section>
    </main>
  </div>

  <div id="modal-overlay" class="modal-overlay hidden">
    <div class="modal">
      <h3 id="modal-title">تأكيد</h3>
      <p id="modal-body"></p>
      <div class="modal-actions">
        <button id="modal-cancel" class="btn-secondary">إلغاء</button>
        <button id="modal-confirm" class="btn-primary">تأكيد</button>
      </div>
    </div>
  </div>

  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <linearGradient id="iconGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#c3c3c3"/>
      </linearGradient>
    </defs>
  </svg>

  <script src="/app.js"></script>
</body>
</html>
```

### `public/styles.css`

```css
/* =====================================================
   Blade X Dashboard — Theme
   Primary dark: #2a2a2a
   Secondary gray: #8e8e8e
   ===================================================== */

:root {
  --bg: #2a2a2a;
  --bg-elev: #323232;
  --bg-elev-2: #3a3a3a;
  --bg-hover: #424242;
  --border: #454545;
  --border-soft: #3a3a3a;
  --text: #f5f5f5;
  --text-dim: #8e8e8e;
  --text-mute: #6e6e6e;
  --accent: #5865f2;
  --accent-hover: #4752c4;
  --success: #22c55e;
  --warning: #f59e0b;
  --danger: #ef4444;
  --info: #3b82f6;
  --radius: 12px;
  --radius-sm: 8px;
  --shadow: 0 8px 24px rgba(0, 0, 0, .35);
  --icon-grad-top: #ffffff;
  --icon-grad-bottom: #c3c3c3;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html, body { height: 100%; }

body {
  font-family: 'Tajawal', 'Inter', system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 15px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

#app { display: flex; min-height: 100vh; }

/* =================== Sidebar =================== */
.sidebar {
  width: 260px;
  min-height: 100vh;
  background: var(--bg-elev);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.sidebar::-webkit-scrollbar { width: 6px; }
.sidebar::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 20px 16px;
  border-bottom: 1px solid var(--border-soft);
}

.brand-logo {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #5865f2 0%, #8b5cf6 100%);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(88, 101, 242, .3);
  overflow: hidden;
}

.brand-logo img {
  width: 32px;
  height: 32px;
  object-fit: contain;
  animation: bladeLogoPulse 6s ease-in-out infinite;
}

.brand-text h1 {
  font-size: 17px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.3px;
}

.brand-text span {
  font-size: 11px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 1px;
}

#main-nav {
  flex: 1;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.nav-section { display: flex; flex-direction: column; gap: 3px; }

.nav-label {
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--text-mute);
  padding: 4px 12px 6px;
  font-weight: 700;
}

#main-nav a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-dim);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all .12s ease;
  cursor: pointer;
}

#main-nav a:hover { background: var(--bg-hover); color: var(--text); }

#main-nav a.active {
  background: linear-gradient(90deg, rgba(88, 101, 242, .18) 0%, rgba(88, 101, 242, .05) 100%);
  color: #fff;
  border-right: 3px solid var(--accent);
  padding-right: 9px;
}

#main-nav a .icon-svg { width: 18px; height: 18px; }

.sidebar-footer {
  padding: 14px;
  border-top: 1px solid var(--border-soft);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: var(--bg-elev-2);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: var(--text);
  overflow: hidden;
}

.user-chip .avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.user-chip span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}

/* =================== Content =================== */
.content {
  flex: 1;
  padding: 28px 36px;
  min-width: 0;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 28px;
  gap: 20px;
}

.topbar h2 {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.4px;
  margin-bottom: 4px;
}

.subtitle {
  font-size: 13.5px;
  color: var(--text-dim);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 12.5px;
  color: var(--text-dim);
  font-weight: 600;
  white-space: nowrap;
}

.status-pill .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text-mute);
  box-shadow: 0 0 0 3px rgba(95, 100, 110, .18);
}

.status-pill.online .dot { background: var(--success); box-shadow: 0 0 0 3px rgba(34, 197, 94, .2); }
.status-pill.offline .dot { background: var(--danger); box-shadow: 0 0 0 3px rgba(239, 68, 68, .2); }

.content-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.loader {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: var(--text-dim);
  font-size: 14px;
}

/* =================== Cards =================== */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}

.card {
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px 20px;
  transition: transform .15s ease, border-color .15s ease, box-shadow .15s ease;
}

.card:hover {
  border-color: #5a5a5a;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, .2);
}

.card .label {
  font-size: 12px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: .8px;
  font-weight: 600;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.card .value {
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.card .sub {
  font-size: 12.5px;
  color: var(--text-mute);
  margin-top: 4px;
}

.card.card-wide { grid-column: 1 / -1; }

/* =================== Panels =================== */
.panel {
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 22px 24px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-soft);
  gap: 12px;
  flex-wrap: wrap;
}

.panel-title {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-desc {
  font-size: 13px;
  color: var(--text-dim);
  margin-bottom: 16px;
}

/* =================== Forms =================== */
.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.form-row label {
  font-size: 12.5px;
  color: var(--text-dim);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .4px;
}

.form-row .hint {
  font-size: 11.5px;
  color: var(--text-mute);
  margin-top: 4px;
}

input[type="text"],
input[type="number"],
input[type="url"],
textarea,
select {
  width: 100%;
  padding: 10px 12px;
  background: var(--bg-elev-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  font-size: 14px;
  font-family: inherit;
  transition: all .12s ease;
}

input:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(88, 101, 242, .15);
}

textarea { resize: vertical; min-height: 80px; }

input[type="range"] {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
}

input[type="color"] {
  width: 100%;
  height: 38px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-elev-2);
  cursor: pointer;
  padding: 3px;
}

.range-row {
  display: grid;
  grid-template-columns: 1fr 60px;
  gap: 10px;
  align-items: center;
}

.range-row .num {
  background: var(--bg-elev-2);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 6px 8px;
  text-align: center;
  font-size: 13px;
  color: var(--text);
  font-weight: 600;
}

.switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.switch input { display: none; }

.switch .track {
  width: 42px;
  height: 24px;
  background: var(--bg-hover);
  border-radius: 999px;
  position: relative;
  transition: all .15s ease;
  border: 1px solid var(--border);
}

.switch .track::after {
  content: '';
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  background: #fff;
  border-radius: 50%;
  transition: all .15s ease;
}

.switch input:checked + .track { background: var(--accent); border-color: var(--accent); }
.switch input:checked + .track::after { right: calc(100% - 20px); }
.switch .label-text { font-size: 13.5px; color: var(--text); }

/* =================== Buttons =================== */
button {
  font-family: inherit;
  cursor: pointer;
  border: none;
  outline: none;
}

.btn-primary,
.btn-secondary,
.btn-danger,
.btn-success,
.btn-danger-ghost {
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 600;
  transition: all .12s ease;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}

.btn-primary { background: var(--accent); color: #fff; }
.btn-primary:hover { background: var(--accent-hover); }
.btn-primary:active { transform: scale(.98); }
.btn-primary:disabled { background: var(--bg-hover); color: var(--text-mute); cursor: not-allowed; }

.btn-secondary { background: var(--bg-elev-2); color: var(--text); border: 1px solid var(--border); }
.btn-secondary:hover { background: var(--bg-hover); }
.btn-secondary:active { transform: scale(.98); }

.btn-danger { background: var(--danger); color: #fff; }
.btn-danger:hover { background: #b91c1c; }
.btn-danger:active { transform: scale(.98); }

.btn-success { background: var(--success); color: #fff; }
.btn-success:hover { background: #16a34a; }
.btn-success:active { transform: scale(.98); }

.btn-danger-ghost {
  background: transparent;
  color: var(--danger);
  border: 1px solid #4a2a2a;
  width: 100%;
  justify-content: center;
}

.btn-danger-ghost:hover { background: rgba(239, 68, 68, .1); }

.btn-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}

/* =================== Tables =================== */
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.table th,
.table td {
  text-align: right;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-soft);
}

.table th {
  color: var(--text-dim);
  font-weight: 600;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: .5px;
}

.table tr:last-child td { border-bottom: none; }
.table tr:hover td { background: rgba(255, 255, 255, .02); }

/* =================== Badges =================== */
.badge {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .3px;
}

.badge.success { background: rgba(34, 197, 94, .15); color: var(--success); }
.badge.warn { background: rgba(245, 158, 11, .15); color: var(--warning); }
.badge.danger { background: rgba(239, 68, 68, .15); color: var(--danger); }
.badge.info { background: rgba(59, 130, 246, .15); color: var(--info); }
.badge.muted { background: var(--bg-hover); color: var(--text-dim); }

/* =================== Image Preview =================== */
.preview-box {
  background: #1e1e1e;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  gap: 12px;
}

.preview-box img {
  max-width: 100%;
  border-radius: var(--radius-sm);
  box-shadow: 0 4px 20px rgba(0, 0, 0, .5);
}

.preview-actions { display: flex; gap: 10px; margin-top: 12px; }

/* =================== Modal =================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, .7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn .15s ease;
}

.modal-overlay.hidden { display: none; }

.modal {
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  max-width: 440px;
  width: 90%;
  box-shadow: var(--shadow);
  animation: scaleIn .15s ease;
}

.modal h3 { font-size: 17px; margin-bottom: 8px; color: #fff; }
.modal p { color: var(--text-dim); font-size: 14px; margin-bottom: 20px; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; }

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* =================== Toast =================== */
#toast-container {
  position: fixed;
  bottom: 24px;
  left: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 2000;
}

.toast {
  padding: 12px 18px;
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 600;
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  gap: 10px;
  animation: slideIn .2s ease;
  max-width: 400px;
}

.toast.success { border-right: 3px solid var(--success); }
.toast.error { border-right: 3px solid var(--danger); }
.toast.info { border-right: 3px solid var(--info); }

@keyframes slideIn {
  from { transform: translateX(-20px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

/* =================== Misc =================== */
.empty {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-mute);
  font-size: 13.5px;
}

.chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-elev-2);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 13px;
}

.chip .x {
  color: var(--danger);
  cursor: pointer;
  font-weight: 700;
  margin-right: 4px;
}

.chip .x:hover { color: #b91c1c; }

.tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--border-soft);
  margin-bottom: 18px;
}

.tab {
  padding: 10px 16px;
  background: transparent;
  color: var(--text-dim);
  font-size: 13.5px;
  font-weight: 600;
  border-bottom: 2px solid transparent;
  cursor: pointer;
}

.tab.active { color: #fff; border-bottom-color: var(--accent); }
.tab:hover { color: var(--text); }

/* =================== SVG Icon Base =================== */
.icon-svg {
  width: 18px;
  height: 18px;
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
  stroke: url(#iconGradient);
  fill: none;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon-svg.filled {
  fill: url(#iconGradient);
  stroke: none;
}

/* =================== Restrained Animations =================== */
@keyframes bladeFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes bladeLogoPulse {
  0%, 100% {
    transform: scale(1) rotate(0deg);
    filter: drop-shadow(0 4px 12px rgba(88, 101, 242, .3));
  }
  50% {
    transform: scale(1.03) rotate(2deg);
    filter: drop-shadow(0 6px 16px rgba(88, 101, 242, .5));
  }
}

.content-area > * {
  animation: bladeFadeIn .3s ease both;
}

/* =================== Responsive =================== */
@media (max-width: 900px) {
  #app { flex-direction: column; }

  .sidebar {
    width: 100%;
    height: auto;
    min-height: 0;
    position: relative;
    flex-direction: column;
  }

  #main-nav {
    flex-direction: row;
    flex-wrap: wrap;
    padding: 8px;
    gap: 8px;
  }

  .nav-section {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .nav-label { display: none; }

  #main-nav a {
    padding: 8px 12px;
    font-size: 13px;
  }

  #main-nav a .icon-svg { width: 16px; height: 16px; }

  .content { padding: 20px 16px; }
  .grid { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr; }
}

/* =================== Reduced Motion =================== */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .content-area > * { animation: none !important; }
  .brand-logo img { animation: none !important; }
  .card:hover { transform: none !important; }

  
}

/* =================== V2 Builder Styles =================== */
#mb-v2-list textarea, #mb-v2-list input[type="url"], #mb-v2-list input[type="text"] {
  font-family: 'Tajawal', 'Inter', monospace;
}
#mb-v2-editor .panel {
  border-left: 3px solid var(--accent);
}

/* =================== Mention Autocomplete =================== */
.mention-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  max-height: 200px;
  overflow-y: auto;
  background: #2b2d31;
  border: 1px solid #1e1f22;
  border-radius: 8px;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  margin-top: 4px;
}
.mention-dropdown.hidden {
  display: none;
}
.mention-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  cursor: pointer;
  transition: background 0.1s;
}
.mention-item:hover {
  background: #35373c;
}
.mention-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
}
/* ============================================================
   Robrun Manager
   ============================================================ */
.rb-emoji {
  width: 1.15em;
  height: 1.15em;
  vertical-align: -0.2em;
  margin: 0 1px;
}
.rb-custom-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
  gap: 16px;
  align-items: start;
}
@media (max-width: 1100px) {
  .rb-custom-layout { grid-template-columns: 1fr; }
}
.rb-preview-column { position: sticky; top: 16px; }
.rb-preview-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 13px;
  color: var(--text-dim);
}
.rb-preview-toolbar select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg-elev-2);
  color: inherit;
}
.rb-preview {
  background: #2b2d31;
  border-radius: 10px;
  padding: 4px;
}
.rb-container {
  background: #313338;
  border-left: 4px solid var(--accent);
  border-radius: 8px;
  padding: 16px;
  color: #dbdee1;
  font-family: 'gg sans', 'Segoe UI', sans-serif;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.rb-container.rb-accent-active { border-left-color: #57f287; }
.rb-container.rb-accent-inactive { border-left-color: #ed4245; }
.rb-container.rb-accent-unavailable { border-left-color: #636366; }
.rb-heading {
  font-size: 19px;
  font-weight: 700;
  color: #f2f3f5;
  margin-bottom: 10px;
}
.rb-desc { white-space: normal; margin-bottom: 10px; line-height: 1.45; }
.rb-divider {
  height: 1px;
  background: rgba(255, 255, 255, .09);
  margin: 12px 0;
}
.rb-details { display: flex; flex-direction: column; gap: 10px; }
.rb-line { line-height: 1.45; }
.rb-code, .rb-line pre.rb-code {
  background: #1e1f22;
  border-radius: 6px;
  padding: 8px 10px;
  margin: 4px 0;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 13px;
  white-space: pre-wrap;
  display: block;
}
.rb-image {
  max-width: 100%;
  border-radius: 8px;
  display: block;
  margin: 4px 0;
  max-height: 260px;
  object-fit: cover;
}
.rb-button {
  display: inline-block;
  background: #5865f2;
  color: #fff;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 14px;
  cursor: default;
}
.rb-button.disabled { background: #4e5058; color: #b5bac1; }
.rb-footer { margin-top: 12px; font-size: 12px; color: #949ba4; }
.rb-var-hint { font-size: 11px; color: var(--text-dim); margin-top: 4px; }
.rb-var-hint code, .rb-preview-toolbar code {
  font-size: 10px;
  background: var(--bg-elev-2);
  padding: 1px 4px;
  border-radius: 3px;
}
.rb-emoji-preview {
  min-width: 32px;
  text-align: center;
  font-size: 20px;
}
.rb-image-preview-box {
  background: var(--bg-elev-2);
  border: 1px dashed var(--border);
  border-radius: 8px;
  padding: 12px;
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rb-image-preview-box img { max-width: 100%; max-height: 200px; border-radius: 6px; }
.rb-member-results { margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
.rb-member-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--bg-elev-2);
  cursor: pointer;
  transition: background .12s;
}
.rb-member-item:hover { background: var(--bg-hover, #4a4a4a); }
.rb-member-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}
.rb-member-name { font-weight: 600; font-size: 13px; }
.rb-member-user { font-size: 11px; color: var(--text-dim); }
.rb-selected-member { margin-top: 8px; }
.rb-selected-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-elev-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
}
.rb-selected-chip span { color: var(--text-dim); font-size: 12px; }
.rb-avatar-fallback {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--bg-elev-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}
```

### `src/dashboard.ts`

```ts
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import path from 'node:path';
import { config } from './config.js';
import {
  getSetting, setSetting, getRecentActivity, getWelcomePhrases,
  getWelcomePhrasesDetailed, addWelcomePhrase, deleteWelcomePhrase,
  getSelfRoles, addSelfRole, removeSelfRole, updateSelfRole,
  getWelcomeButtons, upsertWelcomeButton, getModerationLog,
  getAllSettings, getActiveMovieSession, getRecentMovieSessions,
  getMovieStats, getMovieRecipients, getAllMovieRatings, getMovieSession,
  mbSaveDraft, mbUpdateDraft, mbDeleteDraft, mbGetDrafts, mbGetDraft,
  mbLogSend, mbGetHistory,
  getSpamTrapConfig, setSpamTrapConfig, getSpamTrapLog,
  getMediaChannels, getMediaChannel, addMediaChannel, updateMediaChannel,
  removeMediaChannel, getUserMediaPosts, getMediaPostById,
  listTickets, listSuggestions, getSuggestionVotes,
  getModerationEvents, getNukeEvents,
  listSpamSessions, getSpamSession, getSpamSessionMessages,
  getTotalMediaFilesSize, countMediaFiles, countMediaPosts,
  countArchivedMedia, countDiskMedia,
  default as db,
} from './database.js';
import { getTextsByPrefix } from './texts.js';
import {
  getAllEmojis, getEmojiRow, setEmoji, resetEmoji, resetAllEmojis,
  isValidEmojiFormat, DEFAULT_EMOJIS, seedEmojiDefaults,
  getAllEmojisResolved, resolveStoredEmojiValue, validateEmojiInput,
  listReplacements, upsertReplacement, deleteReplacement, toggleReplacement,
} from './emojiRegistry.js';
import { runEmojiScan, invalidateScanCache } from './emojiScanner.js';
import {
  listAllTexts, listCategories, setText, resetText,
  listAllColors, setColor, resetColor, getRegistryDiagnostics,
} from './textRegistry.js';
import { sendViaBot, validatePayload, type BuilderPayload } from './messageBuilder.js';
import { saveConfig as saveNukeConfig, runAntiNukeSimulation } from './antiNuke.js';
import { updateSelfRoleFull, publishRolePanel } from './selfRoles.js';
import { getStorageUsage } from './mediaStorage.js';
import { invalidateMediaEmojiCache } from './mediaShow.js';
import { registerRobrunRoutes } from './robrun/dashboard.js';

const app = express();
app.set('trust proxy', 1);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '200kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// ============================================================
// Turso Session Store — Lazy Init
// ============================================================
// ⚠️ التهيئة تؤجَّل حتى أول عملية فعلية (get/set/destroy/touch)
// لأن dashboard.ts يُحمَّل قبل أن يكتمل initDatabase() في index.ts.
// ============================================================
class TursoSessionStore extends session.Store {
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  private ensureReady(): Promise<void> {
    if (this.initialized) return Promise.resolve();
    if (this.initPromise) return this.initPromise;
    this.initPromise = (async () => {
      try {
        await db.executeMultiple(`
          CREATE TABLE IF NOT EXISTS sessions (
            sid TEXT PRIMARY KEY,
            sess TEXT NOT NULL,
            expired INTEGER NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_sessions_expired ON sessions(expired);
        `);
        this.initialized = true;
      } catch (e) {
        console.error('[Blade X] ❌ Session store init failed (will retry):', e);
        this.initPromise = null;
        throw e;
      }
    })();
    return this.initPromise;
  }

  constructor() {
    super();
    // Lazy cleanup — يتجاهل بصمت إن لم تُهيَّأ القاعدة بعد
    setInterval(() => {
      void (async () => {
        if (!this.initialized) return;
        try {
          await db.execute({ sql: 'DELETE FROM sessions WHERE expired < ?', args: [Date.now()] });
        } catch (e) {
          console.error('[Blade X] ❌ Session cleanup failed:', e);
        }
      })();
    }, 60 * 60 * 1000);
  }

  get(sid: string, cb: (err: any, session?: any) => void): void {
    void (async () => {
      try {
        await this.ensureReady();
        const r = await db.execute({ sql: 'SELECT sess FROM sessions WHERE sid = ? AND expired > ?', args: [sid, Date.now()] });
        const row = r.rows[0];
        if (!row) { cb(null, null); return; }
        cb(null, JSON.parse(String(row.sess)));
      } catch (e) { cb(e); }
    })();
  }

  set(sid: string, sessionData: any, cb?: (err?: any) => void): void {
    void (async () => {
      try {
        await this.ensureReady();
        const expired = sessionData.cookie?.expires
          ? new Date(sessionData.cookie.expires).getTime()
          : Date.now() + 30 * 86_400_000;
        await db.execute({ sql: 'INSERT OR REPLACE INTO sessions (sid, sess, expired) VALUES (?, ?, ?)', args: [sid, JSON.stringify(sessionData), expired] });
        cb?.();
      } catch (e) { cb?.(e); }
    })();
  }

  destroy(sid: string, cb?: (err?: any) => void): void {
    void (async () => {
      try {
        await this.ensureReady();
        await db.execute({ sql: 'DELETE FROM sessions WHERE sid = ?', args: [sid] });
        cb?.();
      } catch (e) { cb?.(e); }
    })();
  }

  touch(sid: string, sessionData: any, cb?: () => void): void {
    void (async () => {
      try {
        await this.ensureReady();
        const expired = sessionData.cookie?.expires
          ? new Date(sessionData.cookie.expires).getTime()
          : Date.now() + 30 * 86_400_000;
        await db.execute({ sql: 'UPDATE sessions SET expired = ? WHERE sid = ?', args: [expired, sid] });
        cb?.();
      } catch { cb?.(); }
    })();
  }
}

const isHttps = config.dashboard.baseUrl.startsWith('https');

app.use(
  session({
    secret: config.dashboard.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: new TursoSessionStore(),
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      maxAge: 30 * 86_400_000,
    },
  })
);

app.use(express.static(path.resolve('public')));
app.use('/assets', express.static(path.resolve('assets')));

// ============================================================
// Text registry cache
// ============================================================
interface RegistryCacheEntry { payload: any; expiresAt: number; }
let registryCache: RegistryCacheEntry | null = null;
const REGISTRY_CACHE_MS = 5_000;

function getRegistryPayloadCached(): any {
  const now = Date.now();
  if (registryCache && now < registryCache.expiresAt) return registryCache.payload;
  const texts = listAllTexts();
  const categories = listCategories();
  const colors = listAllColors();
  const diagnostics = getRegistryDiagnostics();
  const payload = { ok: true, texts, categories, colors, diagnostics };
  registryCache = { payload, expiresAt: now + REGISTRY_CACHE_MS };
  return payload;
}

function invalidateRegistryCache(): void { registryCache = null; }

// ============================================================
// Diagnostics
// ============================================================
app.get('/api/diag/texts', (req: Request, res: Response) => {
  try {
    const payload = getRegistryPayloadCached();
    console.log(`[Blade X] 🔍 DIAG /api/diag/texts → ${payload.texts.length} texts, ${payload.colors.length} colors`);
    res.json({
      ok: true,
      counts: { texts: payload.texts.length, categories: payload.categories.length, colors: payload.colors.length },
      diagnostics: payload.diagnostics,
      firstFiveTexts: payload.texts.slice(0, 5).map((t: any) => ({ key: t.key, defaultValue: t.defaultValue })),
      firstThreeColors: payload.colors.slice(0, 3).map((c: any) => ({ key: c.key, currentValue: c.currentValue })),
      session: { hasUser: !!(req.session as any)?.user, username: (req.session as any)?.user?.username ?? null },
    });
  } catch (e: any) {
    console.error('[Blade X] ❌ DIAG /api/diag/texts:', e);
    res.status(500).json({ ok: false, error: e?.message ?? 'unknown' });
  }
});

app.get('/api/discord/members', requireAuth, async (req: Request, res: Response) => {
  const query = String(req.query.q || '').trim();
  if (!query) { res.json([]); return; }
  
  const client = (globalThis as any).__bladeClient;
  if (!client || !client.isReady()) { res.json([]); return; }
  
  const guild = client.guilds.cache.get(config.guildId);
  if (!guild) { res.json([]); return; }
  
  try {
    const members = await guild.members.fetch({ query, limit: 25 });
    const results = members.map((m: any) => ({
      id: m.id,
      username: m.user.username,
      displayName: m.displayName || m.user.username,
      avatar: m.user.displayAvatarURL({ size: 64, extension: 'png' })
    }));
    res.json(results);
  } catch (e) {
    console.error('[Blade X] ❌ member search:', e);
    res.json([]);
  }
});

app.get('/api/diag/routes', (_req: Request, res: Response) => {
  const routes: { method: string; path: string }[] = [];
  const stack = (app as any)._router?.stack ?? [];
  for (const layer of stack) {
    if (layer.route) {
      for (const method of Object.keys(layer.route.methods ?? {})) {
        routes.push({ method: method.toUpperCase(), path: layer.route.path });
      }
    }
  }
  res.json({ ok: true, count: routes.length, routes });
});

// ============================================================
// OAuth2
// ============================================================
app.get('/auth/login', (req: Request, res: Response) => {
  const state = Math.random().toString(36).slice(2) + Date.now().toString(36);
  (req.session as any).oauthState = state;
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.dashboard.redirectUri,
    response_type: 'code',
    scope: 'identify guilds',
    state,
  });
  res.redirect(`https://discord.com/api/oauth2/authorize?${params}`);
});

app.get('/auth/callback', async (req: Request, res: Response) => {
  const code = req.query.code as string | undefined;
  const returnedState = req.query.state as string | undefined;
  const expectedState = (req.session as any).oauthState;

  if (!code) { res.status(400).send('Missing code'); return; }
  if (!returnedState || returnedState !== expectedState) { res.status(403).send('Invalid OAuth state'); return; }
  delete (req.session as any).oauthState;

  try {
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: config.dashboard.redirectUri,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) { res.status(401).send('OAuth failed'); return; }

    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const user = (await userRes.json()) as { id: string; username: string; avatar?: string };

    const guildsRes = await fetch('https://discord.com/api/users/@me/guilds', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const guilds = (await guildsRes.json()) as { id: string; permissions: string }[];

    const targetGuild = guilds.find((g) => g.id === config.guildId);
    if (!targetGuild) { res.status(403).send('You are not a member of the target guild.'); return; }

    const perms = BigInt(targetGuild.permissions);
    if (!(perms & 8n)) { res.status(403).send('You need Administrator permission.'); return; }

    (req.session as any).user = { id: user.id, username: user.username, avatar: user.avatar };
    (req.session as any).loggedInAt = Date.now();
    res.redirect('/');
  } catch (err) {
    console.error('[Blade X] ❌ OAuth error:', err);
    res.status(500).send('Internal error');
  }
});

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!(req.session as any).user) { res.status(401).json({ error: 'Unauthorized' }); return; }
  next();
}

app.get('/api/me', requireAuth, (req: Request, res: Response) => {
  const u = (req.session as any).user;
  const loggedInAt = (req.session as any).loggedInAt;
  const cookie = (req.session as any).cookie;
  res.json({ ...u, loggedInAt, expiresAt: cookie?.expires ? new Date(cookie.expires).getTime() : null });
});

app.post('/auth/logout', (req: Request, res: Response) => {
  req.session.destroy(() => res.json({ ok: true }));
});

// ===== Settings =====
app.get('/api/settings', requireAuth, (_req: Request, res: Response) => { res.json(getAllSettings()); });
app.get('/api/settings/:key', requireAuth, (req: Request, res: Response) => {
  res.json({ key: String(req.params.key), value: getSetting(String(req.params.key)) });
});
app.post('/api/settings/:key', requireAuth, async (req: Request, res: Response) => {
  const key = String(req.params.key);
  const { value } = req.body as { value?: unknown };
  if (typeof value !== 'string') { res.status(400).json({ error: 'value must be string' }); return; }
  try { await setSetting(key, value); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/settings', requireAuth, async (req: Request, res: Response) => {
  const { values } = req.body as { values?: Record<string, string> };
  if (!values || typeof values !== 'object') { res.status(400).json({ error: 'values object required' }); return; }
  let count = 0;
  try {
    for (const [k, v] of Object.entries(values)) { if (typeof v === 'string') { await setSetting(k, v); count++; } }
    res.json({ ok: true, count });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed', count }); }
});

// ===== Stats =====
app.get('/api/stats', requireAuth, async (_req: Request, res: Response) => {
  try {
    const client = (globalThis as any).__bladeClient;
    const guild = client?.guilds?.cache?.get(config.guildId);
    const [phrases, selfRoles, buttons, mediaChannels, recentActivity, activeSession] = await Promise.all([
      getWelcomePhrases(),
      getSelfRoles(),
      getWelcomeButtons(),
      getMediaChannels(),
      getRecentActivity(15),
      getActiveMovieSession(),
    ]);
    let activeMovie: any = null;
    if (activeSession) {
      const st = await getMovieStats(activeSession.id);
      activeMovie = { id: activeSession.id, movie: activeSession.movie_name, status: activeSession.status, startedAt: activeSession.started_at, ratings: st.count, average: st.average };
    }
    res.json({
      botOnline: !!client?.isReady?.(),
      guildName: guild?.name ?? null,
      guildId: config.guildId,
      memberCount: guild?.memberCount ?? null,
      channelCount: guild?.channels?.cache?.size ?? null,
      roleCount: guild?.roles?.cache?.size ?? null,
      welcomeEnabled: getSetting('welcome_enabled') !== 'false',
      welcomeChannel: getSetting('welcome_channel_id'),
      phrasesCount: phrases.length,
      selfRolesCount: selfRoles.length,
      buttonsCount: buttons.length,
      mediaChannelsCount: mediaChannels.length,
      recentActivity,
      activeMovie,
    });
  } catch (e: any) {
    console.error('[Blade X] ❌ /api/stats:', e);
    res.status(500).json({ error: e?.message ?? 'stats failed' });
  }
});

app.get('/api/server-stats', requireAuth, async (_req: Request, res: Response) => {
  const client = (globalThis as any).__bladeClient;
  if (!client || !client.isReady()) { res.json({ available: false, reason: 'Bot is not ready' }); return; }
  const guild = client.guilds.cache.get(config.guildId);
  if (!guild) { res.json({ available: false, reason: 'Guild not found' }); return; }
  try {
    const members = guild.members.cache;
    const humans = members.filter((m: any) => !m.user.bot).size;
    const bots = members.filter((m: any) => m.user.bot).size;
    const channels = guild.channels.cache;
    const textChannels = channels.filter((c: any) => c.type === 0).size;
    const voiceChannels = channels.filter((c: any) => c.type === 2).size;
    const categories = channels.filter((c: any) => c.type === 4).size;
    const threads = channels.filter((c: any) => c.isThread?.()).size;
    let inVoice = 0;
    for (const ch of guild.channels.cache.values()) {
      if (ch.type === 2 || ch.type === 13) inVoice += ch.members?.size ?? 0;
    }
    const uptimeMs = client.uptime ?? 0;
    const uptimeH = Math.floor(uptimeMs / 3_600_000);
    const uptimeM = Math.floor((uptimeMs % 3_600_000) / 60_000);
    res.json({
      available: true,
      guild: { name: guild.name, id: guild.id, icon: guild.iconURL({ size: 128 }), ownerId: guild.ownerId, created: guild.createdTimestamp, botJoined: guild.members.me?.joinedTimestamp ?? null, boosts: guild.premiumSubscriptionCount ?? 0, boostTier: guild.premiumTier, preferredLocale: guild.preferredLocale },
      counts: { members: guild.memberCount, humans, bots, inVoice, channels: channels.size, textChannels, voiceChannels, categories, threads, roles: guild.roles.cache.size, emojis: guild.emojis.cache.size, stickers: guild.stickers.cache.size },
      bot: { online: client.isReady(), uptimeMs, uptimeText: `${uptimeH}h ${uptimeM}m`, ping: client.ws.ping },
    });
  } catch (e) { console.error('[Blade X] ❌ server-stats:', e); res.status(500).json({ available: false, reason: 'Failed' }); }
});

// ===== Activity / Moderation =====
app.get('/api/activity', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getRecentActivity(150)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/moderation', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getModerationLog(150)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ===== Welcome =====
app.get('/api/welcome/phrases', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getWelcomePhrasesDetailed()); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/welcome/phrases', requireAuth, async (req: Request, res: Response) => {
  const { text } = req.body as { text?: string };
  if (!text || typeof text !== 'string') { res.status(400).json({ error: 'text required' }); return; }
  try { await addWelcomePhrase(text.slice(0, 500)); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.delete('/api/welcome/phrases/:id', requireAuth, async (req: Request, res: Response) => {
  try { await deleteWelcomePhrase(Number(req.params.id)); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

app.get('/api/welcome/buttons', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getWelcomeButtons()); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/welcome/buttons/:id', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const body = req.body as Partial<{ label: string; emoji_id: string | null; url: string | null; style: string; enabled: number }>;
  try {
    const buttons = await getWelcomeButtons();
    const current = buttons.find((b) => b.button_id === id);
    if (!current) { res.status(404).json({ error: 'button not found' }); return; }
    await upsertWelcomeButton({
      button_id: id,
      label: body.label ?? current.label,
      emoji_id: body.emoji_id !== undefined ? body.emoji_id : current.emoji_id,
      url: body.url !== undefined ? body.url : current.url,
      style: body.style ?? current.style,
      enabled: body.enabled ?? current.enabled,
    });
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

app.get('/api/welcome/preview', requireAuth, async (_req: Request, res: Response) => {
  const client = (globalThis as any).__bladeClient;
  if (!client) { res.status(500).json({ error: 'client not ready' }); return; }
  const guild = client.guilds.cache.get(config.guildId);
  if (!guild) { res.status(500).json({ error: 'guild not found' }); return; }
  try {
    const me = await guild.members.fetch(client.user.id);
    const { generateWelcomeImage } = await import('./welcome.js');
    const att = await generateWelcomeImage(me);
    if (!att) { res.status(500).json({ error: 'image generation failed' }); return; }
    const buf = (att as any).attachment as Buffer;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-cache, no-store');
    res.send(buf);
  } catch (err) { console.error('[Blade X] ❌ preview error:', err); res.status(500).json({ error: 'preview failed' }); }
});

// ===== Self Roles =====
app.get('/api/selfroles', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getSelfRoles()); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/selfroles', requireAuth, async (req: Request, res: Response) => {
  const { role_id, label, emoji_id, description } = req.body as { role_id?: string; label?: string; emoji_id?: string | null; description?: string | null };
  if (!role_id || !label) { res.status(400).json({ error: 'role_id and label required' }); return; }
  try { await addSelfRole(role_id, label, emoji_id ?? null, description ?? null); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.put('/api/selfroles/:id', requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const patch = req.body as Partial<{ role_id: string; label: string; emoji_id: string | null; description: string | null; sort_order: number; enabled: number }>;
  try {
    const result = await updateSelfRoleFull(id, patch as any);
    if (!result.ok) { res.status(400).json({ error: result.error }); return; }
    res.json({ ok: true, row: result.row });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.delete('/api/selfroles/:id', requireAuth, async (req: Request, res: Response) => {
  try { await removeSelfRole(Number(req.params.id)); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/selfroles/reorder', requireAuth, async (req: Request, res: Response) => {
  const { order } = req.body as { order?: { id: number; sort_order: number }[] };
  if (!Array.isArray(order)) { res.status(400).json({ error: 'order array required' }); return; }
  let count = 0;
  try {
    for (const item of order) {
      if (typeof item.id !== 'number' || typeof item.sort_order !== 'number') continue;
      if (!Number.isFinite(item.id) || !Number.isFinite(item.sort_order)) continue;
      await updateSelfRole(item.id, { sort_order: item.sort_order });
      count++;
    }
    res.json({ ok: true, count });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed', count }); }
});
app.post('/api/selfroles/publish', requireAuth, async (_req: Request, res: Response) => {
  const client = (globalThis as any).__bladeClient;
  if (!client) { res.status(500).json({ error: 'client not ready' }); return; }
  try { const ok = await publishRolePanel(client); res.json({ ok }); }
  catch (e: any) { console.error('[Blade X] ❌ publishRolePanel:', e); res.status(500).json({ ok: false, error: e?.message ?? 'failed' }); }
});

// ============================================================
// Text Customizer API
// ============================================================
app.get('/api/texts/registry', requireAuth, (_req: Request, res: Response) => {
  try {
    const cacheHit = !!(registryCache && Date.now() < registryCache.expiresAt);
    const payload = getRegistryPayloadCached();
    if (!cacheHit) {
      console.log(`[Blade X] ✅ /api/texts/registry → ${payload.texts.length} texts, ${payload.categories.length} categories, ${payload.colors.length} colors`);
    }
    res.json(payload);
  } catch (e: any) { console.error('[Blade X] ❌ /api/texts/registry:', e); res.status(500).json({ error: e?.message ?? 'failed', ok: false }); }
});
app.post('/api/texts/registry/save', requireAuth, async (req: Request, res: Response) => {
  const { key, value } = req.body as { key?: string; value?: string };
  if (!key || typeof value !== 'string') { res.status(400).json({ error: 'key and value required' }); return; }
  const user = (req.session as any)?.user?.username ?? 'dashboard';
  try {
    const result = await setText(key, value, user);
    if (!result.ok) { res.status(400).json({ error: result.error }); return; }
    invalidateRegistryCache();
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/texts/registry/reset', requireAuth, async (req: Request, res: Response) => {
  const { key } = req.body as { key?: string };
  if (!key) { res.status(400).json({ error: 'key required' }); return; }
  try { await resetText(key); invalidateRegistryCache(); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/texts/registry/color', requireAuth, async (req: Request, res: Response) => {
  const { key, value } = req.body as { key?: string; value?: string };
  if (!key || typeof value !== 'string') { res.status(400).json({ error: 'key and value required' }); return; }
  const user = (req.session as any)?.user?.username ?? 'dashboard';
  try {
    const result = await setColor(key, value, user);
    if (!result.ok) { res.status(400).json({ error: result.error }); return; }
    invalidateRegistryCache();
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/texts/registry/color/reset', requireAuth, async (req: Request, res: Response) => {
  const { key } = req.body as { key?: string };
  if (!key) { res.status(400).json({ error: 'key required' }); return; }
  try { await resetColor(key); invalidateRegistryCache(); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/texts', requireAuth, (_req: Request, res: Response) => { res.json(getAllSettings()); });
app.post('/api/texts', requireAuth, async (req: Request, res: Response) => {
  const { values } = req.body as { values?: Record<string, string> };
  if (!values || typeof values !== 'object') { res.status(400).json({ error: 'values object required' }); return; }
  let count = 0;
  try {
    for (const [k, v] of Object.entries(values)) { if (typeof v === 'string') { await setSetting(k, v); count++; } }
    res.json({ ok: true, count });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed', count }); }
});
app.get('/api/texts/:prefix', requireAuth, (req: Request, res: Response) => {
  const prefix = String(req.params.prefix);
  const RESERVED = new Set(['registry', 'save', 'reset', 'color']);
  if (RESERVED.has(prefix)) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(getTextsByPrefix(prefix));
});
app.post('/api/settings/reset', requireAuth, async (req: Request, res: Response) => {
  const { keys } = req.body as { keys?: string[] };
  if (!Array.isArray(keys)) { res.status(400).json({ error: 'keys array required' }); return; }
  let count = 0;
  try {
    for (const k of keys) {
      const def = (config.defaultTexts as Record<string, string>)[k];
      if (def !== undefined) { await setSetting(k, def); count++; }
    }
    res.json({ ok: true, count });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed', count }); }
});

// ===== Movie Night =====
app.get('/api/movie/status', requireAuth, async (_req: Request, res: Response) => {
  try {
    const active = await getActiveMovieSession();
    const recent = await getRecentMovieSessions(15);
    if (!active) { res.json({ active: null, recent }); return; }
    const [stats, recipients, ratings] = await Promise.all([
      getMovieStats(active.id),
      getMovieRecipients(active.id),
      getAllMovieRatings(active.id),
    ]);
    res.json({ active: { ...active, stats, recipientsCount: recipients.length, recipients, ratings }, recent });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/movie/session/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const s = await getMovieSession(Number(req.params.id));
    if (!s) { res.status(404).json({ error: 'not found' }); return; }
    const [stats, recipients, ratings] = await Promise.all([
      getMovieStats(s.id),
      getMovieRecipients(s.id),
      getAllMovieRatings(s.id),
    ]);
    res.json({ ...s, stats, recipients, ratings });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/movie/start', requireAuth, async (req: Request, res: Response) => {
  const { movie } = req.body as { movie?: string };
  if (!movie || typeof movie !== 'string') { res.status(400).json({ error: 'movie required' }); return; }
  const client = (globalThis as any).__bladeClient;
  if (!client) { res.status(500).json({ error: 'client not available' }); return; }
  try {
    const { startMovieSession } = await import('./movieNight.js');
    const result = await startMovieSession(client, movie.trim(), 'dashboard');
    res.json(result);
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/movie/close', requireAuth, async (_req: Request, res: Response) => {
  try {
    const active = await getActiveMovieSession();
    if (!active) { res.status(404).json({ error: 'no active session' }); return; }
    const { closeMovieSession } = await import('./movieNight.js');
    await closeMovieSession(active.id);
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ===== Discord data =====
app.get('/api/discord/channels', requireAuth, (_req: Request, res: Response) => {
  const client = (globalThis as any).__bladeClient;
  const guild = client?.guilds?.cache?.get(config.guildId);
  if (!guild) { res.json([]); return; }
  res.json(guild.channels.cache
    .map((c: any) => ({ id: c.id, name: c.name, type: c.type, parentId: c.parentId ?? null }))
    .sort((a: any, b: any) => a.type - b.type || a.name.localeCompare(b.name)));
});
app.get('/api/discord/roles', requireAuth, (_req: Request, res: Response) => {
  const client = (globalThis as any).__bladeClient;
  const guild = client?.guilds?.cache?.get(config.guildId);
  if (!guild) { res.json([]); return; }
  res.json(guild.roles.cache
    .filter((r: any) => r.id !== guild.id && !r.managed)
    .map((r: any) => ({ id: r.id, name: r.name, color: r.color, position: r.position }))
    .sort((a: any, b: any) => b.position - a.position));
});

// ===== Emoji Manager =====
app.get('/api/emojis', requireAuth, (_req: Request, res: Response) => { res.json(getAllEmojisResolved()); });
app.get('/api/emojis/defaults', requireAuth, (_req: Request, res: Response) => { res.json(DEFAULT_EMOJIS); });
app.get('/api/emojis/scan', requireAuth, async (req: Request, res: Response) => {
  try { const force = req.query.force === '1'; const report = await runEmojiScan(force); res.json(report); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'scan failed' }); }
});
app.post('/api/emojis/scan/refresh', requireAuth, async (_req: Request, res: Response) => {
  try { invalidateScanCache(); const report = await runEmojiScan(true); res.json(report); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'scan failed' }); }
});
app.get('/api/emojis/replacements', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await listReplacements()); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/emojis/replacements', requireAuth, async (req: Request, res: Response) => {
  const { original, replacement, scope, createdBy } = req.body as { original?: string; replacement?: string; scope?: string; createdBy?: string };
  if (!original || !replacement) { res.status(400).json({ error: 'original and replacement required' }); return; }
  const check = validateEmojiInput(replacement);
  if (!check.valid) { res.status(400).json({ error: check.reason ?? 'Invalid replacement emoji' }); return; }
  try {
    const id = await upsertReplacement({ original: original.trim(), replacement: replacement.trim(), scope: (scope ?? 'global').trim(), enabled: 1, createdBy: createdBy ?? (req.session as any)?.user?.username });
    res.json({ ok: true, id, resolved: resolveStoredEmojiValue(replacement) || replacement });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.delete('/api/emojis/replacements/:id', requireAuth, async (req: Request, res: Response) => {
  try { await deleteReplacement(Number(req.params.id)); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/emojis/replacements/:id/toggle', requireAuth, async (req: Request, res: Response) => {
  const { enabled } = req.body as { enabled?: boolean };
  try { await toggleReplacement(Number(req.params.id), !!enabled); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/emojis/:key', requireAuth, async (req: Request, res: Response) => {
  const key = String(req.params.key);
  const { value } = req.body as { value?: string };
  if (typeof value !== 'string' || !value.trim()) { res.status(400).json({ error: 'value required' }); return; }
  const trimmed = value.trim();
  const check = validateEmojiInput(trimmed);
  if (!check.valid) { res.status(400).json({ error: check.reason ?? 'Invalid emoji format' }); return; }
  try { await setEmoji(key, trimmed); res.json({ ok: true, resolved: resolveStoredEmojiValue(trimmed) }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/emojis/:key/reset', requireAuth, async (req: Request, res: Response) => {
  const key = String(req.params.key);
  try { await resetEmoji(key); res.json({ ok: true, row: getEmojiRow(key) }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/emojis/reset-all', requireAuth, async (_req: Request, res: Response) => {
  try { await resetAllEmojis(); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/emojis/seed', requireAuth, async (_req: Request, res: Response) => {
  try { await seedEmojiDefaults(); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ===== Message Builder =====
app.get('/api/builder/drafts', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await mbGetDrafts()); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/builder/drafts/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const row = await mbGetDraft(Number(req.params.id));
    if (!row) { res.status(404).json({ error: 'not found' }); return; }
    res.json({ ...row, payload: JSON.parse(row.payload) });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/builder/drafts', requireAuth, async (req: Request, res: Response) => {
  const { name, payload } = req.body as { name?: string; payload?: BuilderPayload };
  if (!name || !payload) { res.status(400).json({ error: 'name and payload required' }); return; }
  const err = validatePayload(payload);
  if (err) { res.status(400).json({ error: err }); return; }
  try { const id = await mbSaveDraft(name, payload, (req.session as any).user.id); res.json({ ok: true, id }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.put('/api/builder/drafts/:id', requireAuth, async (req: Request, res: Response) => {
  const { name, payload } = req.body as { name?: string; payload?: BuilderPayload };
  if (!name || !payload) { res.status(400).json({ error: 'name and payload required' }); return; }
  const err = validatePayload(payload);
  if (err) { res.status(400).json({ error: err }); return; }
  try { await mbUpdateDraft(Number(req.params.id), name, payload); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.delete('/api/builder/drafts/:id', requireAuth, async (req: Request, res: Response) => {
  try { await mbDeleteDraft(Number(req.params.id)); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/builder/validate', requireAuth, (req: Request, res: Response) => {
  const { payload } = req.body as { payload?: BuilderPayload };
  if (!payload) { res.status(400).json({ error: 'payload required' }); return; }
  const err = validatePayload(payload);
  res.json({ ok: !err, error: err });
});
app.post('/api/builder/send', requireAuth, async (req: Request, res: Response) => {
  const { channelId, payload } = req.body as { channelId?: string; payload?: BuilderPayload };
  if (!channelId || !payload) { res.status(400).json({ error: 'channelId and payload required' }); return; }
  const client = (globalThis as any).__bladeClient;
  if (!client) { res.status(500).json({ error: 'client not available' }); return; }
  try {
    const result = await sendViaBot(client, channelId, payload);
    if (result.ok) await mbLogSend(result.channelId, result.messageId, payload, (req.session as any).user.id);
    res.json(result);
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/builder/history', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await mbGetHistory(50)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ===== Spam Trap =====
app.get('/api/spamtrap', requireAuth, (_req: Request, res: Response) => { res.json(getSpamTrapConfig()); });
app.post('/api/spamtrap', requireAuth, async (req: Request, res: Response) => {
  try { await setSpamTrapConfig(req.body as Partial<ReturnType<typeof getSpamTrapConfig>>); res.json({ ok: true, config: getSpamTrapConfig() }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/spamtrap/log', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getSpamTrapLog(100)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ===== Media Show =====
app.get('/api/media/defaults', requireAuth, (_req: Request, res: Response) => {
  res.json({
    title_format: '{user}', author_emoji: '', color: '#f59e0b', footer_from_label: 'Pumpkins from', footer_others_label: 'and {n} others',
    reaction_emoji: '🎃', comment_emoji: '💬', delete_emoji: '🗑️', viewall_emoji: '👥', share_emoji: '📤',
    share_title: 'مشاركة المنشور', share_hint: 'اختر المستلمين ثم اضغط تأكيد.', share_note: 'سيتم إرسال المنشور إلى المستلمين المحددين عبر رسالة خاصة.',
    share_select_placeholder: 'اختر مستلمًا أو أكثر...', share_confirm_label: 'تأكيد الإرسال', share_cancel_label: 'إلغاء',
    share_title_emoji: '📤', share_confirm_emoji: '✅', share_cancel_emoji: '❌', share_color: '#f59e0b',
    share_dm_title: '📤 تمت مشاركة منشور معك', share_success_msg: '✅ تم الإرسال', share_partial_msg: '⚠️ تعذّر إرسال رسالة خاصة إلى بعض المستلمين',
    share_none_msg: '⚠️ لم تختر مستلمين', button_open_post_emoji: '🎃', viewall_prev_label: '', viewall_prev_emoji: '◀️',
    viewall_next_label: '', viewall_next_emoji: '▶️', button_view_all_label: 'View All', button_open_post_label: 'افتح المنشور',
    thread_auto_create: 0, thread_name_format: 'Comments · {user}', allow_admin_edit: 1, allow_admin_delete: 1, ignore_bots: 1,
  });
});
app.get('/api/media/channels', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getMediaChannels()); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/media/channels', requireAuth, async (req: Request, res: Response) => {
  const { channelId } = req.body as { channelId?: string };
  if (!channelId || !/^\d{17,20}$/.test(channelId)) { res.status(400).json({ error: 'channelId required' }); return; }
  try { await addMediaChannel(channelId); res.json({ ok: true, channel: await getMediaChannel(channelId) }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.put('/api/media/channels/:id', requireAuth, async (req: Request, res: Response) => {
  const id = String(req.params.id);
  try { await updateMediaChannel(id, req.body); invalidateMediaEmojiCache(); res.json({ ok: true, channel: await getMediaChannel(id) }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.delete('/api/media/channels/:id', requireAuth, async (req: Request, res: Response) => {
  try { await removeMediaChannel(String(req.params.id)); res.json({ ok: true }); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/media/posts/:authorId', requireAuth, async (req: Request, res: Response) => {
  try { res.json(await getUserMediaPosts(String(req.params.authorId), 100)); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/media/post/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const post = await getMediaPostById(Number(req.params.id));
    if (!post) { res.status(404).json({ error: 'not found' }); return; }
    res.json(post);
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// Archive channel status
app.get('/api/media/archive', requireAuth, async (_req: Request, res: Response) => {
  try {
    const channelId = getSetting('media_archive_channel_id');
    const client = (globalThis as any).__bladeClient;
    const guild = client?.guilds?.cache?.get(config.guildId);
    if (!guild) { res.json({ channelId, valid: false, reason: 'Guild not ready' }); return; }
    if (!channelId) { res.json({ channelId: null, valid: false, reason: 'Not configured' }); return; }
    const ch: any = guild.channels.cache.get(channelId);
    if (!ch) { res.json({ channelId, valid: false, reason: 'Channel not found' }); return; }
    if (!ch.isTextBased?.() || ch.isDMBased?.()) { res.json({ channelId, valid: false, reason: 'Not a text channel' }); return; }
    const me = guild.members.me;
    const perms = me ? ch.permissionsFor(me) : null;
    const permissions = { viewChannel: perms?.has('ViewChannel') ?? false, sendMessages: perms?.has('SendMessages') ?? false, attachFiles: perms?.has('AttachFiles') ?? false, readMessageHistory: perms?.has('ReadMessageHistory') ?? false };
    const valid = Object.values(permissions).every(Boolean);
    res.json({ channelId, valid, permissions, channelName: ch.name });
  } catch (e: any) { res.status(500).json({ valid: false, reason: e?.message ?? 'unknown' }); }
});

app.post('/api/media/archive', requireAuth, async (req: Request, res: Response) => {
  try {
    const { channelId } = req.body as { channelId?: string | null };
    if (channelId === null || channelId === undefined || channelId === '') { await setSetting('media_archive_channel_id', ''); res.json({ ok: true, channelId: null }); return; }
    if (!/^\d{17,20}$/.test(channelId)) { res.status(400).json({ error: 'Invalid channel id' }); return; }
    const client = (globalThis as any).__bladeClient;
    const guild = client?.guilds?.cache?.get(config.guildId);
    if (!guild) { res.status(500).json({ error: 'Guild not ready' }); return; }
    const ch: any = guild.channels.cache.get(channelId);
    if (!ch) { res.status(400).json({ error: 'Channel not found' }); return; }
    if (!ch.isTextBased?.() || ch.isDMBased?.()) { res.status(400).json({ error: 'Not a text channel' }); return; }
    const me = guild.members.me;
    const perms = me ? ch.permissionsFor(me) : null;
    const missing: string[] = [];
    if (!perms?.has('ViewChannel')) missing.push('ViewChannel');
    if (!perms?.has('SendMessages')) missing.push('SendMessages');
    if (!perms?.has('AttachFiles')) missing.push('AttachFiles');
    if (!perms?.has('ReadMessageHistory')) missing.push('ReadMessageHistory');
    if (missing.length > 0) { res.status(400).json({ error: `Bot lacks permissions: ${missing.join(', ')}` }); return; }
    await setSetting('media_archive_channel_id', channelId);
    res.json({ ok: true, channelId });
  } catch (e: any) { res.status(500).json({ ok: false, error: e?.message ?? 'unknown' }); }
});

app.get('/api/media/storage', requireAuth, async (_req: Request, res: Response) => {
  try {
    const disk = getStorageUsage();
    const [totalSize, diskFiles, archivedFiles, totalFiles, totalPosts] = await Promise.all([
      getTotalMediaFilesSize(),
      countDiskMedia(),
      countArchivedMedia(),
      countMediaFiles(),
      countMediaPosts(),
    ]);
    res.json({
      ok: true,
      disk: {
        bytes: totalSize,
        files: diskFiles,
        posts: disk.postCount,
        actualBytes: disk.totalBytes,
        actualFiles: disk.fileCount,
      },
      archive: { files: archivedFiles },
      total: { dbFiles: totalFiles, posts: totalPosts },
    });
  } catch (e: any) { res.status(500).json({ ok: false, error: e?.message ?? 'failed' }); }
});

// ===== Support =====
app.get('/api/support/settings', requireAuth, (_req: Request, res: Response) => {
  const keys = [
    'support_enabled', 'support_panel_channel', 'support_ticket_category', 'support_suggestions_channel', 'support_transcript_channel', 'support_admin_role',
    'support_max_open_per_user', 'support_title', 'support_description', 'support_color', 'support_select_placeholder', 'support_select_placeholder_emoji',
    'support_option_support_label', 'support_option_support_desc', 'support_option_support_emoji',
    'support_option_suggestion_label', 'support_option_suggestion_desc', 'support_option_suggestion_emoji',
    'support_ticket_title', 'support_ticket_close_label', 'support_ticket_close_emoji', 'support_ticket_dm_title', 'support_ticket_dm_desc',
    'support_suggestion_title', 'support_suggestion_approved', 'support_suggestion_rejected', 'support_transcript_title',
  ];
  const out: Record<string, string | null> = {};
  for (const k of keys) out[k] = getSetting(k);
  res.json(out);
});
app.get('/api/support/tickets', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await listTickets(config.guildId, 200)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/support/suggestions', requireAuth, async (_req: Request, res: Response) => {
  try {
    const list = await listSuggestions(config.guildId, 200);
    const withVotes = await Promise.all(list.map(async (s) => ({ ...s, votes: await getSuggestionVotes(s.id) })));
    res.json(withVotes);
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.post('/api/support/publish', requireAuth, async (_req: Request, res: Response) => {
  const client = (globalThis as any).__bladeClient;
  if (!client) { res.status(500).json({ error: 'client not ready' }); return; }
  try { const { publishSupportPanel } = await import('./support.js'); const result = await publishSupportPanel(client); res.json(result); }
  catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ===== Moderation Events / Anti-Nuke =====
app.get('/api/moderation/events', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getModerationEvents(config.guildId, 200)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/antinuke/config', requireAuth, (_req: Request, res: Response) => {
  const raw = getSetting('antinuke_config');
  try { res.json(raw ? JSON.parse(raw) : {}); } catch { res.json({}); }
});
app.post('/api/antinuke/config', requireAuth, async (req: Request, res: Response) => {
  try { await saveNukeConfig(req.body); res.json({ ok: true }); }
  catch (e: any) { res.status(400).json({ error: e?.message ?? 'invalid' }); }
});
app.get('/api/antinuke/events', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await getNukeEvents(config.guildId, 200)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

let antiNukeTestRunning = false;
app.post('/api/antinuke/test', requireAuth, async (req: Request, res: Response) => {
  if (antiNukeTestRunning) { res.status(429).json({ ok: false, error: 'اختبار Anti-Nuke قيد التشغيل بالفعل. انتظر انتهاءه.' }); return; }
  const client = (globalThis as any).__bladeClient;
  if (!client || !client.isReady?.()) { res.status(500).json({ ok: false, error: 'البوت غير جاهز' }); return; }
  const guild = client.guilds.cache.get(config.guildId);
  if (!guild) { res.status(500).json({ ok: false, error: 'السيرفر غير موجود' }); return; }
  antiNukeTestRunning = true;
  try {
    const user = (req.session as any)?.user?.username ?? 'dashboard';
    const report = await runAntiNukeSimulation(config.guildId, user);
    res.json({ ok: true, report });
  } catch (e: any) { console.error('[Blade X] ❌ Anti-Nuke test:', e); res.status(500).json({ ok: false, error: e?.message ?? 'unknown' }); }
  finally { antiNukeTestRunning = false; }
});

// ===== Spam Sessions =====
app.get('/api/spam/sessions', requireAuth, async (_req: Request, res: Response) => {
  try { res.json(await listSpamSessions(config.guildId, 100)); } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});
app.get('/api/spam/session/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const s = await getSpamSession(Number(req.params.id));
    if (!s) { res.status(404).json({ error: 'not found' }); return; }
    res.json({ ...s, messages: await getSpamSessionMessages(s.id) });
  } catch (e: any) { res.status(500).json({ error: e?.message ?? 'failed' }); }
});

// ============================================================
// Robrun Manager (independent module — mounted before SPA fallback)
// ============================================================
registerRobrunRoutes(app, requireAuth);

// ============================================================
// SPA fallback
// ============================================================
app.get(/^(?!\/api|\/auth).*/, (_req: Request, res: Response) => {
  res.sendFile(path.resolve('public/index.html'));
});

export function startDashboard(): void {
  app.listen(config.dashboard.port, () => {
    console.log(`[Blade X] ✅ Dashboard running at ${config.dashboard.baseUrl}`);
  });
}

export default app;
```

### `src/index.ts`

```ts
import {
  Client, GatewayIntentBits, Events, REST, Routes, ButtonInteraction,
  MessageFlags,
} from 'discord.js';
import { config } from './config.js';
import { closeDatabase, initDatabase } from './database.js';
import { setupCommand, handleSetup, registerSetupHandlers } from './setup.js';
import { registerLogEvents } from './logs.js';
import { registerModerationLogs } from './moderationLogs.js';
import {
  moderationCommands, handleModerationCommand, startPunishmentChecker,
  registerModerationButtons,
} from './moderation.js';
import { registerAntiSpam } from './antiSpam.js';
import { registerAntiNuke } from './antiNuke.js';
import { registerSelfRoles, publishRolePanel, rolePanelCommand, rolesCommand } from './selfRoles.js';
import { handleMemberJoin, handleSayHi, setWelcomeClient } from './welcome.js';
import { utilityCommands, handleUtilityCommand } from './commands.js';
import { registerMovieNight, setMovieClient } from './movieNight.js';
import { registerSpamTrap } from './spamTrap.js';
import { registerMediaShow } from './mediaShow.js';
import { registerSupport, publishSupportPanel } from './support.js';
import { componentsV2Command, handleComponentsV2 } from './componentsV2.js';
import { seedDefaultTexts } from './texts.js';
import { TEXT_REGISTRY, COLOR_REGISTRY, initTextRegistry } from './textRegistry.js';
import { seedEmojiDefaults, setEmojiClient, initEmojiRegistry } from './emojiRegistry.js';
import { startDashboard } from './dashboard.js';
import { amongUsCommand, initAmongUs, registerAmongUs } from './amongus/index.js';
import { initRobrun, registerRobrun } from './robrun/index.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration,
  ],
});

(globalThis as any).__bladeClient = client;
setEmojiClient(client);
setWelcomeClient(client);

async function deployCommands(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(config.token);
  const commands: any[] = [
    setupCommand,
    ...moderationCommands,
    ...utilityCommands,
    rolesCommand,
    { name: 'dashboard', description: 'فتح رابط لوحة تحكم Blade X', default_member_permissions: '8' },
    { name: 'welcome-buttons', description: 'تخصيص أزرار الترحيب', default_member_permissions: '8' },
    { name: 'support-panel', description: 'نشر/تحديث لوحة الدعم', default_member_permissions: '8' },
    componentsV2Command,
    rolePanelCommand,
    amongUsCommand,
  ];
  try {
    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body: commands });
    console.log(`[Blade X] ✅ Slash commands registered. (${commands.length} commands)`);
  } catch (err) { console.error('[Blade X] ❌ فشل تسجيل الأوامر:', err); }
}

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'setup') { await handleSetup(interaction); return; }
      if (interaction.commandName === 'dashboard') {
        await interaction.reply({ content: `🔗 ${config.dashboard.baseUrl}`, flags: MessageFlags.Ephemeral });
        return;
      }
      if (interaction.commandName === 'componentsv2') {
        await handleComponentsV2(interaction, client);
        return;
      }
      if (interaction.commandName === 'support-panel') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const res = await publishSupportPanel(client);
        await interaction.editReply({ content: res.ok ? '✅ تم نشر/تحديث لوحة الدعم.' : `❌ ${res.error}` });
        return;
      }
      if (interaction.commandName === 'roles') {
        const guild = interaction.guild;
        if (!guild) {
          await interaction.reply({ content: '❌ للسيرفرات فقط.', flags: MessageFlags.Ephemeral });
          return;
        }
        const { getSelfRoles } = await import('./database.js');
        const { buildV2Panel, buildV2Payload, isV2Available } = await import('./ui/v2.js');
        if (!isV2Available()) {
          await interaction.reply({ content: '⚠️ Components V2 غير متاح.', flags: MessageFlags.Ephemeral });
          return;
        }
        const roles = await getSelfRoles();
        const allowed = roles.filter((r) => r.enabled);
        if (allowed.length === 0) {
          await interaction.reply({ content: '⚠️ لا توجد رولات متاحة.', flags: MessageFlags.Ephemeral });
          return;
        }
        const member = await guild.members.fetch(interaction.user.id);
        const discord = await import('discord.js');
        const { StringSelectMenuBuilder, StringSelectMenuOptionBuilder, ActionRowBuilder } = discord;
        const chunks: typeof allowed[] = [];
        for (let i = 0; i < allowed.length; i += 25) chunks.push(allowed.slice(i, i + 25));
        const actionRows: any[] = [];
        for (let i = 0; i < Math.min(chunks.length, 5); i++) {
          const chunk = chunks[i];
          const menu = new StringSelectMenuBuilder()
            .setCustomId(i === 0 ? 'sr:select' : `sr:select:${i}`)
            .setPlaceholder('اختر رولًا أو أكثر...')
            .setMinValues(1)
            .setMaxValues(chunk.length);
          const opts = chunk.map((r) => {
            const opt = new StringSelectMenuOptionBuilder()
              .setLabel(r.label.slice(0, 100))
              .setValue(r.role_id)
              .setDescription(member.roles.cache.has(r.role_id) ? '✅ تملكه' : '➕ لا تملكه');
            if (r.emoji_id) { try { opt.setEmoji({ id: r.emoji_id }); } catch { /* ignore */ } }
            return opt;
          });
          menu.addOptions(opts);
          actionRows.push(new ActionRowBuilder<any>().addComponents(menu));
        }
        const ownedCount = allowed.filter(r => member.roles.cache.has(r.role_id)).length;
        const container = buildV2Panel({
          accentColor: 0x5865f2,
          title: '🎭 اختر رولاتك',
          description: `**تملك حاليًا:** ${ownedCount} / ${allowed.length} رول`,
          sections: [{ text: '**اختر من القائمة** — سيتم التبديل تلقائيًا.' }],
          actionRows,
          footerText: 'Blade X · Personal Roles',
        });
        const payload = buildV2Payload(container);
        await interaction.reply({ ...(payload as any), flags: (payload.flags | MessageFlags.Ephemeral) });
        return;
      }
      if (interaction.commandName === 'role-panel') {
        const sub = interaction.options.getSubcommand(true);
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const { getSelfRoles, addSelfRole, removeSelfRole } = await import('./database.js');
        if (sub === 'publish') {
          const ok = await publishRolePanel(client);
          await interaction.editReply({ content: ok ? '✅ تم النشر.' : '❌ فشل.' });
        } else if (sub === 'list') {
          const rows = await getSelfRoles();
          await interaction.editReply({
            content: rows.length === 0 ? '📋 لا توجد رولات.'
              : '📋 الرولات:\n' + rows.map(r => `• <@&${r.role_id}> — ${r.label}${r.enabled ? '' : ' (معطّل)'}`).join('\n'),
          });
        } else if (sub === 'add') {
          const role = interaction.options.getRole('role', true);
          await addSelfRole(
            role.id,
            interaction.options.getString('label') ?? role.name,
            interaction.options.getString('emoji_id') ?? null,
            interaction.options.getString('description') ?? null
          );
          await interaction.editReply({ content: `✅ تم إضافة ${role}.` });
        } else if (sub === 'remove') {
          const role = interaction.options.getRole('role', true);
          const rows = await getSelfRoles();
          const t = rows.find(r => r.role_id === role.id);
          if (!t) await interaction.editReply({ content: '❌ غير موجود.' });
          else { await removeSelfRole(t.id); await interaction.editReply({ content: `✅ تم إزالة ${role}.` }); }
        }
        return;
      }
      if (interaction.commandName === 'welcome-buttons') {
        await interaction.reply({ content: '⚙️ يمكنك التخصيص من Dashboard.', flags: MessageFlags.Ephemeral });
        return;
      }
      if (await handleModerationCommand(interaction)) return;
      if (await handleUtilityCommand(interaction)) return;
      return;
    }
    if (interaction.isButton()) {
      const btn = interaction as ButtonInteraction;
      if (btn.customId.startsWith('welcome:sayhi:')) { await handleSayHi(btn); return; }
    }
  } catch (err) {
    console.error('[Blade X] ❌ خطأ في التفاعل:', err);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: '❌ حدث خطأ.', flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  }
});

client.on(Events.GuildMemberAdd, async (m) => { await handleMemberJoin(m); });

client.once(Events.ClientReady, async (c) => {
  console.log(`[Blade X] ✅ Ready as ${c.user.tag}`);
  try {
    const guild = c.guilds.cache.get(config.guildId);
    if (guild) await guild.emojis.fetch();
  } catch (e) {
    console.warn('[Blade X] ⚠️ فشل جلب الإيموجيات:', e);
  }
  startPunishmentChecker(client);
});

async function shutdown(): Promise<void> {
  console.log('[Blade X] 🛑 Shutting down...');
  await closeDatabase();
  client.destroy();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function main(): Promise<void> {
  console.log('[Blade X] Starting application...');
  await initDatabase();
  await initAmongUs();
  await initRobrun();

  if (process.argv.includes('--deploy-commands')) {
    await deployCommands();
    process.exit(0);
  }
  console.log('[Blade X] Database initialized.');

  // Registries — order matters:
  //   1. seedDefaultTexts → populates settings table
  //   2. seedEmojiDefaults → populates emoji_registry
  //   3. initTextRegistry → loads custom_texts cache + builds FULL_REGISTRY from settings
  //   4. initEmojiRegistry → loads emoji_registry cache + replacements
  await seedDefaultTexts();
  await seedEmojiDefaults();
  await initTextRegistry();
  await initEmojiRegistry();
  console.log(`[Blade X] ✅ Text Registry loaded: ${TEXT_REGISTRY.length} texts, ${COLOR_REGISTRY.length} colors`);

  registerLogEvents(client);
  registerModerationLogs(client);
  registerSetupHandlers(client);
  registerModerationButtons(client);
  registerAntiSpam(client);
  registerAntiNuke(client);
  registerSelfRoles(client);
  registerMovieNight(client);
  registerSpamTrap(client);
  registerMediaShow(client);
  registerSupport(client);
  registerAmongUs(client);
  registerRobrun(client);
  setMovieClient(client);
  setWelcomeClient(client);

  startDashboard();
  console.log('[Blade X] Dashboard running.');

  await deployCommands();
  await client.login(config.token);
}

main().catch((e) => {
  console.error('[Blade X] ❌ فشل التشغيل:', e);
  process.exit(1);
});
```

## 9. القيود

- سيرفر Discord واحد (`GUILD_ID`) كما هو معمار المشروع.
- الصورة المرفوعة تُخزَّن كـ BLOB في Turso بحد 4MB.
- دقة عرض الوقت أيام/ساعات. لوحة التحكم تُحدَّث تلقائيًا كل 3 ثوانٍ عبر `/api/robrun/live`، ولوحة Discord تُحدَّث كل 5 دقائق أو فور تغيّر المحتوى/الانتهاء.
- يجب أن يملك البوت View Channel / Send Messages / Read Message History في قناة اللوحة.
- تم دفع التغييرات إلى GitHub (`main`)؛ قد يعيد Render النشر تلقائيًا.
