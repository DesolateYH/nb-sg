import { describe, expect, it } from 'vitest'
import { formatCooldown } from '../client/ui/hudCooldown'

describe('formatCooldown — 变异硬化（冷却归零与十秒边界）', () => {
  it('剩余恰为 0 时不印读数（就绪时整段留空，不印 0.1）', () => {
    expect(formatCooldown(0, 0.5)).toBe('')
  })

  it('恰好 10 秒按整数读（10），与「10 秒及以上取整」的口径一致', () => {
    expect(formatCooldown(10, 0.5)).toBe('10')
  })
})
