import { describe, expect, it } from 'vitest'
import { validateDungeonParty, type DungeonPartyMember } from '../shared/dungeonParty'

const m = (level: number): DungeonPartyMember => ({ level })

describe('dungeonParty 变异硬化', () => {
  it('满编 4 人（PARTY_MAX）且都恰好达到入口等级时可以开队', () => {
    expect(validateDungeonParty('luanshi_shenyuan', [m(10), m(10), m(10), m(10)], 0).ok).toBe(true)
  })

  it('超过 4 人被拒，理由写出人数上限', () => {
    expect(validateDungeonParty('luanshi_shenyuan', [m(10), m(10), m(10), m(10), m(10)], 0)).toEqual({
      ok: false,
      reason: '队伍人数需 1~4 人',
    })
  })

  it('非整数等级即使高于入口也不达标（10.5 级被拒，不当作够格）', () => {
    expect(validateDungeonParty('luanshi_shenyuan', [m(10), m(10.5)], 0).ok).toBe(false)
  })
})
