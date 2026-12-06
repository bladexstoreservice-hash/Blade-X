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
