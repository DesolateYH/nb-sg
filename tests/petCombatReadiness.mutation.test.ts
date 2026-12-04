import { describe, expect, it, vi } from 'vitest'
import { petCombatReadiness } from '../shared/petCombatReadiness'
import { PET_IDS } from '../shared/pet'

// 让最大血量恰为 100，才能构造出 30% / 60% 这两个临界血量。
vi.mock('../shared/pet', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../shared/pet')>()
  return { ...mod, petMaxHp: () => 100 }
})

describe('petCombatReadiness 变异硬化：状态门槛的临界值', () => {
  const pet = (hp: number) => ({ id: PET_IDS[0], level: 1, hp, exp: 0 }) as never

  it('血量恰为 30% 仍算受伤，不滑到濒危', () => {
    expect(petCombatReadiness(pet(30)).state).toBe('wounded')
  })

  it('血量恰为 60% 即算状态良好', () => {
    expect(petCombatReadiness(pet(60)).state).toBe('ready')
  })
})
