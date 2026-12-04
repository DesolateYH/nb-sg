import { describe, expect, it, vi } from 'vitest'
import { petCombatRole } from '../shared/petCombatRole'
import { PET_IDS } from '../shared/pet'

// 真实宠物的四维属性几乎不会并列，抓不到「平手时取后者」的变异。
// 这里只替换属性来源，构造四维完全相等的情形。
vi.mock('../shared/pet', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../shared/pet')>()
  return {
    ...mod,
    petAttrsAtLevel: () => ({ wuli: 5, zhili: 5, tizhi: 5, minjie: 5 }),
  }
})

describe('petCombatRole 变异硬化：四维平手时取先出现的属性', () => {
  it('四维完全相等时定为物攻型（ROLE_ORDER 的第一项），不被后出现的项覆盖', () => {
    expect(petCombatRole(PET_IDS[0], 1)?.role).toBe('wuli')
  })
})
