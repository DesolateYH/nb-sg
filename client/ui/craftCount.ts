/**
 * 打造页的**唯一**材料计数口径（纯函数，不碰 DOM / Phaser）。
 *
 * 原来页头摘要与卡片各写一份 `Math.floor` / 裸加，坏 count 会让两处对不上：
 * 页头说「缺料」而卡片按钮还亮着。这里把「一格 count 怎么净化、同类格子怎么
 * 合计、缺口怎么算」收在一处，页头（craftInfo）与每格读数都共用。
 *
 * ⚠ 超大有限数封顶到 MAX_SAFE_INTEGER 而不是归零：宁可把它当成「料够」，
 * 也不能因为一个异常大的存档数字把玩家本来能造的东西判成缺料。
 */
import { RECIPES, type Recipe } from '../../shared/craft'
import { itemName } from '../../shared/items'
import type { InventorySlot, ItemId } from '../../shared/types'

/**
 * 一格数量收窄成安全非负整数。非 number / 非有限 / 负数归 0，
 * 小数向下取整，超过安全整数封顶。
 */
export function cleanCount(n: unknown): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0
  const f = Math.floor(n)
  if (f <= 0) return 0
  return Math.min(Number.MAX_SAFE_INTEGER, f)
}

/** 背包里某样东西有几件：只数同类且形状合法的格子，逐格净化后再封顶求和。 */
export function countOfItem(
  inv: readonly InventorySlot[] | null | undefined, itemId: string,
): number {
  // itemId 非字符串时不能靠 `s.itemId !== itemId` 误命中缺 itemId 的坏格。
  if (typeof itemId !== 'string' || !Array.isArray(inv)) return 0
  let n = 0
  for (const s of inv as readonly InventorySlot[]) {
    if (!s || typeof s.itemId !== 'string' || s.itemId !== itemId) continue
    n = Math.min(Number.MAX_SAFE_INTEGER, n + cleanCount(s.count))
  }
  return n
}

/** 缺口 = 需要 - 现有，恒非负；两侧都走清洗，坏 have 不把缺口毒成 NaN。 */
export function shortOf(want: number, have: number): number {
  return Math.max(0, cleanCount(want) - cleanCount(have))
}

export interface RecipeCountRow {
  itemId: ItemId
  want: number
  have: number
  short: number
}

/** 一张方子逐材料的 需要/现有/缺口，全从同一份清洗口径派生。 */
export function recipeCounts(
  recipe: Recipe | null | undefined,
  inv: readonly InventorySlot[] | null | undefined,
): RecipeCountRow[] {
  if (!recipe || !Array.isArray(recipe.costs)) return []
  const rows: RecipeCountRow[] = []
  for (const c of recipe.costs) {
    // 材料表是外部输入，null / 缺 itemId 的行直接跳过，不能读 c.count 抛错。
    if (!c || typeof c.itemId !== 'string') continue
    const want = cleanCount(c.count)
    const have = countOfItem(inv, c.itemId)
    rows.push({ itemId: c.itemId, want, have, short: Math.max(0, want - have) })
  }
  return rows
}

export interface RecipeReadiness {
  out: string
  levelOk: boolean
  matOk: boolean
  moneyOk: boolean
  craftable: boolean
  materialRows: RecipeCountRow[]
}

/**
 * 单张方子的门禁读数。matOk 沿用 craftSummary 的原始比较
 * （现有件数 >= 方子上写的件数），保证页头总数与逐卡读数同一判据；
 * materialRows 另给玩家看每样的需要/现有/缺口。
 */
export function recipeReadiness(
  recipe: Recipe | null | undefined,
  inv: readonly InventorySlot[] | null | undefined,
  wuzhu: number, level: number, nearSmith: boolean,
): RecipeReadiness {
  const lv = Number.isFinite(level) ? level : 1
  const money = Number.isFinite(wuzhu) ? Math.max(0, wuzhu) : 0
  const levelOk = !!recipe && lv >= recipe.level
  const matOk = !!recipe && recipe.costs.every(
    (c) => !!c && typeof c.itemId === 'string' &&
      countOfItem(inv, c.itemId) >= c.count,
  )
  const moneyOk = !!recipe && money >= recipe.wuzhu
  return {
    out: recipe?.out ?? '',
    levelOk,
    matOk,
    moneyOk,
    craftable: !!(nearSmith && levelOk && matOk && moneyOk),
    materialRows: recipeCounts(recipe, inv),
  }
}

export interface CraftCountBoard {
  rows: RecipeReadiness[]
  craftable: number
  levelLocked: number
  shortMaterials: number
  shortMoney: number
}

/**
 * 打造页整板读数：逐方子门禁 + 四类汇总。汇总口径与 craftSummary 逐字段一致，
 * 因为两者共用同一份 countOfItem 清洗；差异只会在方子表本身被改坏时出现。
 */
export function craftCountBoard(
  inv: readonly InventorySlot[] | null | undefined,
  wuzhu: number, level: number, nearSmith: boolean,
): CraftCountBoard {
  const rows = RECIPES.map((r) => recipeReadiness(r, inv, wuzhu, level, nearSmith))
  return {
    rows,
    craftable: rows.filter((r) => r.craftable).length,
    levelLocked: rows.filter((r) => !r.levelOk).length,
    shortMaterials: rows.filter((r) => !r.matOk).length,
    shortMoney: rows.filter((r) => !r.moneyOk).length,
  }
}

// ---------- 派生 / 呈现 ----------

/** 逐材料缺口文案，名字复用 itemName，齐料返回空串。 */
export function materialShortText(rows: readonly RecipeCountRow[]): string {
  if (!Array.isArray(rows)) return ''
  const parts: string[] = []
  for (const r of rows) {
    if (!r || !Number.isFinite(r.short) || r.short <= 0) continue
    parts.push(`${itemName(r.itemId)}不够，还差 ${r.short}`)
  }
  return parts.join('；')
}

export interface CraftBoardRow {
  name: string
  value: number
  tone: 'good' | 'warn' | 'bad'
}

/** 页头四格读数；tone 只影响配色，数值与 craftSummary 同源。 */
export function craftBoardRows(board: CraftCountBoard): CraftBoardRow[] {
  if (!board) return []
  return [
    { name: '可造', value: board.craftable, tone: 'good' as const },
    { name: '等级未到', value: board.levelLocked, tone: 'warn' as const },
    { name: '缺料', value: board.shortMaterials, tone: 'bad' as const },
    { name: '缺钱', value: board.shortMoney, tone: 'bad' as const },
  ]
}

/** 一行概览文案。 */
export function craftBoardText(board: CraftCountBoard): string {
  return craftBoardRows(board)
    .map((r) => `${r.name} ${r.value}`)
    .join(' · ')
}

/**
 * 红点短标：有可造就突出可造数；否则按玩家最该先解决的一道锁给提示
 * （缺料 > 缺钱 > 等级），全齐但不在炉前也算「可造 0」。
 */
export function craftCountBadge(board: CraftCountBoard): string {
  if (!board) return ''
  if (board.craftable > 0) return `可造 ${board.craftable}`
  if (board.shortMaterials > 0) return `缺料 ${board.shortMaterials}`
  if (board.shortMoney > 0) return `缺钱 ${board.shortMoney}`
  if (board.levelLocked > 0) return `等级未到 ${board.levelLocked}`
  return '可造 0'
}
