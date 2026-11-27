import { describe, it, expect } from 'vitest'
import { routeAdvice } from '../shared/companion/routeAdvice'
import { routeBetween, pathLength } from '../shared/travel'

describe('routeAdvice', () => {
  it('matches travel route', () => {
    const r = routeAdvice('cun', 'xigu1')
    expect(r.stops).toEqual(routeBetween('cun', 'xigu1'))
    expect(r.length).toBe(pathLength(r.stops))
  })
  it('bad ids give empty', () => {
    expect(routeAdvice('constructor', 'cun').stops).toEqual([])
    expect(routeAdvice('cun', 'cun').stops).toEqual([])
  })
})
