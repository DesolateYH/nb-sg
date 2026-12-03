import { describe, expect, it } from 'vitest'
import { APPLY_QUEUE_MAX, type Applicant } from '../shared/guildApplyQueue'
import { applyQueueLine } from '../shared/guildApplyQueueLine'

const people = (n: number): Applicant[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `人${i}`, day: 1 }))

describe('guildApplyQueueLine 待审批一行', () => {
  it('没有待审批的申请时给空串', () => {
    expect(applyQueueLine([])).toBe('')
    expect(applyQueueLine(null)).toBe('')
  })

  it('有申请时写出待审批人数', () => {
    expect(applyQueueLine(people(3))).toBe('待审批 3 人')
  })

  it('队列满员时加注「队列已满」', () => {
    expect(applyQueueLine(people(APPLY_QUEUE_MAX))).toBe(`待审批 ${APPLY_QUEUE_MAX} 人（队列已满）`)
  })
})
