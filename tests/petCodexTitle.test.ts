import { describe, it, expect } from 'vitest'
import { petCodexTitle, PET_CODEX_TITLES } from '../shared/petCodexTitle'
import { PET_IDS } from '../shared/pet'

describe('petCodexTitle 图鉴称号', () => {
  it('称号表按门槛升序，首项门槛为 0', () => {
    expect(PET_CODEX_TITLES[0].min).toBe(0)
    for (let i = 1; i < PET_CODEX_TITLES.length; i++) {
      expect(PET_CODEX_TITLES[i].min).toBeGreaterThan(PET_CODEX_TITLES[i - 1].min)
    }
  })

  it('一只都没有时是最低档称号', () => {
    expect(petCodexTitle(0).name).toBe(PET_CODEX_TITLES[0].name)
  })

  it('门槛本身属于该档，门槛前一个仍在上一档', () => {
    for (let i = 1; i < PET_CODEX_TITLES.length; i++) {
      const at = PET_CODEX_TITLES[i].min
      expect(petCodexTitle(at).name).toBe(PET_CODEX_TITLES[i].name)
      expect(petCodexTitle(at - 1).name).toBe(PET_CODEX_TITLES[i - 1].name)
    }
  })

  it('收齐全部灵兽时是最高档', () => {
    expect(petCodexTitle(PET_IDS.length).name).toBe(PET_CODEX_TITLES[PET_CODEX_TITLES.length - 1].name)
  })

  it('非有限、负数与非数字输入按 0 处理', () => {
    const low = petCodexTitle(0).name
    expect(petCodexTitle(Number.NaN).name).toBe(low)
    expect(petCodexTitle(-3).name).toBe(low)
    expect(petCodexTitle('6').name).toBe(low)
  })

  it('超过总数的输入按最高档处理', () => {
    expect(petCodexTitle(999).name).toBe(PET_CODEX_TITLES[PET_CODEX_TITLES.length - 1].name)
  })
})
