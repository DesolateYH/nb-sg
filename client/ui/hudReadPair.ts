/**
 * 「当前 / 上限」读数，两侧都按 compactCount 缩写。**纯函数**，不碰 DOM / Phaser。
 *
 * 写法与血条旁的「45 / 90」一致（hudLayout.ts 的 hpPercentText 同源理由：
 * 玩家要一眼读出量级）。demo 自创：官方没有这套读数格式。
 *
 * 接线点（将来）：五铢、经验、背包容量等「已有 / 上限」的 HUD 读数改调它；
 * 本轮未接线，现有 Hud 画法不变。
 */

import { compactCount } from './hudReadCount'

/** 任一侧是坏读数（非有限或负数）整条返回空串。 */
export function hudReadPair(cur: number, max: number): string {
  const c = compactCount(cur)
  const m = compactCount(max)
  if (c === '' || m === '') return ''
  return `${c} / ${m}`
}
