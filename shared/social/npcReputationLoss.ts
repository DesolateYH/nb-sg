/**
 * 声望损失 —— 做某些事会掉多少声望，纯数据。
 *
 * ⚠ 行为与扣量 demo 自创。不进协议存档。
 */
export const LOSSES: Record<string, number> = {
  '违约': -10,
  '偷窃': -15,
  '误伤路人': -8,
  '背弃结义': -20,
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(LOSSES, v)

/** 某行为的声望扣量（负数），未知给 0 */
export function lossOf(action: unknown): number {
  return has(action) ? LOSSES[action] : 0
}

/** 是否扣声望的行为 */
export function isLossAction(action: unknown): boolean {
  return has(action)
}

/** 全部行为 id */
export function lossActions(): string[] {
  return Object.keys(LOSSES)
}

/** 扣除后的声望，下限 0；未知行为 / 坏当前值退 0 */
export function repPenalty(action: unknown, current: number): number {
  const clean = Number.isFinite(current) && current >= 0 && Number.isInteger(current) ? current : 0
  if (!has(action)) return clean
  return Math.max(0, clean + LOSSES[action])
}

/** 一行可读，未知给空串 */
export function lossLine(action: unknown): string {
  if (!has(action)) return ''
  return `${action}：${LOSSES[action]} 声望`
}
