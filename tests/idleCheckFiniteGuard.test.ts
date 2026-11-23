import { describe, it, expect } from 'vitest'
import { idleCheck, MSG_IDLE_MS, IDLE_LATE_MS } from '../client/net/idleWatch'

describe('失活判定的有限性守门', () => {
  it('非有限的间隔当作本轮不作数，不误判失活也不永远装活', () => {
    expect(idleCheck({ sinceLastMsgMs: NaN, lateMs: 0 })).toBe('recount')
    expect(idleCheck({ sinceLastMsgMs: Infinity, lateMs: 0 })).toBe('recount')
    expect(idleCheck({ sinceLastMsgMs: 0, lateMs: NaN })).toBe('recount')
  })

  it('正常间隔与迟到判定逐位不变', () => {
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS + 1, lateMs: 0 })).toBe('inactive')
    expect(idleCheck({ sinceLastMsgMs: 1, lateMs: IDLE_LATE_MS + 1 })).toBe('recount')
    expect(idleCheck({ sinceLastMsgMs: 1, lateMs: 0 })).toBe('alive')
  })
})
