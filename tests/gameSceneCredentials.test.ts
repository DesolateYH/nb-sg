import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConnHandlers, JoinArgs } from '../client/net/Connection'
import { PROTOCOL_VERSION } from '../shared/protocol'

const connection = vi.hoisted(() => ({
  handlers: null as ConnHandlers | null,
  open: vi.fn<(join: JoinArgs) => void>(),
}))

const lifecycle = vi.hoisted(() => ({ menuDestroy: vi.fn(), chatDestroy: vi.fn() }))

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    Scale: { Events: {
      ENTER_FULLSCREEN: 'enter', LEAVE_FULLSCREEN: 'leave',
      FULLSCREEN_UNSUPPORTED: 'unsupported', FULLSCREEN_FAILED: 'failed', RESIZE: 'resize',
    } },
    Scenes: { Events: { SHUTDOWN: 'shutdown' } },
  },
}))
vi.mock('../client/net/Connection', () => ({
  serverUrl: () => 'ws://test',
  Connection: class {
    constructor(_url: string, handlers: ConnHandlers) { connection.handlers = handlers }
    open = connection.open
    close() {}
  },
}))
vi.mock('../client/ui/Hud', () => ({ Hud: class {} }))
vi.mock('../client/ui/Menu', () => ({ Menu: class {
  onSettingsChange() {}
  onHudPrefsChange() {}
  onBarAction() {}
  onFullscreenToggle() {}
  destroy = lifecycle.menuDestroy
} }))
vi.mock('../client/ui/ChatBox', () => ({ ChatBox: class { destroy = lifecycle.chatDestroy } }))
vi.mock('../client/ui/connMask', () => ({ ConnMask: class { destroy() {} } }))
vi.mock('../client/ui/questBar', () => ({ QuestBar: class { destroy() {} } }))
vi.mock('../client/render/ambient', () => ({ Ambient: class {} }))
vi.mock('../client/render/foliage', () => ({ Foliage: class {} }))
vi.mock('../client/render/npc', () => ({ NpcLayer: class {} }))
vi.mock('../client/render/waystation', () => ({ WaystationLayer: class {} }))
vi.mock('../client/render/touchControls', () => ({ TouchControls: class {} }))
vi.mock('../client/render/worldMapView', () => ({ WorldMapView: class {} }))
vi.mock('../client/render/minimap', () => ({
  bakeMinimap: () => ({ setScrollFactor() { return this }, setDepth() { return this } }),
}))

import { GameScene } from '../client/scenes/GameScene'

/** 只替换画图和输入设备；create 的凭据读取、入场、welcome 编排走实际代码。 */
function sceneForJoin(): GameScene {
  const scene = new GameScene()
  const drawable = new Proxy({}, { get: () => () => drawable })
  Object.assign(scene, {
    cameras: { main: { setBounds() {} } },
    add: { graphics: () => drawable, text: () => drawable, rectangle: () => drawable },
    scale: { on() {}, off() {} },
    events: { once() {} },
    bakeStatic() {},
    refreshInsets() {},
  })
  const input = scene as unknown as {
    keys: { attach(): void }; mouse: { attach(): void }; touch: { attach(): void }
  }
  vi.spyOn(input.keys, 'attach').mockImplementation(() => {})
  vi.spyOn(input.mouse, 'attach').mockImplementation(() => {})
  vi.spyOn(input.touch, 'attach').mockImplementation(() => {})
  scene.init({ nickname: '存储测试', cls: 'jianshi' })
  return scene
}

describe('GameScene 在存储不可用时仍完成入场', () => {
  beforeEach(() => {
    connection.open.mockClear()
    connection.handlers = null
    lifecycle.menuDestroy.mockClear()
    lifecycle.chatDestroy.mockClear()
    vi.stubGlobal('window', { location: { search: '' } })
    vi.stubGlobal('navigator', { maxTouchPoints: 0 })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('读取凭据抛错后仍发起无本地凭据的连接', () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('storage denied') } })
    const scene = sceneForJoin()
    expect(() => scene.create()).not.toThrow()
    expect(connection.open).toHaveBeenCalledWith({
      nickname: '存储测试', cls: 'jianshi', token: undefined,
    })
  })

  it('保存欢迎凭据失败后仍绑定引导并清除旧连接状态', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => 'existing-token',
      setItem() { throw new Error('quota exceeded') },
    })
    const scene = sceneForJoin()
    scene.create()
    const state = scene as unknown as {
      needsResync: boolean; seq: number; outbox: unknown[];
      guide: { bind(token: string): void }
    }
    const bind = vi.spyOn(state.guide, 'bind')
    state.needsResync = false
    state.seq = 123
    state.outbox = [{}]
    expect(() => connection.handlers!.onWelcome({
      t: 'welcome', playerId: 'player-1', token: 'new-token', ver: PROTOCOL_VERSION,
      mapId: 'bajun-east', tickRate: 20,
    })).not.toThrow()
    expect(bind).toHaveBeenCalledWith('new-token')
    expect(state.needsResync).toBe(true)
    expect(state.seq).toBe(0)
    expect(state.outbox).toEqual([])
  })

  it('存储可用时沿用已保存的角色凭据', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { getItem: () => 'existing-token', setItem })
    sceneForJoin().create()
    expect(connection.open).toHaveBeenCalledWith({
      nickname: '存储测试', cls: 'jianshi', token: 'existing-token',
    })
    connection.handlers!.onWelcome({
      t: 'welcome', playerId: 'player-1', token: 'new-token', ver: PROTOCOL_VERSION,
      mapId: 'bajun-east', tickRate: 20,
    })
    expect(setItem).toHaveBeenCalledWith('sg_token', 'new-token')
  })

  it('localStorage 属性本身拒绝访问时仍连接', () => {
    vi.stubGlobal('localStorage', undefined)
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new Error('access denied') },
    })
    expect(() => sceneForJoin().create()).not.toThrow()
    expect(connection.open).toHaveBeenCalledOnce()
  })

  it('入场后存储权限被撤回也不中断 welcome', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'existing-token' })
    sceneForJoin().create()
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new Error('access denied') },
    })
    expect(() => connection.handlers!.onWelcome({
      t: 'welcome', playerId: 'player-1', token: 'new-token', ver: PROTOCOL_VERSION,
      mapId: 'bajun-east', tickRate: 20,
    })).not.toThrow()
  })

  it('场景 shutdown 回收持久 DOM 的菜单和聊天监听', () => {
    vi.stubGlobal('localStorage', { getItem: () => null })
    const scene = sceneForJoin()
    let shutdown: (() => void) | undefined
    Object.assign(scene, { events: { once: (_event: string, fn: () => void) => { shutdown = fn } } })
    const input = scene as unknown as {
      keys: { detach(): void }; mouse: { detach(): void }; touch: { detach(): void }
    }
    vi.spyOn(input.keys, 'detach').mockImplementation(() => {})
    vi.spyOn(input.mouse, 'detach').mockImplementation(() => {})
    vi.spyOn(input.touch, 'detach').mockImplementation(() => {})
    scene.create()

    expect(shutdown).toBeDefined()
    shutdown!()

    expect(lifecycle.menuDestroy).toHaveBeenCalledOnce()
    expect(lifecycle.chatDestroy).toHaveBeenCalledOnce()
  })

})
