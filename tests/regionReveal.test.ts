import { describe, it, expect } from 'vitest'
import { revealLine, allReveals, revealBanner } from '../shared/world/regionReveal'
import { REGIONS } from '../shared/world/regions'

describe('regionReveal — 发现新带时的揭幕文案', () => {
  it('四带各有首次揭幕与故地重游两句', () => {
    for (const r of REGIONS) {
      expect(revealLine(r.id, false).length).toBeGreaterThan(0)
      expect(revealLine(r.id, true).length).toBeGreaterThan(0)
      expect(revealLine(r.id, false)).not.toBe(revealLine(r.id, true))
    }
  })

  it('allReveals 返回四行', () => {
    expect(allReveals().length).toBe(4)
    expect(new Set(allReveals().map((r) => r.first)).size).toBe(4)
  })

  it('banner 拼出地带名与文案', () => {
    const b = revealBanner('bamboo', false)
    expect(b).toContain('幽篁里')
    expect(b.length).toBeGreaterThan(0)
  })

  it('未知 id / 原型键返回空串', () => {
    expect(revealLine('nope', false)).toBe('')
    expect(revealLine('toString', false)).toBe('')
    expect(revealBanner('nope', false)).toBe('')
  })
})
