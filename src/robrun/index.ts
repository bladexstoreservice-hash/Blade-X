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
