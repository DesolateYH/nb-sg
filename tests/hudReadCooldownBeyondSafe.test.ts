import { describe, it, expect } from 'vitest'
import { cooldownCopy } from '../client/ui/hudReadCooldown'

describe('cooldownCopy 超过安全整数但未到 1e21 的秒数也给上限文案', () => {
  it('2**60 秒（仍是精确整数）给「上限+」，而不是逐位输出', () => {
    expect(cooldownCopy(2 ** 60)).toBe(`${Number.MAX_SAFE_INTEGER}s+`)
  })
})
