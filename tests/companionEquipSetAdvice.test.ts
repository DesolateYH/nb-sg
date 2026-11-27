import { describe, it, expect } from 'vitest'
import { equipSetAdvice } from '../shared/companion/equipSetAdvice'
import { emptyEquipped } from '../shared/equip'
import { setBonusOf } from '../shared/equipEffect'

describe('equipSetAdvice', () => {
  it('detects complete sets', () => {
    const e = { ...emptyEquipped(), weapon: 'jingtiedao' as const, armor: 'pijia' as const }
    expect(equipSetAdvice(e).names).toContain('精铁')
    expect(equipSetAdvice(e).bonus).toEqual(setBonusOf(e))
  })
  it('bad input gives empty', () => {
    expect(equipSetAdvice(null).names).toEqual([])
  })
})
