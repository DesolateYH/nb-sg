import { describe, expect, it } from 'vitest'
import { spreadStatusFrom } from '../shared/poisonSpread'
import type { StatusInstance } from '../shared/status'

describe('poisonSpread 变异硬化：扩散后强度为 0 时不生成扩散', () => {
  it('来源强度 1 按一半扩散，向下取整为 0，于是不产生扩散', () => {
    const source = { id: 'poison', remain: 5, mag: 1 } as unknown as StatusInstance
    expect(spreadStatusFrom(source, 'poison' as never, 0.5)).toBeNull()
  })
})
