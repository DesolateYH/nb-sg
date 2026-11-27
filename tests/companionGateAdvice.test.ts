import { describe, it, expect } from 'vitest'
import { gateAdvice } from '../shared/companion/gateAdvice'
import { gateBetween } from '../shared/world/gateNetwork'

describe('gateAdvice', () => {
  it('matches gate lookup', () => {
    const g = gateBetween('cun', 'xigu1')
    expect(gateAdvice('cun', 'xigu1')).toEqual(g ? { name: g.name, toll: g.toll } : { name: '', toll: 0 })
  })
  it('bad ids give empty', () => { expect(gateAdvice('constructor', 'cun')).toEqual({ name: '', toll: 0 }) })
})
