import { describe, expect, it } from 'vitest'
import { routeLines } from '../client/ui/travelGuide'
import { travelNextHint } from '../client/ui/travelInfo'
import { WAYSTATIONS } from '../shared/waystation'

/** 变异硬化：还有没踏勘的驿站时给出方位话；九座全踏勘过时才说「都踏勘过了」；路线只连两端都踏勘过的段。 */
describe('travelInfo / travelGuide 变异硬化', () => {
  it('还有没踏勘的驿站时说出最近那座的方位，不说「都踏勘过了」', () => {
    const hint = travelNextHint([], 0, 0)
    expect(hint).toMatch(/还没踏勘的驿站里最近的是/)
    expect(hint).not.toBe('九座驿站都踏勘过了')
  })

  it('九座驿站全部踏勘过时说「都踏勘过了」', () => {
    const all = WAYSTATIONS.map((w) => w.id)
    expect(travelNextHint(all, 0, 0)).toBe('九座驿站都踏勘过了')
  })

  it('只踏勘过一端的段不画成路线（两端都要踏勘过）', () => {
    expect(routeLines(['cun'])).toEqual([])
  })
})
