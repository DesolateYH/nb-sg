import { describe, it, expect } from 'vitest'
import { firstRideLine, firstRideSeen, firstRideNote } from '../shared/world/firstRide'
import { WAYSTATIONS } from '../shared/waystation'

describe('firstRide — 首次到达驿站的专属台词', () => {
  it('九座驿站各有首到台词', () => {
    for (const w of WAYSTATIONS) expect(firstRideLine(w.id).length).toBeGreaterThan(0)
  })

  it('首到判定按踏勘列表，未知 id 不算踏勘过', () => {
    expect(firstRideSeen('cun', [])).toBe(false)
    expect(firstRideSeen('cun', ['cun'])).toBe(true)
    expect(firstRideSeen('cun', ['cun', 'cun'])).toBe(true)
    expect(firstRideSeen('cun', ['nope'])).toBe(false)
    expect(firstRideSeen('cun', null as never)).toBe(false)
  })

  it('未踏勘才给台词，已踏勘返回空串', () => {
    expect(firstRideNote('cun', [])).toBe(firstRideLine('cun'))
    expect(firstRideNote('cun', ['cun'])).toBe('')
  })

  it('未知 id / 原型键返回空串', () => {
    expect(firstRideLine('nope')).toBe('')
    expect(firstRideLine('toString')).toBe('')
    expect(firstRideNote('toString', [])).toBe('')
  })
})
