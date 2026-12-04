import { describe, expect, it } from 'vitest'
import { petAffectionNotice } from '../shared/petAffectionNotice'

describe('petAffectionNotice 变异硬化：闲置天数文案向下取整', () => {
  it('小数闲置天数在文案里向下取整（30.5 天写成 30 天）', () => {
    const n = petAffectionNotice(100, 30.5)
    expect(n.lost).toBeGreaterThan(0)
    expect(n.text).toContain('已闲置 30 天')
    expect(n.text).not.toContain('已闲置 31 天')
  })
})
