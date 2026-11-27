import { describe, it, expect } from 'vitest'
import { targetPriority } from '../shared/companion/targetPriority'

describe('targetPriority', () => {
  it('nearer high-exp mob ranks first', () => {
    const mobs = [
      { id: 'far', x: 9000, y: 4800, level: 5, exp: 100 },
      { id: 'near', x: 4810, y: 4800, level: 5, exp: 100 },
    ]
    expect(targetPriority(mobs, 4800, 4800)[0].id).toBe('near')
  })
  it('bad input gives empty', () => {
    expect(targetPriority(null, 0, 0)).toEqual([])
    expect(targetPriority([{ id: 'a', x: NaN, y: 0, level: 1, exp: 1 }], 0, 0)).toEqual([])
  })
  it('huge finite exp does not leak Infinity into rounded score', () => {
    expect(targetPriority([{ id: 'x', x: 0, y: 0, level: 1, exp: 1e308 }], 0, 0)).toEqual([])
    const rows = targetPriority([
      { id: 'ok', x: 0, y: 0, level: 1, exp: 100 },
      { id: 'huge', x: 0, y: 0, level: 1, exp: 1e308 },
    ], 0, 0)
    expect(rows.length).toBe(1)
    expect(rows[0].id).toBe('ok')
    expect(Number.isFinite(rows[0].score)).toBe(true)
  })
})
