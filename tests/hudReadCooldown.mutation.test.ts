import { describe, expect, it } from 'vitest'
import { cooldownCopy } from '../client/ui/hudReadCooldown'

describe('cooldownCopy — 变异硬化（浮点尾数不多进一格）', () => {
  it('0.7000000000000001 秒（累加得来）按 0.7s 读，不因 ×10 后的尾数进位成 0.8s', () => {
    expect(cooldownCopy(0.7000000000000001)).toBe('0.7s')
  })

  it('十秒多一点点的浮点尾数仍读成 10s，不进位成 11s', () => {
    expect(cooldownCopy(10.000000000000002)).toBe('10s')
  })
})
