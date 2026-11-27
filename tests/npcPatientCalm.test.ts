import { describe, it, expect } from 'vitest'
import { PATIENTCALMS, patientCalmOf, patientCalmLine, patientCalmLevel, isPatientCalm, patientCalmIds } from '../shared/social/npcPatientCalm'

describe('NPC 沉得住气', () => {
  it('每人都有沉得住气记录', () => {
    for (const key of Object.keys(PATIENTCALMS)) {
      const v = patientCalmOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('patientCalmOf 返回副本，未知给 null', () => {
    const key = Object.keys(PATIENTCALMS)[0]
    const v = patientCalmOf(key)!
    v.text = '污染'
    expect(patientCalmOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(patientCalmOf(bad)).toBeNull()
      expect(patientCalmLine(bad)).toBe('')
      expect(patientCalmLevel(bad)).toBe(0)
      expect(isPatientCalm(bad)).toBe(false)
    }
  })

  it('patientCalmIds 与表键一致', () => {
    expect(patientCalmIds()).toEqual(Object.keys(PATIENTCALMS))
  })

  it('patientCalmLevel / isPatientCalm 一致', () => {
    for (const key of Object.keys(PATIENTCALMS)) expect(patientCalmLevel(key)).toBe(patientCalmOf(key)!.level)
    const hit = Object.keys(PATIENTCALMS).find((k) => patientCalmLevel(k) >= 6)!
    expect(isPatientCalm(hit)).toBe(true)
    expect(isPatientCalm('nope')).toBe(false)
  })

  it('patientCalmLine 含文字', () => {
    const key = Object.keys(PATIENTCALMS)[0]
    expect(patientCalmLine(key)).toContain(patientCalmOf(key)!.text)
  })
})
