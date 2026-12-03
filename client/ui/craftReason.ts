/**
 * 打造按钮「为什么现在点不了」的禁用原因：**纯函数**，不进协议。
 * 空串 = 可以打造。文案均 demo 自创；判据与 Menu.ts 的打造行一致：
 * 站在铁匠炉前 && 等级够 && 工钱够 && 材料够。
 *
 * 判断顺序固定为：站位 → 等级 → 工钱 → 材料。站位排第一，因为它是玩家
 * 走过去就能改的；材料不够要列出缺哪几样，名字由调用方查好传进来。
 */
export interface CraftGate {
  /** 是否站在铁匠炉前 */
  nearSmith: boolean
  /** 玩家等级 / 配方要求的等级 */
  level: number
  needLevel: number
  /** 玩家现有五铢 / 配方工钱 */
  wuzhu: number
  needWuzhu: number
  /** 缺的材料名，已按配方顺序排好；空数组 = 材料齐 */
  lack: string[]
}

export function craftBlockReason(g: CraftGate): string {
  const nums = [g.level, g.needLevel, g.wuzhu, g.needWuzhu]
  if (!nums.every(Number.isFinite)) return '打造读数不对，先别做'
  if (!g.nearSmith) return '要站在铁匠炉前才能打造'
  if (g.level < g.needLevel) return `需要 ${g.needLevel} 级（你 ${g.level} 级）`
  if (g.wuzhu < g.needWuzhu) return `工钱不够（要 ${g.needWuzhu}，你有 ${g.wuzhu}）`
  if (g.lack.length > 0) return `材料不够：缺 ${g.lack.join('、')}`
  return ''
}
