import { describe, it, expect } from 'vitest'
import { nextUnlock, nextUnlockText } from '../shared/companion/nextUnlock'
import { CLASSES } from '../shared/classes'

describe('nextUnlock', () => {
  it('finds first not-yet-learned move', () => {
    const u = nextUnlock('jianshi', 1)
    expect(u).not.toBeNull()
    expect(u!.level).toBeGreaterThan(1)
    expect(u!.remain).toBe(u!.level - 1)
    expect(u!.name).toBe(CLASSES.jianshi.moves[u!.slot].name)
  })
  it('null for bad class / level / fully learned', () => {
    expect(nextUnlock('constructor', 1)).toBeNull()
    expect(nextUnlock('jianshi', NaN)).toBeNull()
    expect(nextUnlock('jianshi', 5000)).toBeNull()
  })
  it('text', () => {
    expect(nextUnlockText('jianshi', 1)).toContain('解锁')
    expect(nextUnlockText('jianshi', 5000)).toContain('学全')
  })
})
