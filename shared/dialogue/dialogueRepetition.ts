/**
 * 重复台词抑制 —— 同一句说多了会腻，挑没说过的那句，纯数据。
 *
 * ⚠ 上限与提示文案 demo 自创。不进协议存档，两端现算同值。
 */
export const REPETITION_LIMIT = 3

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 重复腻烦度 0..1 */
export function repeatPenalty(times: number): number {
  return Math.min(1, clean(times) / REPETITION_LIMIT)
}

/** 是否已腻 */
export function isTired(times: number): boolean {
  return repeatPenalty(times) >= 1
}

/** 从台词里挑第一句没用过的；都用完或坏输入给空串 */
export function pickFresh(lines: readonly unknown[], used: readonly unknown[]): string {
  if (!Array.isArray(lines)) return ''
  const usedSet = new Set<string>(Array.isArray(used) ? used.filter((u): u is string => typeof u === 'string') : [])
  for (const line of lines) {
    if (typeof line !== 'string') continue
    if (!usedSet.has(line)) return line
  }
  return ''
}

/** 一行可读的腻烦提示 */
export function repetitionLine(times: number): string {
  return isTired(times) ? '这句话你说过好几遍了。' : '（换个说法接着讲）'
}
