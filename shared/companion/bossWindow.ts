/**
 * 世界 BOSS 窗口读数：当前是否有 BOSS、id 与剩余整秒。复用 worldBossAt。
 */
import { worldBossAt, WORLD_BOSS } from '../worldBoss'
import { TICK_RATE } from '../constants'

export interface BossWindow { active: boolean; id: string; remainS: number }
const OFF: BossWindow = { active: false, id: '', remainS: 0 }

export function bossWindow(tick: unknown): BossWindow {
  if (typeof tick !== 'number' || !Number.isFinite(tick) || tick < 0) return { ...OFF }
  const boss = worldBossAt(tick)
  if (!boss) return { ...OFF }
  const intoTicks = Math.floor(tick) % (TICK_RATE * WORLD_BOSS.cycleS)
  const remain = Math.max(0, TICK_RATE * WORLD_BOSS.activeS - intoTicks)
  return { active: true, id: boss.id, remainS: Math.floor(remain / TICK_RATE) }
}
