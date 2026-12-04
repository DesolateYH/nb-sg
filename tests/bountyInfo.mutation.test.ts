import { describe, expect, it } from 'vitest'
import { bountyBestLine } from '../client/ui/bountyInfo'

describe('bountyBestLine — 变异硬化（坏等级不当成 1 级）', () => {
  it('等级为 NaN 时按 0 级处理，不把 1 级悬赏当成可接的「最划算」', () => {
    expect(bountyBestLine(Number.NaN)).toBe('')
  })
})
