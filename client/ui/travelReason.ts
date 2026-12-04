/**
 * 驿站页「发车」按钮为什么现在点不了：**纯函数**，不进协议。空串 = 可以点。文案 demo 自创。
 *
 * 判据与 Menu.ts 的 stationRows 一致：要站在碑前、目的地不是脚下这座、踏勘过、五铢够。
 * 原来这颗按钮只有 disabled、没有 title，玩家站在别处点不动时只能猜原因。
 */
export interface TravelGate {
  atStation: boolean
  here: boolean
  known: boolean
  afford: boolean
  fee: number
}

export function travelBlockReason(g: TravelGate): string {
  if (!g.atStation) return '要站在驿站碑前才能发车'
  if (g.here) return '你就在这儿'
  if (!g.known) return '还没到过这座驿站，先走到碑跟前踏勘'
  if (!g.afford) return `五铢不够（车费 ${g.fee}）`
  return ''
}
