import { describe, it, expect } from 'vitest'
import { cooldownCopy } from '../client/ui/hudReadCooldown'

describe('cooldownCopy 超大有限秒数给可读上限，不输出科学计数法', () => {
  it('1e21 不输出 1e+21s', () => {
    const s = cooldownCopy(1e21)
    expect(s).not.toMatch(/e\+/i)
    expect(s).toMatch(/^\d+s\+$/)
  })

  it('1e308 同样给出上限文案，不输出 Infinity', () => {
    const s = cooldownCopy(1e308)
    expect(s).not.toMatch(/Infinity|e\+/i)
    expect(s).toMatch(/^\d+s\+$/)
  })

  it('安全整数范围内的既有输出不变（120 秒仍为 120s）', () => {
    expect(cooldownCopy(120)).toBe('120s')
    expect(cooldownCopy(Number.MAX_SAFE_INTEGER)).toBe(`${Number.MAX_SAFE_INTEGER}s`)
  })
})
