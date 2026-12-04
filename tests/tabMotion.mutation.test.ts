import { describe, expect, it } from 'vitest'
import { tabDirection } from '../client/ui/tabMotion'

/** 变异硬化：页签顺序表不是数组时整体返回 0，不能因页签名是字符串就去查表。 */
describe('tabDirection 变异硬化', () => {
  it('顺序表不是数组时返回 0，即便两个页签名都是字符串', () => {
    expect(tabDirection('a', 'b', null as unknown as string[])).toBe(0)
    expect(tabDirection('a', 'b', undefined as unknown as string[])).toBe(0)
  })
})
