import type { ItemId } from './types'

/**
 * 加工配方图 —— 生活职业「工艺」那一支。
 *
 * ⚠ 全部数值 demo 自创。官方考据文档 qq-sanguo-official-data.md §5 把
 * 「生活技能」列为未读完的缺口，这里按玩法定一条两级链：
 *   原料（四带采集物）→ 半成品（竹丝/芦膏/玉粉/铁锭）→ 成品（回春散/玉符）
 * -six 张方子、三种工位；半成品既自己的去处也能继续往下走，成品各有用途。
 *
 * 纯数据 + 纯函数，不进协议 / 不进存档。新增的 ItemId 只是**追加枚举值**——
 * itemId 在协议里仍是字符串，没有新增字段或改形状，不是破坏性 schema 变更。
 * 对应物品的定义 / 价目在 lifeProducts.ts 补齐（那一轮才让它们能卖能用）。
 */

export type ProcessId =
  | 'p_zhusi' | 'p_lugao' | 'p_tieding' | 'p_yufen'
  | 'p_huichunsan' | 'p_yufu'

export type Workstation = 'cook' | 'carve' | 'forge'

export interface ProcessCost { itemId: ItemId; count: number }
export interface ProcessOutput { itemId: ItemId; count: number }
export interface ByproductDef {
  itemId: ItemId
  count: number
  /** 出副产品的概率，0..1。⚠ demo 自创 */
  chance: number
}

export interface ProcessRecipe {
  id: ProcessId
  /** ⚠ demo 自创的方子名 */
  name: string
  station: Workstation
  /** 工艺专精门槛，与 lifeMastery 的等级同一条曲线 */
  level: number
  inputs: readonly ProcessCost[]
  output: ProcessOutput
  byproduct?: ByproductDef
}

/** 六张方子：四张「原料→半成品」，两张「半成品→成品」。⚠ 配比与门槛全 demo 自创 */
export const PROCESS_RECIPES: readonly ProcessRecipe[] = [
  {
    id: 'p_zhusi', name: '竹丝', station: 'cook', level: 1,
    inputs: [{ itemId: 'zhusun', count: 3 }],
    output: { itemId: 'zhusi', count: 1 },
    byproduct: { itemId: 'zhuxie', count: 1, chance: 0.5 },
  },
  {
    id: 'p_lugao', name: '芦膏', station: 'cook', level: 2,
    inputs: [{ itemId: 'lugen', count: 3 }],
    output: { itemId: 'lugao', count: 1 },
    byproduct: { itemId: 'luzha', count: 1, chance: 0.5 },
  },
  {
    id: 'p_tieding', name: '铁锭', station: 'forge', level: 3,
    inputs: [{ itemId: 'chitiekuang', count: 2 }],
    output: { itemId: 'tieding', count: 1 },
    byproduct: { itemId: 'kuangzha', count: 1, chance: 0.4 },
  },
  {
    id: 'p_yufen', name: '玉粉', station: 'carve', level: 4,
    inputs: [{ itemId: 'canyu', count: 2 }],
    output: { itemId: 'yufen', count: 1 },
    byproduct: { itemId: 'suiyu', count: 1, chance: 0.4 },
  },
  {
    id: 'p_huichunsan', name: '回春散', station: 'cook', level: 5,
    inputs: [
      { itemId: 'lugao', count: 2 },
      { itemId: 'zhusi', count: 1 },
    ],
    output: { itemId: 'huichunsan', count: 1 },
  },
  {
    id: 'p_yufu', name: '玉符', station: 'carve', level: 7,
    inputs: [
      { itemId: 'yufen', count: 2 },
      { itemId: 'tieding', count: 1 },
    ],
    output: { itemId: 'yufu', count: 1 },
  },
]

const BY_ID = new Map<string, ProcessRecipe>(PROCESS_RECIPES.map((r) => [r.id, r]))
const BY_OUTPUT = new Map<ItemId, ProcessRecipe>(PROCESS_RECIPES.map((r) => [r.output.itemId, r]))

/** id 是不受信任的输入，先收窄再查表 */
export function isProcessId(v: unknown): v is ProcessId {
  return typeof v === 'string' && BY_ID.has(v)
}

export function recipeById(id: unknown): ProcessRecipe | null {
  return isProcessId(id) ? BY_ID.get(id)! : null
}

/** 一件东西由哪张方子产出。原料没有方子，返回 null */
export function recipeForOutput(item: unknown): ProcessRecipe | null {
  if (typeof item !== 'string') return null
  return BY_OUTPUT.get(item as ItemId) ?? null
}

/** 哪些方子吃这种东西（链的下一跳）。产物或坏输入返回空表 */
export function recipesUsing(item: unknown): ProcessRecipe[] {
  if (typeof item !== 'string') return []
  return PROCESS_RECIPES.filter((r) => r.inputs.some((i) => i.itemId === (item as ItemId)))
}

/** 加工 times 次能拿几件成品；times 必须是非负安全整数，否则按 0 */
export function processCountOf(
  recipe: ProcessRecipe | null | undefined,
  times: unknown,
): number {
  if (!recipe || typeof recipe !== 'object') return 0
  if (typeof times !== 'number' || !Number.isSafeInteger(times) || times < 0) return 0
  return recipe.output.count * times
}

const STATION_NAME: Record<Workstation, string> = {
  cook: '烹饪', carve: '雕刻', forge: '锻造',
}

/** 工位中文名；原型链键 / 未知工位返回空串 */
export function stationName(station: unknown): string {
  if (typeof station !== 'string'
    || !Object.prototype.hasOwnProperty.call(STATION_NAME, station)) return ''
  return STATION_NAME[station as Workstation] ?? ''
}
