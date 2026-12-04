import { describe, it, expect } from 'vitest'
import { petCombatReadiness } from '../shared/petCombatReadiness'
import { petMaxHp } from '../shared/pet'
import type { PetInstance } from '../shared/pet'

function pet(hp: number, id = 'kun'): PetInstance {
  return { ownerId: 'p1', id: id as PetInstance['id'], level: 1, exp: 0, hp, active: true, nick: '灵鲲' }
}

describe('petCombatReadiness 宠物出场前的血量建议', () => {
  it('满血与六成以上为可出战', () => {
    const max = petMaxHp(pet(0))
    expect(petCombatReadiness(pet(max)).state).toBe('ready')
    expect(petCombatReadiness(pet(Math.ceil(max * 0.6))).state).toBe('ready')
  })

  it('三成到六成之间建议先休整', () => {
    const max = petMaxHp(pet(0))
    const r = petCombatReadiness(pet(Math.floor(max * 0.4)))
    expect(r.state).toBe('wounded')
    expect(r.text).toBe('受伤，建议先休整再出战')
  })

  it('不足三成为濒危，不宜出战', () => {
    const r = petCombatReadiness(pet(0))
    expect(r.state).toBe('down')
    expect(r.text).toBe('濒危，不宜出战，需先恢复')
  })

  it('血量超过上限按满血处理', () => {
    expect(petCombatReadiness(pet(petMaxHp(pet(0)) + 999)).state).toBe('ready')
  })

  it('未知 id、非有限血量或非对象输入为未知状态', () => {
    expect(petCombatReadiness(pet(10, 'nope')).state).toBe('unknown')
    expect(petCombatReadiness(pet(Number.NaN)).state).toBe('unknown')
    expect(petCombatReadiness(null).state).toBe('unknown')
  })
})
