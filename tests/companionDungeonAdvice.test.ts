import { describe, it, expect } from 'vitest'
import { dungeonAdvice } from '../shared/companion/dungeonAdvice'
import { DUNGEON_DEFS } from '../shared/dungeon'

describe('dungeonAdvice', () => {
  it('filters by entry level', () => {
    expect(dungeonAdvice(1)).toContain('zhulin_miyuan')
    expect(dungeonAdvice(0)).toEqual([])
    expect(dungeonAdvice(1).every((id) => DUNGEON_DEFS[id].entryLevel <= 1)).toBe(true)
  })
})
