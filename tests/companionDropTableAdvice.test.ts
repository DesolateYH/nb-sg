import { describe, it, expect } from 'vitest'
import { dropTableAdvice } from '../shared/companion/dropTableAdvice'
import { MOBS } from '../shared/mobs'

describe('dropTableAdvice', () => {
  it('lists drops with value', () => {
    const rows = dropTableAdvice('zhuyeqing')
    expect(rows.length).toBe(MOBS.zhuyeqing.drops.length)
    expect(rows.every((r) => Number.isFinite(r.value))).toBe(true)
  })
  it('unknown mob gives empty', () => {
    expect(dropTableAdvice('constructor')).toEqual([])
  })
})
