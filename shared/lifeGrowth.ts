import { gatherTierOf } from './gatherTier'
import { itemName } from './items'
import { masteryLevel } from './lifeMastery'
import { canGatherTier, canUseTool, toolOf } from './lifeTools'
import { recipeById } from './lifeRecipes'
import type { ItemId } from './types'

/**
 * 生活职业成长事件：做一次采集 / 加工给多少专精经验，以及够不够格做。
 *
 * ⚠ 数值 demo 自创：官方考据文档 qq-sanguo-official-data.md §5 把生活技能
 * 列为缺口，没有经验或门槛数据。这里按玩法定：
 *   1. 越是外面的料 / 越难的方子，单次经验越高，成长跟着「往外走」；
 *   2. 专精每 4 级再 +1，满级也会涨，但涨得慢；
 *   3. 门槛有两道：工具档位（换工具）与专精等级（练级），分开报给玩家。
 *
 * 纯函数，不进协议 / 不进存档：经验增长由调用方写回玩家状态，这里只算增量。
 */

export type LifeAction = 'gather' | 'process'

function clampInt(v: unknown, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v)) return min
  return Math.max(min, Math.min(max, v))
}

function safeMastery(v: unknown): number {
  return clampInt(v, 1, 10)
}

/** 一次行动给的专精经验；坏 kind 给 0 */
export function actionXp(kind: unknown, level: unknown, mastery: unknown): number {
  if (kind !== 'gather' && kind !== 'process') return 0
  const lv = clampInt(level, 1, kind === 'gather' ? 4 : 10)
  const m = safeMastery(mastery)
  return (kind === 'gather' ? 2 : 4) + lv + Math.floor(m / 4)
}

/** 做完这次之后的累计经验；坏老经验按 0 起算 */
export function xpAfterAction(
  xp: unknown,
  kind: unknown,
  level: unknown,
  mastery: unknown,
): number {
  const cur = typeof xp === 'number' && Number.isSafeInteger(xp) && xp >= 0 ? xp : 0
  return cur + actionXp(kind, level, mastery)
}

/** 这件事要求的专精等级：采集看工具等级，加工看方子等级；查不到给 0 */
export function requiredMastery(
  kind: unknown,
  id: unknown,
  toolId: unknown,
): number {
  if (kind === 'gather') {
    const t = toolOf(toolId)
    return t ? t.level : 0
  }
  if (kind === 'process') {
    const r = recipeById(id)
    return r ? r.level : 0
  }
  return 0
}

/** 够不够格做这次行动 */
export function canDoAction(
  kind: unknown,
  id: unknown,
  xp: unknown,
  toolId: unknown,
): boolean {
  const lv = masteryLevel(xp)
  if (kind === 'gather') {
    const t = toolOf(toolId)
    if (!t || typeof id !== 'string') return false
    return canUseTool(t, lv) && canGatherTier(t, gatherTierOf(id as ItemId))
  }
  if (kind === 'process') {
    const r = recipeById(id)
    return r !== null && r.level <= lv
  }
  return false
}

/** 一句门槛提示：能做 / 需换工具 / 需几级 / 认不出给空串 */
export function gateText(
  kind: unknown,
  id: unknown,
  xp: unknown,
  toolId: unknown,
): string {
  if (canDoAction(kind, id, xp, toolId)) return '可以做'
  const need = requiredMastery(kind, id, toolId)
  if (need === 0) return ''
  if (kind === 'gather') {
    const t = toolOf(toolId)
    if (t && typeof id === 'string' && gatherTierOf(id as ItemId) > t.tier) {
      return '需更高档采集工具'
    }
  }
  return `需生活专精 ${need} 级`
}

/** 做完这一下的成长提示；认不出的行动 / 够不着的行动给空串 */
export function growthText(
  kind: unknown,
  id: unknown,
  xp: unknown,
  toolId: unknown,
): string {
  if (!canDoAction(kind, id, xp, toolId)) return ''
  const gain = actionXp(kind, kind === 'gather' ? gatherTierOf(id as ItemId) : recipeById(id)!.level, masteryLevel(xp))
  const what = kind === 'gather' ? `采${itemName(id as ItemId)}` : `加工${recipeById(id)!.name}`
  return `${what} +${gain} 经验（生活专精 ${masteryLevel(xp)} 级）`
}
