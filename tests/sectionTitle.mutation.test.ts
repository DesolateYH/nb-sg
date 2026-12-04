import { describe, expect, it } from 'vitest'
import { sectionTitle } from '../client/ui/sectionTitle'

/** 变异硬化：抓住 `total < count` 的等号边界与 total 非有限（Infinity）的守门。 */
describe('sectionTitle 变异硬化', () => {
  it('已有数恰好等于总数时写满格 N/N，不能误判为超出', () => {
    expect(sectionTitle('装备', 3, 3)).toBe('装备 · 3/3')
    expect(sectionTitle('装备', 0, 0)).toBe('装备 · 0/0')
  })

  it('总数为 Infinity 时只留名字，不写出 1/Infinity', () => {
    expect(sectionTitle('装备', 1, Infinity)).toBe('装备')
    expect(sectionTitle('装备', 0, -Infinity)).toBe('装备')
  })
})
