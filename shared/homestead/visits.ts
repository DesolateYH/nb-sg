import { charmScore } from './comfort'
import type { HomesteadLayout, PlacedBuilding } from './types'

/**
 * 拜访好友家园 —— 纯派生的好感度与奖励。
 *
 * 真正的「进好友家」需要新协议与持久化，属于 tier 4，见 DEFERRED.md。
 * 这里只做**两端现算的派生层**：看到好友布局就能算出好感与这次拜访能拿多少，
 * 奖励文案走既有聊天通道（`{t:'chat'}` 的 text），不新增消息类型。
 *
 * 防刷两条（demo 自创）：当天拜访次数越多收益越低；同一主人重复拜访再减半。
 * 自访一律零收益 —— 「自己拜访自己」是刷分的口子，必须在最外层堵死。
 */

const validCount = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const validLevel = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0

const buildingsOf = (layout: HomesteadLayout | null | undefined): readonly PlacedBuilding[] =>
  layout && typeof layout === 'object' && Array.isArray(layout.buildings) ? layout.buildings : []

export function hasGuestRoom(layout: HomesteadLayout | null | undefined): boolean {
  return buildingsOf(layout).some((p) => !!p && typeof p === 'object' && p.id === 'keshe')
}

/** 好感度 = 10 基础 + 装饰分×2 + 有客舍 20 + 来客等级（封顶 25），总封顶 100 */
export function visitGoodwill(layout: HomesteadLayout | null | undefined, visitorLevel: number): number {
  const lv = validLevel(visitorLevel) ? Math.min(visitorLevel, 25) : 0
  const raw = 10 + charmScore(layout) * 2 + (hasGuestRoom(layout) ? 20 : 0) + lv
  return Math.max(0, Math.min(100, Math.floor(raw)))
}

export interface VisitCheck {
  ok: boolean
  reason: string
}

/** 自访与坏 id 一律拒绝 —— 这是防刷的第一道门 */
export function canVisit(hostId: unknown, visitorId: unknown): VisitCheck {
  if (typeof hostId !== 'string' || !hostId) return { ok: false, reason: '主人 id 非法' }
  if (typeof visitorId !== 'string' || !visitorId) return { ok: false, reason: '来客 id 非法' }
  if (hostId === visitorId) return { ok: false, reason: '不能拜访自己' }
  return { ok: true, reason: '' }
}

export interface VisitReward {
  wuzhu: number
  exp: number
  /** 走既有聊天通道的文案；自访时为空串 */
  text: string
}

/**
 * 这次拜访的收益。visitsToday 是今天的第几次，sameHost 是同一主人的第几次。
 * 两个衰减各自封底，保证永远是非负整数，不会印出负五铢。
 */
export function visitReward(
  layout: HomesteadLayout | null | undefined,
  visitorLevel: number,
  visitsToday: number,
  sameHost: number,
  selfVisit = false,
): VisitReward {
  if (selfVisit) return { wuzhu: 0, exp: 0, text: '' }
  // 计数非法时零收益：原先回落成 0 会得到最慷慨的系数（约 5 倍）。
  if (!validCount(visitsToday) || !validCount(sameHost)) return { wuzhu: 0, exp: 0, text: '' }
  const goodwill = visitGoodwill(layout, visitorLevel)
  const dayFactor = Math.max(1, 5 - visitsToday) / 5
  const hostFactor = 1 / (1 + sameHost)
  const wuzhu = Math.floor(Math.floor(goodwill / 2) * dayFactor * hostFactor)
  const exp = Math.floor(goodwill * dayFactor * hostFactor)
  return {
    wuzhu,
    exp,
    text: `拜访好友家园，好感 ${goodwill}，获得 ${wuzhu} 五铢 / ${exp} 经验`,
  }
}

/** 聊天通道里显示的那一行。单独导出，便于 UI 与测试共用同一份文案 */
export function visitText(
  layout: HomesteadLayout | null | undefined,
  visitorLevel: number,
  visitsToday: number,
  sameHost: number,
): string {
  return visitReward(layout, visitorLevel, visitsToday, sameHost).text
}
