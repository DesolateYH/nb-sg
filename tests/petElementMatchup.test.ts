import { describe, it, expect } from 'vitest'
import { petElementBeats, petElementBeatenBy } from '../shared/petElementMatchup'
import type { PetElement } from '../shared/pet'

const CHAIN_ELEMENTS: PetElement[] = ['shui', 'mu', 'jin', 'huo', 'tu']

describe('petElementBeats / petElementBeatenBy 由相克加成反推克制对象', () => {
  it('水克火，火被水克', () => {
    expect(petElementBeats('shui')).toBe('huo')
    expect(petElementBeatenBy('huo')).toBe('shui')
  })

  it('土克水，水被土克', () => {
    expect(petElementBeats('tu')).toBe('shui')
    expect(petElementBeatenBy('shui')).toBe('tu')
  })

  it('五行链上每个属性恰好克一个、被一个克', () => {
    for (const el of CHAIN_ELEMENTS) {
      const beats = petElementBeats(el)
      expect(beats).not.toBeNull()
      expect(petElementBeatenBy(beats)).toBe(el)
    }
  })

  it('冰不在链上，既不克人也不被克', () => {
    expect(petElementBeats('bing')).toBeNull()
    expect(petElementBeatenBy('bing')).toBeNull()
  })

  it('未知输入与原型链键返回 null', () => {
    expect(petElementBeats('nope')).toBeNull()
    expect(petElementBeats('constructor')).toBeNull()
    expect(petElementBeatenBy(undefined)).toBeNull()
  })
})
