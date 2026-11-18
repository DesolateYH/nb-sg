import { MOBS } from './mobs'
import { ITEMS } from './items'
import type { MobType } from './types'

/**
 * 悬赏。
 *
 * 到这一轮为止，「打怪」的产出只有经验、五铢和掉落——三样都是**连续**的：
 * 多打一只多一点，少打一只少一点，没有任何一个时刻会让人觉得「这一趟完成了」。
 * 悬赏补的就是那个时刻：接一张、打够五只、回中心村交差。它同时给了新玩家
 * 一个「现在该去做什么」的答案，而这个 demo 至今一句都没说过。
 *
 * 一次只能接一张。两张同时进行的话进度要分别记，而「打到第几只了」正是玩家
 * 最容易看错的一条；一张一张来，UI 上永远只有一个数字。
 *
 * ⚠ 数值是 demo 自创（怪物数值本来就缺考据）。赏金的量级压着「一趟的期望
 * 收益」定：既要值得跑一趟，又不能压过掉落本身——悬赏是「顺手多拿一份」，
 * 不是「只做悬赏就够了」。这条由 tests/bounty.test.ts 卡上下界。
 */

/**
 * 悬赏 id。
 *
 * 原来就是 `MobType` —— 一种怪一张，不需要第二套命名。加了采集类悬赏之后
 * 它变成「怪种 ∪ 采集物」：两类的 id 空间天然不重叠（怪叫 zhuyeqing，
 * 采集物叫 zhusun），所以仍然不需要前缀。
 */
export type BountyId = MobType | GatherBountyId

/** 采集类悬赏的 id = 要采的那样东西 */
export type GatherBountyId = 'zhusun' | 'lugen' | 'canyu' | 'chitiekuang'

/**
 * 一张悬赏。
 *
 * `kind` 分两类：打怪的（mob）与采集的（item）。加采集类的理由是采集那一轮
 * 之后，采集与**任务**之间没有任何连接 —— 采回来的东西只能卖或者打造，
 * 而悬赏是这个 demo 里唯一会说「现在该去做什么」的东西。
 *
 * 两类共用 `need` 与进度字段（BountyState.killed），所以交差、进度提示、
 * UI 那一整套一个字都不用改。字段名仍叫 killed 是知情的：改名要动存档解析
 * 与协议，而它表达的就是「已经完成几个」—— 换个名字不会让它更准。
 */
export type BountyDef =
  | {
      kind: 'mob'
      id: BountyId
      mob: MobType
      title: string
      need: number
      level: number
      wuzhu: number
      exp: number
    }
  | {
      kind: 'item'
      id: BountyId
      /** 要采的东西。**只认采集得到的那四样** */
      item: GatherBountyId
      title: string
      need: number
      level: number
      wuzhu: number
      exp: number
    }

export const BOUNTIES: Record<BountyId, BountyDef> = {
  zhuyeqing: {
    kind: 'mob', id: 'zhuyeqing', mob: 'zhuyeqing', title: '清竹林',
    need: 5, level: 1, wuzhu: 90, exp: 60,
  },
  xiaomihou: {
    kind: 'mob', id: 'xiaomihou', mob: 'xiaomihou', title: '驱猕猴',
    need: 5, level: 3, wuzhu: 160, exp: 120,
  },
  hongdiao: {
    kind: 'mob', id: 'hongdiao', mob: 'hongdiao', title: '猎红貂',
    need: 5, level: 5, wuzhu: 260, exp: 200,
  },
  // 第四带那张。门槛 8 级：乱石岗在古迹带之外，一路走过去要先过得了红貂那关
  xiaohongzhu: {
    kind: 'mob', id: 'xiaohongzhu', mob: 'xiaohongzhu', title: '驱红猪',
    need: 5, level: 8, wuzhu: 420, exp: 340,
  },

  // ── 采集类四张。**需求量比打怪那几张大**（8 对 5）：采一处不用打架、
  // 不用等 CD，一趟能连收好几处，所以数量给多一档才配得上同一份赏钱。
  // 赏钱压在同带打怪那张之下 —— 和采集物本身的定价同一条理由（没有风险）
  zhusun: {
    kind: 'item', id: 'zhusun', item: 'zhusun', title: '采竹笋',
    need: 8, level: 1, wuzhu: 70, exp: 50,
  },
  lugen: {
    kind: 'item', id: 'lugen', item: 'lugen', title: '采芦根',
    need: 8, level: 3, wuzhu: 130, exp: 100,
  },
  canyu: {
    kind: 'item', id: 'canyu', item: 'canyu', title: '拾残玉',
    need: 8, level: 5, wuzhu: 210, exp: 170,
  },
  chitiekuang: {
    kind: 'item', id: 'chitiekuang', item: 'chitiekuang', title: '掘赤铁',
    need: 8, level: 8, wuzhu: 340, exp: 280,
  },
}

/** 玩家身上那一张。killed 到 need 就可以交差 */
export interface BountyState {
  id: BountyId
  killed: number
}

export function bountyOf(id: BountyId): BountyDef | null {
  // id 必须是字符串：数组 ['zhuyeqing'] 在查表时会 ToPropertyKey 转成
  // 'zhuyeqing' 字符串，从而绕过校验并查到真悬赏；对象同理
  if (typeof id !== 'string') return null
  // 必须查自有属性：BOUNTIES 是普通对象，'toString' / '__proto__' 这类原型键
  // 取出来是函数或对象，`?? null` 拦不住；下游 bountyTargetName 会读到 undefined.name
  if (!Object.prototype.hasOwnProperty.call(BOUNTIES, id)) return null
  return BOUNTIES[id] ?? null
}

/** id 来自客户端，是不受信任的输入。先收窄再查表 */
export function isBountyId(v: unknown): v is BountyId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(BOUNTIES, v)
}

/** 打够了吗。killed 是整数步进的进度：非整数（含 "5" 这类会被 >= 强转成数字的）不算够 */
export function bountyDone(b: BountyState): boolean {
  if (!b || typeof b !== 'object') return false
  const def = bountyOf(b.id)
  return def !== null && Number.isInteger(b.killed) && b.killed >= def.need
}

/**
 * 这一张要的东西**叫什么**。UI 那一行与提示文本共用 ——
 * 两处各自 if 一遍 kind 的话，加第三类悬赏时必然漏掉一处。
 */
export function bountyTargetName(def: BountyDef): string {
  if (!def || typeof def !== 'object') return ''
  // MOBS / ITEMS 是普通对象，'toString' 这类原型链键取出来是函数，
  // `.name` 会得到 'toString' 而不是空 —— 和 bountyOf 一样只认自有属性
  if (def.kind === 'mob') {
    return Object.prototype.hasOwnProperty.call(MOBS, def.mob) ? (MOBS[def.mob]?.name ?? '') : ''
  }
  if (def.kind === 'item') {
    return Object.prototype.hasOwnProperty.call(ITEMS, def.item) ? (ITEMS[def.item]?.name ?? '') : ''
  }
  return ''
}

/** 打 / 采一个这样的东西，算不算这张悬赏的进度 */
export function bountyCountsMob(def: BountyDef, type: MobType): boolean {
  return !!def && typeof def === 'object' && def.kind === 'mob' && def.mob === type
}

export function bountyCountsItem(def: BountyDef, item: string): boolean {
  return !!def && typeof def === 'object' && def.kind === 'item' && def.item === item
}

/** 交差时那句话里的量词。打怪是「只」，采集是「份」；未知类别给空 */
export function bountyUnit(def: BountyDef): string {
  if (!def || typeof def !== 'object') return ''
  return def.kind === 'mob' ? '只' : def.kind === 'item' ? '份' : ''
}

/**
 * 一张悬赏的**完整报酬**。木牌的列表原本只列赏钱，经验要接下之后才在
 * 「手上这一张」里看到 —— 而挑哪张跑一趟正是要比较这两项，列表缺一半
 * 等于逼玩家先接了再退。两类悬赏共用，坏 def 返回空串。
 */
export function bountyRewardText(def: BountyDef): string {
  if (!def || typeof def !== 'object') return ''
  // 两个字段都得是有限数才认这是一张悬赏：空对象 / 存档里缺字段的半张表
  // 不该被画成「0 五铢 · 0 经验」骗人，按认不出处理
  if (!Number.isFinite(def.wuzhu) || !Number.isFinite(def.exp)) return ''
  return `${Math.floor(def.wuzhu)} 五铢 · ${Math.floor(def.exp)} 经验`
}
