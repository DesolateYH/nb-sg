import { itemName } from './items'
import type { ByproductDef, ProcessRecipe } from './lifeRecipes'
import type { ItemId } from './types'

/**
 * 加工副产品 —— 同一张方子偶尔多出一点碎料。
 *
 * ⚠ 概率与件数 demo 自创（官方生活技能无考据数值，见 qq-sanguo-official-data.md §5）。
 *
 * 为什么用「种子」而不是 Math.random()：副产品要从「这次加工」现算，同一个种子
 * 两端必须得到同一个结果，否则展示出来的「可能出副产品」和服务端结算对不上。
 * 种子由调用方给（例如加工序号 + 玩家 id 的稳定哈希），这里只负责把种子变成 [0,1)。
 *
 * 纯函数，不进协议 / 不进存档；副产品本身是既有背包里的材料 id。
 */

/** 把一个数稳定地折到 [0,1)。坏种子给 0（等于必不中副产品） */
export function hash01(seed: number): number {
  if (typeof seed !== 'number' || !Number.isFinite(seed)) return 0
  // 超大有限种子乘 12.9898 会溢出成 Infinity → sin 得 NaN → 整个 [0,1) 契约破掉。
  // 先守住乘积：溢出就折成 0（等于必不中副产品），别把 NaN 漏给比较式。
  const x = seed * 12.9898 + 78.233
  if (!Number.isFinite(x)) return 0
  const s = Math.sin(x) * 43758.5453
  const v = s - Math.floor(s)
  return Number.isFinite(v) && v >= 0 && v < 1 ? v : 0
}

function clampChance(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0
  return Math.max(0, Math.min(1, v))
}

function byproductOf(recipe: ProcessRecipe | null | undefined): ByproductDef | null {
  if (!recipe || typeof recipe !== 'object') return null
  const bp = recipe.byproduct
  if (!bp || typeof bp !== 'object' || typeof bp.itemId !== 'string') return null
  return bp
}

/** 副产品概率的整数百分比，0..100；没有副产品 / 坏概率给 0 */
export function byproductChancePct(recipe: ProcessRecipe | null | undefined): number {
  const bp = byproductOf(recipe)
  if (!bp) return 0
  return Math.round(clampChance(bp.chance) * 100)
}

/** 掷一次：中了给副产品定义，没中给 null。种子坏、无副产品一律不中 */
export function rollByproduct(
  recipe: ProcessRecipe | null | undefined,
  seed: unknown,
): ByproductDef | null {
  const bp = byproductOf(recipe)
  if (!bp) return null
  if (typeof seed !== 'number' || !Number.isFinite(seed)) return null
  if (hash01(seed) >= clampChance(bp.chance)) return null
  return bp
}

/** 掷中的件数；没中或件数不是安全正整数给 0 */
export function rollByproductCount(
  recipe: ProcessRecipe | null | undefined,
  seed: unknown,
): number {
  const bp = rollByproduct(recipe, seed)
  if (!bp || !Number.isSafeInteger(bp.count) || bp.count <= 0) return 0
  return bp.count
}

/** 给顾问页读的一句话；没有副产品给空串 */
export function byproductText(recipe: ProcessRecipe | null | undefined): string {
  const bp = byproductOf(recipe)
  if (!bp) return ''
  return `副产品：${itemName(bp.itemId as ItemId)}（${byproductChancePct(recipe)}% 几率）`
}
