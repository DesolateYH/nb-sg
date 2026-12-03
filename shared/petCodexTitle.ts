/**
 * 图鉴称号：按点亮的灵兽数给一个称号，图鉴页头部的一行装饰读数。
 *
 * 门槛与称号名全部是 **demo 自创**——官方资料没有宠物图鉴称号。
 * 最后一档门槛取 PET_IDS.length，图鉴扩充物种时自动跟上。
 * 非有限、负数与非数字按 0；超过总数按最高档。纯函数，不进协议、不进存档。
 * 计划调用方：图鉴页头部称号行（尚未接线）。
 */
import { PET_IDS } from './pet'

export interface PetCodexTitle {
  /** 达到该档所需的点亮数 */
  readonly min: number
  readonly name: string
}

export const PET_CODEX_TITLES: readonly PetCodexTitle[] = Object.freeze([
  Object.freeze({ min: 0, name: '初入灵界' }),
  Object.freeze({ min: 2, name: '灵兽识者' }),
  Object.freeze({ min: 4, name: '驭兽行者' }),
  Object.freeze({ min: PET_IDS.length, name: '万兽归心' }),
])

export function petCodexTitle(lit: unknown): PetCodexTitle {
  const v = typeof lit === 'number' && Number.isFinite(lit) ? Math.floor(lit) : 0
  let cur = PET_CODEX_TITLES[0]
  for (const t of PET_CODEX_TITLES) {
    if (v >= t.min) cur = t
  }
  return cur
}
