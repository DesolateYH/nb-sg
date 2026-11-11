import { afterEach, describe, it, expect, vi } from 'vitest'
import {
  DEFAULT_SETTINGS, SETTINGS_KEY, loadSettings, parseSettings, saveSettings, serializeSettings,
} from '../client/ui/settings'

function makeStorage(raw: string | null = null) {
  const entries = new Map<string, string>()
  if (raw !== null) entries.set(SETTINGS_KEY, raw)
  return {
    entries,
    getItem(key: string) { return entries.get(key) ?? null },
    setItem(key: string, value: string) { entries.set(key, value) },
  }
}

afterEach(() => vi.unstubAllGlobals())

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

describe('设置存储容错', () => {
  it('localStorage 不可用时读取默认值，保存不打断当前操作', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    expect(() => saveSettings({ volume: 0, minimap: false, shake: false })).not.toThrow()
  })

  it('访问 localStorage 本身被安全策略拒绝时，读写仍安全降级', () => {
    vi.stubGlobal('localStorage', undefined)
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new DOMException('storage blocked', 'SecurityError') },
    })
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    expect(() => saveSettings({ volume: 0, minimap: false, shake: false })).not.toThrow()
  })

  it('getItem 失败时返回独立的默认设置', () => {
    vi.stubGlobal('localStorage', {
      getItem() { throw new DOMException('read blocked', 'SecurityError') },
    })
    const settings = loadSettings()
    expect(settings).toEqual(DEFAULT_SETTINGS)
    expect(settings).not.toBe(DEFAULT_SETTINGS)
  })

  it.each(['QuotaExceededError', 'SecurityError'])('%s 写入失败不抛出且保留原存档', (name) => {
    const original = { volume: 0.3, minimap: true, shake: false }
    const storage = makeStorage(serializeSettings(original))
    vi.stubGlobal('localStorage', {
      ...storage,
      setItem() { throw new DOMException('write blocked', name) },
    })
    expect(() => saveSettings({ volume: 0, minimap: false, shake: true })).not.toThrow()
    expect(loadSettings()).toEqual(original)
  })

  it('暂时写入失败后恢复存储，后一次保存仍能生效', () => {
    const storage = makeStorage()
    let writable = false
    vi.stubGlobal('localStorage', {
      ...storage,
      setItem(key: string, value: string) {
        if (!writable) throw new DOMException('storage full', 'QuotaExceededError')
        storage.setItem(key, value)
      },
    })
    const settings = { volume: 0.2, minimap: false, shake: false }
    expect(() => saveSettings(settings)).not.toThrow()
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    writable = true
    saveSettings(settings)
    expect(loadSettings()).toEqual(settings)
  })

  it('正常保存和读取保留静音与两个关闭选项', () => {
    const storage = makeStorage()
    vi.stubGlobal('localStorage', storage)
    const settings = { volume: 0, minimap: false, shake: false }
    saveSettings(settings)
    expect(storage.entries.get(SETTINGS_KEY)).toBe(serializeSettings(settings))
    expect(loadSettings()).toEqual(settings)
  })

  it.each([
    { name: '坏 JSON', raw: '{ bad json', expected: DEFAULT_SETTINGS },
    {
      name: '旧存档缺少震动项', raw: '{"volume":0.2,"minimap":false}',
      expected: { ...DEFAULT_SETTINGS, volume: 0.2, minimap: false },
    },
    {
      name: '错误字段类型', raw: '{"volume":"0.2","minimap":"false","shake":"false"}',
      expected: DEFAULT_SETTINGS,
    },
    { name: '非有限音量', raw: '{"volume":1e309,"shake":false}', expected: { ...DEFAULT_SETTINGS, shake: false } },
  ])('读取$name时按字段容错', ({ raw, expected }) => {
    vi.stubGlobal('localStorage', makeStorage(raw))
    expect(loadSettings()).toEqual(expected)
  })

  it.each([null, '{ bad json'])('读取 %j 返回的默认对象不会污染后续读取', (raw) => {
    vi.stubGlobal('localStorage', makeStorage(raw))
    const defaults = { ...DEFAULT_SETTINGS }
    const settings = loadSettings()
    settings.volume = 0
    settings.minimap = false
    settings.shake = false
    expect(loadSettings()).toEqual(defaults)
    expect(loadSettings()).not.toBe(settings)
    expect(DEFAULT_SETTINGS).toEqual(defaults)
  })
})
