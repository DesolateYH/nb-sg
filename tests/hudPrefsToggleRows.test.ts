import { describe, expect, it } from 'vitest'
import { hudPrefsToggleRows } from '../client/ui/hudPrefsRows'
import type { HudPrefs } from '../client/ui/hudPrefs'

describe('hudPrefsToggleRows — 设置页 HUD 开关行', () => {
  it('三项开关各一行，标签与当前值都在', () => {
    const rows = hudPrefsToggleRows({ showDamage: true, showParty: false, showFps: true })
    expect(rows).toHaveLength(3)
    expect(rows.map((r) => r.key)).toEqual(['showDamage', 'showParty', 'showFps'])
    expect(rows.find((r) => r.key === 'showParty')?.on).toBe(false)
    for (const r of rows) expect(r.label.length).toBeGreaterThan(0)
  })

  it('值来自偏好对象，不写死', () => {
    const off = hudPrefsToggleRows({ showDamage: false, showParty: false, showFps: false })
    expect(off.every((r) => r.on === false)).toBe(true)
  })

  it('坏偏好对象按全关处理，不抛', () => {
    const rows = hudPrefsToggleRows(null as unknown as HudPrefs)
    expect(rows).toHaveLength(3)
    expect(rows.every((r) => r.on === false)).toBe(true)
  })
})
