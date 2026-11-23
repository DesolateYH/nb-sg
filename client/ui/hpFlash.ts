/**
 * 受击闪屏颜色：纯函数，按剩余血量给一个用于边缘闪屏的色号。
 *
 * 为什么要：挨打时屏幕边缘一闪是最便宜的「我受伤了」反馈，可闪屏若是个
 * 固定红色，满血蹭一下和残血挨一下看起来没区别。按血量比例调色 —— 血越少
 * 越红 —— 让余光也能读出「快不行了」。满血 / 坏读数不闪（null）。
 *
 * 色号与阈值都是 demo 自创。
 */
export function hpFlashColor(hp: number, maxHp: number): number | null {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0) return null
  const ratio = hp / maxHp
  if (!Number.isFinite(ratio) || ratio >= 1 || hp <= 0) return null
  const r = Math.max(0, Math.min(1, ratio))
  // 绿分量随血量升高而升高：血越少越偏红（红分量恒定 220、蓝分量恒定 60）
  const g = Math.round(60 + 160 * r)
  return (220 << 16) | (g << 8) | 60
}
