/**
 * 回本估算：造一件装备要打几只怪才攒够钱。纯函数；不进协议/存档。
 */
import { recipeOf, isCrafted } from './craft'
import { recipeMaterialValue } from './craftGuide'
import { mobYield } from './priceGuide'
import type { ItemId, MobType } from './types'

/**
 * 造一件造物要打多少只怪才攒够钱 = ceil((材料市价 + 现钱) / 每只怪期望五铢)。
 *
 * 让「这趟打造要刷多久」变成能读的数。非造物 / 认不出的怪 / 零收益返回 0；
 * 全部数值取自既有配方与掉落表，不引入新数值。
 */
export function craftPaybackKills(out: ItemId, mob: MobType): number {
  if (typeof out !== 'string' || !isCrafted(out)) return 0
  const recipe = recipeOf(out)
  if (!recipe) return 0
  const cost = recipeMaterialValue(recipe) + recipe.wuzhu
  const yieldPer = mobYield(mob)
  if (!Number.isFinite(cost) || cost <= 0 || !Number.isFinite(yieldPer) || yieldPer <= 0) return 0
  return Math.ceil(cost / yieldPer)
}
