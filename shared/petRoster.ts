/**
 * 宠物总览：玩家名下所有宠物的一行汇总（数量、出战者、图鉴进度）。
 *
 * 无效条目（非对象、未知 id）不计入总数。同一物种多只只点亮图鉴一次，
 * 图鉴进度复用 petCodexProgress。出战者取列表中第一只 active 的宠物。
 * 文案为 demo 自创呈现。纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板顶部的总览条（尚未接线）。
 */
import { petOf } from './pet'
import type { PetInstance } from './pet'
import { petCodexProgress } from './petCodex'

export interface PetRosterSummary {
  readonly total: number
  readonly active: { readonly id: string; readonly nick: string } | null
  readonly lit: number
  readonly codexTotal: number
  readonly text: string
}

export function petRosterSummary(pets: unknown): PetRosterSummary {
  const valid: PetInstance[] = []
  if (Array.isArray(pets)) {
    for (const p of pets) {
      if (typeof p === 'object' && p !== null && petOf((p as PetInstance).id)) {
        valid.push(p as PetInstance)
      }
    }
  }
  const first = valid.find((p) => p.active === true) ?? null
  const active = first ? { id: first.id, nick: first.nick } : null
  const codex = petCodexProgress(valid.map((p) => p.id))
  const who = active ? `出战：${active.nick}` : '暂无出战'
  return {
    total: valid.length,
    active,
    lit: codex.lit,
    codexTotal: codex.total,
    text: `共 ${valid.length} 只灵兽，${who}，图鉴 ${codex.lit}/${codex.total}`,
  }
}
