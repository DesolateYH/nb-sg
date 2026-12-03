/**
 * 地块门牌（纯派生，建筑悬浮提示与建造确认里的位置说明）。
 *
 * 列用天干字（甲乙丙…），行从 1 数起，例如左上角是「甲1」。
 * 越界、负数、小数、非有限坐标给空串。不进协议、不进存档。
 * ⚠ 门牌的列数与行数上限是 demo 自创；门牌字样只是位置标签。
 */

/** 列数（天干字个数）。⚠ demo 自创 */
export const PLOT_COLS = 10
/** 行数上限。⚠ demo 自创 */
export const PLOT_ROWS = 20

const COL_NAMES = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const

export function plotLabel(gx: number, gy: number): string {
  if (!Number.isSafeInteger(gx) || !Number.isSafeInteger(gy)) return ''
  if (gx < 0 || gx >= PLOT_COLS || gy < 0 || gy >= PLOT_ROWS) return ''
  return `${COL_NAMES[gx]}${gy + 1}`
}
