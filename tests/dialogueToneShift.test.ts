import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  TONE_STATES, toneOf, toneText, toneColor, isHarsh, toneScore,
} from '../shared/dialogue/dialogueToneShift'

const ctx = (favor: number, busy: number) => ({ favor, busy })

describe('语气切换', () => {
  it('语气档含冷硬到温和', () => {
    expect(TONE_STATES.length).toBeGreaterThanOrEqual(3)
    for (const t of TONE_STATES) expect(t.label.length).toBeGreaterThan(0)
  })

  it('toneOf 由好感与忙碌共同决定', () => {
    for (const p of NPC_PROFILES) {
      expect(toneOf(p.id, ctx(100, 0))).not.toBe(toneOf(p.id, ctx(-100, 2)))
    }
  })

  it('未知 NPC / 坏数值退到中性', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(toneOf(bad, ctx(100, 0))).toBe('')
      expect(toneText(bad, ctx(100, 0))).toBe('')
      expect(toneColor(bad, ctx(100, 0))).toBe(0)
      expect(isHarsh(bad, ctx(100, 0))).toBe(false)
      expect(toneScore(bad, ctx(100, 0))).toBe(0)
    }
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(toneOf('huolang', ctx(bad, bad))).toBe(toneOf('huolang', ctx(0, 0)))
    }
  })

  it('toneScore 是整数且与档一致', () => {
    for (const p of NPC_PROFILES) {
      const id = toneOf(p.id, ctx(100, 0))
      expect(toneScore(p.id, ctx(100, 0))).toBe(TONE_STATES.find((t) => t.id === id)!.score)
    }
  })

  it('isHarsh 只认负面语气', () => {
    expect(isHarsh('huolang', ctx(-100, 2))).toBe(true)
    expect(isHarsh('huolang', ctx(100, 0))).toBe(false)
  })

  it('toneText / toneColor 有定义', () => {
    for (const p of NPC_PROFILES) {
      expect(toneText(p.id, ctx(0, 0)).length).toBeGreaterThan(0)
      expect(Number.isInteger(toneColor(p.id, ctx(0, 0)))).toBe(true)
    }
  })
})
