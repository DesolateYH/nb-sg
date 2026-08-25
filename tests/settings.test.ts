import { describe, it, expect } from 'vitest'
import {
  DEFAULT_SETTINGS, SETTINGS_KEY, parseSettings, serializeSettings,
} from '../client/ui/settings'

describe('parseSettings', () => {
  it('没存过就用默认值', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS)
  })

  it('存坏了也用默认值 —— localStorage 是用户能直接改的，'
    + '一段坏 JSON 不该让游戏白屏', () => {
    expect(parseSettings('{ 这不是 json')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('null')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('[1,2,3]')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('"字符串"')).toEqual(DEFAULT_SETTINGS)
  })

  it('缺字段的按默认值补 —— 加一项设置不能让老玩家的存档整个作废', () => {
    expect(parseSettings('{"volume":0.2}')).toEqual({ ...DEFAULT_SETTINGS, volume: 0.2 })
  })

  it('多余的字段直接丢掉', () => {
    const s = parseSettings('{"volume":0.2,"cheat":true}')
    expect(s).not.toHaveProperty('cheat')
  })

  it('音量夹到 0..1', () => {
    expect(parseSettings('{"volume":9}').volume).toBe(1)
    expect(parseSettings('{"volume":-9}').volume).toBe(0)
    expect(parseSettings('{"volume":"响一点"}').volume).toBe(DEFAULT_SETTINGS.volume)
  })

  it('布尔项只认真正的布尔 —— "false" 这个字符串是真值，'
    + '照收的话开关会一直开着', () => {
    expect(parseSettings('{"minimap":false}').minimap).toBe(false)
    expect(parseSettings('{"minimap":"false"}').minimap).toBe(DEFAULT_SETTINGS.minimap)
  })
})

describe('serializeSettings', () => {
  it('存了再读回来一样', () => {
    const s = { volume: 0.3, minimap: false, shake: true }
    expect(parseSettings(serializeSettings(s))).toEqual(s)
  })

  it('键名固定 —— 换了 key 等于所有人的设置一次性清空', () => {
    expect(SETTINGS_KEY).toBe('sg_settings')
  })
})

describe('默认值', () => {
  it('默认小地图开、震动开、音量适中 —— 默认值要是「完整体验」，'
    + '关掉是玩家主动的选择', () => {
    expect(DEFAULT_SETTINGS.minimap).toBe(true)
    expect(DEFAULT_SETTINGS.shake).toBe(true)
    expect(DEFAULT_SETTINGS.volume).toBeGreaterThan(0)
    expect(DEFAULT_SETTINGS.volume).toBeLessThanOrEqual(1)
  })
})
