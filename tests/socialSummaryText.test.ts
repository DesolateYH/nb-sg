import { describe, it, expect } from 'vitest'
import * as ss from '../shared/socialSummary'

describe('socialSummary.summaryText', () => {
  it('combines title and reputation into one line', () => {
    // 1 级 0 杀 → 初入江湖 + 无名小卒
    const t = ss.summaryText(1, 0)
    expect(t).toContain('初入江湖')
    expect(t).toContain('无名小卒')
    // 25 级 200 杀 → 名震巴郡 + 更高声望档
    const t2 = ss.summaryText(25, 200)
    expect(t2).toContain('名震巴郡')
  })

  it('clamps bad inputs', () => {
    expect(ss.summaryText(NaN, NaN)).toContain('初入江湖')
  })
})
