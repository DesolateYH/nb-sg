import { describe, expect, it } from 'vitest'
import { ATTACK_CANCEL_AT, swingPhase } from '../client/render/attackRhythm'

describe('attackRhythm 变异硬化：取消窗口的边界归属', () => {
  it('取消窗口起点本身可取消（progress == ATTACK_CANCEL_AT，闭区间）', () => {
    // 1 - 0.3 精确等于 0.7，progress 正好落在窗口起点上
    const p = swingPhase(0.3, 1)
    expect(p.progress).toBe(ATTACK_CANCEL_AT)
    expect(p.cancelable).toBe(true)
  })
})
