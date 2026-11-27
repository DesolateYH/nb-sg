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
})
