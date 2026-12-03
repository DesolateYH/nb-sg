import { describe, expect, it } from 'vitest'
import { visitRouteLine } from '../shared/homestead/visitRouteLine'

describe('homesteadVisitRouteLine 串门路线一行', () => {
  it('没有可串门的家园时给空串', () => {
    expect(visitRouteLine([])).toBe('')
    expect(visitRouteLine(null)).toBe('')
  })

  it('写出户数与路线首位（最兴旺的一户）的繁荣度', () => {
    const route = [
      { id: 'a', prosperity: 12 },
      { id: 'b', prosperity: 3 },
    ]
    expect(visitRouteLine(route)).toBe('可串门 2 户，最兴旺的繁荣度 12')
  })
})
