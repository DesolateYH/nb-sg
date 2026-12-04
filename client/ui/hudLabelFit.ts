/**
 * HUD 上名字的显示宽度截断。**纯函数**，不碰 Phaser / DOM。
 *
 * 为什么要：昵称最长 12 个汉字（shared/constants 的 NICKNAME_MAX），约 24 个
 * 显示单位；原样塞进右对齐的「→ 目标」那行，会撑出面板左边。这里按显示宽度
 * 截断，超出时末尾补「…」，名字仍能认出来。
 *
 * 宽度口径是近似值，不查字体度量：汉字、假名、全角符号与 emoji 算 2，其余算 1。
 * 代码点按 Array.from 切，代理对不会被切成半个字。
 */

/** 全角 / 宽字符所在的码点区间（粗略表，覆盖 CJK、假名、全角标点、emoji） */
const WIDE_RANGES: ReadonlyArray<readonly [number, number]> = [
  [0x1100, 0x115f],
  [0x2e80, 0xa4cf],
  [0xac00, 0xd7a3],
  [0xf900, 0xfaff],
  [0xfe30, 0xfe4f],
  [0xff00, 0xff60],
  [0xffe0, 0xffe6],
  [0x1f300, 0x1faff],
  [0x20000, 0x3fffd],
]

const ELLIPSIS = '…'

/**
 * 锁定目标名的宽度上限（单位数），约 7 个汉字加省略号。
 * ⚠ 数值是 demo 自创，官方 HUD 没有这个限制；面板右对齐，超过就会撞到左边的内容。
 */
export const TARGET_NAME_UNITS = 16

/**
 * 左上角标题行「职业 · 昵称」的宽度上限（单位数），约 210px（14px 字号）。
 * 右侧还要留给等级字。⚠ 数值是 demo 自创。
 */
export const TITLE_UNITS = 30

/**
 * 标题行「职业 · 昵称」。只截昵称：职业名是固定的短词，截掉它就读不出职业。
 * 没超宽时与原来的写法逐字一致；昵称为空仍印「职业 · 」。接线点：Hud 的 title。
 */
export function hudTitleText(className: string, nickname: string): string {
  const prefix = `${typeof className === 'string' ? className : ''} · `
  const budget = Math.max(1, TITLE_UNITS - labelUnits(prefix))
  return prefix + fitLabel(typeof nickname === 'string' ? nickname : '', budget)
}

function unitOf(ch: string): number {
  const cp = ch.codePointAt(0) ?? 0
  for (const [lo, hi] of WIDE_RANGES) {
    if (cp >= lo && cp <= hi) return 2
  }
  return 1
}

/** 一段文字的显示宽度（单位数） */
export function labelUnits(text: string): number {
  let n = 0
  for (const ch of Array.from(text)) n += unitOf(ch)
  return n
}

/**
 * 把名字截到不超过 maxUnits 个显示单位。没超宽原样返回；超宽则截断并补「…」，
 * 省略号本身占 1 个单位。坏输入（非字符串、上限非有限或非正）返回空串。
 */
export function fitLabel(text: string, maxUnits: number): string {
  if (typeof text !== 'string' || !Number.isFinite(maxUnits) || maxUnits <= 0) return ''
  if (labelUnits(text) <= maxUnits) return text
  const budget = maxUnits - 1
  let used = 0
  let out = ''
  for (const ch of Array.from(text)) {
    const w = unitOf(ch)
    if (used + w > budget) break
    used += w
    out += ch
  }
  return out + ELLIPSIS
}
