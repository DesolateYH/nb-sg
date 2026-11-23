import { itemName } from './items'
import type { ItemId } from './types'

/**
 * 打造。
 *
 * 采集那一轮之后，四带各产一样材料，而材料**唯一的去处是卖给货郎** ——
 * 那和掉落材料完全一样，等于采集只是「另一种刷钱」。同时，装备到 6 级那档
 * 穿满之后，五铢也只剩买药一个去处。
 *
 * 打造把两头接起来：材料从外面几带采回来、钱从打怪来，换一件**货郎不卖**的
 * 东西。三件造物比商店最好的那档高一档（+14 对 +9），门槛 12 级。
 *
 * 三条规矩：
 *   1. 造物**只能造**，货郎不卖也不收 —— 能买到的话打造这条路就没有理由走
 *   2. 配方吃的材料**跨带**：每一件都要外面几带的东西，所以「往外走」
 *      同时是打造的前置
 *   3. 五铢那一份压得比商店那档轻 —— 打造的主成本是**跑那一趟**，不是钱
 */

export interface CraftCost {
  itemId: ItemId
  count: number
}

export interface Recipe {
  /** 造出来是什么。同时也是配方 id —— 一件东西只有一个方子 */
  out: ItemId
  /** 要几级才能造。与装备本身的穿戴门槛一致，省得「造得出穿不上」 */
  level: number
  /** 吃的材料 */
  costs: CraftCost[]
  /** 另收多少五铢 */
  wuzhu: number
}

/**
 * 站多近能打造。和 NPC_RANGE 一样 90 ——
 * 玩家没有理由记住「货郎要走到这么近、铁匠要走到那么近」两个距离。
 */
export const CRAFT_RANGE = 90

/**
 * 三个方子。
 *
 * ⚠ 数值 demo 自创（装备表本来就没有官方出处，见 shared/equip.ts）。
 * 量级：一件造物 ≈ 采满两带的材料 + 打二十来只怪的钱。
 * 赤铁矿只在第四带出，所以三件都要它 —— 那一带是这条路的门槛。
 */
export const RECIPES: Recipe[] = [
  {
    out: 'chitiezhongjian',
    level: 12,
    costs: [
      { itemId: 'chitiekuang', count: 6 },
      { itemId: 'dongwupi', count: 3 },
      { itemId: 'canyu', count: 2 },
    ],
    wuzhu: 260,
  },
  {
    out: 'canyufuzhang',
    level: 12,
    costs: [
      { itemId: 'canyu', count: 6 },
      { itemId: 'lugen', count: 4 },
      { itemId: 'chitiekuang', count: 2 },
    ],
    wuzhu: 260,
  },
  {
    // 最贵的一件：它是三件里唯一跨两条属性的
    out: 'xuanshihuxin',
    level: 12,
    costs: [
      { itemId: 'chitiekuang', count: 8 },
      { itemId: 'canyu', count: 4 },
      { itemId: 'zhusun', count: 4 },
    ],
    wuzhu: 340,
  },
]

const BY_OUT = new Map<string, Recipe>(RECIPES.map((r) => [r.out, r]))

/** out 是不受信任的输入，先收窄再查表 */
export function isRecipeId(v: unknown): v is ItemId {
  return typeof v === 'string' && BY_OUT.has(v)
}

export function recipeOf(out: string): Recipe | null {
  return BY_OUT.get(out) ?? null
}

/** 这件东西是不是打造出来的。装备表与商店表都靠它区分两条来路 */
export function isCrafted(id: ItemId): boolean {
  return BY_OUT.has(id)
}

/**
 * 一味配方材料**去哪儿弄**。打造页照着这张表给每种材料标一句出处 ——
 * 只显示「残玉 0/2」的话，新玩家得自己去猜残玉是打怪还是采集、在哪一带，
 * 而配方本身就是「往外走」的引导，缺了这句引导等于指了路又没说完。
 *
 * 地名取自 README「采集点」一节（竹林 / 溪谷 / 古迹 / 乱石岗），
 * 怪名取自 shared/mobs.ts 的掉落表。都是**现成事实的复述**，不含新数值。
 * 不是配方材料的 id（含原型链键）返回空串，调用方据此不画那一行。
 */
const SOURCE_OF: Partial<Record<ItemId, string>> = {
  zhusun: '竹林采集',
  lugen: '溪谷采集',
  canyu: '古迹采集',
  chitiekuang: '乱石岗采集',
  dongwupi: '猕猴、红貂掉落',
  diaopi: '红貂、红猪掉落',
}

export function craftSourceHint(id: ItemId): string {
  if (typeof id !== 'string'
    || !Object.prototype.hasOwnProperty.call(SOURCE_OF, id)) return ''
  return SOURCE_OF[id] ?? ''
}

/**
 * 建造一次失败时，**把所有缺的材料一次列全**。
 *
 * 服务端原来只报 r.costs.find 找到的第一样：玩家补一样、再点、再被告知缺下一样，
 * 一件三材料的造物要点三次才知道还差什么。这里按配方顺序把每样缺口都列出来，
 * 一句话说清「这一趟还差哪些」；一样都不缺时返回空串，调用方据此判成功。
 *
 * 文案沿用原来「{名字}不够，还差 {n}」的说法，既有的「还差 1」断言不会破。
 * inv 来自背包（外部输入）：坏形状、原型链键不当作存货。数值必须和真正
 * 结算用的 countOf 同口径 —— 那边是裸加每格 count（负数不夹、小数不截），
 * 这里若先把负数洗成 0，就会漏报缺口、让一次本该拦下的打造白拿成品。
 */
export function craftMissingText(
  r: Recipe | null | undefined,
  inv: readonly { itemId: ItemId; count: number }[] | null | undefined,
): string {
  if (!r || typeof r !== 'object' || !Array.isArray(r.costs)) return ''
  const have = new Map<ItemId, number>()
  if (Array.isArray(inv)) {
    for (const s of inv) {
      if (!s || typeof s.itemId !== 'string') continue
      // NaN / 字符串 / Infinity 不能算成有材料：裸加会把它们混进求和，
      // 让这一步误报「材料齐了」，而真正扣材料的 consumeItem 按 validSlot
      // 又扣不到 —— 成品白拿。负数保留原有的相抵语义（既有测试钉住了它）。
      if (typeof s.count !== 'number' || !Number.isFinite(s.count)) continue
      have.set(s.itemId, (have.get(s.itemId) ?? 0) + s.count)
    }
  }
  const parts: string[] = []
  for (const c of r.costs) {
    if (!c || typeof c.itemId !== 'string' || !Number.isFinite(c.count)) continue
    const short = c.count - (have.get(c.itemId) ?? 0)
    if (short > 0) parts.push(`${itemName(c.itemId)}不够，还差 ${short}`)
  }
  return parts.join('；')
}
