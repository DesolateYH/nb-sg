import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConnHandlers, JoinArgs } from '../client/net/Connection'
import { PROTOCOL_VERSION } from '../shared/protocol'
import { MOB_R, PLAYER_R } from '../shared/constants'

/**
 * GameScene 场景编排的回归。
 *
 * 这个文件只 mock 掉「画图 / DOM / 网络设备」，场景本身的编排逻辑
 * （输入队列、快照应用、锁定规则、UI 门闸）全走真实代码。
 */

const connection = vi.hoisted(() => ({
  handlers: null as ConnHandlers | null,
  sent: [] as unknown[],
}))

const effects = vi.hoisted(() => ({
  playProjectileBurst: vi.fn(),
}))

const cursor = vi.hoisted(() => ({
  drawSelectRing: vi.fn(),
}))

vi.mock('phaser', () => ({
  default: {
    Scene: class {},
    Scale: { Events: {
      ENTER_FULLSCREEN: 'enter', LEAVE_FULLSCREEN: 'leave',
      FULLSCREEN_UNSUPPORTED: 'unsupported', FULLSCREEN_FAILED: 'failed', RESIZE: 'resize',
    } },
    Scenes: { Events: { SHUTDOWN: 'shutdown' } },
    Geom: { Point: class { constructor(public x = 0, public y = 0) {} } },
  },
}))

vi.mock('../client/net/Connection', () => ({
  serverUrl: () => 'ws://test',
  Connection: class {
    online = true
    constructor(_url: string, handlers: ConnHandlers) { connection.handlers = handlers }
    open(_join: JoinArgs) {}
    close() {}
    retry() {}
    send(m: unknown) { connection.sent.push(m) }
  },
}))

vi.mock('../client/ui/Hud', () => ({
  Hud: class {
    layout() {}
    update() {}
    setSkillBarVisible() {}
  },
}))

vi.mock('../client/ui/Menu', () => ({
  Menu: class {
    isOpen = false
    hasData = true
    onSettingsChange() {}
    onHudPrefsChange() {}
    onBarAction() {}
    onFullscreenToggle() {}
    setFullscreen() {}
    toggle() {}
    open() {}
    close() {}
    update() {}
    destroy() {}
  },
}))

vi.mock('../client/ui/ChatBox', () => ({
  ChatBox: class {
    isOpen = false
    open() {}
    close() {}
    destroy() {}
  },
}))

vi.mock('../client/ui/connMask', () => ({ ConnMask: class { update() {} destroy() {} } }))
vi.mock('../client/ui/questBar', () => ({ QuestBar: class { update() {} destroy() {} } }))
vi.mock('../client/render/touchControls', () => ({
  TouchControls: class {
    relayout() { return { stick: { x: 0, y: 0, r: 0 }, buttons: [] } }
    setVisible() {}
    draw() {}
  },
}))
vi.mock('../client/render/worldMapView', () => ({
  WorldMapView: class {
    isOpen = false
    toggle() {}
    open() {}
    close() {}
    update() {}
  },
}))
vi.mock('../client/render/npc', () => ({ NpcLayer: class { update() {} } }))
vi.mock('../client/render/waystation', () => ({ WaystationLayer: class { update() {} } }))
vi.mock('../client/render/ambient', () => ({ Ambient: class { update() {} } }))
vi.mock('../client/render/foliage', () => ({ Foliage: class { update() {} } }))
vi.mock('../client/render/minimap', () => ({
  bakeMinimap: () => ({ setScrollFactor() { return this }, setDepth() { return this } }),
  drawMinimapBlips() {},
}))
vi.mock('../client/audio/sfx', () => ({
  DEFAULT_VOLUME: 0.5,
  clampVolume: (v: number) => v,
  sfx: { play: vi.fn(), resume: vi.fn(), setVolume: vi.fn() },
}))
vi.mock('../client/render/cursor', () => ({
  drawAimDisc() {},
  drawClickMarker() {},
  drawSelectRing: cursor.drawSelectRing,
  markerProgress: () => 0,
}))
vi.mock('../client/render/Effects', () => ({
  drawCastTelegraphs() {},
  drawSlamTelegraph() {},
  playCastEffect() {},
  playDeathPuff() {},
  playFootDust() {},
  playKill() {},
  playSlam() {},
  groundAoeLanding() {},
  playHitSpark() {},
  playLevelUp() {},
  playProjectileBurst: effects.playProjectileBurst,
  popDamage() {},
  disposeFxPool() {},
  drawProjectile() {},
  projColor: () => 0,
  projGlow: () => 0,
  spawnProjectileTrail() {},
}))

import { GameScene } from '../client/scenes/GameScene'

/** 只装 conn，其余（keys / mouse / touch / recon）全用真实的。 */
function newScene(): any {
  const scene = new GameScene() as any
  scene.conn = { online: true, send: vi.fn(), close: vi.fn(), retry: vi.fn() }
  return scene
}

describe('GameScene 输入队列', () => {
  beforeEach(() => {
    connection.handlers = null
    connection.sent.length = 0
    effects.playProjectileBurst.mockClear()
    cursor.drawSelectRing.mockClear()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('首帧到达前清掉攒下的按键、鼠标与触屏输入', () => {
    const scene = newScene()
    scene.needsResync = true
    scene.keys.pressed.add('Digit1')
    scene.mouse.presses.push({ button: 'right', wx: 10, wy: 20 })
    scene.touch.taps.push({ wx: 10, wy: 20 })
    scene.touch.edges.add('atk')

    scene.update(0, 16)

    expect(scene.keys.consumePress('Digit1')).toBe(false)
    expect(scene.mouse.consume()).toEqual([])
    expect(scene.touch.consumeTaps()).toEqual([])
    expect(scene.touch.consumePress('atk')).toBe(false)
  })
})

describe('GameScene UI 门闸', () => {
  const ui = (menuOpen: boolean, mapOpen: boolean) => ({
    menu: { isOpen: menuOpen, toggle: vi.fn(), close: vi.fn(), open: vi.fn() },
    chat: { isOpen: false, open: vi.fn(), close: vi.fn() },
    worldMap: { isOpen: mapOpen, toggle: vi.fn(), close: vi.fn(), open: vi.fn() },
  })

  beforeEach(() => {
    connection.handlers = null
    connection.sent.length = 0
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('菜单开着时鼠标点战场不再走位/攻击', () => {
    const scene = newScene()
    Object.assign(scene, ui(true, false))
    scene.mouse.presses.push({ button: 'right', wx: 10, wy: 20 })

    scene.handleMouse()

    expect(scene.pendingCmd).toBeNull()
    expect(scene.clickMark).toBeNull()
  })

  it('全屏地图开着时鼠标点战场不再走位/攻击', () => {
    const scene = newScene()
    Object.assign(scene, ui(false, true))
    scene.mouse.presses.push({ button: 'right', wx: 10, wy: 20 })

    scene.handleMouse()

    expect(scene.pendingCmd).toBeNull()
    expect(scene.clickMark).toBeNull()
  })

  it('全屏地图开着时游戏键就地清掉，不施放技能/不交互', () => {
    const scene = newScene()
    Object.assign(scene, ui(false, true))
    scene.pressSlot = vi.fn()
    scene.interactHere = vi.fn()
    scene.tryPickup = vi.fn()
    scene.useMedicine = vi.fn()
    scene.pendingCmd = null
    for (const code of ['Digit1', 'KeyE', 'KeyC', 'KeyD', 'KeyS']) {
      scene.keys.pressed.add(code)
    }

    scene.handleKeys()

    expect(scene.pressSlot).not.toHaveBeenCalled()
    expect(scene.interactHere).not.toHaveBeenCalled()
    expect(scene.tryPickup).not.toHaveBeenCalled()
    expect(scene.useMedicine).not.toHaveBeenCalled()
    expect(scene.pendingCmd).toBeNull()
    for (const code of ['Digit1', 'KeyE', 'KeyC', 'KeyD', 'KeyS']) {
      expect(scene.keys.consumePress(code)).toBe(false)
    }
  })

  it('全屏地图开着时 M 仍然开关地图', () => {
    const scene = newScene()
    Object.assign(scene, ui(false, true))
    scene.keys.pressed.add('KeyM')

    scene.handleKeys()

    expect(scene.worldMap.toggle).toHaveBeenCalledOnce()
    expect(scene.keys.consumePress('KeyM')).toBe(false)
  })

  it('全屏地图开着时触屏轻点与按钮边沿就地清掉', () => {
    const scene = newScene()
    Object.assign(scene, ui(false, true))
    scene.touchWanted = true
    scene.touchSeen = true
    scene.touchUi = {
      relayout: () => ({ stick: { x: 0, y: 0, r: 0 }, buttons: [] }),
      setVisible: vi.fn(),
      draw: vi.fn(),
    }
    scene.recon = {
      local: {
        x: 0, y: 0, skillCds: [0, 0, 0, 0, 0, 0, 0], level: 1,
        cls: 'jianshi', equipped: {}, statuses: [], attackCd: 0,
      },
    }
    scene.pendingCmd = null
    scene.touch.taps.push({ wx: 10, wy: 20 })
    scene.touch.edges.add('atk')

    scene.handleTouch(0)

    expect(scene.pendingCmd).toBeNull()
    expect(scene.touch.consumeTaps()).toEqual([])
    expect(scene.touch.consumePress('atk')).toBe(false)
  })
})

describe('GameScene 选中环', () => {
  beforeEach(() => {
    connection.handlers = null
    connection.sent.length = 0
    cursor.drawSelectRing.mockClear()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  function cursorScene(targetId: string | null, extra: Record<string, unknown> = {}): any {
    const scene = newScene()
    scene.time = { now: 1234 }
    scene.fxCursor = { clear: vi.fn() }
    scene.latestFields = []
    scene.renderFields = vi.fn()
    scene.aimingSlot = -1
    scene.clickMark = null
    scene.recon = { local: { targetId } }
    scene.latestMobs = []
    scene.latestRemotes = []
    scene.lastSelf = { duelFoe: null }
    Object.assign(scene, extra)
    return scene
  }

  it('锁定切磋对手时也画选中环', () => {
    const scene = cursorScene('foe-1', {
      latestRemotes: [{ id: 'foe-1', x: 100, y: 200, dead: false }],
      lastSelf: { duelFoe: 'foe-1' },
    })

    scene.renderCursor()

    expect(cursor.drawSelectRing).toHaveBeenCalledOnce()
    expect(cursor.drawSelectRing).toHaveBeenCalledWith(
      scene.fxCursor, 100, 200, PLAYER_R * 1.2, expect.any(Number),
    )
  })

  it('锁定怪时仍然画选中环', () => {
    const scene = cursorScene('mob-1', {
      latestMobs: [{ id: 'mob-1', x: 30, y: 40, dead: false }],
    })

    scene.renderCursor()

    expect(cursor.drawSelectRing).toHaveBeenCalledOnce()
    expect(cursor.drawSelectRing).toHaveBeenCalledWith(
      scene.fxCursor, 30, 40, MOB_R * 1.2, expect.any(Number),
    )
  })

  it('锁定的非切磋玩家不画选中环', () => {
    const scene = cursorScene('player-1', {
      latestRemotes: [{ id: 'player-1', x: 100, y: 200, dead: false }],
      lastSelf: { duelFoe: 'someone-else' },
    })

    scene.renderCursor()

    expect(cursor.drawSelectRing).not.toHaveBeenCalled()
  })
})

describe('GameScene 锁定规则审计', () => {
  beforeEach(() => {
    connection.handlers = null
    connection.sent.length = 0
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('pickMob 认怪，也认切磋对手', () => {
    const scene = newScene()
    scene.latestMobs = [{ id: 'mob-1', x: 10, y: 0, dead: false }] as any
    scene.latestRemotes = [{ id: 'foe-1', x: 20, y: 0 }] as any
    scene.lastSelf = { duelFoe: 'foe-1' }

    expect(scene.pickMob(10, 0)).toBe('mob-1')
    expect(scene.pickMob(20, 0)).toBe('foe-1')
  })

  it('pickMob 不认非切磋玩家', () => {
    const scene = newScene()
    scene.latestMobs = [] as any
    scene.latestRemotes = [{ id: 'player-1', x: 10, y: 0 }] as any
    scene.lastSelf = { duelFoe: 'someone-else' }

    expect(scene.pickMob(10, 0)).toBeNull()
  })

  it('pickMob 跳过已死的怪与对手', () => {
    const scene = newScene()
    scene.latestMobs = [{ id: 'mob-1', x: 10, y: 0, dead: true }] as any
    scene.latestRemotes = [{ id: 'foe-1', x: 20, y: 0, dead: true }] as any
    scene.lastSelf = { duelFoe: 'foe-1' }

    expect(scene.pickMob(10, 0)).toBeNull()
    expect(scene.pickMob(20, 0)).toBeNull()
  })

  it('targetPos 只认怪与切磋对手', () => {
    const scene = newScene()
    scene.recon = { local: { targetId: 'player-1' } }
    scene.latestMobs = [{ id: 'mob-1', x: 5, y: 5, dead: false }] as any
    scene.latestRemotes = [{ id: 'player-1', x: 10, y: 0 }] as any
    scene.lastSelf = { duelFoe: 'someone-else' }
    expect(scene.targetPos()).toBeNull()

    scene.lastSelf = { duelFoe: 'player-1' }
    expect(scene.targetPos()).toEqual({ x: 10, y: 0 })
  })

  it('targetPos 忽略已死的怪', () => {
    const scene = newScene()
    scene.recon = { local: { targetId: 'mob-1' } }
    scene.latestMobs = [{ id: 'mob-1', x: 5, y: 5, dead: true }] as any
    scene.lastSelf = { duelFoe: null }

    expect(scene.targetPos()).toBeNull()
  })

  it('lockCandidates 不含非切磋玩家，死怪留给 nearestLockable 过滤', () => {
    const scene = newScene()
    scene.latestMobs = [
      { id: 'mob-dead', x: 0, y: 0, dead: true },
      { id: 'mob-live', x: 10, y: 0, dead: false },
    ] as any
    scene.latestRemotes = [
      { id: 'player-1', x: 5, y: 0 },
      { id: 'foe-1', x: 20, y: 0 },
    ] as any
    scene.lastSelf = { duelFoe: 'foe-1' }

    expect(scene.lockCandidates().map((c: { id: string }) => c.id))
      .toEqual(['mob-dead', 'mob-live', 'foe-1'])
  })

  it('pressSlot 自动锁定只认怪与切磋对手', () => {
    const scene = newScene()
    scene.recon = {
      local: {
        cls: 'jianshi', level: 1, skillCds: [0, 0, 0, 0, 0, 0, 0],
        x: 0, y: 0, targetId: null,
      },
    }
    scene.lastSelf = { duelFoe: null }
    scene.notice = vi.fn()
    scene.pendingCmd = null
    scene.latestMobs = [{ id: 'mob-1', x: 30, y: 0, dead: false }] as any
    scene.latestRemotes = [{ id: 'player-1', x: 10, y: 0 }] as any

    scene.pressSlot(0)

    expect(scene.pendingCmd).toEqual({ type: 'cast', slot: 0, targetId: 'mob-1' })
  })

  it('pressSlot 附近只有非切磋玩家时不发命令', () => {
    const scene = newScene()
    scene.recon = {
      local: {
        cls: 'jianshi', level: 1, skillCds: [0, 0, 0, 0, 0, 0, 0],
        x: 0, y: 0, targetId: null,
      },
    }
    scene.lastSelf = { duelFoe: null }
    scene.notice = vi.fn()
    scene.pendingCmd = null
    scene.latestMobs = [] as any
    scene.latestRemotes = [{ id: 'player-1', x: 10, y: 0 }] as any

    scene.pressSlot(0)

    expect(scene.pendingCmd).toBeNull()
    expect(scene.notice).toHaveBeenCalledOnce()
  })

  it('attackNearest 跳过已死的怪', () => {
    const scene = newScene()
    scene.recon = { local: { x: 0, y: 0 } }
    scene.latestMobs = [
      { id: 'mob-dead', x: 1, y: 0, dead: true },
      { id: 'mob-live', x: 10, y: 0, dead: false },
    ] as any
    scene.pendingCmd = null

    scene.attackNearest()

    expect(scene.pendingCmd).toEqual({ type: 'attackTarget', id: 'mob-live' })
  })
})

describe('GameScene 重连遗留', () => {
  /** 走一遍真实的 create()，好拿到 Connection 的 onWelcome 句柄。 */
  function sceneForJoin(): any {
    const scene = newScene()
    const drawable = new Proxy({}, { get: () => () => drawable })
    Object.assign(scene, {
      cameras: {
        main: {
          setBounds() {}, centerOn() {}, scrollX: 0, scrollY: 0,
          width: 1280, height: 720, zoom: 1, worldView: {},
        },
      },
      add: { graphics: () => drawable, text: () => drawable, rectangle: () => drawable },
      scale: { on() {}, off() {}, width: 1280, height: 720, isFullscreen: false },
      events: { once() {} },
      tweens: { add() {}, killTweensOf() {} },
      time: { now: 0 },
      game: { loop: { delta: 16 } },
      bakeStatic() {},
      refreshInsets() {},
      notice: vi.fn(),
    })
    vi.spyOn(scene.keys, 'attach').mockImplementation(() => {})
    vi.spyOn(scene.mouse, 'attach').mockImplementation(() => {})
    vi.spyOn(scene.touch, 'attach').mockImplementation(() => {})
    vi.stubGlobal('window', { location: { search: '' } })
    vi.stubGlobal('navigator', { maxTouchPoints: 0 })
    scene.init({ nickname: '编排测试', cls: 'jianshi' })
    scene.create()
    return scene
  }

  const welcome = {
    t: 'welcome' as const, playerId: 'player-1', token: 'new-token',
    ver: PROTOCOL_VERSION, mapId: 'bajun-east', tickRate: 20,
  }

  beforeEach(() => {
    connection.handlers = null
    connection.sent.length = 0
    effects.playProjectileBurst.mockClear()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('重连后清掉旧的弹丸视图，不再补放爆点', () => {
    const scene = sceneForJoin()
    const body = { destroy: vi.fn() }
    const glow = { destroy: vi.fn() }
    scene.projViews = new Map([['proj-1', {
      body, glow, kind: 'chiyanxi', lastX: 10, lastY: 20, angle: 0,
    }]])

    connection.handlers!.onWelcome(welcome)

    expect(body.destroy).toHaveBeenCalledOnce()
    expect(glow.destroy).toHaveBeenCalledOnce()
    expect(scene.projViews.size).toBe(0)
    expect(effects.playProjectileBurst).not.toHaveBeenCalled()
  })

  it('重连后清掉旧的掉落与气泡视图', () => {
    const scene = sceneForJoin()
    const icon = { destroy: vi.fn() }
    const label = { destroy: vi.fn() }
    const text = { destroy: vi.fn() }
    const tail = { destroy: vi.fn() }
    scene.dropViews = new Map([['drop-1', { icon, label }]])
    scene.bubbles = new Map([['player-1', { text, tail, until: 0 }]])

    connection.handlers!.onWelcome(welcome)

    expect(icon.destroy).toHaveBeenCalledOnce()
    expect(label.destroy).toHaveBeenCalledOnce()
    expect(text.destroy).toHaveBeenCalledOnce()
    expect(tail.destroy).toHaveBeenCalledOnce()
    expect(scene.dropViews.size).toBe(0)
    expect(scene.bubbles.size).toBe(0)
  })
})

describe('GameScene 缩放监听生命周期', () => {
  function sceneWithCountingScale(): { scene: any; scale: any; shutdown: () => void } {
    const scene = newScene()
    const listeners = new Map<string, Set<() => void>>()
    let shutdown: () => void = () => {}
    const scale = {
      isFullscreen: false, width: 1280, height: 720,
      on(ev: string, fn: () => void) {
        if (!listeners.has(ev)) listeners.set(ev, new Set())
        listeners.get(ev)!.add(fn)
      },
      off(ev: string, fn: () => void) { listeners.get(ev)?.delete(fn) },
      count(ev: string) { return listeners.get(ev)?.size ?? 0 },
      emit(ev: string) { for (const fn of listeners.get(ev) ?? []) fn() },
    }
    const drawable = new Proxy({}, { get: () => () => drawable })
    Object.assign(scene, {
      cameras: {
        main: {
          setBounds() {}, centerOn() {}, scrollX: 0, scrollY: 0,
          width: 1280, height: 720, zoom: 1, worldView: {},
        },
      },
      add: { graphics: () => drawable, text: () => drawable, rectangle: () => drawable },
      scale,
      events: { once(_ev: string, fn: () => void) { shutdown = fn } },
      tweens: { add() {}, killTweensOf() {} },
      time: { now: 0 },
      game: { loop: { delta: 16 } },
      bakeStatic() {},
      refreshInsets: vi.fn(),
      layoutNotices: vi.fn(),
      notice: vi.fn(),
    })
    vi.spyOn(scene.keys, 'attach').mockImplementation(() => {})
    vi.spyOn(scene.mouse, 'attach').mockImplementation(() => {})
    vi.spyOn(scene.touch, 'attach').mockImplementation(() => {})
    vi.stubGlobal('window', { location: { search: '' } })
    vi.stubGlobal('navigator', { maxTouchPoints: 0 })
    scene.init({ nickname: '缩放测试', cls: 'jianshi' })
    scene.create()
    return { scene, scale, shutdown }
  }

  it('SHUTDOWN 后摘掉全部 scale 监听，重进游戏不会叠加 RESIZE 回调', () => {
    const { scale, shutdown } = sceneWithCountingScale()
    expect(scale.count('resize')).toBeGreaterThan(0)

    shutdown()

    expect(scale.count('resize')).toBe(0)
    expect(scale.count('enter')).toBe(0)
    expect(scale.count('leave')).toBe(0)
    expect(scale.count('unsupported')).toBe(0)
    expect(scale.count('failed')).toBe(0)
  })

  it('SHUTDOWN 后镜头状态复位，重进游戏不会从旧位置滑过来', () => {
    const { scene, shutdown } = sceneWithCountingScale()
    Object.assign(scene, {
      camReady: true, camX: 5000, camY: 3000,
      lookX: 120, lookY: -80, lastVelX: 900, lastVelY: 400,
      lastShakeAt: 12345,
      camBounds: { x: 1, y: 2, w: 3, h: 4 },
    })

    shutdown()

    // Scene.restart() 复用同一个实例：这些实例字段不清的话，重进第一帧
    // 会用上一局的逻辑中心当阻尼起点，镜头从旧地图位置一路滑到新角色身上
    expect(scene.camReady).toBe(false)
    expect(scene.camX).toBe(0)
    expect(scene.camY).toBe(0)
    expect(scene.lookX).toBe(0)
    expect(scene.lookY).toBe(0)
    expect(scene.lastVelX).toBe(0)
    expect(scene.lastVelY).toBe(0)
    expect(scene.lastShakeAt).toBe(0)
    expect(scene.camBounds).toEqual({ x: 0, y: 0, w: 0, h: 0 })
  })
})
