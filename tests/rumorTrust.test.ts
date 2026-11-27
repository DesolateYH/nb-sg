import { describe, it, expect } from 'vitest'
import {
  TRUST_TABLE, trustOf, trustLabel, trustLine, canVerify, trustRumors,
} from '../shared/rumor/rumorTrust'

describe('传闻可信度', () => {
  it('每条传闻都有可信度表', () => {
    for (const id of Object.keys(TRUST_TABLE)) {
      const table = TRUST_TABLE[id]
      expect(Object.keys(table).length).toBeGreaterThan(0)
      for (const v of Object.values(table)) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(100)
      }
    }
  })

  it('trustOf 按传闻与消息源取，未知给 0', () => {
    const id = Object.keys(TRUST_TABLE)[0]
    const tier = Object.keys(TRUST_TABLE[id])[0]
    expect(trustOf(id, tier)).toBe(TRUST_TABLE[id][tier])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(trustOf(bad, tier)).toBe(0)
      expect(trustOf(id, bad)).toBe(0)
      expect(trustLine(bad, tier)).toBe('')
      expect(canVerify(bad, tier)).toBe(false)
    }
  })

  it('trustLabel 按可信度分档', () => {
    expect(trustLabel(90).length).toBeGreaterThan(0)
    expect(trustLabel(10)).not.toBe(trustLabel(90))
    expect(trustLabel(NaN)).toBe('')
  })

  it('canVerify 只认高可信度', () => {
    expect(canVerify(Object.keys(TRUST_TABLE)[0], 'trusted')).toBe(true)
    expect(canVerify(Object.keys(TRUST_TABLE)[0], 'stranger')).toBe(false)
  })

  it('trustRumors 列传闻 id，trustLine 含数值', () => {
    const id = Object.keys(TRUST_TABLE)[0]
    expect(trustRumors()).toContain(id)
    expect(trustLine(id, Object.keys(TRUST_TABLE[id])[0])).toContain(String(trustOf(id, Object.keys(TRUST_TABLE[id])[0])))
  })
})
