import { describe, it, expect } from 'vitest'
import {
  VERIFY, verifyOf, verifyWith, verifyLine, isVerified, verifyRumors,
} from '../shared/rumor/npcRumorVerify'

describe('传闻核实', () => {
  it('每条传闻都有核实所需证据', () => {
    expect(Object.keys(VERIFY).length).toBeGreaterThan(0)
    for (const v of Object.values(VERIFY)) expect(v.length).toBeGreaterThan(0)
  })

  it('verifyOf 按传闻取证据，未知给空', () => {
    const id = verifyRumors()[0]
    expect(verifyOf(id)).toEqual(VERIFY[id])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(verifyOf(bad)).toEqual([])
      expect(verifyLine(bad)).toBe('')
      expect(isVerified(bad, 'x')).toBe(false)
      expect(verifyWith(bad, ['x'])).toBe(false)
    }
  })

  it('verifyWith 需全部证据齐备', () => {
    const id = verifyRumors()[0]
    const evidence = VERIFY[id]
    expect(verifyWith(id, evidence)).toBe(true)
    expect(verifyWith(id, evidence.slice(0, -1))).toBe(false)
    expect(verifyWith(id, 'not-array' as any)).toBe(false)
    expect(verifyWith(id, [42])).toBe(false)
  })

  it('verifyRumors 列全部传闻', () => {
    expect(verifyRumors().length).toBe(Object.keys(VERIFY).length)
  })

  it('isVerified 与 verifyWith 一致', () => {
    const id = verifyRumors()[0]
    expect(isVerified(id, VERIFY[id])).toBe(true)
    expect(isVerified(id, [])).toBe(false)
  })

  it('verifyLine 含证据数', () => {
    const id = verifyRumors()[0]
    expect(verifyLine(id)).toContain(String(VERIFY[id].length))
  })
})
