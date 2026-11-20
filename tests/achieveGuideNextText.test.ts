import { describe, it, expect } from 'vitest'
import * as ag from '../shared/achieveGuide'
import { emptyStats } from '../shared/stats'

describe('achieveGuide.achieveNextText', () => {
  it('renders a one-line "next achievement" hint with remaining count', () => {
    // 空战绩 → 下一条是某个成就，文案含成就名与「还差」
    const text = ag.achieveNextText({ level: 1, stats: emptyStats(), visited: [] })
    expect(text).toContain('成就')
    expect(text).toMatch(/还差 \d+/)
  })

  it('returns empty string when everything is achieved or input is bad', () => {
    expect(ag.achieveNextText(null as never)).toBe('')
    expect(ag.achieveNextText({} as never)).toBe('')
  })
})
