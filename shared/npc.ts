import { CENTER_X, CENTER_Y } from './constants'
import type { ItemId } from './types'

/**
 * 中心村的 NPC 与他的价目表。
 *
 * `shared/items.ts` 里有一条注释挂了很久：「秘籍降级成普通材料，第 4 轮的
 * NPC 商店会收它们」。那家商店一直没写，于是六本秘籍加上小毒囊、青蛇胆、
 * 动物皮、貂皮全是**只能掉、不能用、不能卖**的死物 —— 打一趟怪回来，背包里
 * 一半东西的唯一去处是被后面掉的东西挤掉。五铢也一样：唯一的产出是掉落，
 * 唯一的用途是没有用途。
 *
 * ⚠ **数值全是 demo 自创。** 官方考据文档 §5 第 3 条写着「NPC 名字与身份没查
 * 完」，物价更是一条都没有；知识库 `docs/kb-qqsg/03-物价参考/` 里的是端游后期
 * 装备的人民币行情，和巴郡东郊的材料不是一个体系。所以这里的价按**玩法**定，
 * 不按考据定：一只竹叶青的期望收益约 25 五铢，金创药 30 —— 「打一只怪够买
 * 一瓶药」是这套定价唯一想表达的关系。等考据补上再校准。
 */

export interface NpcDef {
  id: string
  /** 名字。⚠ demo 自创，官方 NPC 名录未考据 */
  name: string
  /** 头衔，画在名字上方一行。悬赏牌没有头衔，留空串 */
  title: string
  x: number
  y: number
  /** 朝向，弧度。屏幕右为 0 */
  facing: number
  /** 画成什么。渲染层据此挑绘制函数，见 client/render/npc.ts */
  kind: 'merchant' | 'board' | 'smith'
  /** 走近时那句提示 */
  hint: string
}

/** 站多近才能交易。比 PICKUP_RANGE(60) 宽一点：走到摊子前就该能开张 */
export const NPC_RANGE = 90

/**
 * 货郎。摆在中心村**北面两间屋子中间那个豁口**上（x 1144 与 x 1262 之间）。
 *
 * 挑位置踩过一次：第一版摆在 (CENTER-80, CENTER-60)，那儿正压着西北那间屋，
 * 屋子的地面线比摊子靠前，摊子整个被屋顶盖掉一半。中心村的空地不多，
 * 「哪儿看得见」比「哪儿离出生点近」重要。
 *
 * 离出生点 125 px：大于 NPC_RANGE(90)，所以一复活不会自动站在交易范围里
 * （那会让商店页一直亮着）；又小于 200，走两步就到。
 */
export const MERCHANT: NpcDef = {
  id: 'huolang',
  name: '邴老四',
  title: '货郎',
  x: CENTER_X,
  y: CENTER_Y - 125,
  facing: Math.PI / 2,
  kind: 'merchant',
  hint: '按 E 交易',
}

/**
 * 悬赏木牌。摆在出生点**正西偏北**——货郎在正北，两个可交互的东西分在
 * 不同方向，一出生朝哪边走都会先撞上一个。
 *
 * 挑位置同样踩过：第一版摆在西南 (−120, +105)，那儿压着村南那间屋
 * （x 1090..1164, y 1300..1370）。中心村空地不多，坐标只能一处一处试，
 * 「不在障碍里」这条因此写成了断言。
 * 离出生点 161 px：大于 NPC_RANGE(90) 所以一复活不会自动开着悬赏页。
 */
export const BOARD: NpcDef = {
  id: 'xuanshangpai',
  name: '悬赏木牌',
  title: '',
  x: CENTER_X - 160,
  y: CENTER_Y - 20,
  facing: 0,
  kind: 'board',
  hint: '按 E 看悬赏',
}

/**
 * 铁匠。摆在出生点**正南** 160 px —— 货郎在正北、悬赏牌在西偏北，
 * 三个可交互的东西分在三个方向上，一出生朝哪边走都会先撞上一个。
 *
 * 选址踩过一次，和另外两位是同一个坑：第一版摆在 (+106, +106)，
 * 那个坐标正落在**东南长屋的地基里**（x 2456..2596 / y 2490..2548），
 * 炉子整个埋进了屋子，只剩一行名字浮在屋顶上。中心村的空地不多，
 * 坐标只能一处一处试。
 *
 * 正南这条线是安全的：那是「出生点四条正方向通道」之一，生成器保证
 * 300 px 内没有任何障碍。离出生点 160 px 又大于 NPC_RANGE(90)，
 * 所以一复活不会自动开着打造页。
 */
export const SMITH: NpcDef = {
  id: 'tiejiang',
  name: '樊铁',
  title: '铁匠',
  x: CENTER_X,
  y: CENTER_Y + 160,
  facing: -Math.PI / 2,
  kind: 'smith',
  hint: '按 E 打造',
}

export const NPCS: NpcDef[] = [MERCHANT, BOARD, SMITH]

/** 货郎卖给玩家的东西与单价。**只卖消耗品**——卖材料给玩家没有意义 */
export const STOCK: Partial<Record<ItemId, number>> & {
  jinchuangyao: number
  huichengfu: number
} = {
  jinchuangyao: 30,
  huichengfu: 60,
  // 装备。定价的锚：一件 1 级兵器 120 五铢 ≈ 打五只竹叶青，
  // 6 级那档翻到 460 ≈ 打二十只 —— 「攒钱买装备」与「多打两级」大致等价，
  // 谁也不压倒谁。配饰最贵：敏捷是这套公式里收益最陡的一条
  tiejian: 120,
  taomuzhang: 120,
  jingtiedao: 460,
  xuanyuzhang: 460,
  bujia: 100,
  pijia: 420,
  yupei: 260,
  huyufu: 600,
}

/**
 * 货郎收购玩家的东西与单价。
 *
 * **每一条都必须低于 STOCK 里的同名价**，由 tests/shop.test.ts 断言：
 * 反过来的话在货郎面前反复买卖就能凭空印五铢，那是整个经济唯一会被玩坏的地方。
 */
export const BUYBACK: Partial<Record<ItemId, number>> & {
  diaopi: number
  dongwupi: number
  qingshedan: number
  xiaoducang: number
  zhusun: number
  lugen: number
  canyu: number
  chitiekuang: number
} = {
  // 采集物：按所在地带由内到外递增。**比同带掉落的材料略低**——
  // 采集不用打架、没有风险，收益就该低一档，不然打怪的理由会被它顶掉
  zhusun: 10,
  lugen: 20,
  canyu: 34,
  chitiekuang: 55,
  // 材料：按怪的稀有度递增。竹叶青最常见的小毒囊最便宜
  xiaoducang: 12,
  dongwupi: 15,
  qingshedan: 25,
  diaopi: 40,
  // 消耗品与装备按四到五成回收，玩家买错了不至于血本无归。
  // **每一条都必须低于 STOCK 里的同名价**，否则来回买卖就能印五铢
  jinchuangyao: 14,
  huichengfu: 28,
  tiejian: 50,
  taomuzhang: 50,
  jingtiedao: 200,
  xuanyuzhang: 200,
  bujia: 42,
  pijia: 180,
  yupei: 110,
  huyufu: 260,
  // 秘籍。招式改成按等级解锁之后它们不再解锁任何东西，
  // 但掉率只有 5%，价钱得配得上「难得掉一本」
  mj_zhenyuanruti: 90,
  mj_jiandangbahuang: 90,
  mj_bawangfu: 90,
  mj_kuangyanyong: 90,
  mj_lingmaijieluo: 90,
  mj_jianzhen: 90,
  // 生活职业加工产物。⚠ demo 自创：每一档半成品都比它的原料总价高一点，
  // 成品再高一档 —— 加工这条路的回报是「多跑几趟 + 专精等级」，不是凭空印钱。
  // 副产品是碎料，价钱压在半成品一个数量级以下；都不在 STOCK 里，
  // 所以不存在「买了再卖」的套利（tests/shop.test.ts 的同名价断言不受影响）
  zhusi: 42,
  lugao: 84,
  yufen: 92,
  tieding: 145,
  huichunsan: 260,
  yufu: 420,
  zhuxie: 4,
  luzha: 6,
  suiyu: 10,
  kuangzha: 12,
}

/**
 * 「把背包里货郎收的东西全卖了，一共值多少」。这是一个**报价估计**，
 * 不取代任何一次真实成交（那要走 handleShopSell 的距离与格子校验）；
 * 它回答的是玩家看着一背包杂物时最先冒出来的那个问题：这一堆到底值不值一趟。
 *
 * 只用收购价，与逐格「卖全部」按钮完全同一张表，不会报出一个卖不到的数。
 * 不收的东西（货币、造物）与原型链键算 0；件数非正整数也当 0。
 */
export function liquidationValue(
  inventory: readonly { itemId: ItemId; count: number }[],
): number {
  if (!Array.isArray(inventory)) return 0
  // Array.isArray 会把参数收窄成 any[]，显式绑定回原类型才能安全索引 BUYBACK
  const items: readonly { itemId: ItemId; count: number }[] = inventory
  let total = 0
  for (const s of items) {
    if (!s || typeof s.itemId !== 'string'
      || !Object.prototype.hasOwnProperty.call(BUYBACK, s.itemId)) continue
    if (!Number.isSafeInteger(s.count) || s.count <= 0) continue
    const price = BUYBACK[s.itemId]
    if (price === undefined || !Number.isFinite(price)) continue
    total += price * s.count
  }
  return Number.isSafeInteger(total) ? total : 0
}

/** 玩家站得够近吗。服务端与客户端共用这一条，UI 上的「太远」不会和服务端判的不一样 */
export function nearNpc(npc: NpcDef, x: number, y: number): boolean {
  if (!npc || typeof npc !== 'object') return false
  if (!Number.isFinite(npc.x) || !Number.isFinite(npc.y)) return false
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false
  const dx = x - npc.x
  const dy = y - npc.y
  // 欧氏距离不小于任一轴绝对差：一轴已超出交互半径就必然够不着，省下开方。
  if (Math.abs(dx) > NPC_RANGE || Math.abs(dy) > NPC_RANGE) return false
  return Math.hypot(dx, dy) <= NPC_RANGE
}

/** itemId 是不受信任的输入。这一条把它收窄到「货郎确实在卖的那几样」 */
export function isStockItem(v: unknown): v is keyof typeof STOCK {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(STOCK, v)
}
