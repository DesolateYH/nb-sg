import { describe, expect, it } from 'vitest'
import { compactCount } from '../client/ui/hudReadCount'

describe('compactCount — 变异硬化（非整数大数不抛错）', () => {
  it('万级的小数读数先向下取整再换算，不把小数直接交给 BigInt 抛错', () => {
    expect(compactCount(12345.6)).toBe('1.2万')
  })

  it('亿级的小数读数同样向下取整', () => {
    expect(compactCount(250000000.9)).toBe('2.5亿')
  })
})
