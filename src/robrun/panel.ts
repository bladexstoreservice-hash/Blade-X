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
