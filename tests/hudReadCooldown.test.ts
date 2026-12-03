import { describe, it, expect } from 'vitest'
import { cooldownCopy } from '../client/ui/hudReadCooldown'

describe('cooldownCopy（冷却 / 读条剩余秒数统一文案）', () => {
  it('剩余为零、负数或非有限值返回空串', () => {
    expect(cooldownCopy(0)).toBe('')
    expect(cooldownCopy(-1)).toBe('')
    expect(cooldownCopy(NaN)).toBe('')
    expect(cooldownCopy(Infinity)).toBe('')
  })

  it('十秒以内写一位小数，向上取整到十分之一', () => {
    expect(cooldownCopy(0.01)).toBe('0.1s')
    expect(cooldownCopy(0.05)).toBe('0.1s')
    expect(cooldownCopy(0.7)).toBe('0.7s')
    expect(cooldownCopy(1.2)).toBe('1.2s')
    expect(cooldownCopy(1.21)).toBe('1.3s')
  })

  it('十秒及以上写整数秒，向上取整，不把剩余时间说短', () => {
    expect(cooldownCopy(9.95)).toBe('10s')
    expect(cooldownCopy(10)).toBe('10s')
    expect(cooldownCopy(12.3)).toBe('13s')
    expect(cooldownCopy(30)).toBe('30s')
  })
})
