import { describe, it, expect } from 'vitest'
import { caravanTaleAt, caravanTaleText, TALES, TALE_PERIOD } from '../shared/world/caravanTale'
import { REGIONS } from '../shared/world/regions'

describe('caravanTale — 按 tick 的游商故事', () => {
  it('四带各有故事，字段齐备', () => {
    expect(REGIONS.length).toBe(4)
    for (const r of REGIONS) {
      const t = caravanTaleAt(0, r.id)
      expect(t).not.toBeNull()
      expect(t!.text.length).toBeGreaterThan(0)
      expect(t!.band).toBe(r.id)
    }
  })

  it('同带故事按 tick 轮换，同 tick 同结果', () => {
    const a = caravanTaleAt(0, 'bamboo')
    const b = caravanTaleAt(TALE_PERIOD, 'bamboo')
    expect(a!.id).not.toBe(b!.id)
    expect(caravanTaleAt(0, 'bamboo')).toEqual(a)
  })

  it('文本助手给出文案，未知地带返回空串', () => {
    expect(caravanTaleText(0, 'bamboo').length).toBeGreaterThan(0)
    expect(caravanTaleText(0, 'nope')).toBe('')
    expect(caravanTaleText(0, 'toString')).toBe('')
  })

  it('坏 tick 安全处理', () => {
    expect(caravanTaleAt(NaN, 'bamboo')).toBeNull()
    expect(caravanTaleAt(-1, 'bamboo')).toBeNull()
    expect(caravanTaleAt(1.9, 'bamboo')).toBeNull()
    expect(TALES.length).toBeGreaterThan(0)
  })
})
