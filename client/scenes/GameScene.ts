import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import {
  INPUT_SEND_MS, INTERP_DELAY_MS, MOB_H, MOB_W, PICKUP_RANGE,
  PLAYER_H, PLAYER_W, SIM_DT, VIEW_H,
} from '../../shared/constants'
import { itemName } from '../../shared/items'
import { BAJUN_EAST } from '../../shared/map'
import { MOBS } from '../../shared/mobs'
import type {
  DropNet, GameEvent, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg,
} from '../../shared/protocol'
import type { ClassId, Input, PlayerState, ProjKind, SimAction } from '../../shared/types'
import { KEY, Keys } from '../input/Keys'
import { ChatBox } from '../ui/ChatBox'
import { InventoryPanel } from '../ui/Inventory'
import { Connection, serverUrl } from '../net/Connection'
import { Interpolator } from '../net/Interpolator'
import { Reconciler } from '../net/Reconciler'
import { drawBackdrop } from '../render/Backdrop'
import { drawHpBar, drawPlatforms, makeBody, makeHpBar, makeLabel } from '../render/Sprites'
import {
  drawCastTelegraphs, flashHit, playCastEffect, playDeathPuff, playProjectileBurst,
  projColor, spawnProjectileTrail, type CasterPose,
} from '../render/Effects'
import { Hud } from '../ui/Hud'

interface SceneData {
  nickname: string
  cls: ClassId
}

interface RemoteView {
  body: Phaser.GameObjects.Rectangle
  label: Phaser.GameObjects.Text
  bar: Phaser.GameObjects.Graphics
  /** 受击闪白后要还原成什么色 */
  tint: number
}

interface ProjView {
  core: Phaser.GameObjects.Arc
  glow: Phaser.GameObjects.Arc
  kind: ProjKind
}

const SMOOTH_MS = 100
const DRIFT_SNAP_PX = 2
const MOB_TINT = 0xc4574a

export class GameScene extends Phaser.Scene {
  private nickname = ''
  private cls: ClassId = 'jianshi'
  private myId = ''

  private keys = new Keys()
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

  private myBody!: Phaser.GameObjects.Rectangle
  private myLabel!: Phaser.GameObjects.Text
  private myBar!: Phaser.GameObjects.Graphics
  private remotes = new Map<string, RemoteView>()
  private mobInterp = new Interpolator<MobNet>()
  private mobViews = new Map<string, RemoteView>()
  /** 弹丸速度快、生命短，不做插值，直接用最新帧 */
  private latestProjectiles: ProjNet[] = []
  private projViews = new Map<string, ProjView>()
  /** 蓄气落点预警：一块常驻 Graphics 每帧重画，不按人建对象 */
  private fxTelegraph!: Phaser.GameObjects.Graphics
  private fxFrame = 0
  private hud!: Hud
  private lastSelf: SelfNet | null = null
  private chat!: ChatBox
  private bubbles = new Map<string, { text: Phaser.GameObjects.Text; until: number }>()
  private latestDrops: DropNet[] = []
  private dropViews = new Map<string, { box: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }>()
  private bag!: InventoryPanel

  constructor() {
    super('game')
  }

  init(data: SceneData): void {
    this.nickname = data.nickname
    this.cls = data.cls
  }

  create(): void {
    const map = BAJUN_EAST
    this.cameras.main.setBounds(0, 0, map.width, map.height)
    drawBackdrop(this, map)
    drawPlatforms(this, map)

    this.fxTelegraph = this.add.graphics().setDepth(-5)
    this.myBody = makeBody(this, PLAYER_W, PLAYER_H, CLASSES[this.cls].tint)
    this.myLabel = makeLabel(this, this.nickname)
    this.myBar = makeHpBar(this, PLAYER_W)

    this.hud = new Hud(this, this.cls, this.nickname)
    this.bag = new InventoryPanel(this)

    this.keys.attach()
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
        // needsResync 期间 update 直接 return，预警圈不会被重画，得手动擦掉旧的一帧
        this.fxTelegraph.clear()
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
      const drift = this.recon.reconcile(mine, m.self, m.ackSeq, BAJUN_EAST)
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
    this.latestDrops = m.drops
    this.lastSelf = m.self
  }

  private notice(text: string): void {
    this.add
      .text(this.scale.width / 2, 90, text, { fontSize: '18px', color: '#ffd479' })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(120)
  }

  private showEvent(ev: GameEvent): void {
    if (ev.type === 'cast') {
      // 自己的招在 predict 时就播过了；这里再播一遍会变成双影
      if (ev.playerId === this.myId) return
      playCastEffect(this, ev)
      return
    }
    if (ev.type === 'damage') {
      this.floatText(ev.x, ev.y, `-${ev.amount}`, ev.targetKind === 'player' ? '#ff7a7a' : '#ffe27a')
      this.flashTarget(ev.targetKind, ev.targetId)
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
      if (v) flashHit(this, v.body, MOB_TINT)
      return
    }
    if (id === this.myId) {
      flashHit(this, this.myBody, CLASSES[this.cls].tint)
      return
    }
    const v = this.remotes.get(id)
    if (v) flashHit(this, v.body, v.tint)
  }

  /** 死亡消散 */
  private puffTarget(kind: 'mob' | 'player', id: string): void {
    if (kind === 'mob') {
      const v = this.mobViews.get(id)
      if (v) playDeathPuff(this, v.body.x, v.body.y, MOB_W, MOB_H, MOB_TINT)
      return
    }
    if (id === this.myId) {
      const p = this.recon.local
      playDeathPuff(this, p.x, p.y, PLAYER_W, PLAYER_H, CLASSES[this.cls].tint)
      return
    }
    const v = this.remotes.get(id)
    if (v) playDeathPuff(this, v.body.x, v.body.y, PLAYER_W, PLAYER_H, v.tint)
  }

  private floatText(x: number, y: number, text: string, color: string): void {
    const t = this.add.text(x, y, text, { fontSize: '15px', color }).setOrigin(0.5, 1).setDepth(50)
    this.tweens.add({
      targets: t, y: y - 34, alpha: 0, duration: 700,
      onComplete: () => t.destroy(),
    })
  }

  private netToState(net: PlayerNet, self: SelfNet): PlayerState {
    return {
      id: net.id, nickname: net.nickname, cls: net.cls,
      x: net.x, y: net.y, vx: net.vx, vy: net.vy,
      facing: net.facing, onGround: false,
      hp: net.hp, maxHp: net.maxHp, atk: CLASSES[net.cls].atk,
      level: net.level, exp: self.exp, wuzhu: self.wuzhu,
      hasSkill: self.hasSkill, inventory: self.inventory,
      attackCd: self.attackCd, skillCd: self.skillCd,
      stun: net.stun, slow: net.slow, castRemain: self.castRemain,
      respawn: net.respawn, dead: net.dead, anim: net.anim,
    }
  }

  update(time: number, delta: number): void {
    if (this.needsResync) return

    if (!this.chat.isOpen && this.keys.consumePress(KEY.chat)) this.chat.open()
    if (this.keys.consumePress(KEY.pickup)) this.tryPickup()
    if (this.keys.consumePress(KEY.bag)) this.bag.toggle()
    if (this.keys.consumePress(KEY.useMedicine)) this.useMedicine()

    // 固定步长采样：与服务器的 SIM_DT 逐位一致，是预测能收敛的前提
    this.acc += delta / 1000
    let guard = 0
    while (this.acc >= SIM_DT && guard < 8) {
      const input: Input = { seq: this.seq++, ...this.keys.sample() }
      // 本地出招不等服务器回包，预测出动作就立刻播特效
      for (const a of this.recon.predict(input, BAJUN_EAST)) this.playLocalCast(a)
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
    const remotes = this.renderRemotes()
    this.renderMobs()
    this.renderProjectiles()
    this.renderDrops()
    this.renderBubbles(remotes)
    this.renderTelegraphs(remotes)

    if (this.lastSelf) {
      const p = this.recon.local
      this.hud.update({
        hp: p.hp, maxHp: p.maxHp, level: p.level,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu, hasSkill: this.lastSelf.hasSkill,
        attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
      })
      this.bag.update(this.lastSelf.inventory, this.lastSelf.wuzhu)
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
    playCastEffect(this, {
      cls: p.cls, which, facing: p.facing,
      x: p.x + this.offsetX, y: p.y + this.offsetY,
    })
  }

  /** 蓄气中的落点预警圈：本地看 castRemain，远端看公开的 anim */
  private renderTelegraphs(remotes: PlayerNet[]): void {
    const poses: CasterPose[] = []
    const me = this.recon.local
    if (!me.dead && me.castRemain > 0) {
      poses.push({
        cls: me.cls, facing: me.facing,
        x: me.x + this.offsetX, y: me.y + this.offsetY,
      })
    }
    for (const net of remotes) {
      if (net.dead || net.anim !== 'cast') continue
      poses.push({ cls: net.cls, x: net.x, y: net.y, facing: net.facing })
    }
    drawCastTelegraphs(this.fxTelegraph, poses, performance.now())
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
    this.myBody.setPosition(x, y)
    this.myBody.setAlpha(p.dead ? 0.3 : 1)
    if (p.dead) {
      this.myLabel.setText(`${this.nickname}（${p.respawn.toFixed(1)}s 后复活）`)
    } else if (this.myLabel.text !== this.nickname) {
      this.myLabel.setText(this.nickname)
    }
    this.myLabel.setPosition(x + PLAYER_W / 2, y - 8)
    drawHpBar(this.myBar, x, y - 6, p.hp / p.maxHp)
    this.cameras.main.centerOn(x + PLAYER_W / 2, VIEW_H / 2)
  }

  private renderRemotes(): PlayerNet[] {
    const items = this.interp.sample(performance.now() - INTERP_DELAY_MS)
    const seen = new Set<string>()

    for (const net of items) {
      seen.add(net.id)
      let view = this.remotes.get(net.id)
      if (!view) {
        view = {
          body: makeBody(this, PLAYER_W, PLAYER_H, CLASSES[net.cls].tint),
          label: makeLabel(this, net.nickname),
          bar: makeHpBar(this, PLAYER_W),
          tint: CLASSES[net.cls].tint,
        }
        this.remotes.set(net.id, view)
      }
      view.body.setPosition(net.x, net.y)
      view.body.setAlpha(net.dead ? 0.3 : 1)
      view.label.setPosition(net.x + PLAYER_W / 2, net.y - 8)
      drawHpBar(view.bar, net.x, net.y - 6, net.hp / net.maxHp)
    }

    for (const [id, view] of this.remotes) {
      if (seen.has(id)) continue
      view.body.destroy()
      view.label.destroy()
      view.bar.destroy()
      this.remotes.delete(id)
    }

    return items
  }

  private renderMobs(): void {
    const items = this.mobInterp.sample(performance.now() - INTERP_DELAY_MS)
    const seen = new Set<string>()

    for (const net of items) {
      if (net.dead) continue
      seen.add(net.id)
      let view = this.mobViews.get(net.id)
      if (!view) {
        view = {
          body: makeBody(this, MOB_W, MOB_H, MOB_TINT),
          label: makeLabel(this, MOBS[net.type].name),
          bar: makeHpBar(this, MOB_W),
          tint: MOB_TINT,
        }
        this.mobViews.set(net.id, view)
      }
      view.body.setPosition(net.x, net.y)
      view.label.setPosition(net.x + MOB_W / 2, net.y - 8)
      drawHpBar(view.bar, net.x, net.y - 6, net.hp / net.maxHp)
    }

    for (const [id, view] of this.mobViews) {
      if (seen.has(id)) continue
      view.body.destroy()
      view.label.destroy()
      view.bar.destroy()
      this.mobViews.delete(id)
    }
  }

  /** C 键：捡起拾取范围内最近的一件掉落物（键位照搬原作） */
  private tryPickup(): void {
    const p = this.recon.local
    const cx = p.x + PLAYER_W / 2
    const cy = p.y + PLAYER_H / 2
    let best: DropNet | null = null
    let bestD = PICKUP_RANGE
    for (const d of this.latestDrops) {
      const dist = Math.hypot(d.x - cx, d.y - cy)
      if (dist <= bestD) {
        bestD = dist
        best = d
      }
    }
    if (best) this.conn.send({ t: 'pickup', dropId: best.id })
  }

  private renderDrops(): void {
    const seen = new Set<string>()
    for (const d of this.latestDrops) {
      seen.add(d.id)
      let view = this.dropViews.get(d.id)
      if (!view) {
        const box = this.add
          .rectangle(0, 0, 14, 14, d.itemId === 'wuzhu' ? 0xe8c86a : 0xa9d6ff)
          .setOrigin(0.5, 1).setDepth(15)
        const label = this.add
          .text(0, 0, d.itemId === 'wuzhu' ? `五铢 ×${d.count}` : itemName(d.itemId),
            { fontSize: '11px', color: '#cbd3e6' })
          .setOrigin(0.5, 1).setDepth(15)
        view = { box, label }
        this.dropViews.set(d.id, view)
      }
      view.box.setPosition(d.x + MOB_W / 2, d.y + MOB_H)
      view.label.setPosition(d.x + MOB_W / 2, d.y + MOB_H - 16)
    }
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
      .setDepth(60)
    this.bubbles.set(playerId, { text: t, until: performance.now() + 5000 })
  }

  private renderBubbles(remotes: PlayerNet[]): void {
    const now = performance.now()
    const posOf = (id: string): { x: number; y: number } | null => {
      if (id === this.myId) {
        const p = this.recon.local
        return { x: p.x + PLAYER_W / 2, y: p.y - 26 }
      }
      const r = remotes.find((e) => e.id === id)
      return r ? { x: r.x + PLAYER_W / 2, y: r.y - 26 } : null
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
      let view = this.projViews.get(pr.id)
      if (!view) {
        const color = projColor(pr.kind)
        view = {
          glow: this.add.circle(pr.x, pr.y, 15, color, 0.22).setDepth(19),
          core: this.add.circle(pr.x, pr.y, 7, color).setDepth(20),
          kind: pr.kind,
        }
        this.projViews.set(pr.id, view)
      }
      view.core.setPosition(pr.x, pr.y)
      view.glow.setPosition(pr.x, pr.y)
      view.glow.setScale(0.9 + 0.15 * Math.sin(this.fxFrame * 0.4))
      // 隔帧留一颗残影就够看出轨迹，每帧留会糊成一条实线
      if (this.fxFrame % 2 === 0) spawnProjectileTrail(this, pr.x, pr.y, pr.kind)
    }
    for (const [id, view] of this.projViews) {
      if (seen.has(id)) continue
      playProjectileBurst(this, view.core.x, view.core.y, view.kind)
      view.core.destroy()
      view.glow.destroy()
      this.projViews.delete(id)
    }
  }
}
