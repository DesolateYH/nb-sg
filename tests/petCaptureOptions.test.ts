import { describe, it, expect } from 'vitest'
import { petCaptureOptions, PET_BAIT_ORDER } from '../shared/petCaptureOptions'
import { captureChanceOf, PET_IDS, PET_SPECIES } from '../shared/pet'

describe('petCaptureOptions 捕捉前的诱饵对比', () => {
  it('未知 id 返回空数组', () => {
    expect(petCaptureOptions('nope', 10, 10)).toEqual([])
    expect(petCaptureOptions('toString', 10, 10)).toEqual([])
  })

  it('三种诱饵按固定顺序列出：空手、普通、精制', () => {
    const rows = petCaptureOptions('kun', 10, 10)
    expect(rows.map((r) => r.bait)).toEqual(['none', 'basic', 'fine'])
    expect(PET_BAIT_ORDER).toEqual(['none', 'basic', 'fine'])
  })

  it('每行的成功率与 captureChanceOf 完全一致', () => {
    for (const id of PET_IDS) {
      for (const row of petCaptureOptions(id, 12, 9)) {
        expect(row.chance).toBe(captureChanceOf(id, 12, 9, row.bait))
      }
    }
  })

  it('诱饵越好成功率不降低', () => {
    for (const id of PET_IDS) {
      const [none, basic, fine] = petCaptureOptions(id, 10, 10).map((r) => r.chance)
      expect(basic).toBeGreaterThanOrEqual(none)
      expect(fine).toBeGreaterThanOrEqual(basic)
    }
  })

  it('同等级下稀有度高的灵兽成功率更低', () => {
    const ids = [...PET_IDS].sort((a, b) => PET_SPECIES[a].rarity - PET_SPECIES[b].rarity)
    const common = petCaptureOptions(ids[0], 10, 10)[0].chance
    const rare = petCaptureOptions(ids[ids.length - 1], 10, 10)[0].chance
    expect(rare).toBeLessThanOrEqual(common)
  })

  it('每行的文案写出诱饵名与成功率', () => {
    for (const row of petCaptureOptions('kun', 10, 10)) {
      expect(row.text).toContain(row.name)
      expect(row.text).toContain(`${row.chance}%`)
    }
  })
})
