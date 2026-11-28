import { describe, it, expect } from 'vitest'
import { ALERTNESSES, alertnessOf, alertnessLine, alertnessLevel, isAlert, alertnessIds } from '../shared/social/npcAlertness'

describe('NPC 警觉', () => {
  it('每人都有警觉记录', () => {
    for (const key of Object.keys(ALERTNESSES)) {
      const v = alertnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('alertnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(ALERTNESSES)[0]
    const v = alertnessOf(key)!
    v.text = '污染'
    expect(alertnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(alertnessOf(bad)).toBeNull()
      expect(alertnessLine(bad)).toBe('')
      expect(alertnessLevel(bad)).toBe(0)
      expect(isAlert(bad)).toBe(false)
    }
  })

  it('alertnessIds 与表键一致', () => {
    expect(alertnessIds()).toEqual(Object.keys(ALERTNESSES))
  })

  it('alertnessLevel / isAlert 一致', () => {
    for (const key of Object.keys(ALERTNESSES)) expect(alertnessLevel(key)).toBe(alertnessOf(key)!.level)
    const hit = Object.keys(ALERTNESSES).find((k) => alertnessLevel(k) >= 7)!
    expect(isAlert(hit)).toBe(true)
    expect(isAlert('nope')).toBe(false)
  })

  it('alertnessLine 含文字', () => {
    const key = Object.keys(ALERTNESSES)[0]
    expect(alertnessLine(key)).toContain(alertnessOf(key)!.text)
  })
})
