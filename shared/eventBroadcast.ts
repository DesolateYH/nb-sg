import { factionName, factionZoneAt, ZONES } from './factionContest'
import { festivalAt } from './festival'
import { lightningAt } from './lightning'
import type { Terrain } from './map'
import { worldBossAt } from './worldBoss'

/**
 * 事件广播文案 —— 动态玩法的反馈层，全部从 tick 派生。
 *
 * 只在"事件起手那一 tick"出一行，窗口中部安静：广播若每 tick 重发，聊天框
 * 会被同一句话刷屏，而玩家真正需要知道的只有"开始了"。翻转检测是纯函数的
 * 前后比较（`f(tick)` 有、`f(tick-1)` 无），不需要记状态、不进协议。
 * 服务端拿到这些行就能走已有的 notice/chat 通道发出去；客户端用同一个 tick
 * 也能算出同一批行，不存在"服务器播报了、客户端没显示"。
 *
 * ⚠ 文案口径 demo 自创：官方没有世界事件广播系统。
 */

const ZONE_NAME: Record<Terrain, string> = {
  bamboo: '竹林', creek: '溪谷', ruins: '古迹', scree: '乱石岗',
}

export function eventBroadcastAt(tick: number): string[] {
  if (!Number.isFinite(tick)) return []
  const prev = tick - 1
  const lines: string[] = []

  // 世界 BOSS 现世
  const boss = worldBossAt(tick)
  const wasBoss = worldBossAt(prev)
  if (boss && (!wasBoss || wasBoss.id !== boss.id)) {
    lines.push(`⚔ 世界首领 ${boss.name} 现世！血 ×${boss.hpMul} · 经验 ×${boss.expMul}`)
  }

  // 限时活动开场
  const fest = festivalAt(tick)
  const wasFest = festivalAt(prev)
  if (fest && (!wasFest || wasFest.id !== fest.id)) {
    lines.push(`✦ 活动开始：${fest.name} · 剩 ${fest.remainS} 秒`)
  }

  // 落雷起手
  const bolt = lightningAt(tick)
  if (bolt && !lightningAt(prev)) {
    lines.push(`⚡ 雷击 ${bolt.id} 落在 (${bolt.x}, ${bolt.y}) · 半径 ${bolt.radius}`)
  }

  // 地带易主：只报第一处，四处一起报等于刷屏
  for (const z of ZONES) {
    const now = factionZoneAt(tick, z)
    const was = factionZoneAt(prev, z)
    if (now && was && now.holder !== was.holder) {
      lines.push(`⚑ ${factionName(now.holder)}国占据${ZONE_NAME[z]}`)
      break
    }
  }

  return lines.slice(0, 4)
}

/** 一句可画进世界频道的文本；没有事件时为空串 */
export function eventBroadcastText(tick: number): string {
  return eventBroadcastAt(tick).join(' ｜ ')
}
