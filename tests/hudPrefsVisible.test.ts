import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_HUD_PREFS, HUD_PREFS_KEY, hudPrefVisible, loadHudPrefs, saveHudPrefs, setHudPref,
} from '../client/ui/hudPrefs'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('setHudPref — 改一项，其它项原样保留', () => {
  it('只改指定键，返回新对象，不动原对象', () => {
    const p = { ...DEFAULT_HUD_PREFS }
    const q = setHudPref(p, 'showFps', true)
    expect(q).toEqual({ ...DEFAULT_HUD_PREFS, showFps: true })
    expect(p.showFps).toBe(false)
  })

  it('未知键（含原型链键）给一份原样副本，不新增字段', () => {
    const q = setHudPref(DEFAULT_HUD_PREFS, 'toString' as never, true)
    expect(q).toEqual(DEFAULT_HUD_PREFS)
    expect(q).not.toBe(DEFAULT_HUD_PREFS)
  })
})

describe('hudPrefVisible — 单个开关是否显示', () => {
  it('布尔值照原样返回', () => {
    const p = { showDamage: false, showParty: true, showFps: true }
    expect(hudPrefVisible(p, 'showDamage')).toBe(false)
    expect(hudPrefVisible(p, 'showFps')).toBe(true)
  })

  it('缺项 / 非布尔 / 坏对象回落到默认值', () => {
    expect(hudPrefVisible({} as never, 'showParty')).toBe(DEFAULT_HUD_PREFS.showParty)
    expect(hudPrefVisible({ showParty: 'false' } as never, 'showParty')).toBe(DEFAULT_HUD_PREFS.showParty)
    expect(hudPrefVisible(null as never, 'showDamage')).toBe(DEFAULT_HUD_PREFS.showDamage)
  })

  it('不是本表里的键（含原型链键）一律不显示', () => {
    expect(hudPrefVisible(DEFAULT_HUD_PREFS, 'toString' as never)).toBe(false)
    expect(hudPrefVisible(DEFAULT_HUD_PREFS, '__proto__' as never)).toBe(false)
  })
})

describe('loadHudPrefs / saveHudPrefs — 存在本机，读得回', () => {
  it('没存过读到默认值；存了读回同样的值', () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v) },
    })
    expect(loadHudPrefs()).toEqual(DEFAULT_HUD_PREFS)
    saveHudPrefs({ showDamage: false, showParty: true, showFps: true })
    expect(store.has(HUD_PREFS_KEY)).toBe(true)
    expect(loadHudPrefs()).toEqual({ showDamage: false, showParty: true, showFps: true })
  })

  it('localStorage 抛错（隐私模式）时读回默认值，写入不抛', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('denied') },
      setItem: () => { throw new Error('denied') },
    })
    expect(loadHudPrefs()).toEqual(DEFAULT_HUD_PREFS)
    expect(() => saveHudPrefs(DEFAULT_HUD_PREFS)).not.toThrow()
  })
})
