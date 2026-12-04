import { describe, expect, it } from 'vitest'
import { advanceView, loadView } from '../client/ui/loadProgress'

// 变异硬化：已完成的视图不能被一个未完成的阶段回退（即使百分比看起来更高）。
describe('loadProgress 变异硬化', () => {
  it('已完成的视图遇到未完成的阶段时保持原视图，不被回退', () => {
    const done = { ...loadView('worldReady'), percent: 50 }
    expect(done.done).toBe(true)
    expect(advanceView(done, 'connecting')).toBe(done)
  })
})
