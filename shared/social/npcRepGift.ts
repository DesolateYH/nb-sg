/**
 * 声望礼遇 —— 名声大了，村人会主动送点什么，纯数据。
 *
 * ⚠ 档位与礼物 demo 自创。不进协议存档。
 */
export interface RepGift {
  minRep: number
  item: string
  text: string
}

export const REP_GIFTS: readonly RepGift[] = [
  { minRep: 0, item: 'zhusun', text: '一把笋干，尝个鲜。' },
  { minRep: 30, item: 'jinchuangyao', text: '药铺送的跌打药。' },
  { minRep: 80, item: 'huyufu', text: '一件像样的护身符。' },
] as const

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0
const tierFor = (rep: number): RepGift => {
  const r = clean(rep)
  let tier = REP_GIFTS[0]
  for (const t of REP_GIFTS) if (r >= t.minRep) tier = t
  return tier
}

/** 该声望下的礼物 item，坏值退首档 */
export function giftFor(rep: number): string {
  return tierFor(rep).item
}

/** 档位数 */
export function giftTiers(): number {
  return REP_GIFTS.length
}

/** 是否够享某档（声望 >= 最高档门槛） */
export function isEntitled(rep: number): boolean {
  return clean(rep) >= REP_GIFTS[REP_GIFTS.length - 1].minRep
}

/** 一行可读 */
export function giftLine(rep: number): string {
  const t = tierFor(rep)
  return `${t.item}：${t.text}`
}
