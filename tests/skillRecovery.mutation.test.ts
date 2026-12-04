import { describe, expect, it } from 'vitest'
import { RECOVERY_CANCEL_RATIO, skillRecovery } from '../client/render/skillRecovery'

describe('skillRecovery 变异硬化：前后摇与取消窗口的边界', () => {
  it('前摇恰好读完的那一刻进入后摇，不再算前摇', () => {
    // 总 CD 4、前摇 1：剩余 3 时 ratio = 0.75 = 1 - 1/4，正好是前摇的结束点
    expect(skillRecovery(3, 4, 1).phase).toBe('recovery')
  })

  it('后摇剩余占比恰好等于取消阈值时可以取消（闭区间）', () => {
    // 18/100 与 RECOVERY_CANCEL_RATIO 的浮点值精确相等
    expect(skillRecovery(18, 100, 0).ratio).toBe(RECOVERY_CANCEL_RATIO)
    expect(skillRecovery(18, 100, 0).cancelable).toBe(true)
  })
})
