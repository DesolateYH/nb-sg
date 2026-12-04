import { describe, expect, it } from 'vitest'
import { npcPriceHint } from '../shared/npcPriceHint'
import { BUYBACK } from '../shared/npc'

describe('npcPriceHint 变异硬化：市价 0 是合法市价', () => {
  it('市价为 0 时仍按收购价给出「卖给货郎」提示，不当作非法市价', () => {
    const item = Object.keys(BUYBACK)[0]
    expect(npcPriceHint(item, 0)).toContain('低于货郎收购价')
  })
})
