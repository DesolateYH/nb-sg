/**
 * 探索徽章 —— 九枚「具体壮举」徽章，达成条件全从已有的发现列表派生。
 *
 * 为什么要做：成就页已有的十一条成就偏战斗与等级，探索这一侧的「走遍九驿」「集齐
 * 八景」「四彩蛋全撞见」没有对应奖励。徽章把这些壮举列成可 pursued 的目标——
 * 未达成的也列出来带进度，玩家才知道还有什么可做。纯数据、不进协议、不进存档。
 *
 * ⚠ 徽章名称、条件与描述是 demo 自创（官方无探索徽章）。
 */
import { WAYSTATIONS } from '../waystation'
import { LANDMARKS } from './landmarks'
import { EGGS } from './easterEgg'
import { ELITE_IDS } from './eliteLore'

export interface BadgeCtx {
  visitedWaystations: readonly string[] | null
  seenLandmarks: readonly string[] | null
  seenEggs: readonly string[] | null
  killedElites: readonly string[] | null
  level: number
}

export interface Badge {
  id: string
  name: string
  desc: string
  check: (ctx: BadgeCtx | null | undefined) => boolean
}

function count(ids: unknown, real: readonly string[]): number {
  if (!Array.isArray(ids)) return 0
  const valid = new Set<string>(real)
  const seen = new Set<string>()
  for (const id of ids) if (typeof id === 'string' && valid.has(id)) seen.add(id)
  return seen.size
}

const WS = WAYSTATIONS.map((w) => w.id)
const LM = LANDMARKS.map((l) => l.id)
const EG = EGGS.map((e) => e.id)

export const ALL_BADGES: readonly Badge[] = [
  { id: 'first-step', name: '初入东郊', desc: '踏出探索的第一步。', check: () => true },
  { id: 'first-waystation', name: '识途', desc: '踏勘第一座驿站。', check: (c) => count(c?.visitedWaystations, WS) >= 1 },
  { id: 'all-waystations', name: '驿路通', desc: '踏勘全部九座驿站。', check: (c) => count(c?.visitedWaystations, WS) >= WS.length },
  { id: 'landmark-4', name: '认地方', desc: '认下四处地标。', check: (c) => count(c?.seenLandmarks, LM) >= 4 },
  { id: 'all-landmarks', name: '全景', desc: '认下全部八处地标。', check: (c) => count(c?.seenLandmarks, LM) >= LM.length },
  { id: 'egg-hunter', name: '撞见', desc: '撞见第一处隐藏之景。', check: (c) => count(c?.seenEggs, EG) >= 1 },
  { id: 'all-eggs', name: '四时之客', desc: '撞见全部四处隐藏之景。', check: (c) => count(c?.seenEggs, EG) >= EG.length },
  { id: 'elite-slayer', name: '试刃', desc: '放倒第一只守关精英。', check: (c) => count(c?.killedElites, ELITE_IDS) >= 1 },
  { id: 'all-elites', name: '清壁', desc: '放倒全部六只守关精英。', check: (c) => count(c?.killedElites, ELITE_IDS) >= ELITE_IDS.length },
] as const

export function badgesEarned(ctx: BadgeCtx | null | undefined): Badge[] {
  return ALL_BADGES.filter((b) => b.check(ctx))
}

export function badgeProgress(ctx: BadgeCtx | null | undefined): {
  earned: number; total: number; text: string
} {
  const earned = badgesEarned(ctx).length
  const total = ALL_BADGES.length
  return { earned, total, text: `${earned} / ${total}` }
}
