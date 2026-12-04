/**
 * 出战阵容的五行覆盖：阵容里的属性分别克住哪些属性（covers），哪些属性仍无人能克（gaps）。
 *
 * 只统计五行链上的五个属性（水、木、金、火、土），冰不在链上，不计入任何一边。
 * 克制关系由 shared/petElementMatchup 反推，不另写一份表。
 * 入参是宠物列表，只读每项的 id；非数组、非对象、未知 id 一律忽略。
 * 计划调用方：出战选择面板的阵容提示（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petOf } from './pet'
import type { PetElement } from './pet'
import { petElementBeats } from './petElementMatchup'

const CHAIN: readonly PetElement[] = ['shui', 'mu', 'jin', 'huo', 'tu']

export interface PetRosterCoverage {
  /** 阵容能克住的属性，按五行链顺序 */
  readonly covers: PetElement[]
  /** 阵容无人能克的属性，按五行链顺序 */
  readonly gaps: PetElement[]
}

export function petRosterCoverage(pets: unknown): PetRosterCoverage {
  const hit = new Set<PetElement>()
  if (Array.isArray(pets)) {
    for (const p of pets) {
      if (typeof p !== 'object' || p === null) continue
      const sp = petOf((p as { id?: unknown }).id)
      if (!sp) continue
      const beats = petElementBeats(sp.element)
      if (beats) hit.add(beats)
    }
  }
  return {
    covers: CHAIN.filter((el) => hit.has(el)),
    gaps: CHAIN.filter((el) => !hit.has(el)),
  }
}
