/**
 * 繁荣度小条（纯派生，家园卡片上的五格读数）。
 *
 * 按繁荣度占满值（PROSPERITY_FULL）的比例填格，五格里实心的为「■」、空心的为「□」。
 * 超过满值只显示满格，负数按零算，非有限值给空串。不进协议、不进存档。
 * ⚠ 满值 20 是 demo 自创（与迎客语最高档门槛一致）。
 */

/** 繁荣度达到此值即五格全满。⚠ demo 自创 */
export const PROSPERITY_FULL = 20

const CELLS = 5

export function prosperityBar(prosperity: number): string {
  if (!Number.isFinite(prosperity)) return ''
  const ratio = Math.min(1, Math.max(0, prosperity / PROSPERITY_FULL))
  const filled = Math.round(ratio * CELLS)
  return '■'.repeat(filled) + '□'.repeat(CELLS - filled)
}
