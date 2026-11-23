import { describe, it, expect } from 'vitest'
import { recallLine, recallHint, RECALL_BANDS } from '../shared/world/recallStory'

const ctx = (over: Record<string, unknown> = {}) => ({
  band: 'bamboo', level: 1, weather: 'clear', shichen: '午时', ...over,
})

describe('recallStory — 回城符的叙事文案', () => {
  it('四带各有回城台词', () => {
    for (const band of RECALL_BANDS) expect(recallLine(ctx({ band })).length).toBeGreaterThan(0)
  })

  it('远处回城与近处回城台词不同', () => {
    expect(recallLine(ctx({ band: 'bamboo' }))).not.toBe(recallLine(ctx({ band: 'scree' })))
  })

  it('夜辰与白昼的回城台词不同', () => {
    expect(recallLine(ctx({ shichen: '子时' }))).not.toBe(recallLine(ctx({ shichen: '午时' })))
  })

  it('提示文案按地带给出', () => {
    for (const band of RECALL_BANDS) expect(recallHint(band).length).toBeGreaterThan(0)
    expect(recallHint('nope')).toBe('')
    expect(recallHint('toString')).toBe('')
  })

  it('坏输入安全：未知地带/天气/时辰与 NaN 等级', () => {
    expect(recallLine(ctx({ band: 'nope' })).length).toBeGreaterThan(0)
    expect(recallLine(ctx({ weather: 'nope' })).length).toBeGreaterThan(0)
    expect(recallLine(ctx({ shichen: 'nope' })).length).toBeGreaterThan(0)
    expect(recallLine(ctx({ level: NaN })).length).toBeGreaterThan(0)
  })
})
