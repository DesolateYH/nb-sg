import { describe, expect, it } from 'vitest'
import { affectionDecay } from '../shared/petAffection'

describe('petAffection 变异硬化：闲置衰减按整天计', () => {
  it('小数闲置天数向下取整后再扣减（3.5 天与 3 天扣得一样多）', () => {
    expect(affectionDecay(100, 3.5)).toBe(affectionDecay(100, 3))
    expect(affectionDecay(100, 3.5)).not.toBe(affectionDecay(100, 4))
  })
})
