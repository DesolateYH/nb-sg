import { describe, expect, it } from 'vitest'
import { cdTierOf } from '../shared/cdTier'

describe('招式 CD 档位变异硬化：空值守卫与状态判定', () => {
  it('空/非对象招式原型返回 null，不抛错也不猜档位', () => {
    expect(cdTierOf(null as never)).toBeNull()
    expect(cdTierOf(undefined as never)).toBeNull()
  })

  it('applies 中的空项被忽略，不影响档位判定', () => {
    expect(cdTierOf({ kind: 'targeted', applies: [null] } as never)).toBe(cdTierOf({ kind: 'targeted' } as never))
  })

  it('有益的减速类状态（非有害）不升为控制档，有害的非减速控制也不升档', () => {
    const single = cdTierOf({ kind: 'targeted' } as never)
    // jiying：moveMul 但 harmful=false，应保持单体档
    expect(cdTierOf({ kind: 'targeted', applies: [{ id: 'jiying', mag: 1, dur: 3 }] } as never)).toBe(single)
    // xuanyun：harmful 但 effect=actionBlock，不是移速类，应保持单体档
    expect(cdTierOf({ kind: 'targeted', applies: [{ id: 'xuanyun', mag: 1, dur: 3 }] } as never)).toBe(single)
  })
})
