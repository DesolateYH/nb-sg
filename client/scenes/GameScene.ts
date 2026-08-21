import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import {
  INPUT_SEND_MS, INTERP_DELAY_MS, MOB_R, PICKUP_RANGE,
  PLAYER_H, PLAYER_W, SIM_DT,
} from '../../shared/constants'
import { itemName } from '../../shared/items'
import { BAJUN_EAST, pathTo, type MapDef } from '../../shared/map'
import { MOBS } from '../../shared/mobs'
import type {
  DropNet, FieldNet, GameEvent, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg,
} from '../../shared/protocol'
import type {
  ClassId, Command, Input, PlayerState, ProjKind, SimAction, Waypoint,
} from '../../shared/types'
import { KEY, Keys } from '../input/Keys'
import { Actions } from '../input/Actions'
import { Mouse } from '../input/Mouse'
import type { Touch } from '../input/Touch'
import { cameraZoomFor, isTouchDevice } from '../ui/layout'
import { ChatBox } from '../ui/ChatBox'
import { Menu } from '../ui/Menu'
import { Connection, serverUrl } from '../net/Connection'
import { Interpolator } from '../net/Interpolator'
import { Reconciler } from '../net/Reconciler'
import { drawBackdrop } from '../render/Backdrop'
import { drawGroundDetail } from '../render/ground'
import {
  drawHpBar, drawScenery, makeBody, makeHpBar, makeLabel, makeShadow,
} from '../render/Sprites'
import { stackLabels } from '../render/labels'
import { depthOf, screenY, visibleWorldRect, Y_SCALE } from '../render/project'
import { ActorAnim, FIGURE_TOP, MOB_TOP, drawMob, drawPlayer } from '../render/Actors'
import {
  drawCastTelegraphs, playCastEffect, playDeathPuff, playFootDust,
  playHitSpark, playProjectileBurst, popDamage,
  drawProjectile, projColor, projGlow, spawnProjectileTrail, type CasterPose,
} from '../render/Effects'
import { UI_EVENT, type UiScene } from './UiScene'

interface SceneData {
  nickname: string
  cls: ClassId
}

/** 受击闪白持续多久。70ms 太短，人形整体闪白时看不清，拉到 110 */
const FLASH_MS = 110

/** 闪白强度：结束前线性衰减，比"一开一关"更像被打了一下 */
function flashAmount(until: number, now: number): number {
  if (now >= until) return 0
  return Math.min(1, (until - now) / FLASH_MS)
}

interface RemoteView {
  /**
   * 怪的身体还是一个色块矩形；**玩家的身体整个画在 detail 里**，所以是 null。
   * 玩家换成人形之后矩形反而会从袍子里露出来，见 render/Actors.ts 的说明。
   */
  body: Phaser.GameObjects.Rectangle | null
  shadow: Phaser.GameObjects.Ellipse
  /** 人形 / 武器 / 配件。一人一块，深度跟着身体走，见 render/Actors.ts 的说明 */
  detail: Phaser.GameObjects.Graphics
  label: Phaser.GameObjects.Text
  bar: Phaser.GameObjects.Graphics
  /** 受击闪白后要还原成什么色（怪用）；玩家的闪白走 flashUntil */
  tint: number
  /** 受击闪白结束的时间戳，单位与 scene.time.now 一致 */
  flashUntil: number
  /** 步态、挥击、跑停缓动都攒在这里，一个角色一个 */
  anim: ActorAnim
}

interface ProjView {
  glow: Phaser.GameObjects.Arc
  /** 弹丸本体。形状按 kind 画，每帧重画一次以更新朝向 */
  body: Phaser.GameObjects.Graphics
  kind: ProjKind
  /** 上一帧的位置，用来推朝向。协议里没有速度字段 */
  lastX: number
  lastY: number
  angle: number
}

const SMOOTH_MS = 100
const DRIFT_SNAP_PX = 2

/**
 * 阴影半径用渲染宽度的一半，与身体对齐；碰撞半径 PLAYER_R 是模拟层的事。
 * 怪的颜色与尺寸不在这儿——每种怪各有一套，见 MOBS[type] 的 tint/rw/rh。
 */
const PLAYER_R_VISUAL = PLAYER_W / 2

export class GameScene extends Phaser.Scene {
  private nickname = ''
  private cls: ClassId = 'jianshi'
  private myId = ''

  private keys = new Keys()
  private mouse = new Mouse()
  /** 键盘边沿与触屏按钮边沿的合流源。GameScene 因此没有任何设备判断 */
  private actions!: Actions
  /**
   * 触屏输入源，键鼠端为 null。
   * **惰性解析而不是在 create 里取**：main.ts 先注册 'game'，所以 GameScene
   * 的 create 比 UiScene 的先跑，那一刻 touchInput 还是 null。
   * 走 getter 就与两个 Scene 的 create 顺序无关。
   */
  private touchCache: Touch | null = null
  /** 上一帧发出去的摇杆方向。只在变化时发命令，见 update() */
  private lastSentDir: number | null = null
  private conn!: Connection
  private recon = new Reconciler()
  private interp = new Interpolator<PlayerNet>()

  private acc = 0
  private seq = 0
  private outbox: Input[] = []
  private lastSendAt = 0
  /** true 表示本地状态尚未建立（首次进入或刚重连），下一个快照用来重建 */
  private needsResync = true

  private offsetX = 0
  private offsetY = 0
  private offsetLeftMs = 0

  /** 本帧待发的命令。一帧最多一条，被第一个子步消费 */
  private pendingCmd: Command | null = null
  /** 技能落点指示器是否激活（只有狂炎涌需要） */
  private aiming = false
  /** 本帧采样出的远端玩家与怪，供拾取、追击与渲染共用 */
  private latestRemotes: PlayerNet[] = []
  private latestMobs: MobNet[] = []
  private clickMark: { x: number; y: number; until: number } | null = null

  private myFlashUntil = 0
  private myAnim!: ActorAnim
  private myShadow!: Phaser.GameObjects.Ellipse
  private myDetail!: Phaser.GameObjects.Graphics
  private myLabel!: Phaser.GameObjects.Text
  private myBar!: Phaser.GameObjects.Graphics
  private remotes = new Map<string, RemoteView>()
  private mobInterp = new Interpolator<MobNet>()
  private mobViews = new Map<string, RemoteView>()
  /** 弹丸速度快、生命短，不做插值，直接用最新帧 */
  private latestProjectiles: ProjNet[] = []
  /** 阵法是常驻实体（活 duration 秒），每帧重画，不做插值 */
  private latestFields: FieldNet[] = []
  private projViews = new Map<string, ProjView>()
  /** 蓄气落点预警：一块常驻 Graphics 每帧重画，不按人建对象 */
  private fxTelegraph!: Phaser.GameObjects.Graphics
  /** 选中环、点击标记、技能指示圈，同样是一块常驻 Graphics */
  private fxCursor!: Phaser.GameObjects.Graphics
  /** 出画目标箭头旁的距离数字。一块常驻 Text，不按帧建对象 */
  private offscreenLabel!: Phaser.GameObjects.Text
  private fxFrame = 0
  private lastSelf: SelfNet | null = null
  private chat!: ChatBox
  private bubbles = new Map<string, { text: Phaser.GameObjects.Text; until: number }>()
  private latestDrops: DropNet[] = []
  private dropViews = new Map<string, { box: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }>()
  private menu!: Menu

  constructor() {
    super('game')
  }

  init(data: SceneData): void {
    this.nickname = data.nickname
    this.cls = data.cls
  }

  create(): void {
    const map = BAJUN_EAST
    // 摄像机活在投影空间：纵向被压过 Y_SCALE，边界要跟着压
    this.cameras.main.setBounds(0, 0, map.width, map.height * Y_SCALE)
    this.applyCameraZoom()
    this.scale.on('resize', () => this.applyCameraZoom())
    this.bakeStatic(map)

    this.fxTelegraph = this.add.graphics().setDepth(-5)
    this.fxCursor = this.add.graphics().setDepth(-4)
    this.offscreenLabel = this.add
      .text(0, 0, '', { fontSize: '11px', color: '#ffb3ab' })
      .setOrigin(0.5).setDepth(-3).setVisible(false)
    this.myShadow = makeShadow(this, PLAYER_R_VISUAL)
    this.myDetail = this.add.graphics()
    this.myAnim = new ActorAnim(this.myId ?? 'self')
    this.myLabel = makeLabel(this, this.nickname)
    this.myBar = makeHpBar(this, PLAYER_W)

    // Hud 不在这里 —— 它连同系统提示一起活在 UiScene（相机 zoom 恒 1）。
    // Menu 留在这儿：它是原生 DOM 覆盖层，本来就不受相机缩放影响。
    this.menu = new Menu(this.keys, (m) => this.conn.send(m))

    this.keys.attach()
    this.actions = new Actions(this.keys, () => this.touch)
    this.mouse.attach(this)
    this.chat = new ChatBox((text) => this.conn.send({ t: 'chat', text }), this.keys)

    this.conn = new Connection(serverUrl(), {
      onWelcome: (m) => {
        this.myId = m.playerId
        localStorage.setItem('sg_token', m.token)
        // 重连后本地状态与插值缓冲全部作废，由下一个快照重建。
        // seq 也要归零：新连接的服务端去重游标是 -1。
        this.needsResync = true
        this.seq = 0
        this.outbox = []
        this.interp.clear()
        this.mobInterp.clear()
        // needsResync 期间 update 直接 return，这几块得手动擦掉旧的一帧
        this.fxTelegraph.clear()
        this.fxCursor.clear()
        this.pendingCmd = null
        this.aiming = false
        // 重连后摇杆记账作废：不清的话手指还按着时 dir 与 lastSentDir 相等，
        // 新连接上再也发不出那条 moveDir，角色就站着不动了
        this.lastSentDir = null
        this.clickMark = null
        this.latestMobs = []
        this.latestRemotes = []
        this.latestFields = []
      },
      onSnapshot: (m) => this.applySnapshot(m),
      onChat: (m) => this.showBubble(m.playerId, m.text),
      onEvent: (m) => this.showEvent(m.ev),
      onError: (m) => this.notice(m.message),
      onReconnecting: (n) => this.notice(`连接中断，正在重连（第 ${n} 次）…`),
      onGiveUp: () => this.notice('连接断开，请刷新页面'),
    })

    const token = localStorage.getItem('sg_token') ?? undefined
    this.conn.open({ nickname: this.nickname, cls: this.cls, token })

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.keys.detach()
      this.mouse.detach(this)
      this.conn.close()
    })
  }

  private applySnapshot(m: Extract<ServerMsg, { t: 'snapshot' }>): void {
    const mine = m.players.find((p) => p.id === this.myId)
    if (!mine) return

    if (this.needsResync) {
      this.recon.init(this.netToState(mine, m.self))
      this.needsResync = false
    } else {
      const prevX = this.recon.local.x
      const prevY = this.recon.local.y
      const drift = this.recon.reconcile(mine, m.self, m.ackSeq, BAJUN_EAST, this.targetPos())
      if (drift > DRIFT_SNAP_PX) {
        // 大幅纠偏：视觉位置先留在原处，再用 100ms 平滑追上，避免可见瞬移
        this.offsetX = prevX - this.recon.local.x
        this.offsetY = prevY - this.recon.local.y
        this.offsetLeftMs = SMOOTH_MS
      }
    }

    this.interp.push(performance.now(), m.players.filter((p) => p.id !== this.myId))
    this.mobInterp.push(performance.now(), m.mobs)
    this.latestProjectiles = m.projectiles
    this.latestFields = m.fields
    this.latestDrops = m.drops
    this.lastSelf = m.self
  }

  /**
   * 系统提示由 UiScene 画（它的相机 zoom 恒为 1），这里只发事件。
   * 队列、寿命、淡出、条数上限那套逻辑整体搬去了 UiScene。
   */
  private notice(text: string): void {
    this.events.emit(UI_EVENT.notice, text)
  }

  private showEvent(ev: GameEvent): void {
    if (ev.type === 'cast') {
      // 自己的招在 predict 时就播过了；这里再播一遍会变成双影
      if (ev.playerId === this.myId) return
      this.remotes.get(ev.playerId)?.anim.strike(this.time.now)
      playCastEffect(this, ev)
      return
    }
    if (ev.type === 'damage') {
      const onMe = ev.targetKind === 'player' && ev.targetId === this.myId
      // 「打实了」的门槛按等级无关的绝对值定：25 以上算重击。
      // 低级普攻十几点，技能几十点，这条线正好把两者分开。
      const heavy = ev.amount >= 25
      popDamage(this, ev.x, ev.y, ev.amount, onMe ? '#ff6b6b' : '#ffe27a', heavy)
      playHitSpark(this, ev.x, ev.y, onMe ? 0xff6b6b : 0xfff0b0, heavy)
      this.flashTarget(ev.targetKind, ev.targetId)
      // 屏幕震动**只在自己被打时**触发。每次打中怪都震会立刻晕
      // 手机是握在手里的，同样幅度体感更强，砍半
      const shakeK = isTouchDevice() ? 0.5 : 1
      if (onMe) this.cameras.main.shake(heavy ? 150 : 90, (heavy ? 0.006 : 0.003) * shakeK)
    }
    if (ev.type === 'heal' && ev.amount > 0) {
      this.floatText(ev.x, ev.y, `+${ev.amount}`, '#7bf5a8')
    }
    if (ev.type === 'death') {
      this.puffTarget(ev.kind, ev.id)
    }
    if (ev.type === 'levelup' && ev.playerId === this.myId) {
      this.notice(`升级！Lv.${ev.level}`)
    }
    if (ev.type === 'learn' && ev.playerId === this.myId) {
      this.notice(`习得招式：${ev.skillName}`)
    }
    if (ev.type === 'notice' && ev.playerId === this.myId) {
      this.notice(ev.text)
    }
  }

  /** 受击闪白。视图还没建出来（怪在屏幕外）就什么都不做 */
  private flashTarget(kind: 'mob' | 'player', id: string): void {
    if (kind === 'mob') {
      const v = this.mobViews.get(id)
      if (v) v.flashUntil = this.time.now + FLASH_MS
      return
    }
    if (id === this.myId) {
      this.myFlashUntil = this.time.now + FLASH_MS
      return
    }
    const v = this.remotes.get(id)
    if (v) v.flashUntil = this.time.now + FLASH_MS
  }

  /** 死亡消散 */
  private puffTarget(kind: 'mob' | 'player', id: string): void {
    if (kind === 'mob') {
      const net = this.latestMobs.find((e) => e.id === id)
      if (!net) return
      const cfg = MOBS[net.type]
      // 用**这只怪自己的那块 Graphics**演死亡，而不是另画一个通用的灰方块。
      // 原来怪一死视图立刻 destroy、只留一个矩形残影，读起来是「凭空消失」。
      // 现在把视图从 mobViews 里摘走（renderMobs 就不再管它），
      // 原地压扁淡出：纵向塌到 0.3、横向撑到 1.15，就是「瘫下去」。
      // 能这么做的前提是几何画在局部坐标、缩放绕自身原点——见 renderMobs 的注释。
      const v = this.mobViews.get(id)
      if (v) {
        this.mobViews.delete(id)
        v.label.destroy()
        v.bar.destroy()
        v.shadow.destroy()
        this.tweens.add({
          targets: v.detail,
          scaleY: 0.3, scaleX: 1.15, alpha: 0,
          duration: 380, ease: 'Cubic.easeIn',
          onComplete: () => v.detail.destroy(),
        })
        // 脚下扬两团土。playDeathPuff 那个通用灰方块不再需要——
        // 上面的压扁淡出就是它想表达的东西，而且是这只怪自己的形体
        playFootDust(this, net.x - cfg.rw * 0.25, net.y)
        playFootDust(this, net.x + cfg.rw * 0.25, net.y)
      }
      return
    }
    if (id === this.myId) {
      const p = this.recon.local
      playDeathPuff(this, p.x, p.y, PLAYER_W, PLAYER_H, CLASSES[this.cls].tint)
      return
    }
    const net = this.latestRemotes.find((e) => e.id === id)
    const v = this.remotes.get(id)
    if (net && v) playDeathPuff(this, net.x, net.y, PLAYER_W, PLAYER_H, v.tint)
  }

  private floatText(x: number, y: number, text: string, color: string): void {
    const sy = screenY(y) - PLAYER_H
    const t = this.add
      .text(x, sy, text, { fontSize: '15px', color })
      .setOrigin(0.5, 1)
      .setDepth(1000000)
    this.tweens.add({
      targets: t, y: sy - 34, alpha: 0, duration: 700,
      onComplete: () => t.destroy(),
    })
  }

  private netToState(net: PlayerNet, self: SelfNet): PlayerState {
    const moveTarget = self.moveTarget ? { ...self.moveTarget } : null
    return {
      id: net.id, nickname: net.nickname, cls: net.cls,
      x: net.x, y: net.y, vx: net.vx, vy: net.vy,
      facing: net.facing,
      hp: net.hp, maxHp: net.maxHp,
      level: net.level, exp: self.exp, wuzhu: self.wuzhu,
      hasSkill: self.hasSkill, inventory: self.inventory,
      moveTarget,
      // path 是派生状态、不进协议：重连或首次进场时按服务端的落点重算
      path: moveTarget ? pathTo(BAJUN_EAST, net.x, net.y, moveTarget.x, moveTarget.y) : [],
      targetId: self.targetId,
      // 摇杆方向的权威值随快照来（见 SelfNet.moveDir）
      moveDir: self.moveDir,
      castTarget: null,
      attackCd: self.attackCd, skillCd: self.skillCd,
      stun: net.stun, slow: net.slow, castRemain: self.castRemain,
      respawn: net.respawn, dead: net.dead, anim: net.anim,
    }
  }

  /** 锁定目标此刻在哪。客户端只有插值后的怪位置，误差上限见 StepCtx.targetPos 的注释 */
  private targetPos(): Waypoint | null {
    const id = this.recon.local.targetId
    if (!id) return null
    const m = this.latestMobs.find((e) => e.id === id)
    return m && !m.dead ? { x: m.x, y: m.y } : null
  }

  /** 世界坐标下离点击最近的怪。半径给 10px 余量，不然小怪很难点中 */
  private pickMob(wx: number, wy: number): string | null {
    let best: string | null = null
    let bestD = MOB_R + 10
    for (const m of this.latestMobs) {
      if (m.dead) continue
      const d = Math.hypot(m.x - wx, m.y - wy)
      if (d > bestD) continue
      bestD = d
      best = m.id
    }
    return best
  }

  /**
   * 把本帧的鼠标按下翻成一条命令。一帧只留最后一条——
   * 一个子步只能带一条命令，多的必然被覆盖，早丢早省事。
   */
  private handleMouse(): void {
    for (const press of this.mouse.consume()) {
      if (this.chat.isOpen) continue

      if (this.aiming) {
        // 指示器状态：左键确认落点，右键取消
        if (press.button === 'left') {
          this.pendingCmd = { type: 'cast', x: press.wx, y: press.wy }
        }
        this.aiming = false
        continue
      }

      if (press.button !== 'right') continue
      const id = this.pickMob(press.wx, press.wy)
      if (id) {
        this.pendingCmd = { type: 'attackTarget', id }
      } else {
        this.pendingCmd = { type: 'moveTo', x: press.wx, y: press.wy }
        this.clickMark = { x: press.wx, y: press.wy, until: performance.now() + 400 }
      }
    }
  }

  private get touch(): Touch | null {
    if (this.touchCache) return this.touchCache
    this.touchCache = (this.scene.get('ui') as UiScene | undefined)?.touchInput ?? null
    return this.touchCache
  }

  /** 这个职业的技能要不要玩家指方向或落点 */
  private get skillNeedsAim(): boolean {
    const kind = CLASSES[this.recon.local.cls].skill.kind
    return kind === 'ground_aoe' || kind === 'line_aoe' || kind === 'arrow_field'
  }

  /** 指示器是否该画。键鼠靠 aiming 标志，触屏靠「手指还按在技能按钮上」 */
  private get isAiming(): boolean {
    return this.aiming || this.touch?.aimView != null
  }

  /**
   * 瞄准指向的世界坐标。
   *
   * 键鼠：鼠标所在的世界点。
   * 触屏：手指在技能按钮上的拖动偏移。**纵向必须先除 Y_SCALE 再归一化**——
   *   屏幕纵向被压过 0.6，先归一化再除会把方向也一起歪掉；而拖动强度
   *   （0..1）单独乘射程，所以拖到底就是满射程。
   */
  private aimWorldPoint(range: number): Waypoint {
    const p = this.recon.local
    const av = this.touch?.aimView
    if (!av) {
      const ptr = this.input.activePointer
      return { x: ptr.worldX, y: ptr.worldY / Y_SCALE }
    }
    const wdx = av.nx
    const wdy = av.ny / Y_SCALE
    const d = Math.hypot(wdx, wdy)
    if (d < 1e-6) return { x: p.x, y: p.y }
    const mag = Math.min(1, Math.hypot(av.nx, av.ny))
    return { x: p.x + (wdx / d) * mag * range, y: p.y + (wdy / d) * mag * range }
  }

  /** Q 键 / 技能按钮。需要落点的技能先进指示器，其余立即释放 */
  private pressSkill(): void {
    if (!this.recon.local.hasSkill) {
      this.notice('还没学会招式')
      return
    }
    // 需要玩家指方向或指落点的技能先进指示器：
    // ground_aoe 要落点，line_aoe 要方向，arrow_field 要放置点
    if (this.skillNeedsAim) {
      this.aiming = true
      return
    }
    this.pendingCmd = { type: 'cast' }
  }

  /**
   * 自动索敌：**可视矩形内**、离自己最近的活怪。
   *
   * 限在可视矩形内是必须的而不是优化：竖屏横向只看到约 ±210 世界单位，
   * 而游侠射程 330、阴阳士 280。不限的话会锁到画面外的怪，
   * 玩家看着自己在原地打空气。
   */
  private autoTarget(): string | null {
    const me = this.recon.local
    const r = visibleWorldRect(this.cameras.main, MOB_R)
    let best: string | null = null
    let bestD = Infinity
    for (const m of this.latestMobs) {
      if (m.dead) continue
      if (m.x < r.x0 || m.x > r.x1 || m.y < r.y0 || m.y > r.y1) continue
      const d = Math.hypot(m.x - me.x, m.y - me.y)
      if (d < bestD) {
        bestD = d
        best = m.id
      }
    }
    return best
  }

  /**
   * 触屏输入翻成命令。**摇杆方向只在变化时发**：
   * MAX_CMDS_PER_SEC 是 20，每帧都发会被服务端的命令闸抹成 null。
   */
  private handleTouch(): void {
    const t = this.touch
    if (!t) return

    t.needsAim = this.recon.local.hasSkill && this.skillNeedsAim

    const dir = t.moveDir
    if (dir !== this.lastSentDir) {
      // 松手（dir 变 null）发 stop，不为「停」再造一种命令
      this.pendingCmd = dir === null ? { type: 'stop' } : { type: 'moveDir', dir }
      this.lastSentDir = dir
    }

    if (t.consumeAttack()) {
      const id = this.autoTarget()
      if (id) this.pendingCmd = { type: 'attackTarget', id }
      else this.notice('附近没有目标')
    }

    // 右半屏空白轻点 = 手动切目标。点空地不做移动——移动归摇杆
    for (const tap of t.consumeTaps()) {
      const wp = this.cameras.main.getWorldPoint(tap.x, tap.y)
      const id = this.pickMob(wp.x, wp.y / Y_SCALE)
      if (id) this.pendingCmd = { type: 'attackTarget', id }
    }

    const rel = t.consumeAimRelease()
    if (rel) {
      const spec = CLASSES[this.recon.local.cls].skill
      const range = 'range' in spec ? spec.range : 0
      const l = this.aimLandingFrom(rel, range)
      this.pendingCmd = l ? { type: 'cast', x: l.x, y: l.y } : { type: 'cast' }
    }
  }

  /** 松手那一刻的偏移 → 世界落点。偏移太小当作「原地放」，返回 null */
  private aimLandingFrom(rel: { dx: number; dy: number }, range: number): Waypoint | null {
    const p = this.recon.local
    const wdx = rel.dx
    const wdy = rel.dy / Y_SCALE
    const d = Math.hypot(wdx, wdy)
    if (d < 4) return null
    const mag = Math.min(1, Math.hypot(rel.dx, rel.dy) / 72)
    return { x: p.x + (wdx / d) * mag * range, y: p.y + (wdy / d) * mag * range }
  }

  /** 触屏端相机按短边缩放；桌面端恒为 1，现有观感一个像素都不动 */
  private applyCameraZoom(): void {
    const v = { w: this.scale.width, h: this.scale.height }
    this.cameras.main.setZoom(cameraZoomFor(v, isTouchDevice()))
  }

  update(time: number, delta: number): void {
    if (this.needsResync) return

    // 菜单只有键盘入口：触屏走 index.html 里那条 DOM 任务栏，
    // 它自己的 click 监听直接调 menu.toggle，不经过这里。
    if (this.keys.consumePress(KEY.menu)) this.menu.toggle('char')
    if (this.actions.consume('bag')) this.menu.toggle('bag')
    // 菜单开着时 Esc 收起它。下面那几个游戏按键在菜单开着时根本到不了这儿——
    // Keys 的 uiActive 闸把它们挡在 window 监听那一层了
    if (this.menu.isOpen && this.keys.consumePress(KEY.cancel)) this.menu.close()
    if (!this.chat.isOpen && !this.menu.isOpen && this.actions.consume('chat')) this.chat.open()
    if (this.actions.consume('pickup')) this.tryPickup()
    if (this.actions.consume('medicine')) this.useMedicine()
    if (this.actions.consume('skill')) this.pressSkill()
    if (this.actions.consume('stop')) this.pendingCmd = { type: 'stop' }

    // 先采样：下面的子步循环要用 latestMobs 解析追击目标的位置，
    // 采样晚一步就会用上一帧的数据
    const now = performance.now()
    this.latestRemotes = this.interp.sample(now - INTERP_DELAY_MS)
    this.latestMobs = this.mobInterp.sample(now - INTERP_DELAY_MS)

    this.handleMouse()
    this.handleTouch()

    // 固定步长采样：与服务器的 SIM_DT 逐位一致，是预测能收敛的前提
    this.acc += delta / 1000
    let guard = 0
    while (this.acc >= SIM_DT && guard < 8) {
      // 一帧的命令只喂给第一个子步，其余子步 cmd 为 null
      const cmd = this.pendingCmd
      this.pendingCmd = null
      const input: Input = { seq: this.seq++, cmd }
      // 本地出招不等服务器回包，预测出动作就立刻播特效
      for (const a of this.recon.predict(input, BAJUN_EAST, this.targetPos())) {
        this.playLocalCast(a)
      }
      this.outbox.push(input)
      this.acc -= SIM_DT
      guard++
    }
    if (guard >= 8) this.acc = 0 // 页面切走后回来，丢弃积压而不是暴冲

    if (time - this.lastSendAt >= INPUT_SEND_MS && this.outbox.length > 0) {
      this.conn.send({ t: 'input', inputs: this.outbox })
      this.outbox = []
      this.lastSendAt = time
    }

    this.keys.clearPresses()
    this.renderSelf(delta)
    this.renderRemotes()
    this.renderMobs()
    this.renderProjectiles()
    this.renderDrops()
    this.renderBubbles()
    this.renderTelegraphs()
    this.renderCursor()

    if (this.lastSelf) {
      const p = this.recon.local
      // HUD 与背包由 UiScene 画（它的相机 zoom 恒为 1），这里只发数据
      this.events.emit(UI_EVENT.hud, {
        hp: p.hp, maxHp: p.maxHp, level: p.level,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu, hasSkill: this.lastSelf.hasSkill,
        attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
      })
      this.menu.update({
        cls: p.cls, nickname: this.nickname, level: p.level,
        hp: p.hp, maxHp: p.maxHp,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu, hasSkill: this.lastSelf.hasSkill,
        inventory: this.lastSelf.inventory,
      })
      if (this.touch) {
        const c = CLASSES[p.cls]
        this.events.emit(UI_EVENT.controls, {
          attackName: c.attackName, attackCd: p.attackCd,
          skillName: c.skillName, skillCd: p.skillCd, hasSkill: this.lastSelf.hasSkill,
          medicineCount: this.lastSelf.inventory
            .filter((s) => s.itemId === 'jinchuangyao')
            .reduce((n, s) => n + s.count, 0),
          // 拾取按钮只在脚边真有东西时出现，省一个常驻按钮
          pickupAvailable: this.nearestDropId() !== null,
        })
      }
    }
  }

  /**
   * 本地预测出的一次出招。守卫条件与服务端 pushCastEvent 保持一致，
   * 否则会出现「服务器没结算，本地却闪了一下」。
   */
  private playLocalCast(a: SimAction): void {
    const p = this.recon.local
    if (p.dead) return
    // castDone 是蓄气结束那一步，与无蓄气的 skill 一样算技能
    const which: 'attack' | 'skill' = a.type === 'attack' ? 'attack' : 'skill'
    if (which === 'skill' && !p.hasSkill) return
    // 挥击动作从这一刻起算。守卫条件必须和上面几个 return 一致，
    // 否则没打出去的招也会挥一下手
    this.myAnim.strike(this.time.now)
    playCastEffect(this, {
      cls: p.cls, which, facing: p.facing,
      x: p.x + this.offsetX, y: p.y + this.offsetY,
      tx: a.type === 'attack' ? undefined : a.tx,
      ty: a.type === 'attack' ? undefined : a.ty,
    })
  }

  /** 蓄气中的落点预警圈：本地看 castRemain，远端看公开的 anim */
  private renderTelegraphs(): void {
    const poses: CasterPose[] = []
    const me = this.recon.local
    if (!me.dead && me.castRemain > 0) {
      poses.push({
        cls: me.cls, facing: me.facing,
        x: me.x + this.offsetX, y: me.y + this.offsetY,
        tx: me.castTarget?.x, ty: me.castTarget?.y,
      })
    }
    // 远端玩家蓄气时拿不到落点（那是私有字段），退化成沿朝向的射程端点
    for (const net of this.latestRemotes) {
      if (net.dead || net.anim !== 'cast') continue
      poses.push({ cls: net.cls, x: net.x, y: net.y, facing: net.facing })
    }
    drawCastTelegraphs(this.fxTelegraph, poses, performance.now())
  }

  /**
   * 阵法的常驻表现。它不是即抛特效——活 duration 秒，所以得每帧重画。
   * 画的就是判定用的那个圆（半径直接来自快照），加一圈插在地上的箭。
   */
  private renderFields(): void {
    const g = this.fxCursor
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180)
    for (const f of this.latestFields) {
      const sy = screenY(f.y)
      g.fillStyle(0xcfd8c4, 0.09 + 0.05 * pulse)
      g.fillEllipse(f.x, sy, f.radius * 2, f.radius * 2 * Y_SCALE)
      g.lineStyle(2, 0xe8e2d0, 0.45 + 0.3 * pulse)
      g.strokeEllipse(f.x, sy, f.radius * 2, f.radius * 2 * Y_SCALE)
      // 圈上插一排箭，读作「这儿驻了一队弓手」
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8
        const ax = f.x + Math.cos(a) * f.radius * 0.82
        const ay = sy + Math.sin(a) * f.radius * 0.82 * Y_SCALE
        g.lineStyle(2, 0x8a6a45, 0.85)
        g.lineBetween(ax, ay, ax, ay - 13)
        g.fillStyle(0xffffff, 0.8)
        g.fillTriangle(ax, ay - 17, ax - 2.5, ay - 12, ax + 2.5, ay - 12)
      }
    }
  }

  /** 选中目标的高亮环、点击落点标记、技能指示器 */
  /**
   * 锁定目标跑出画面时，在画面边缘朝它的方向画一个小箭头 + 距离。
   *
   * 竖屏横向只看到约 ±210 世界单位，而游侠射程 330、阴阳士 280——
   * 目标出画是常态而不是异常，不画的话玩家不知道自己在打谁。
   * 这是 spec 第 4.3 节两条补偿里的第二条。
   */
  private renderOffscreenMark(
    g: Phaser.GameObjects.Graphics, tx: number, ty: number,
  ): void {
    const r = visibleWorldRect(this.cameras.main, MOB_R)
    if (tx >= r.x0 && tx <= r.x1 && ty >= r.y0 && ty <= r.y1) return

    const p = this.recon.local
    // 方向在**屏幕空间**算：世界方向经 Y_SCALE 压过才是玩家看到的角度
    const sdx = tx - p.x
    const sdy = (ty - p.y) * Y_SCALE
    const d = Math.hypot(sdx, sdy)
    if (d < 1) return
    const ux = sdx / d
    const uy = sdy / d

    // 落在可视矩形内缩一圈的椭圆上，靠边但不贴边
    const halfW = ((r.x1 - r.x0) / 2) * 0.82
    const halfH = (((r.y1 - r.y0) / 2) * Y_SCALE) * 0.82
    const k = Math.min(Math.abs(halfW / ux) || Infinity, Math.abs(halfH / uy) || Infinity)
    const cx = p.x + ux * k
    const cy = screenY(p.y) + uy * k

    const size = 11
    const nx = -uy
    const ny = ux
    g.fillStyle(0xff6b5c, 0.92)
    g.fillTriangle(
      cx + ux * size, cy + uy * size,
      cx - ux * size * 0.5 + nx * size * 0.6, cy - uy * size * 0.5 + ny * size * 0.6,
      cx - ux * size * 0.5 - nx * size * 0.6, cy - uy * size * 0.5 - ny * size * 0.6,
    )
    // 世界距离用世界坐标算，不能用上面压过的 sdy
    const worldD = Math.round(Math.hypot(tx - p.x, ty - p.y))
    this.offscreenLabel.setVisible(true)
      .setPosition(cx - ux * size * 2.2, cy - uy * size * 2.2)
      .setText(`${worldD}`)
  }

  private renderCursor(): void {
    const g = this.fxCursor
    g.clear()
    this.offscreenLabel.setVisible(false)
    // 阵法先画，压在光标提示之下
    this.renderFields()

    const id = this.recon.local.targetId
    if (id) {
      const m = this.latestMobs.find((e) => e.id === id)
      if (m && !m.dead) {
        g.lineStyle(2, 0xff6b5c, 0.9)
        g.strokeEllipse(m.x, screenY(m.y), MOB_R * 2.4, MOB_R * 2.4 * Y_SCALE)
        this.renderOffscreenMark(g, m.x, m.y)
      }
    }

    if (this.clickMark) {
      if (performance.now() > this.clickMark.until) {
        this.clickMark = null
      } else {
        g.lineStyle(2, 0x9ad8ff, 0.8)
        g.strokeEllipse(this.clickMark.x, screenY(this.clickMark.y), 26, 26 * Y_SCALE)
      }
    }

    if (this.isAiming) {
      const p = this.recon.local
      const spec = CLASSES[p.cls].skill
      if (spec.kind === 'ground_aoe') {
        g.lineStyle(2, 0xffb35c, 0.55)
        g.strokeEllipse(p.x, screenY(p.y), spec.range * 2, spec.range * 2 * Y_SCALE)
      } else if (spec.kind === 'arrow_field') {
        // 阵法：画放置射程圈 + 鼠标处的落点圈，两个圈都用判定值
        g.lineStyle(2, 0xffb35c, 0.4)
        g.strokeEllipse(p.x, screenY(p.y), spec.range * 2, spec.range * 2 * Y_SCALE)
        const aim = this.aimWorldPoint(spec.range)
        const dx = aim.x - p.x
        const dy = aim.y - p.y
        const d = Math.hypot(dx, dy)
        const k = d > spec.range && d > 0.001 ? spec.range / d : 1
        const lx = p.x + dx * k
        const ly = p.y + dy * k
        g.lineStyle(2, 0xe8e2d0, 0.7)
        g.strokeEllipse(lx, screenY(ly), spec.radius * 2, spec.radius * 2 * Y_SCALE)
      } else if (spec.kind === 'line_aoe') {
        // 线形技能的指示器要跟着鼠标转，否则玩家不知道自己在往哪儿放
        const aim = this.aimWorldPoint(spec.range)
        const a = Math.atan2(aim.y - p.y, aim.x - p.x)
        const ux = Math.cos(a)
        const uy = Math.sin(a)
        const hw = spec.width / 2
        const pts = [
          [p.x - uy * hw, p.y + ux * hw],
          [p.x + ux * spec.range - uy * hw, p.y + uy * spec.range + ux * hw],
          [p.x + ux * spec.range + uy * hw, p.y + uy * spec.range - ux * hw],
          [p.x + uy * hw, p.y - ux * hw],
        ].map(([bx, by]) => new Phaser.Geom.Point(bx, screenY(by)))
        g.lineStyle(2, 0xffd766, 0.6)
        g.strokePoints(pts, true)
      }
    }
  }

  /** D 键对应《QQ三国》快捷栏热键 3，用背包里第一个金创药 */
  private useMedicine(): void {
    if (!this.lastSelf) return
    const slot = this.lastSelf.inventory.findIndex((s) => s.itemId === 'jinchuangyao')
    if (slot < 0) {
      this.notice('没有金创药')
      return
    }
    this.conn.send({ t: 'useItem', slot })
  }

  /**
   * 把三层静态内容（底色 / 地被物 / 障碍与道具）**烤进一张 RenderTexture**。
   *
   * 为什么必须烤：这三层都是 create() 里画一次、之后永不变化的 Graphics，
   * 但 Phaser 每帧都会重走它们的绘制指令表。地被物那一层单独就有上万条指令
   * （4xx 个簇 × 每簇 6~16 件 + 上千个路印），实测同屏只有一个玩家、八只怪时
   * 帧率就掉到 52~56。烤成一张贴图之后每帧只剩一次贴图绘制。
   *
   * 能一起烤是因为**这三层的深度都在所有实体之下**（drawScenery 用的是
   * depthOf(0) - 1）。房子不会遮住站在它后面的角色，这是既有的取舍
   * （见 drawScenery 的注释：前后关系靠各自的地面阴影表达），烤贴图不改变它。
   *
   * 尺寸 2400 × 1440（世界宽 × 世界高 × Y_SCALE），约 13MB 显存，可以接受。
   * screenY(0) === 0，所以贴图左上角就是 (0, 0)，和 Graphics 的坐标 1:1 对齐。
   */
  private bakeStatic(map: MapDef): void {
    const layers = [
      drawBackdrop(this, map),
      drawGroundDetail(this, map),
      drawScenery(this, map),
    ]
    const rt = this.add
      .renderTexture(0, 0, map.width, map.height * Y_SCALE)
      .setOrigin(0, 0)
      .setDepth(-100000)
    for (const g of layers) {
      rt.draw(g)
      g.destroy()
    }
  }

  private renderSelf(delta: number): void {
    const p = this.recon.local
    if (this.offsetLeftMs > 0) {
      this.offsetLeftMs = Math.max(0, this.offsetLeftMs - delta)
      const k = this.offsetLeftMs / SMOOTH_MS
      this.offsetX *= k
      this.offsetY *= k
    } else {
      this.offsetX = 0
      this.offsetY = 0
    }

    const x = p.x + this.offsetX
    const y = p.y + this.offsetY
    const sy = screenY(y)
    const d = depthOf(y)

    this.myShadow.setPosition(x, sy).setDepth(d - 1).setAlpha(p.dead ? 0.1 : 0.32)
    if (p.dead) {
      this.myLabel.setText(`${this.nickname}（${p.respawn.toFixed(1)}s 后复活）`)
    } else if (this.myLabel.text !== this.nickname) {
      this.myLabel.setText(this.nickname)
    }
    // 几何画在**局部坐标**、Graphics 自己定位。这样才能整体 setScale ——
    // 死亡塌陷、受击挤压这类动作都要缩放，而缩放是绕 Graphics 自己的原点做的，
    // 几何用绝对坐标的话会绕世界原点缩放，整个人会飞到地图角上去。
    this.myDetail.setPosition(x, sy).setDepth(d)
    const a = this.myAnim.sample(this.time.now, delta, p.anim)
    if (a.footfall) playFootDust(this, x, y)
    drawPlayer(this.myDetail, p.cls, {
      sx: 0, sy: 0, facing: p.facing, anim: p.anim, dead: p.dead,
      t: a.t, run: a.run, swing: a.swing,
      flash: flashAmount(this.myFlashUntil, this.time.now),
    })
    // 血条与名字都挂在人形头顶之上。写死 PLAYER_H 会糊在脸上，见 FIGURE_TOP
    this.myLabel.setPosition(x, sy + FIGURE_TOP - 20).setDepth(d + 1)
    this.myBar.setDepth(d + 1)
    drawHpBar(this.myBar, x, sy + FIGURE_TOP - 8, p.hp / p.maxHp)
    this.cameras.main.centerOn(x, sy)
  }

  private renderRemotes(): void {
    const seen = new Set<string>()

    for (const net of this.latestRemotes) {
      seen.add(net.id)
      let view = this.remotes.get(net.id)
      if (!view) {
        view = {
          body: null,   // 玩家整个人形画在 detail 里
          shadow: makeShadow(this, PLAYER_R_VISUAL),
          detail: this.add.graphics(),
          label: makeLabel(this, net.nickname),
          bar: makeHpBar(this, PLAYER_W),
          tint: CLASSES[net.cls].tint,
          flashUntil: 0,
          anim: new ActorAnim(net.id),
        }
        this.remotes.set(net.id, view)
      }
      const sy = screenY(net.y)
      const d = depthOf(net.y)
      view.shadow.setPosition(net.x, sy).setDepth(d - 1).setAlpha(net.dead ? 0.1 : 0.32)
      view.detail.setPosition(net.x, sy).setDepth(d)
      const a = view.anim.sample(this.time.now, this.game.loop.delta, net.anim)
      if (a.footfall) playFootDust(this, net.x, net.y)
      drawPlayer(view.detail, net.cls, {
        sx: 0, sy: 0, facing: net.facing, anim: net.anim, dead: net.dead,
        t: a.t, run: a.run, swing: a.swing,
        flash: flashAmount(view.flashUntil, this.time.now),
      })
      view.label.setPosition(net.x, sy + FIGURE_TOP - 20).setDepth(d + 1)
      view.bar.setDepth(d + 1)
      drawHpBar(view.bar, net.x, sy + FIGURE_TOP - 8, net.hp / net.maxHp)
    }

    for (const [id, view] of this.remotes) {
      if (seen.has(id)) continue
      view.body?.destroy()
      view.shadow.destroy()
      view.detail.destroy()
      view.label.destroy()
      view.bar.destroy()
      this.remotes.delete(id)
    }
  }

  private renderMobs(): void {
    const seen = new Set<string>()

    for (const net of this.latestMobs) {
      if (net.dead) continue
      seen.add(net.id)
      const cfg = MOBS[net.type]
      let view = this.mobViews.get(net.id)
      if (!view) {
        view = {
          body: null,   // 整只怪画在 detail 里，身体不再是一个色块矩形
          shadow: makeShadow(this, cfg.rw / 2),
          detail: this.add.graphics(),
          label: makeLabel(this, cfg.name),
          bar: makeHpBar(this, cfg.rw),
          tint: cfg.tint,
          flashUntil: 0,
          anim: new ActorAnim(net.id),
        }
        this.mobViews.set(net.id, view)
      }
      const sy = screenY(net.y)
      const d = depthOf(net.y)
      // 每只怪自己带阴影（蜿蜒的蛇要沿身体铺一串），所以这个共享的椭圆关掉
      view.shadow.setVisible(false)
      view.detail.setPosition(net.x, sy).setDepth(d)
      const ma = view.anim.sample(this.time.now, this.game.loop.delta, net.anim)
      drawMob(view.detail, cfg.shape, cfg.tint, {
        sx: 0, sy: 0, facing: net.facing, anim: net.anim, dead: net.dead,
        t: ma.t, run: ma.run, swing: ma.swing,
        flash: flashAmount(view.flashUntil, this.time.now),
      })
      // 蛇矮、貂长、猴高，名字与血条得跟各自的**视觉**高度走。
      // 不能用 cfg.rh —— 那是碰撞盒的渲染尺寸，和「头顶在哪」没有固定关系
      const top = sy - MOB_TOP[cfg.shape] - 10
      view.label.setPosition(net.x, top - 4).setDepth(d + 1)
      view.bar.setDepth(d + 1)
      drawHpBar(view.bar, net.x, top, net.hp / net.maxHp)
    }

    for (const [id, view] of this.mobViews) {
      if (seen.has(id)) continue
      view.body?.destroy()
      view.shadow.destroy()
      view.detail.destroy()
      view.label.destroy()
      view.bar.destroy()
      this.mobViews.delete(id)
    }
  }

  /** C 键：捡起拾取范围内最近的一件掉落物（键位照搬原作） */
  /**
   * 拾取范围内最近的掉落物 id，没有就 null。
   * 抽出来是给触屏的拾取按钮用——它只在这个值非 null 时才出现。
   */
  private nearestDropId(): string | null {
    const p = this.recon.local
    let best: string | null = null
    let bestD = PICKUP_RANGE
    for (const d of this.latestDrops) {
      const dist = Math.hypot(d.x - p.x, d.y - p.y)
      if (dist > bestD) continue
      bestD = dist
      best = d.id
    }
    return best
  }

  private tryPickup(): void {
    const id = this.nearestDropId()
    if (id) this.conn.send({ t: 'pickup', dropId: id })
  }

  private renderDrops(): void {
    const seen = new Set<string>()
    for (const d of this.latestDrops) {
      seen.add(d.id)
      let view = this.dropViews.get(d.id)
      if (!view) {
        const box = this.add
          .rectangle(0, 0, 14, 14, d.itemId === 'wuzhu' ? 0xe8c86a : 0xa9d6ff)
          .setOrigin(0.5, 1)
        // 垫一块半透明底板。掉落物常常就在自己脚下，名字背后不是草地
        // 就是别人的名字或血条，纯文字在这些底上都读不清
        const label = this.add
          .text(0, 0, d.itemId === 'wuzhu' ? `五铢 ×${d.count}` : itemName(d.itemId),
            {
              fontSize: '11px', color: '#cbd3e6',
              backgroundColor: 'rgba(12,15,22,0.72)', padding: { x: 3, y: 1 },
            })
          .setOrigin(0.5, 1)
        view = { box, label }
        this.dropViews.set(d.id, view)
      }
      const sy = screenY(d.y)
      const depth = depthOf(d.y)
      view.box.setPosition(d.x, sy).setDepth(depth)
      // y 交给 stackLabels 定。一只怪的整张掉落表坐标完全相同，
      // 直接按 sy - 18 摆会把 6 行字压成一条白杠
      view.label.setPosition(d.x, sy - 18).setDepth(depth + 1)
    }

    const stacked = stackLabels(
      this.latestDrops.map((d) => {
        const view = this.dropViews.get(d.id)!
        return { key: d.id, x: d.x, y: screenY(d.y) - 18, w: view.label.width }
      }),
    )
    for (const [id, y] of stacked) this.dropViews.get(id)!.label.setY(y)

    for (const [id, view] of this.dropViews) {
      if (seen.has(id)) continue
      view.box.destroy()
      view.label.destroy()
      this.dropViews.delete(id)
    }
  }

  private showBubble(playerId: string, text: string): void {
    const old = this.bubbles.get(playerId)
    if (old) old.text.destroy()
    // 用 Phaser Text 渲染，文本不经过任何 HTML 插入路径
    const t = this.add
      .text(0, 0, text, {
        fontSize: '13px', color: '#101218',
        backgroundColor: '#e9edf6', padding: { x: 7, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(1000001)
    this.bubbles.set(playerId, { text: t, until: performance.now() + 5000 })
  }

  private renderBubbles(): void {
    const now = performance.now()
    const posOf = (id: string): { x: number; y: number } | null => {
      if (id === this.myId) {
        const p = this.recon.local
        return { x: p.x, y: screenY(p.y) - PLAYER_H - 28 }
      }
      const r = this.latestRemotes.find((e) => e.id === id)
      return r ? { x: r.x, y: screenY(r.y) - PLAYER_H - 28 } : null
    }

    for (const [id, b] of this.bubbles) {
      const pos = posOf(id)
      if (now > b.until || !pos) {
        b.text.destroy()
        this.bubbles.delete(id)
        continue
      }
      b.text.setPosition(pos.x, pos.y)
    }
  }

  private renderProjectiles(): void {
    const seen = new Set<string>()
    this.fxFrame++
    for (const pr of this.latestProjectiles) {
      seen.add(pr.id)
      const sy = screenY(pr.y, PLAYER_H * 0.5)
      let view = this.projViews.get(pr.id)
      if (!view) {
        view = {
          glow: this.add.circle(pr.x, sy, 14, projColor(pr.kind), projGlow(pr.kind)),
          body: this.add.graphics(),
          kind: pr.kind,
          lastX: pr.x, lastY: pr.y,
          angle: 0,
        }
        this.projViews.set(pr.id, view)
      }
      const d = depthOf(pr.y) + 2
      // 朝向按位移推。位移太小（刚生成那一帧）就沿用上一帧的角度，
      // 不然弹丸会在出生时抖一下
      const dx = pr.x - view.lastX
      const dy = (pr.y - view.lastY) * Y_SCALE
      if (Math.hypot(dx, dy) > 0.5) view.angle = Math.atan2(dy, dx)
      view.lastX = pr.x
      view.lastY = pr.y
      view.body.setPosition(pr.x, sy).setDepth(d).setRotation(view.angle)
      drawProjectile(view.body, pr.kind, this.time.now / 1000)
      view.glow.setPosition(pr.x, sy).setDepth(d - 1)
      view.glow.setScale(0.9 + 0.15 * Math.sin(this.fxFrame * 0.4))
      // 隔帧留一颗残影就够看出轨迹，每帧留会糊成一条实线
      if (this.fxFrame % 2 === 0) spawnProjectileTrail(this, pr.x, pr.y, pr.kind)
    }
    for (const [id, view] of this.projViews) {
      if (seen.has(id)) continue
      // core.y 是屏幕坐标，playProjectileBurst 要世界坐标，反算回去
      playProjectileBurst(this, view.lastX, view.lastY, view.kind)
      view.body.destroy()
      view.glow.destroy()
      this.projViews.delete(id)
    }
  }
}
