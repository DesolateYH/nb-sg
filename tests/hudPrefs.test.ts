import { describe, expect, it } from 'vitest'
import {
  DEFAULT_HUD_PREFS, parseHudPrefs, serializeHudPrefs,
} from '../client/ui/hudPrefs'

describe('parseHudPrefs — HUD 显示开关解析', () => {
  it('没存过 / 坏 JSON 用默认值', () => {
    expect(parseHudPrefs(null)).toEqual(DEFAULT_HUD_PREFS)
    expect(parseHudPrefs('{坏')).toEqual(DEFAULT_HUD_PREFS)
    expect(parseHudPrefs('[1,2]')).toEqual(DEFAULT_HUD_PREFS)
  })

  it('逐字段取，只认真正的布尔', () => {
    expect(parseHudPrefs('{"showDamage":false}')).toEqual({ ...DEFAULT_HUD_PREFS, showDamage: false })
    expect(parseHudPrefs('{"showFps":true}')).toEqual({ ...DEFAULT_HUD_PREFS, showFps: true })
    expect(parseHudPrefs('{"showDamage":"false"}').showDamage).toBe(DEFAULT_HUD_PREFS.showDamage)
  })

  it('多余字段丢掉', () => {
    const p = parseHudPrefs('{"showFps":true,"cheat":1}')
    expect(p).not.toHaveProperty('cheat')
  })
})

describe('serializeHudPrefs — 存了再读回一样', () => {
  it('往返一致', () => {
    const p = { showDamage: false, showParty: true, showFps: true }
    expect(parseHudPrefs(serializeHudPrefs(p))).toEqual(p)
  })
})
