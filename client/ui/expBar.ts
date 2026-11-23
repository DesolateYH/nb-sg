/**
 * 经验条那两行读数：**纯函数**，不碰 Phaser。
 *
 * 为什么要：Hud 里经验条按比例画，可文字「50 / 100」和百分比各写一遍容易
 * 在某处漏了净化（坏快照里 exp 可能是 NaN、next 可能是 0）。把两者收在一处，
 * 坏读数一律归一：负经验算 0、无上限时百分比 0%，不画 NaN / Infinity。
 *
 * demo：百分比与格式自创（官方不公布经验读数）。
 */
export interface ExpReadout {
  /** 「当前 / 所需」，如 "50 / 100" */
  value: string
  /** 百分比，如 "50%"，夹在 0..100 */
  percent: string
}

const clean = (v: number): number =>
  Number.isFinite(v) && v > 0 ? Math.floor(v) : 0

export function expBarText(exp: number, next: number): ExpReadout {
  const e = clean(exp)
  const n = clean(next) // 0 / NaN / 负数 → 0
  const ratio = n > 0 ? Math.min(1, e / n) : 0
  return {
    value: `${e} / ${n}`,
    percent: `${Math.round(ratio * 100)}%`,
  }
}
