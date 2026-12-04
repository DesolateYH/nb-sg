import { describe, it, expect } from 'vitest'
import { compactCount } from '../client/ui/hudReadCount'

describe('compactCount 超过 1e21 的整数部分逐位精确', () => {
  it('1e21 精确读作 10000000000000亿（不截断、不溢出）', () => {
    expect(compactCount(1e21)).toBe('10000000000000亿')
  })

  it('2**60 精确读作 11529215046亿（整数部分逐位保留）', () => {
    expect(compactCount(2 ** 60)).toBe('11529215046亿')
  })
})
