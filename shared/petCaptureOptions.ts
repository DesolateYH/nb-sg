/**
 * 捕捉前的诱饵对比：三种诱饵各自的成功率，让玩家决定带不带诱饵。
 *
 * 成功率全部由 captureChanceOf 现算（同一公式、同一夹值），这里只排列与配文案。
 * 诱饵的显示名为 **demo 自创**——官方没有任何诱饵资料。
 * 未知灵兽 id 返回空数组。纯函数，不进协议、不进存档。
 * 计划调用方：捕捉确认框的诱饵选择行（尚未接线）。
 */
import { captureChanceOf, isPetId } from './pet'
import type { PetBait } from './pet'

/** 诱饵展示顺序，由差到好。demo 自创 */
export const PET_BAIT_ORDER: readonly PetBait[] = Object.freeze(['none', 'basic', 'fine'])

const BAIT_NAME: Readonly<Record<PetBait, string>> = Object.freeze({
  none: '空手',
  basic: '普通诱饵',
  fine: '精制诱饵',
})

export interface PetCaptureOption {
  readonly bait: PetBait
  readonly name: string
  /** 整数百分比，与 captureChanceOf 一致 */
  readonly chance: number
  readonly text: string
}

export function petCaptureOptions(id: unknown, seekerLevel: number, wildLevel: number): PetCaptureOption[] {
  if (!isPetId(id)) return []
  return PET_BAIT_ORDER.map((bait) => {
    const chance = captureChanceOf(id, seekerLevel, wildLevel, bait)
    const name = BAIT_NAME[bait]
    return { bait, name, chance, text: `${name}：成功率 ${chance}%` }
  })
}
