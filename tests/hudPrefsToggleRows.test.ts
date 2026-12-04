import { describe, expect, it } from 'vitest'
import { hudPrefsToggleRows } from '../client/ui/hudPrefsRows'
import type { HudPrefs } from '../client/ui/hudPrefs'

describe('hudPrefsToggleRows — 设置页 HUD 开关行', () => {
  it('两项开关各一行，标签与当前值都在', () => {
    const rows = hudPrefsToggleRows({ showDamage: true, showParty: false, showFps: true })
    expect(rows).toHaveLength(2)
    expect(rows.map((r) => r.key)).toEqual(['showDamage', 'showFps'])
    expect(rows.find((r) => r.key === 'showDamage')?.on).toBe(true)
    for (const r of rows) expect(r.label.length).toBeGreaterThan(0)
  })

  it('队伍血条开关已从设置页移除（showParty 无消费方）', () => {
    const rows = hudPrefsToggleRows({ showDamage: true, showParty: true, showFps: true })
    expect(rows.some((r) => r.key === 'showParty')).toBe(false)
    expect(rows.some((r) => r.label === '队伍血条')).toBe(false)
  })

  it('值来自偏好对象，不写死', () => {
    const off = hudPrefsToggleRows({ showDamage: false, showParty: false, showFps: false })
    expect(off.every((r) => r.on === false)).toBe(true)
  })

  it('坏偏好对象按全关处理，不抛', () => {
    const rows = hudPrefsToggleRows(null as unknown as HudPrefs)
    expect(rows).toHaveLength(2)
    expect(rows.every((r) => r.on === false)).toBe(true)
  })
})
