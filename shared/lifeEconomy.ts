import { chainOf } from './lifeChain'
import { recipeById, recipesUsing, type ProcessId, type Workstation } from './lifeRecipes'
import { BUYBACK } from './npc'
import type { ItemId } from './types'

/**
 * 加工链经济：把「加工这一趟值不值」变成能读的数。
 *
 * ⚠ 全部数值 demo 自创：官方考据文档 qq-sanguo-official-data.md §5 把生活技能
 * 列为缺口，没有加工收益或工时数据，这里按玩法定。价目本身来自 npc.ts 的 BUYBACK，
 * 不另抄一份 —— 那张表改了，这里的净赚自动跟着变。
 *
 * 纯函数，不进协议 / 不进存档。副产品按「期望值」计入（件数 × 概率 × 收购价，
 * 四舍五入到整数五铢），不是保证收入。
 */

/** 一次加工要多久（秒）。⚠ demo 自创：工位越复杂越慢 */
export const PROCESS_TIME_S: Record<Workstation, number> = {
  cook: 8, carve: 10, forge: 12,
}

function buybackOf(id: unknown): number {
  if (typeof id !== 'string'
    || !Object.prototype.hasOwnProperty.call(BUYBACK, id as ItemId)) return 0
  const p = BUYBACK[id as ItemId]
  return typeof p === 'number' && Number.isFinite(p) ? p : 0
}

/** 吃掉的材料按货郎收购价算，值多少 —— 也就是「不加工直接卖」能拿多少 */
export function materialOpportunityCost(id: unknown): number {
  const r = recipeById(id)
  if (!r) return 0
  let total = 0
  for (const c of r.inputs) {
    if (!Number.isSafeInteger(c.count) || c.count <= 0) continue
    total += buybackOf(c.itemId) * c.count
  }
  return Number.isSafeInteger(total) ? total : 0
}

/** 副产品的期望价值：件数 × 概率 × 收购价，四舍五入到整数 */
function byproductExpectedValue(id: unknown): number {
  const r = recipeById(id)
  if (!r) return 0
  const bp = r.byproduct
  if (!bp || !Number.isSafeInteger(bp.count) || bp.count <= 0) return 0
  if (typeof bp.chance !== 'number' || !Number.isFinite(bp.chance)) return 0
  const chance = Math.max(0, Math.min(1, bp.chance))
  return Math.round(bp.count * chance * buybackOf(bp.itemId))
}

/** 一道工序的净赚：产出价值 + 副产品期望 - 材料机会成本 */
export function processNetValue(id: unknown): number {
  const r = recipeById(id)
  if (!r) return 0
  const outCount = Number.isSafeInteger(r.output.count) && r.output.count > 0 ? r.output.count : 0
  const total = buybackOf(r.output.itemId) * outCount
    + byproductExpectedValue(id) - materialOpportunityCost(id)
  return Number.isSafeInteger(total) ? total : 0
}

/** 这道工序值不值得做 */
export function isProfitable(id: unknown): boolean {
  return recipeById(id) !== null && processNetValue(id) > 0
}

/** 按工位工时折算的每分钟净赚；坏配方 / 坏工时为 0 */
export function netPerMinute(id: unknown): number {
  const r = recipeById(id)
  if (!r) return 0
  const seconds = PROCESS_TIME_S[r.station]
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return 0
  const v = (processNetValue(id) * 60) / seconds
  return Number.isFinite(v) ? Math.round(v) : 0
}

/**
 * 一条链上每张方子各做一次的净增之和。
 * 这是「走这条链值不值」的粗略读数，不是精确记账：成品那一步会借用别带原料，
 * 这里按每步各自的机会成本算，读者应把它当比较数而非到账五铢。
 */
export function chainNetValue(raw: unknown): number {
  const c = chainOf(raw)
  if (!c.steps.length) return 0
  return c.steps.reduce((sum, r) => sum + processNetValue(r.id), 0)
}

/** 一种料最该走哪道下一工序；没有下一跳 / 坏输入返回 null */
export function bestRecipeFor(item: unknown): ProcessId | null {
  if (typeof item !== 'string') return null
  const next = recipesUsing(item)
  if (!next.length) return null
  let best: ProcessId | null = null
  let bestNet = -Infinity
  for (const r of next) {
    const net = processNetValue(r.id)
    if (net > bestNet) {
      best = r.id
      bestNet = net
    }
  }
  return best
}

/** 加工与直接卖的对照文案，给顾问页读 */
export function processVsSellText(id: unknown): string {
  const r = recipeById(id)
  if (!r) return ''
  return `加工净赚 ${processNetValue(id)} 五铢，直接卖原料得 ${materialOpportunityCost(id)} 五铢`
}
