import { describe, it, expect } from 'vitest'
import { auditLandmarks } from '../shared/world/landmarks'
import { LANDMARKS } from '../shared/world/landmarks'
import { ringAt } from '../shared/map'
import { MAP_W, MAP_H } from '../shared/constants'

describe('auditLandmarks 地标几何审计', () => {
  const a = auditLandmarks()

  it('所有地标合法：ok 为真，problems 为空', () => {
    expect(a.ok).toBe(true)
    expect(a.problems).toEqual([])
    expect(a.checked).toBe(LANDMARKS.length)
  })

  it('审计口径：在图内、ringAt 与自称带一致', () => {
    for (const l of LANDMARKS) {
      const p = a.positions[l.id]
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(MAP_W)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(MAP_H)
      expect(ringAt(p.x, p.y)).toBe(l.band)
    }
  })

  it('确定性', () => {
    expect(auditLandmarks()).toEqual(a)
  })
})
