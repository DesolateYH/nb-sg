import { describe, it, expect } from 'vitest'
import { statusPriority, statusPriorityText } from '../shared/companion/statusPriority'
import { STATUSES } from '../shared/status'

describe('statusPriority', () => {
  it('drops unknown ids and dedupes', () => {
    const ids = Object.keys(STATUSES).slice(0, 3)
    const rows = statusPriority([...ids, ...ids, 'constructor', '__proto__', null])
    expect(rows).toHaveLength(3)
    expect(rows.every((id) => Object.prototype.hasOwnProperty.call(STATUSES, id))).toBe(true)
  })
  it('bad input gives empty', () => { expect(statusPriority(null)).toEqual([]) })
  it('text', () => { expect(statusPriorityText([])).toContain('状态') })
})
