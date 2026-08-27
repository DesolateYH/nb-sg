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

/** 悬赏 id 就是它要打的怪。一种怪一张，不需要第二套命名 */
export type BountyId = MobType

export interface BountyDef {
  id: BountyId
  mob: MobType
  /** 标题。UI 上那一行 */
  title: string
  need: number
  level: number
  wuzhu: number
  exp: number
}

export const BOUNTIES: Record<BountyId, BountyDef> = {
  zhuyeqing: {
    id: 'zhuyeqing', mob: 'zhuyeqing', title: '清竹林',
    need: 5, level: 1, wuzhu: 90, exp: 60,
  },
  xiaomihou: {
    id: 'xiaomihou', mob: 'xiaomihou', title: '驱猕猴',
    need: 5, level: 3, wuzhu: 160, exp: 120,
  },
  hongdiao: {
    id: 'hongdiao', mob: 'hongdiao', title: '猎红貂',
    need: 5, level: 5, wuzhu: 260, exp: 200,
  },
  // 第四带那张。门槛 8 级：乱石岗在古迹带之外，一路走过去要先过得了红貂那关
  xiaohongzhu: {
    id: 'xiaohongzhu', mob: 'xiaohongzhu', title: '驱红猪',
    need: 5, level: 8, wuzhu: 420, exp: 340,
  },
}

/** 玩家身上那一张。killed 到 need 就可以交差 */
export interface BountyState {
  id: BountyId
  killed: number
}

export function bountyOf(id: BountyId): BountyDef | null {
  return BOUNTIES[id] ?? null
}

/** id 来自客户端，是不受信任的输入。先收窄再查表 */
export function isBountyId(v: unknown): v is BountyId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(BOUNTIES, v)
}

/** 打够了吗 */
export function bountyDone(b: BountyState): boolean {
  const def = bountyOf(b.id)
  return def !== null && b.killed >= def.need
}
