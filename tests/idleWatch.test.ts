import { describe, it, expect } from 'vitest'
import { idleCheck, type IdleCheck, IDLE_LATE_MS, MSG_IDLE_MS } from '../client/net/idleWatch'

/**
 * 失活判定的三条分支：
 *   - lateMs > IDLE_LATE_MS → 'recount'（自己停过，本轮不作数，重新计时）
 *   - sinceLastMsgMs > MSG_IDLE_MS → 'inactive'（链路真断了）
 *   - 否则 → 'alive'
 *
 * lateMs 的判断优先于 sinceLastMsgMs：页面被冻结时两条同时成立，必须先按
 * recount 处理，否则每次从后台切回来都会被误判为断线。
 */

describe('idleCheck 失活判定', () => {
  it('收到消息不久，链路活着 —— alive', () => {
    expect(idleCheck({ sinceLastMsgMs: 100, lateMs: 0 })).toBe('alive')
    expect(idleCheck({ sinceLastMsgMs: 0, lateMs: 0 })).toBe('alive')
  })

  it('超过 MSG_IDLE_MS 仍无消息，且自己没迟到 —— inactive', () => {
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS + 1, lateMs: 0 })).toBe('inactive')
    expect(idleCheck({ sinceLastMsgMs: 9000, lateMs: 100 })).toBe('inactive')
  })

  it('自己迟到超过 IDLE_LATE_MS，即使也很久没消息，也先 recount —— 顺序不能反过来', () => {
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS + 1000, lateMs: IDLE_LATE_MS + 1 }))
      .toBe('recount')
    expect(idleCheck({ sinceLastMsgMs: 0, lateMs: IDLE_LATE_MS + 1 })).toBe('recount')
  })

  it('lateMs 恰好等于 IDLE_LATE_MS 不算 recount —— “超过”不是“等于”', () => {
    expect(idleCheck({ sinceLastMsgMs: 100, lateMs: IDLE_LATE_MS })).toBe('alive')
  })

  it('sinceLastMsgMs 恰好等于 MSG_IDLE_MS 不算 inactive —— “超过”不是“等于”', () => {
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS, lateMs: 0 })).toBe('alive')
  })

  it('two branch 决策边界：lateMs 优先于 sinceLastMsgMs', () => {
    // 同时触发两条，lateMs 赢
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS + 1, lateMs: IDLE_LATE_MS + 1 }))
      .toBe('recount')
  })

  it('非有限输入不崩溃，降级为 alive（由调用方层面保证传入有限值，这里只保底不抛）', () => {
    expect(idleCheck({ sinceLastMsgMs: NaN, lateMs: 0 })).toBe('alive')
    expect(idleCheck({ sinceLastMsgMs: 100, lateMs: NaN })).toBe('alive')
    expect(idleCheck({ sinceLastMsgMs: Infinity, lateMs: 0 })).toBe('inactive')
    expect(idleCheck({ sinceLastMsgMs: 0, lateMs: Infinity })).toBe('recount')
  })
})
