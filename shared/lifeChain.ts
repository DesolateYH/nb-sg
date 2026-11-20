import { itemName } from './items'
import { isLifeProduct } from './lifeProducts'
import { recipesUsing, type ProcessRecipe } from './lifeRecipes'
import type { ItemId } from './types'

/**
 * 采集→原料→加工→成品的完整链查询。
 *
 * 纯派生：链不是另存的一份配置，而是每次从 lifeRecipes 的方子图现走出来的。
 * 改了配方（配比、门槛、新增下一跳）链自动跟着变，不存在两张表 drift。
 * 数量 demo 自创，出处与理由见 lifeRecipes.ts / lifeMastery.ts 的注释。
 *
 * 不进协议 / 不进存档：两端都从同一份静态方子_TABLE 算同一个结果。
 */

/** 四条链的起点 —— 四带采集物，顺序固定 */
export const CHAIN_RAW: readonly ItemId[] = ['zhusun', 'lugen', 'canyu', 'chitiekuang']
const RAW_SET = new Set<string>(CHAIN_RAW)

export interface LifeChain {
  from: ItemId
  /** 这条链上用到的方子，按等级升序 */
  steps: ProcessRecipe[]
  /** 最终产物（没有下一跳的东西） */
  outputs: ItemId[]
  /** 最长一条路径用了几步 */
  depth: number
}

const EMPTY: LifeChain = { from: '' as ItemId, steps: [], outputs: [], depth: 0 }

/** 从某点走下去；seen 防止方子图万一出现环时无限递归 */
function walk(
  item: ItemId,
  seen: Set<string>,
  steps: ProcessRecipe[],
  outputs: Set<ItemId>,
): number {
  if (seen.has(item)) return 0
  seen.add(item)
  const next = recipesUsing(item)
    .slice()
    .sort((a, b) => a.level - b.level || a.id.localeCompare(b.id))
  if (next.length === 0) {
    outputs.add(item)
    return 0
  }
  let max = 0
  for (const r of next) {
    if (!steps.some((s) => s.id === r.id)) steps.push(r)
    max = Math.max(max, 1 + walk(r.output.itemId, seen, steps, outputs))
  }
  return max
}

/** 从任一链上节点（采集物或产物）往下走；非链上节点给空链 */
export function chainFrom(item: unknown): LifeChain {
  if (typeof item !== 'string') return { ...EMPTY, steps: [], outputs: [] }
  if (!RAW_SET.has(item) && !isLifeProduct(item)) return { ...EMPTY, steps: [], outputs: [] }
  const steps: ProcessRecipe[] = []
  const outputs = new Set<ItemId>()
  const depth = walk(item as ItemId, new Set<string>(), steps, outputs)
  return { from: item as ItemId, steps, outputs: [...outputs].sort(), depth }
}

/** 只从四带采集物起；其它输入给空链 */
export function chainOf(raw: unknown): LifeChain {
  if (typeof raw !== 'string' || !RAW_SET.has(raw)) return { ...EMPTY, steps: [], outputs: [] }
  return chainFrom(raw)
}

export function chainDepth(raw: unknown): number {
  return chainOf(raw).depth
}

/** 给玩家读的一行：原料 → 半成品 → 成品。只对原料成句 */
export function chainText(raw: unknown): string {
  const c = chainOf(raw)
  if (!c.steps.length) return ''
  const names = [itemName(c.from), ...c.steps.map((r) => itemName(r.output.itemId))]
  return names.filter((n, i) => i === 0 || n !== names[i - 1]).join(' → ')
}

/** 四条完整链，顺序固定 */
export function allChains(): LifeChain[] {
  return CHAIN_RAW.map((id) => chainOf(id))
}

/** 这个 id 是不是某条链上的一环（原料 / 中间料 / 成品 / 任一输入的材料） */
export function isInChain(item: unknown): boolean {
  if (typeof item !== 'string') return false
  if (RAW_SET.has(item)) return true
  for (const c of allChains()) {
    if (c.outputs.some((o) => o === (item as ItemId))) return true
    for (const s of c.steps) {
      if (s.output.itemId === (item as ItemId)) return true
      if (s.inputs.some((i) => i.itemId === (item as ItemId))) return true
    }
  }
  return false
}
