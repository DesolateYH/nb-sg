import { describe, expect, it } from 'vitest'
import { WELCOME_TIERS, welcomeLine } from '../shared/homestead/welcome'
import { prosperity } from '../shared/homestead/expansion'
import type { HomesteadLayout } from '../shared/homestead/types'

const empty: HomesteadLayout = { buildings: [], expansions: 0 }
const busy: HomesteadLayout = {
  buildings: Array.from({ length: 12 }, (_, i) => ({ id: 'liangtian' as const, gx: i, gy: 0, level: 1 })),
  expansions: 0,
}

describe('homesteadWelcome 访客迎客语', () => {
  it('繁荣度低的家园迎客语与繁荣度高的不同', () => {
    expect(prosperity(empty)).toBe(0)
    expect(prosperity(busy)).toBeGreaterThan(prosperity(empty))
    expect(welcomeLine(empty)).not.toBe(welcomeLine(busy))
  })

  it('正好踩在门槛上时进入该档（6 与 20 各自的档）', () => {
    const at = (n: number): HomesteadLayout => ({
      buildings: Array.from({ length: n }, (_, i) => ({ id: 'liangtian' as const, gx: i, gy: 0, level: 1 })),
      expansions: 0,
    })
    expect(prosperity(at(6))).toBe(WELCOME_TIERS[1].min)
    expect(welcomeLine(at(6))).toBe(WELCOME_TIERS[1].text)
    expect(prosperity(at(20))).toBe(WELCOME_TIERS[2].min)
    expect(welcomeLine(at(20))).toBe(WELCOME_TIERS[2].text)
    expect(welcomeLine(at(5))).toBe(WELCOME_TIERS[0].text)
  })

  it('按繁荣度从低到高分档，门槛严格递增', () => {
    expect(WELCOME_TIERS[0].min).toBe(0)
    for (let i = 1; i < WELCOME_TIERS.length; i++) {
      expect(WELCOME_TIERS[i].min).toBeGreaterThan(WELCOME_TIERS[i - 1].min)
    }
  })

  it('每档的迎客语都非空，且互不相同', () => {
    const texts = WELCOME_TIERS.map((t) => t.text)
    expect(new Set(texts).size).toBe(WELCOME_TIERS.length)
    for (const t of texts) expect(t.length).toBeGreaterThan(0)
  })

  it('空布局也能给出迎客语，不抛错', () => {
    expect(welcomeLine(null)).toBe(WELCOME_TIERS[0].text)
  })
})
