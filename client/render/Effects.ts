import Phaser from 'phaser'
import { CLASSES, moveOf, type AttackSpec } from '../../shared/classes'
import { PLAYER_H, PLAYER_R } from '../../shared/constants'
import { BAJUN_EAST } from '../../shared/map'
import { clampToRange } from '../../shared/aim'
import { projColorOf, projPhysicalOf } from '../../shared/proj'
import type { ClassId, ProjKind } from '../../shared/types'
import { depthOf, screenY, Y_SCALE } from './project'
import { CHARGE_R0, chargeMotes } from './castCharge'
import {
  canBorrowFx, damagePopDrift, damagePopFontSize, deathPuffDust, DEATH_PUFF_DUST,
  hitSparkAngles, levelUpRing, LEVEL_UP_RINGS, safeDriftSeed, slamChunks, SLAM_CHUNKS,
  sparkScatter,
} from './impactFeel'

/**
 * 技能特效。与 Sprites.ts 一样属于渲染层，纯 Graphics/Shape + Tween 画，不用任何素材。
 *
 * 铁律：**几何一律从 CLASSES[cls] 的 AttackSpec 现算**，这个文件里不写死任何半径、
 * 射程、作用范围。圆形范围一律用 spec.radius / spec.range，落点用事件带的 tx/ty，
 * 与 combatResolve 里的算式逐字对应。数值改了（有人在调 shared/classes.ts），
 * 特效自动跟着变，这里一行都不用动。
 *
 * 俯视角的一条附加铁律：**世界里的圆在屏幕上必须画成椭圆**（纵向压 Y_SCALE）。
 * 画成正圆会跟实际判定范围对不上，而「画的就是判定框本身」是这套特效的验收方式。
 *
 * 生命周期：每个特效都是即抛的 GameObject，统统挂 tween 的 onComplete 里 destroy，
 * 不进任何长期容器，多人同时放技能也只是多几个短命对象。
 */

/** 角色与弹丸之上、飘字之下 */
const DEPTH_FX = 100000
/** 贴地表现（落点预警、爆炸底盘、射程圈）压在所有角色底下，不挡人 */
const DEPTH_FX_GROUND = -5

/** 特效大致挂在身体中段的高度上，别贴在脚底 */
const FX_LIFT = PLAYER_H * 0.5

export interface CastFx {
  cls: ClassId
  /** 技能栏槽位；**普攻是 -1**。特效按它从 CLASSES 取 spec */
  slot: number
  /** 玩家圆心的世界坐标，与 PlayerNet.x/y 同一坐标系 */
  x: number
  y: number
  /** 朝向弧度 */
  facing: number
  /** 技能落点，只有 ground_aoe 用 */
  tx?: number
  ty?: number
}

/**
 * 高频特效的对象池。
 *
 * 为什么只有飘字和火花进池：混战里每 tick 好几条伤害，而 Phaser 的 `Text`
 * 每次新建都要建一张 canvas 纹理并上传到 GPU —— 这是整个客户端里单次成本
 * 最高的一个动作。`Graphics` 便宜一些，但火花和飘字是一比一出现的。
 *
 * 技能特效（playCastEffect 那一族）**不进池**：每种几何都不同，池化等于
 * 给每种效果各开一个池，复杂度换不回收益 —— 出招频率比挨打低一个量级。
 *
 * 池空时**直接跳过这一条**，不新建。一屏 24 个飘字之外的那几条本来也读不清，
 * 而「最多 24 个」是一个守得住的上界，「需要多少建多少」不是。
 *
 * 池按场景存：切场景后旧对象已经销毁，不能跨场景复用。
 */
const POOL_TEXTS = 24
const POOL_GRAPHICS = 16

interface FxPool {
  texts: Phaser.GameObjects.Text[]
  graphics: Phaser.GameObjects.Graphics[]
}
const pools = new WeakMap<Phaser.Scene, FxPool>()

function poolOf(scene: Phaser.Scene): FxPool {
  let p = pools.get(scene)
  if (!p) {
    p = { texts: [], graphics: [] }
    pools.set(scene, p)
  }
  return p
}

/** 借一个 Text。池空（同屏已经有 24 个飘字）时返回 null —— 调用方跳过这一条 */
function borrowText(scene: Phaser.Scene): Phaser.GameObjects.Text | null {
  const p = poolOf(scene)
  const t = p.texts.pop()
  if (t) return t.setVisible(true).setActive(true)
  // 池是**惰性**建的：这里数的是「已经借出去多少」。用一个自增计数比
  // 预先建 24 个更省 —— 大多数会话根本到不了上限
  const live = (scene.data?.get('fxTextLive') as number | undefined) ?? 0
  if (!canBorrowFx(live, POOL_TEXTS)) return null
  scene.data?.set('fxTextLive', live + 1)
  return scene.add.text(0, 0, '', {}).setDepth(1000000)
}

function returnText(scene: Phaser.Scene, t: Phaser.GameObjects.Text): void {
  scene.tweens.killTweensOf(t)
  t.setVisible(false).setActive(false).setAlpha(1).setScale(1).setAngle(0)
  poolOf(scene).texts.push(t)
}

/** 借一个 Graphics。语义与 borrowText 一致 */
function borrowGraphics(scene: Phaser.Scene): Phaser.GameObjects.Graphics | null {
  const p = poolOf(scene)
  const g = p.graphics.pop()
  if (g) return g.setVisible(true).setActive(true)
  const live = (scene.data?.get('fxGfxLive') as number | undefined) ?? 0
  if (!canBorrowFx(live, POOL_GRAPHICS)) return null
  scene.data?.set('fxGfxLive', live + 1)
  return scene.add.graphics()
}

function returnGraphics(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics): void {
  scene.tweens.killTweensOf(g)
  g.clear()
  g.setVisible(false).setActive(false).setAlpha(1).setScale(1).setPosition(0, 0)
  poolOf(scene).graphics.push(g)
}

/**
 * 场景 shutdown 时调用。Phaser 复用 Scene 实例，重进后池里那些 GameObject
 * 已被销毁，继续借会拿到死对象；live 计数不清零也会让池永远建不出新对象。
 */
export function disposeFxPool(scene: Phaser.Scene): void {
  pools.delete(scene)
  scene.data?.set('fxTextLive', 0)
  scene.data?.set('fxGfxLive', 0)
}

/**
 * 弹丸配色，renderProjectiles 与枪口特效共用一处。
 * **表在 shared/proj.ts** —— 配色与「是不是物理弹丸」是招式表的性质，
 * 放在那边才能由测试和 dmgType 钉在一起。
 */
export function projColor(kind: ProjKind): number {
  return projColorOf(kind)
}

/** 播完自毁。所有特效都从这里退场，避免漏 destroy */
function fadeOut(
  scene: Phaser.Scene,
  obj: Phaser.GameObjects.GameObject,
  cfg: Record<string, unknown>,
): void {
  scene.tweens.add({ targets: obj, ...cfg, onComplete: () => obj.destroy() })
}

/** 世界里半径 r 的实心圆 → 屏幕上的椭圆 */
function worldDisc(
  scene: Phaser.Scene, x: number, y: number, r: number, color: number, alpha: number,
): Phaser.GameObjects.Ellipse {
  return scene.add.ellipse(x, screenY(y), r * 2, r * 2 * Y_SCALE, color, alpha)
}

/** 世界里半径 r 的圆环 → 屏幕上的椭圆描边。扩张动画靠 tween scale，不是 tween radius */
function worldRing(
  scene: Phaser.Scene, x: number, y: number, r: number, width: number, color: number,
): Phaser.GameObjects.Ellipse {
  const e = scene.add.ellipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
  e.setFillStyle()
  e.setStrokeStyle(width, color, 1)
  return e
}

/**
 * 一撮向外飞散的小点。**参数是屏幕坐标**——火星是纯装饰，
 * 不需要跟判定范围对齐，留在屏幕空间里算最省事。
 */
function sparks(
  scene: Phaser.Scene,
  sx: number, sy: number,
  count: number, dist: number, color: number,
  opts: { size?: number; riseBias?: number; duration?: number; spread?: number; dir?: number } = {},
): void {
  const size = opts.size ?? 3
  const duration = opts.duration ?? 320
  const spread = opts.spread ?? Math.PI * 2
  const dir = opts.dir ?? 0
  // 散射几何走纯数据函数（角度/半径/Y_SCALE 见 impactFeel），这里只管摆放与淡出
  const pts = sparkScatter(count, dist, { spread, dir })
  for (const p of pts) {
    const dot = scene.add.circle(sx, sy, size, color, 0.95).setDepth(DEPTH_FX)
    fadeOut(scene, dot, {
      x: sx + p.dx,
      y: sy + p.dy - (opts.riseBias ?? 0),
      alpha: 0,
      scale: 0.2,
      duration,
      ease: 'Quad.easeOut',
    })
  }
}

// ---------- 5 种判定原型各自的表现 ----------

/**
 * 锁定必中的普攻/技能：从施法者朝目标方向拉一道光带到射程端，端点炸一个小闪，
 * 再在地上闪一圈射程环。刀光弧随 melee_box 一起退役——锁定制没有扇形判定，
 * 画个扇形就是在骗人。
 */
function targetedFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'targeted' }>,
  tint: number, heavy: boolean,
): void {
  const sy = screenY(fx.y, FX_LIFT)
  const ex = fx.x + Math.cos(fx.facing) * spec.range
  const ey = fx.y + Math.sin(fx.facing) * spec.range
  const esy = screenY(ey, FX_LIFT)

  const beam = scene.add.graphics().setDepth(DEPTH_FX)
  beam.lineStyle(heavy ? 7 : 5, heavy ? 0xfff0d0 : 0xffffff, heavy ? 0.9 : 0.75)
  beam.lineBetween(fx.x, sy, ex, esy)
  beam.lineStyle(2, tint, 0.9)
  beam.strokeCircle(ex, esy, heavy ? 9 : 6)
  fadeOut(scene, beam, { alpha: 0, duration: heavy ? 240 : 160 })

  // 射程环：半径就是判定用的 spec.range，画出来即真射程
  const ring = worldRing(scene, fx.x, fx.y, spec.range, 2, tint)
  ring.setDepth(DEPTH_FX_GROUND).setAlpha(0.45)
  fadeOut(scene, ring, { alpha: 0, duration: heavy ? 300 : 200 })

  sparks(scene, ex, esy, heavy ? 8 : 5, heavy ? 30 : 18, tint, {
    dir: fx.facing, spread: Math.PI * 1.1,
    size: heavy ? 3.5 : 2.5, duration: heavy ? 360 : 240,
  })
}

/**
 * 自身周围的群攻（剑荡八荒 / 霸王斧）。
 *
 * 上一版是「一块半透明底盘 + 两圈扩张的细线 + 十点火星」。判定范围是说清了，
 * 但**一招横扫八方的大招在画面上只是一圈细线**——没有任何「挥出去了」的动作。
 *
 * 这一版的主角是**八道向外扇开的刃光**：绕人一圈等角摆开、按角度依次延迟出手
 * （同时出手读作一个圆环，依次才读作扫过去），刃长带一点抖动。
 * 底盘与扩张环留着，它们是判定范围的读数；再补一圈贴地扬起的尘。
 */
const SLASHES = 8

function selfAoeFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'self_aoe' }>,
  tint: number,
): void {
  // 底盘：半径就是 circlesOverlap 判定用的 spec.radius
  const disc = worldDisc(scene, fx.x, fx.y, spec.radius, tint, 0.22)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.25)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 340, ease: 'Cubic.easeOut' })

  for (const delay of [0, 90]) {
    const ring = worldRing(scene, fx.x, fx.y, spec.radius, delay === 0 ? 5 : 3,
      delay === 0 ? 0xffffff : tint)
    ring.setDepth(DEPTH_FX_GROUND).setScale(0.1)
    fadeOut(scene, ring, {
      scale: 1, alpha: 0, delay, duration: 330, ease: 'Cubic.easeOut',
    })
  }

  // 八道刃光。**依次出手**：同时出手读作一个圆环，依次才读作横扫一周
  const sy = screenY(fx.y, FX_LIFT)
  for (let i = 0; i < SLASHES; i++) {
    const a = fx.facing + (Math.PI * 2 * i) / SLASHES
    const r = spec.radius * (0.72 + ((i * 3) % 4) * 0.07)
    scene.time.delayedCall(i * 22, () => {
      crescent(scene, fx.x, sy, a, r, i % 2 === 0 ? 0xffffff : tint, 7)
    })
  }

  // 贴地扬起的一圈尘：把「地上被扫了一圈」说出来
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12
    const px = fx.x + Math.cos(a) * spec.radius * 0.85
    const py = fx.y + Math.sin(a) * spec.radius * 0.85
    const d = scene.add.ellipse(px, screenY(py), 12, 12 * Y_SCALE, 0xcfc6b0, 0.32)
      .setDepth(DEPTH_FX_GROUND)
    fadeOut(scene, d, {
      scale: 2.2, alpha: 0, delay: 40 + i * 8, duration: 380, ease: 'Sine.easeOut',
    })
  }

  // 击退方向感：火星一路飞到判定边缘
  sparks(scene, fx.x, sy, 12, spec.radius, tint, { size: 3.5, duration: 340 })
}

/**
 * 点地类招式的落点。优先用事件里带的 tx/ty（玩家点的那个位置）；
 * 远端玩家蓄气时拿不到落点（那是私有字段），退化成沿朝向的射程端点。
 *
 * **规则本体在 shared/aim.ts**，服务端判定用的是同一个函数。原来这里另写了
 * 一份「与 combatResolve 逐字对应」的实现，靠注释互相提醒 ——
 * 而「画出来的圈就是判定框本身」是这套特效的验收方式，差一点就是在骗人。
 */
export function groundAoeLanding(
  fx: { x: number; y: number; facing: number; tx?: number; ty?: number },
  range: number,
): { x: number; y: number } {
  return clampToRange(BAJUN_EAST, fx.x, fx.y, fx.facing, range, fx.tx, fx.ty)
}

/**
 * 火的四档色。**从外到内**：焦痕 → 暗红 → 橙 → 亮黄。
 * 一团火之所以是火，靠的就是这个由外冷到内热的梯度；两档色只能得到一块色斑。
 */
const FIRE_SCORCH = 0x3a2318
const FIRE_DEEP = 0xc23a12
const FIRE_CORE = 0xff7a2f
const FIRE_EDGE = 0xffd98a

/**
 * 狂炎涌落地。
 *
 * 上一版是「一块 0.5 的橙底盘 + 一圈亮边 + 一块 0.95 的奶白核心 + 十二点火星」。
 * 截图冻在 90ms 那一帧看得很清楚：那块 0.95 的奶白核心占了半径的三成半、
 * 几乎不透明，整个效果读作**一只倒扣在地上的奶白盘子**，一点也不像火。
 *
 * 问题在于「亮」被当成了「热」。火的热度是靠**梯度**表达的：外圈焦黑、
 * 中间暗红、里面橙、只有最里面一小点是亮黄。所以这一版：
 *   1. 四档同心色，各自的收放时序不同（外圈慢慢散、核心快速缩掉）
 *   2. 核心只占半径的一成半，alpha 也压到 0.8，且 160ms 就收完
 *   3. **火舌**：沿外圈立起一圈往上舔的尖三角，这是「立体的火」与
 *      「地上一块橙色」的分界
 *   4. 焦痕留得最久（600ms），读作「这儿刚被烧过」
 */
function groundAoeFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ground_aoe' }>,
): void {
  const land = groundAoeLanding(fx, spec.range)
  const sy = screenY(land.y)

  // 焦痕：留得最久，最后才淡掉
  const scorch = worldDisc(scene, land.x, land.y, spec.radius * 0.95, FIRE_SCORCH, 0.42)
  scorch.setDepth(DEPTH_FX_GROUND).setScale(0.7)
  fadeOut(scene, scorch, { scale: 1, alpha: 0, duration: 600, ease: 'Sine.easeOut' })

  // 三档热度，由外到内越小越亮越短命
  const layers: [number, number, number, number][] = [
    // [半径比例, 色, alpha, 时长]
    [1, FIRE_DEEP, 0.5, 460],
    [0.6, FIRE_CORE, 0.62, 320],
    [0.28, FIRE_EDGE, 0.8, 220],
  ]
  for (const [k, color, alpha, dur] of layers) {
    const d = worldDisc(scene, land.x, land.y, spec.radius * k, color, alpha)
    d.setDepth(DEPTH_FX_GROUND).setScale(0.35)
    fadeOut(scene, d, { scale: 1, alpha: 0, duration: dur, ease: 'Cubic.easeOut' })
  }
  // 最内的一点白：**只占半径的一成半、160ms 收完**。占大了就是那只奶白盘子
  const core = worldDisc(scene, land.x, land.y, spec.radius * 0.15, 0xfff3c4, 0.8)
  core.setDepth(DEPTH_FX)
  fadeOut(scene, core, { scale: 0.2, alpha: 0, duration: 160 })

  // 冲击环
  const ring = worldRing(scene, land.x, land.y, spec.radius, 5, FIRE_EDGE)
  ring.setDepth(DEPTH_FX_GROUND).setScale(0.15)
  fadeOut(scene, ring, { scale: 1, alpha: 0, duration: 380, ease: 'Cubic.easeOut' })

  // 火舌：沿外圈立起一圈往上舔的尖三角。**这是「立体的火」与「地上一块橙色」
  // 的分界**——贴地的圆盘不管画多少层都只是个盘子。
  //
  // 尺寸按截图收过一次：第一版给 h = radius × 0.45~0.85、w = h × 0.36、
  // alpha 0.75~0.9，冻在 120ms 那一帧看是一排橙色圆锥帐篷，比房子还高。
  // 火舌该是**细而多、半透明、互相叠**，不是几根粗实的锥子。
  const tongues = 14
  for (let i = 0; i < tongues; i++) {
    const a = (Math.PI * 2 * i) / tongues + 0.2
    const rr = spec.radius * (0.4 + ((i * 5) % 4) * 0.14)
    const px = land.x + Math.cos(a) * rr
    const py = sy + Math.sin(a) * rr * Y_SCALE
    const h = spec.radius * (0.2 + ((i * 3) % 5) * 0.055)
    const w = h * 0.26
    const g = scene.add.graphics().setPosition(px, py).setDepth(DEPTH_FX)
    g.fillStyle(FIRE_DEEP, 0.42)
    g.fillTriangle(-w, 0, 0, -h, w, 0)
    g.fillStyle(FIRE_CORE, 0.5)
    g.fillTriangle(-w * 0.62, 0, 0, -h * 0.74, w * 0.62, 0)
    g.fillStyle(FIRE_EDGE, 0.6)
    g.fillTriangle(-w * 0.3, 0, 0, -h * 0.42, w * 0.3, 0)
    g.setScale(0.6, 0.5)
    fadeOut(scene, g, {
      scaleY: 1.25, scaleX: 0.4, alpha: 0,
      delay: i * 11, duration: 260, ease: 'Cubic.easeOut',
    })
  }

  // 余烬：往上飘，比火星慢，颜色更暗
  wisps(scene, land.x, sy, 5, FIRE_DEEP, spec.radius * 1.1, 4, 520)
  sparks(scene, land.x, sy, 14, spec.radius, FIRE_EDGE, {
    size: 3.5, duration: 430, riseBias: spec.radius * 0.4,
  })
}

function allyAreaFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ally_area' }>,
): void {
  const green = 0x7bf5a8

  const disc = worldDisc(scene, fx.x, fx.y, spec.radius, green, 0.18)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.3)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 520, ease: 'Cubic.easeOut' })

  const ring = worldRing(scene, fx.x, fx.y, spec.radius, 4, green)
  ring.setDepth(DEPTH_FX_GROUND).setScale(0.1)
  fadeOut(scene, ring, { scale: 1, alpha: 0, duration: 500, ease: 'Cubic.easeOut' })

  // 光点从判定圆边缘往上飘，一眼看出圈多大
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * 2 * i) / 9
    const px = fx.x + Math.cos(a) * spec.radius
    const py = fx.y + Math.sin(a) * spec.radius
    const sy = screenY(py)
    const mote = scene.add.circle(px, sy, 3, green, 0.9).setDepth(DEPTH_FX)
    fadeOut(scene, mote, { y: sy - 46, alpha: 0, duration: 620, ease: 'Sine.easeOut' })
  }
}

function projectileFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'projectile' }>,
): void {
  const color = projColor(spec.proj)
  // 与 combatResolve.spawnProjectile 的出生点一致
  const mx = fx.x + Math.cos(fx.facing) * (PLAYER_R + 6)
  const my = fx.y + Math.sin(fx.facing) * (PLAYER_R + 6)
  const msy = screenY(my, FX_LIFT)

  // 射程环：半径 = maxRange，把「这一发能飞多远」一次说清
  const ring = worldRing(scene, fx.x, fx.y, spec.maxRange, 2, color)
  ring.setDepth(DEPTH_FX_GROUND).setAlpha(0.13)
  fadeOut(scene, ring, { alpha: 0, duration: 280 })

  if (projPhysical(spec.proj)) {
    // 弓弦回弹：两道短线，比闪光更说得通
    const g = scene.add.graphics().setPosition(mx, msy).setDepth(DEPTH_FX)
    const px = -Math.sin(fx.facing)
    const py = Math.cos(fx.facing) * Y_SCALE
    g.lineStyle(2, 0xe8e2d0, 0.9)
    g.lineBetween(px * 4, py * 4, px * 13, py * 13)
    g.lineBetween(-px * 4, -py * 4, -px * 13, -py * 13)
    fadeOut(scene, g, { alpha: 0, duration: 140 })
    return
  }
  // 法术出膛：**半透明**且收得快。原来 alpha 0.9、半径 radius+6，
  // 是个不透明的大圆盘，会把施法者的手臂整条盖住
  const flash = scene.add.circle(mx, msy, spec.radius + 3, color, 0.55).setDepth(DEPTH_FX)
  fadeOut(scene, flash, { scale: 0.2, alpha: 0, duration: 170, ease: 'Quad.easeOut' })
}

/**
 * 前方线形群攻（唤灵 灵脉结络）。判定是一条带子，所以画出来也必须是那条带子——
 * 四个角点各自投影，得到的是屏幕上的平行四边形，不是矩形。
 * 方向优先用点击的 tx/ty，与 combatResolve.applyLineAoe 取方向的规则一致。
 */
function lineAoeFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'line_aoe' }>,
  tint: number,
): void {
  let facing = fx.facing
  if (fx.tx !== undefined && fx.ty !== undefined) {
    const dx = fx.tx - fx.x
    const dy = fx.ty - fx.y
    if (Math.hypot(dx, dy) > 0.001) facing = Math.atan2(dy, dx)
  }
  const ux = Math.cos(facing)
  const uy = Math.sin(facing)
  // 垂直于朝向的单位向量，用来撑出线宽
  const px = -uy
  const py = ux
  const hw = spec.width / 2

  // 世界坐标下的四个角，逐点投影 —— 直接画屏幕矩形会在斜向时露出来对不上
  const corners = [
    [fx.x + px * hw, fx.y + py * hw],
    [fx.x + ux * spec.range + px * hw, fx.y + uy * spec.range + py * hw],
    [fx.x + ux * spec.range - px * hw, fx.y + uy * spec.range - py * hw],
    [fx.x - px * hw, fx.y - py * hw],
  ].map(([wx, wy]) => new Phaser.Geom.Point(wx, screenY(wy)))

  const band = scene.add.graphics().setDepth(DEPTH_FX_GROUND)
  band.fillStyle(tint, 0.3)
  band.fillPoints(corners, true)
  band.lineStyle(2, 0xfff3c4, 0.9)
  band.strokePoints(corners, true)
  fadeOut(scene, band, { alpha: 0, duration: 380, ease: 'Quad.easeOut' })

  // 法铃的音波：沿着带子推出去三道弧
  for (let i = 0; i < 3; i++) {
    const t = 0.25 + i * 0.3
    const wx = fx.x + ux * spec.range * t
    const wy = fx.y + uy * spec.range * t
    const ring = worldRing(scene, wx, wy, hw, 3, tint)
    ring.setDepth(DEPTH_FX).setScale(0.3)
    fadeOut(scene, ring, {
      scale: 1, alpha: 0, delay: i * 70, duration: 300, ease: 'Cubic.easeOut',
    })
  }

  sparks(scene, fx.x + ux * spec.range, screenY(fx.y + uy * spec.range, FX_LIFT),
    8, hw, 0xfff3c4, { dir: facing, spread: Math.PI * 0.9, size: 3, duration: 340 })
}

/**
 * 阵法落地（游侠 箭阵）。画的是**判定用的那个圆**，半径就是 spec.radius——
 * 阵法本体的常驻表现在 GameScene 里每帧重画（它要跟着 ttl 活着），
 * 这里只负责「放下去那一瞬间」的张开动画。
 */
function arrowFieldFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'arrow_field' }>,
  tint: number,
): void {
  const land = groundAoeLanding(fx, spec.range)
  const disc = worldDisc(scene, land.x, land.y, spec.radius, tint, 0.2)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.2)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 420, ease: 'Cubic.easeOut' })

  const ring = worldRing(scene, land.x, land.y, spec.radius, 4, 0xffffff)
  ring.setDepth(DEPTH_FX_GROUND).setScale(0.2)
  fadeOut(scene, ring, { scale: 1, alpha: 0, duration: 400, ease: 'Cubic.easeOut' })

  // 四支箭从天上插到圈心，读作「这儿驻了一队弓手」
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * 2 * i) / 4 + Math.PI / 4
    const ax = land.x + Math.cos(a) * spec.radius * 0.55
    const ay = land.y + Math.sin(a) * spec.radius * 0.55
    const sy = screenY(ay)
    const g = scene.add.graphics().setDepth(depthOf(ay))
    g.lineStyle(2, 0xdfe6f2, 1)
    g.lineBetween(ax, sy - 26, ax, sy)
    g.fillStyle(0xffffff, 0.9)
    g.fillTriangle(ax, sy - 26, ax - 3, sy - 20, ax + 3, sy - 20)
    fadeOut(scene, g, { alpha: 0, delay: 120 + i * 60, duration: 320 })
  }
}

/**
 * 己方单体再生（真元入体）。官方是单体状态，所以画的是**挑目标的射程圈** +
 * 一圈往上飘的绿点，而不是原来那个群疗大圆——画个大圆会骗人说这是群体技。
 */
function allyRegenFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ally_buff' }>,
): void {
  const green = 0x7bf5a8
  const ring = worldRing(scene, fx.x, fx.y, spec.range, 2, green)
  ring.setDepth(DEPTH_FX_GROUND).setAlpha(0.35)
  fadeOut(scene, ring, { alpha: 0, duration: 480 })

  // 贴着施法者往上飘的光点，读作「持续回复」而不是「一次性范围治疗」
  for (let i = 0; i < 7; i++) {
    const a = (Math.PI * 2 * i) / 7
    const px = fx.x + Math.cos(a) * 16
    const py = fx.y + Math.sin(a) * 16
    const sy = screenY(py)
    const mote = scene.add.circle(px, sy, 3, green, 0.9).setDepth(DEPTH_FX)
    fadeOut(scene, mote, {
      y: sy - 52, alpha: 0, delay: i * 55, duration: 700, ease: 'Sine.easeOut',
    })
  }
}

/**
 * 己方单体瞬回（回春术 / 续命诀）。
 *
 * 这三个原型（ally_heal / dispel / trap_field）**在这之前一个像素都没有**：
 * playCastEffect 的 switch 里压根没有它们的分支，所以仙术士按下回春术、
 * 续命诀、太极清灵术，游侠放旋箭阵，画面上什么都不发生 —— 只有血条动一下、
 * 或者过一会儿有只怪莫名晕了。这是四招、两个职业的手感缺口。
 *
 * 回复与增益的区别要画出来：增益（allyRegenFx）是**往上飘的点**，读作
 * 「接下来一直有」；瞬回是**往内收的环**，读作「这一下补上了」。
 * 方向相反，一眼分得开。
 */
const HEAL_GREEN = 0x7bf5a8
const HEAL_PALE = 0xdcffe9

function allyHealFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ally_heal' }>,
): void {
  // 挑目标的射程圈：画出来的就是 applyAllyHeal 用的 spec.range
  const ring = worldRing(scene, fx.x, fx.y, spec.range, 2, HEAL_GREEN)
  ring.setDepth(DEPTH_FX_GROUND).setAlpha(0.3)
  fadeOut(scene, ring, { alpha: 0, duration: 420 })

  // 三道**往内收**的环。从外收到人身上 = 「补上了」
  for (let i = 0; i < 3; i++) {
    const r = worldRing(scene, fx.x, fx.y, 46, i === 1 ? 4 : 2.5,
      i === 1 ? HEAL_PALE : HEAL_GREEN)
    r.setDepth(DEPTH_FX).setScale(1.9)
    fadeOut(scene, r, {
      scale: 0.15, alpha: 0, delay: i * 80, duration: 300, ease: 'Cubic.easeIn',
    })
  }

  // 十字光：治疗最直白的那个符号。**很短**，一闪即收
  const sy = screenY(fx.y, FX_LIFT)
  const g = scene.add.graphics().setPosition(fx.x, sy).setDepth(DEPTH_FX)
  g.fillStyle(HEAL_PALE, 0.9)
  g.fillRect(-4, -16, 8, 32)
  g.fillRect(-16, -4, 32, 8)
  g.setScale(0.4)
  fadeOut(scene, g, { scale: 1, alpha: 0, duration: 300, ease: 'Back.easeOut' })

  // 脚下一圈亮盘，给十字一个落地的根
  const disc = worldDisc(scene, fx.x, fx.y, 30, HEAL_GREEN, 0.3)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.4)
  fadeOut(scene, disc, { scale: 1.4, alpha: 0, duration: 380, ease: 'Sine.easeOut' })
}

/**
 * 清除不利状态（太极清灵术）。官方是「本屏范围内己方」，半径 336 ——
 * 这是全 demo 最大的一个作用范围，所以表现的主角是**那一圈本身**：
 * 一道由内往外扫过去的白环，扫到哪儿哪儿的异常被抹掉。
 *
 * 颜色用素白偏青，与治疗的绿分开：这一招不回血，画成绿的会让人以为回了。
 */
const DISPEL_JADE = 0xbfeaff

function dispelFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'dispel' }>,
): void {
  // 底盘很淡：336 的半径按 0.2 的 alpha 铺下去是大半个屏幕的一片白
  const disc = worldDisc(scene, fx.x, fx.y, spec.radius, DISPEL_JADE, 0.07)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.2)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 620, ease: 'Cubic.easeOut' })

  // 两道扫出去的环，第二道细一点、慢一点，读作「余波」
  for (const [delay, w] of [[0, 5], [140, 2.5]] as const) {
    const ring = worldRing(scene, fx.x, fx.y, spec.radius, w, DISPEL_JADE)
    ring.setDepth(DEPTH_FX_GROUND).setScale(0.05)
    fadeOut(scene, ring, {
      scale: 1, alpha: 0, delay, duration: 620, ease: 'Cubic.easeOut',
    })
  }

  // 太极：两个咬合的半圆，转半圈再淡掉。这一招的名字里就写着它。
  // **浮到头顶之上**（FX_LIFT × 2.2）：挂在身体中段的话整个图案被人形挡住，
  // 截图里只剩胳膊旁边一小块青色
  const sy = screenY(fx.y, FX_LIFT * 2.2)
  const g = scene.add.graphics().setPosition(fx.x, sy).setDepth(DEPTH_FX)
  const R = 30
  g.fillStyle(0xf2fbff, 0.85)
  g.slice(0, 0, R, -Math.PI / 2, Math.PI / 2, false)
  g.fillPath()
  g.fillStyle(0x2b3a4a, 0.85)
  g.slice(0, 0, R, Math.PI / 2, -Math.PI / 2, false)
  g.fillPath()
  g.fillStyle(0xf2fbff, 0.85)
  g.fillCircle(0, -R / 2, R / 2)
  g.fillStyle(0x2b3a4a, 0.85)
  g.fillCircle(0, R / 2, R / 2)
  g.fillStyle(0x2b3a4a, 0.9)
  g.fillCircle(0, -R / 2, R / 6)
  g.fillStyle(0xf2fbff, 0.9)
  g.fillCircle(0, R / 2, R / 6)
  g.setScale(0.5, 0.5 * Y_SCALE)
  scene.tweens.add({
    targets: g, rotation: Math.PI, scaleX: 1.1, scaleY: 1.1 * Y_SCALE,
    duration: 560, ease: 'Cubic.easeOut',
  })
  fadeOut(scene, g, { alpha: 0, delay: 300, duration: 320 })

  // 被抹掉的东西：一圈往上散的白点，落在判定圆的边上
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10 + 0.3
    const px = fx.x + Math.cos(a) * spec.radius * 0.9
    const py = fx.y + Math.sin(a) * spec.radius * 0.9
    const psy = screenY(py)
    const mote = scene.add.circle(px, psy, 3, DISPEL_JADE, 0.9).setDepth(DEPTH_FX)
    fadeOut(scene, mote, {
      y: psy - 40, alpha: 0, delay: 200 + i * 24, duration: 460, ease: 'Sine.easeOut',
    })
  }
}

/**
 * 陷阱阵法落地（旋箭阵）。
 *
 * 与箭阵（arrow_field）**必须画得不一样**：一个是自动炮台，一个是踩上才响的
 * 绊索，而两者的常驻表现都是地上一个圈。区别做在这一下的落地动画上 ——
 * 箭阵是「四支箭插下来」（有人驻扎），陷阱是**绷开的绊索 + 收紧的圈**
 * （布好了，等你踩）。
 */
function trapFieldFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'trap_field' }>,
  tint: number,
): void {
  const land = groundAoeLanding(fx, spec.range)

  // 圈**往内收**：这是「布好了」而不是「炸开了」
  const ring = worldRing(scene, land.x, land.y, spec.radius, 3, tint)
  ring.setDepth(DEPTH_FX_GROUND).setScale(1.8)
  fadeOut(scene, ring, { scale: 1, alpha: 0.55, duration: 340, ease: 'Cubic.easeOut' })

  const disc = worldDisc(scene, land.x, land.y, spec.radius, tint, 0.12)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.3)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 460, ease: 'Cubic.easeOut' })

  // 绊索：三根绷在圈上的弦，两端各钉一个桩
  const sy = screenY(land.y)
  const g = scene.add.graphics().setDepth(DEPTH_FX_GROUND + 1)
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI * i) / 3 + 0.4
    const x0 = land.x + Math.cos(a) * spec.radius
    const y0 = sy + Math.sin(a) * spec.radius * Y_SCALE
    const x1 = land.x - Math.cos(a) * spec.radius
    const y1 = sy - Math.sin(a) * spec.radius * Y_SCALE
    g.lineStyle(1.5, 0xd8cfae, 0.75)
    g.lineBetween(x0, y0, x1, y1)
    g.fillStyle(0x6b5a3c, 0.9)
    g.fillCircle(x0, y0, 3)
    g.fillCircle(x1, y1, 3)
  }
  fadeOut(scene, g, { alpha: 0, delay: 420, duration: 420 })

  // 中心一点微光，让「这儿有东西」在收圈之后还留半秒
  const core = worldDisc(scene, land.x, land.y, 8, 0xfff3c4, 0.8)
  core.setDepth(DEPTH_FX)
  fadeOut(scene, core, { scale: 0.2, alpha: 0, duration: 520 })
}

/** 出招总入口：按 AttackSpec 的 kind 分派 */
// ---------- 职业风味层 ----------
// 判定几何（射程环、AoE 底盘、线形区）由上面那几个原型函数负责，画出来的就是
// **真判定范围**，一个像素都不夸大。这一层只在此之上加职业特有的"手感"：
// 同样是 targeted，剑侍该有刃光、豪杰该有扬尘、阴阳士该有余烬。
//
// 为什么分开两层：风味层可以随便夸张，因为它明显是装饰（火星、烟、羽毛）；
// 判定层一夸张就成了骗人——玩家会照着画出来的范围去站位。
// 上一版就是所有 targeted 都一道白光带，六个职业打起来一模一样。

/** 弯月形的刃光。绕原点画好再整体旋转，避免逐点算三角函数 */
function crescent(
  scene: Phaser.Scene, sx: number, sy: number, facing: number,
  r: number, color: number, thick: number,
): void {
  const g = scene.add.graphics().setPosition(sx, sy).setDepth(DEPTH_FX)
  const pts: Phaser.Math.Vector2[] = []
  const span = 1.5
  for (let i = 0; i <= 12; i++) {
    const a = -span / 2 + (span * i) / 12
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * r, Math.sin(a) * r * Y_SCALE))
  }
  for (let i = 12; i >= 0; i--) {
    const a = -span / 2 + (span * i) / 12
    const rr = r - thick
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * rr, Math.sin(a) * rr * Y_SCALE))
  }
  g.fillStyle(color, 0.85)
  g.fillPoints(pts, true)
  g.setRotation(facing)
  fadeOut(scene, g, { alpha: 0, scale: 1.35, duration: 220, ease: 'Cubic.easeOut' })
}

/** 一缕往上飘的烟 / 余烬 / 灵气。同一套几何，换色换速就够区分元素 */
function wisps(
  scene: Phaser.Scene, sx: number, sy: number, n: number,
  color: number, rise: number, size: number, duration: number,
): void {
  for (let i = 0; i < n; i++) {
    const ox = (i / (n - 1 || 1) - 0.5) * 26
    const w = scene.add.circle(sx + ox, sy, size, color, 0.7).setDepth(DEPTH_FX)
    fadeOut(scene, w, {
      x: sx + ox * 1.7,
      y: sy - rise * (0.6 + 0.4 * ((i * 5) % 4) / 3),
      alpha: 0, scale: 0.25,
      delay: i * 26, duration, ease: 'Sine.easeOut',
    })
  }
}

/**
 * 职业风味。(x, y) 是**世界**坐标的落点——普攻打的是射程端点，
 * 技能打的是各自原型的中心，由调用方算好传进来。
 */
function classFlourish(
  scene: Phaser.Scene, cls: ClassId, x: number, y: number,
  facing: number, heavy: boolean,
): void {
  const sy = screenY(y, FX_LIFT)
  // 地面深度的那两笔不能用抬高过的 sy：深度写着地面、位置却抬 24px，
  // 画面上就是地裂和焦痕浮在人腰上。
  const gy = screenY(y)
  switch (cls) {
    case 'jianshi':
      // 剑侍：一道弯月刃光。**半径故意很小（18/26）**，它是落点上的一笔装饰，
      // 不是扇形判定区——锁定制没有扇形，画大了就是在骗人
      crescent(scene, x, sy, facing, heavy ? 26 : 18, 0xeef6ff, heavy ? 7 : 5)
      if (heavy) crescent(scene, x, sy, facing + 0.5, 20, 0xbcd8ff, 4)
      break
    case 'haojie':
      // 豪杰：斧子落地的扬尘 + 一道地裂
      wisps(scene, x, sy, 5, 0xbfae90, 16, 4, 420)
      {
        const g = scene.add.graphics().setPosition(x, gy).setDepth(DEPTH_FX_GROUND)
        g.lineStyle(2.5, 0x4a3a28, 0.7)
        for (const k of [-0.5, 0, 0.55]) {
          g.lineBetween(0, 0, Math.cos(facing + k) * 26, Math.sin(facing + k) * 26 * Y_SCALE)
        }
        fadeOut(scene, g, { alpha: 0, duration: 620 })
      }
      break
    case 'yinyangshi':
      // 阴阳士：火系。余烬往上飘，地上留一小片焦痕
      wisps(scene, x, sy, 7, 0xff8a2f, 30, 3.5, 520)
      wisps(scene, x, sy, 4, 0xffe08a, 22, 2.5, 400)
      {
        const scorch = scene.add
          .ellipse(x, gy, 26, 26 * Y_SCALE, 0x2b1a10, 0.45)
          .setDepth(DEPTH_FX_GROUND)
        fadeOut(scene, scorch, { alpha: 0, duration: 900 })
      }
      break
    case 'xianshushi':
      // 仙术士：水冰系。水花往上溅再落下，配一圈薄冰
      sparks(scene, x, sy, 9, 22, 0xc7f0ff, { size: 2.5, riseBias: 14, duration: 420 })
      {
        const ice = worldRing(scene, x, y, 16, 2, 0x7fd8ff)
        ice.setDepth(DEPTH_FX_GROUND).setScale(0.3)
        fadeOut(scene, ice, { scale: 1, alpha: 0, duration: 360, ease: 'Cubic.easeOut' })
      }
      break
    case 'huanling':
      // 唤灵：法铃的灵气。惨白的雾往上散，飘得比火慢
      wisps(scene, x, sy, 6, 0xd9d2ff, 26, 4.5, 700)
      wisps(scene, x, sy, 3, 0xffffff, 18, 3, 560)
      break
    case 'youxia':
      // 游侠：白羽箭。射中的地方插一支箭，箭尾抖两下再消
      {
        const g = scene.add.graphics().setPosition(x, sy).setDepth(DEPTH_FX)
        g.lineStyle(2, 0xdfe6f2, 1)
        g.lineBetween(-Math.cos(facing) * 16, -Math.sin(facing) * 16 * Y_SCALE - 10, 0, 0)
        g.fillStyle(0xffffff, 0.95)
        const bx = -Math.cos(facing) * 16
        const by = -Math.sin(facing) * 16 * Y_SCALE - 10
        g.fillTriangle(bx, by, bx - 5, by - 5, bx + 3, by - 7)
        fadeOut(scene, g, { alpha: 0, delay: 260, duration: 340 })
      }
      break
  }
}

/** 炙火长箭的燃烧地圈：橙红持续火环，与金色护圈一眼分得开 */
function burnFieldFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'burn_field' }>,
): void {
  const fire = 0xff7a3d
  const ring = worldRing(scene, fx.x, fx.y, spec.radius, 3, fire)
  ring.setDepth(DEPTH_FX_GROUND).setAlpha(0.5)
  fadeOut(scene, ring, { alpha: 0, duration: 520 })
}

/**
 * 御箭阵（guard_field）：地上一个淡金持续护圈，与箭阵的攻击圈区分开——
 * 这一圈的作用是「站在里面的人受伤更低」，所以画的是静止的护罩边而不是箭雨。
 */
function guardFieldFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'guard_field' }>,
): void {
  const gold = 0xf0c94b
  const ring = worldRing(scene, fx.x, fx.y, spec.radius, 3, gold)
  ring.setDepth(DEPTH_FX_GROUND).setAlpha(0.4)
  fadeOut(scene, ring, { alpha: 0, duration: 520 })
}

/**
 * 己方多人玄盾（玄冰护盾）。范围铺一层淡蓝底盘 + 两道外扩环，
 * 与单体再生的「往上飘点」、瞬回的「往内收环」都不同——
 * 玩家要能一眼看出这是一次覆盖一片的护体，不是给某一个人回血。
 */
function allyShieldFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ally_area_buff' }>,
): void {
  const jade = 0x5fb4e8
  const disc = worldDisc(scene, fx.x, fx.y, spec.radius, jade, 0.08)
  disc.setDepth(DEPTH_FX_GROUND).setScale(0.2)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 520, ease: 'Cubic.easeOut' })
  for (const [delay, w] of [[0, 4], [160, 2]] as const) {
    const ring = worldRing(scene, fx.x, fx.y, spec.radius, w, jade)
    ring.setDepth(DEPTH_FX_GROUND).setScale(0.05)
    fadeOut(scene, ring, { scale: 1, alpha: 0, delay, duration: 560, ease: 'Cubic.easeOut' })
  }
}

export function playCastEffect(scene: Phaser.Scene, fx: CastFx): void {
  const cfg = CLASSES[fx.cls]
  // 普攻是 slot = -1；技能按槽位从 CLASSES 取
  const move = fx.slot < 0 ? cfg.attack : moveOf(fx.cls, fx.slot)
  if (!move) return
  const spec: AttackSpec = move.spec
  switch (spec.kind) {
    case 'targeted': targetedFx(scene, fx, spec, cfg.tint, fx.slot >= 0); break
    case 'self_aoe': selfAoeFx(scene, fx, spec, cfg.tint); break
    case 'ground_aoe': groundAoeFx(scene, fx, spec); break
    case 'ally_area': allyAreaFx(scene, fx, spec); break
    case 'ally_buff': allyRegenFx(scene, fx, spec); break
    case 'ally_area_buff': allyShieldFx(scene, fx, spec); break
    case 'projectile': projectileFx(scene, fx, spec); break
    case 'line_aoe': lineAoeFx(scene, fx, spec, cfg.tint); break
    case 'arrow_field': arrowFieldFx(scene, fx, spec, cfg.tint); break
    case 'ally_heal': allyHealFx(scene, fx, spec); break
    case 'dispel': dispelFx(scene, fx, spec); break
    case 'trap_field': trapFieldFx(scene, fx, spec, cfg.tint); break
    case 'guard_field': guardFieldFx(scene, fx, spec); break
    case 'burn_field': burnFieldFx(scene, fx, spec); break
    case 'rain_field': guardFieldFx(scene, fx, { kind: 'guard_field', range: spec.range, radius: spec.radius, applies: spec.applies, duration: spec.duration }); break
    default: {
      // **穷尽检查。** 这个 switch 漏过三个分支（ally_heal / dispel /
      // trap_field），后果是四招放出来一个像素都没有，而且完全没人报错 ——
      // 加一条 never 断言之后，以后往 AttackSpec 里加原型忘了配特效
      // 会在 tsc 那一步就红，不用等到有人放了那一招才发现。
      const never: never = spec
      void never
    }
  }

  // 风味层的落点：远程原型打自己脚下没意义，各自取该原型真正的作用点
  let fx2 = { x: fx.x, y: fx.y }
  if (spec.kind === 'targeted') {
    fx2 = {
      x: fx.x + Math.cos(fx.facing) * spec.range,
      y: fx.y + Math.sin(fx.facing) * spec.range,
    }
  } else if (spec.kind === 'ground_aoe' || spec.kind === 'arrow_field') {
    fx2 = groundAoeLanding(fx, spec.range)
  } else if (spec.kind === 'line_aoe') {
    fx2 = {
      x: fx.x + Math.cos(fx.facing) * spec.range * 0.5,
      y: fx.y + Math.sin(fx.facing) * spec.range * 0.5,
    }
  }
  classFlourish(scene, fx.cls, fx2.x, fx2.y, fx.facing, fx.slot >= 0)
}

// ---------- 蓄气预警（狂炎涌 0.6s） ----------

export interface CasterPose {
  cls: ClassId
  /**
   * 正在蓄气的那一槽。本地玩家从 castSlot 拿；远端玩家拿不到（那是私有字段），
   * 填 -1 —— 结果是远端蓄气不画预警圈，和以前拿不到落点是同一类退化。
   */
  slot: number
  x: number
  y: number
  facing: number
  /** 本地玩家知道自己点了哪；远端玩家的落点是私有字段，拿不到 */
  tx?: number
  ty?: number
  /**
   * 读条进度 0..1。**远端玩家是 null**：castRemain 是私有字段，
   * 那边只知道 anim === 'cast'。null 时退化成不带弧的聚气 ——
   * 对手读得出「他在蓄气」，读不出「还差多少」，那正是应有的信息量。
   */
  progress?: number | null
}

/**
 * 每帧重画所有正在蓄气的玩家的落点预警圈。
 * 用一块常驻 Graphics 反复 clear/重画，不产生新对象，人再多也不会堆积。
 * 圈的位置与半径同样现算自 spec，跟落地那一下的爆炸完全重合。
 */
export function drawCastTelegraphs(
  g: Phaser.GameObjects.Graphics, poses: CasterPose[], timeMs: number,
): void {
  g.clear()
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 70)

  // ── 每个蓄气中的人都有的那一层：脚下的合拢弧 + 往里收的聚气点 ──
  // 原来这个函数只处理点地圆，于是另外七条蓄气招按下去之后画面上什么都不发生。
  // 对手那一侧更糟：一个法系正在蓄气是最该被打断的时刻，而它完全看不出来
  for (const pose of poses) {
    const tint = CLASSES[pose.cls].tint
    const sy = screenY(pose.y)
    const p = pose.progress ?? null

    // 底圈：起手半径那一圈淡环，给聚气一个「从哪儿收进来」的边
    g.lineStyle(1.5, tint, 0.18 + 0.12 * pulse)
    g.strokeEllipse(pose.x, sy, CHARGE_R0 * 2, CHARGE_R0 * 2 * Y_SCALE)

    // 合拢弧：**只有本地玩家画得出**，它就是那根读条。从正上方顺时针合拢。
    // **逐点折线而不是 g.arc**：arc 画的是正圆，而俯视角下世界里的圆在屏幕上
    // 必须是压过 Y_SCALE 的椭圆（这是本文件开头那条铁律）。Graphics 没有
    // arcEllipse，所以自己按角度采点
    if (p !== null && p > 0.001) {
      const segs = Math.max(2, Math.ceil(28 * p))
      g.lineStyle(3, 0xfff3c4, 0.9)
      g.beginPath()
      for (let i = 0; i <= segs; i++) {
        const a = -Math.PI / 2 + Math.PI * 2 * p * (i / segs)
        const px = pose.x + Math.cos(a) * CHARGE_R0
        const py = sy + Math.sin(a) * CHARGE_R0 * Y_SCALE
        if (i === 0) g.moveTo(px, py)
        else g.lineTo(px, py)
      }
      g.strokePath()
    }

    for (const m of chargeMotes(timeMs, p)) {
      g.fillStyle(tint, m.alpha)
      g.fillCircle(pose.x + m.dx, sy + m.dy, m.r)
    }
  }

  for (const pose of poses) {
    // 落点预警只有点地圆用得上。pose.slot 是正在蓄气的那一槽
    const spec = moveOf(pose.cls, pose.slot)?.spec
    if (spec?.kind !== 'ground_aoe') continue
    const land = groundAoeLanding(pose, spec.range)
    const lsy = screenY(land.y)

    g.fillStyle(FIRE_CORE, 0.1 + 0.1 * pulse)
    g.fillEllipse(land.x, lsy, spec.radius * 2, spec.radius * 2 * Y_SCALE)
    g.lineStyle(2, FIRE_EDGE, 0.45 + 0.45 * pulse)
    g.strokeEllipse(land.x, lsy, spec.radius * 2, spec.radius * 2 * Y_SCALE)
    // 里面那圈随蓄气脉动，看着像在「充能」
    const inner = spec.radius * (0.25 + 0.6 * pulse)
    g.lineStyle(2, FIRE_CORE, 0.35 + 0.4 * pulse)
    g.strokeEllipse(land.x, lsy, inner * 2, inner * 2 * Y_SCALE)
    // 施法者 → 落点的指示线
    g.lineStyle(1, FIRE_EDGE, 0.3 + 0.2 * pulse)
    g.lineBetween(pose.x, screenY(pose.y), land.x, lsy)
  }
}

/**
 * 打死一只怪的那一下。
 *
 * 在这之前，死亡的全部表现是 playDeathPuff（一圈扬尘 + 职业色的余光）——
 * 那是「倒下去」的表现，不是「你打死了它」的表现。两者的差别在于**收束**：
 * 一条命结束时画面上该有一个向内收的动作，玩家才读得出「这一下完成了」。
 *
 * 三层，全部向内：一圈快速收紧的白环、四道朝中心插进来的短线、一点白芯。
 * 精英那一下整体放大并多一圈红 —— 它值那个分量。
 */
export function playKill(
  scene: Phaser.Scene, x: number, y: number, elite: boolean,
): void {
  const sy = screenY(y)
  const R = elite ? 62 : 34

  // 收紧的环。**从外往内**是这个效果的全部要点
  const ring = worldRing(scene, x, y, R, elite ? 4 : 2.5, 0xfff3e0)
  ring.setDepth(DEPTH_FX).setScale(1)
  fadeOut(scene, ring, { scale: 0.1, alpha: 0, duration: 260, ease: 'Cubic.easeIn' })
  if (elite) {
    const red = worldRing(scene, x, y, R * 1.35, 3, 0xd94f4f)
    red.setDepth(DEPTH_FX).setScale(1)
    fadeOut(scene, red, {
      scale: 0.15, alpha: 0, delay: 70, duration: 300, ease: 'Cubic.easeIn',
    })
  }

  // 四道朝中心插进来的短线
  const g = scene.add.graphics().setPosition(x, sy).setDepth(DEPTH_FX)
  g.lineStyle(elite ? 3 : 2, 0xfff3e0, 0.9)
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * 2 * i) / 4 + Math.PI / 4
    g.lineBetween(
      Math.cos(a) * R, Math.sin(a) * R * Y_SCALE,
      Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45 * Y_SCALE,
    )
  }
  fadeOut(scene, g, { scale: 0.2, alpha: 0, duration: 240, ease: 'Cubic.easeIn' })

  // 白芯：最后一下，很短
  const core = worldDisc(scene, x, y, elite ? 14 : 8, 0xffffff, 0.9)
  core.setDepth(DEPTH_FX)
  fadeOut(scene, core, { scale: 0.2, alpha: 0, delay: 160, duration: 160 })
}

/**
 * 守关精英重击的**起手预警圈**。每帧重画，画进调用方给的那块 Graphics。
 *
 * 与技能的落点预警（drawCastTelegraphs）不同的两点，都为了「这是威胁」：
 *   1. 颜色是**危险的红**，不是施法者的职业色
 *   2. 圈**由外往内收**，收到中心那一刻正好砸下来 —— 那是一个倒计时，
 *      玩家读的是「还剩多少」而不是「他在干什么」
 *
 * `left` 是起手剩余秒数，`total` 是起手总时长（shared/mobs.ts 的 SLAM_WINDUP_S）。
 */
export function drawSlamTelegraph(
  g: Phaser.GameObjects.Graphics,
  x: number, y: number, radius: number, left: number, total: number, timeMs: number,
): void {
  if (left <= 0 || total <= 0) return
  const k = Math.max(0, Math.min(1, left / total))
  const sy = screenY(y)
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 60)

  // 判定范围：一整圈**不动的**红底 + 描边。它说的是「会打到这儿」
  g.fillStyle(0xd94f4f, 0.1 + 0.06 * pulse)
  g.fillEllipse(x, sy, radius * 2, radius * 2 * Y_SCALE)
  g.lineStyle(2.5, 0xff8a7a, 0.55 + 0.35 * pulse)
  g.strokeEllipse(x, sy, radius * 2, radius * 2 * Y_SCALE)

  // 收缩环：这才是倒计时。收到中心那一刻砸下来
  const rr = radius * k
  g.lineStyle(4, 0xffd2c4, 0.9)
  g.strokeEllipse(x, sy, rr * 2, rr * 2 * Y_SCALE)

  // 四道从圈边指向中心的短线，读作「往这儿聚」
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * 2 * i) / 4 + Math.PI / 4
    g.lineStyle(2, 0xff8a7a, 0.5)
    g.lineBetween(
      x + Math.cos(a) * radius, sy + Math.sin(a) * radius * Y_SCALE,
      x + Math.cos(a) * rr, sy + Math.sin(a) * rr * Y_SCALE,
    )
  }
}

/**
 * 重击落地。半径由事件带过来 —— 画出来的就是刚才那个预警圈，一个像素不差。
 *
 * 起手是「收进来」，落地就必须是「炸出去」：两个方向相反，
 * 玩家才读得出「预警结束了」而不是「预警还在继续」。
 */
export function playSlam(
  scene: Phaser.Scene, x: number, y: number, radius: number,
): void {
  const sy = screenY(y)

  // 地上的坑：留得最久
  const scorch = worldDisc(scene, x, y, radius * 0.75, 0x4a3428, 0.4)
  scorch.setDepth(DEPTH_FX_GROUND).setScale(0.6)
  fadeOut(scene, scorch, { scale: 1, alpha: 0, duration: 700, ease: 'Sine.easeOut' })

  // 两道往外炸的环，第二道慢半拍
  for (const [delay, w, color] of [[0, 6, 0xffd2c4], [90, 3, 0xd94f4f]] as const) {
    const ring = worldRing(scene, x, y, radius, w, color)
    ring.setDepth(DEPTH_FX_GROUND).setScale(0.15)
    fadeOut(scene, ring, {
      scale: 1, alpha: 0, delay, duration: 380, ease: 'Cubic.easeOut',
    })
  }

  // 掀起来的一圈土块：贴地飞出去，落点正好在判定边缘上
  const chunks = slamChunks(SLAM_CHUNKS, radius, slamChunkSeq++ % 1024)
  for (const p of chunks) {
    const d = scene.add
      .ellipse(x, sy, 10, 10 * Y_SCALE, 0x6b5a42, 0.7)
      .setDepth(DEPTH_FX_GROUND + 1)
    fadeOut(scene, d, {
      x: x + p.dx,
      y: sy + p.dy,
      scale: 0.3, alpha: 0,
      duration: 420, ease: 'Cubic.easeOut',
    })
  }

  // 中心那一下白：很短，读作「砸实了」
  const core = worldDisc(scene, x, y, radius * 0.22, 0xfff3e0, 0.85)
  core.setDepth(DEPTH_FX)
  fadeOut(scene, core, { scale: 0.2, alpha: 0, duration: 200 })
}

// ---------- 零碎表现 ----------

/** 弹丸拖尾的一颗残影。x/y 是世界坐标 */
/**
 * 这一发是**物理**弹丸还是法术弹丸。目前只有白羽箭是物理的。
 *
 * 物理弹丸有两个不一样：不带辉光（一支箭套着比它本体还大的光晕，
 * 箭会被自己的光吃掉，读起来只剩一条白线），也**没有出膛闪光**
 * ——弓不会闪。原来 projectileFx 一律画一个 radius+6、alpha 0.9 的实心圆盘，
 * 白羽箭的 9+6=15 半径按不透明白盘画出来，直接盖住持弓的那条手臂。
 * 这个是用 shot.mjs 的 --freeze 冻帧才看出来的：它只活 190ms，
 * 正常播放时像一次白闪，看不出是个大白盘。
 */
export function projPhysical(kind: ProjKind): boolean {
  return projPhysicalOf(kind)
}

/** 弹丸辉光的透明度。物理弹丸不发光 */
export function projGlow(kind: ProjKind): number {
  return projPhysical(kind) ? 0 : 0.2
}

/**
 * 画一发弹丸。**朝向由调用方按上一帧的位移算**——协议里 ProjNet 只有
 * {id, kind, x, y}，没有速度；给弹丸加速度字段只为了渲染不值得，
 * 客户端拿两帧位置作差就够了。
 *
 * 五种弹丸原来一律是一个发光圆点，白羽箭画成圆点是最说不通的一个。
 * 几何绕原点画好再整体 setRotation，省掉逐点三角函数。
 *
 * 几何一律画在**局部坐标**里（弹头朝 +x），朝向由调用方 setRotation()，
 * 所以这里不收 angle。phase 用来做闪烁 / 摆动，传 scene.time.now / 1000 即可。
 */
export function drawProjectile(
  g: Phaser.GameObjects.Graphics, kind: ProjKind, phase: number,
): void {
  g.clear()
  const c = projColor(kind)
  switch (kind) {
    case 'baiyujian': {
      // 白羽箭：箭杆 + 箭镞 + 两片尾羽。
      // 杆要加粗到 3.5 且提亮，否则在浅色地面上和背景糊在一起
      g.lineStyle(3.5, 0x6b5a3c, 1)
      g.lineBetween(-13, 0, 8, 0)
      g.lineStyle(1.5, 0xbfa87c, 1)
      g.lineBetween(-13, -0.6, 8, -0.6)
      g.fillStyle(0xdfe6f2, 1)
      g.fillTriangle(15, 0, 6, -3.5, 6, 3.5)
      g.fillStyle(0xffffff, 0.95)
      g.fillTriangle(-13, 0, -6, -4.5, -4, 0)
      g.fillTriangle(-13, 0, -6, 4.5, -4, 0)
      break
    }
    case 'chiyanxi': {
      // 炽炎袭：核心 + 往后拖的火舌，长度随 phase 抖
      const wag = Math.sin(phase * 22) * 2.5
      g.fillStyle(0xd94a1e, 0.7)
      g.fillTriangle(-22 + wag, 0, -4, -6, -4, 6)
      g.fillStyle(c, 0.95)
      g.fillTriangle(-15 - wag, 0, -2, -4.5, -2, 4.5)
      g.fillStyle(0xffe08a, 1)
      g.fillCircle(2, 0, 5.5)
      g.fillStyle(0xffffff, 0.9)
      g.fillCircle(3.5, -1, 2.5)
      break
    }
    case 'shuipu': {
      // 水瀑：水滴形——头圆尾尖，加两滴溅开的小水珠
      g.fillStyle(c, 0.95)
      g.fillCircle(3, 0, 6.5)
      g.fillTriangle(-16, 0, 1, -5, 1, 5)
      g.fillStyle(0xdff4ff, 0.9)
      g.fillCircle(4.5, -1.5, 2.6)
      g.fillStyle(c, 0.6)
      g.fillCircle(-9, -5 + Math.sin(phase * 15) * 2, 2)
      g.fillCircle(-12, 5 - Math.sin(phase * 15) * 2, 1.6)
      break
    }
    case 'hanbing': {
      // 寒冰刺：一根**六棱的冰锥**。棱是它和水滴的分界 —— 水是圆的，冰是有面的。
      // 棱面一亮一暗交替，读作转着飞
      const spin = Math.sin(phase * 9)
      g.fillStyle(0x5aa8c8, 0.9)
      g.fillTriangle(16, 0, -8, -7, -8, 7)
      g.fillStyle(c, 1)
      g.fillTriangle(16, 0, -8, -4.5 + spin, -8, 4.5 + spin)
      g.fillStyle(0xffffff, 0.85)
      g.fillTriangle(15, 0, -4, -1.8 + spin * 0.6, -4, 1.8 + spin * 0.6)
      // 尾部碎冰：两片跟着走的小三角
      g.fillStyle(c, 0.6)
      g.fillTriangle(-10, -3, -18, -7 + spin, -12, 0)
      g.fillTriangle(-10, 3, -17, 8 - spin, -12, 1)
      break
    }
    case 'jinshe': {
      // 金蛇狂舞：一条**折线**而不是一颗球。雷电的辨识度全在那几个折角上，
      // 画成圆点就只是一颗黄珠子。折点按 phase 抖，读作在窜
      const zig = (i: number) => Math.sin(phase * 26 + i * 2.1) * 4
      g.lineStyle(4.5, 0xfff8c0, 0.55)
      g.beginPath()
      g.moveTo(14, 0)
      for (let i = 1; i <= 4; i++) g.lineTo(14 - i * 8, zig(i))
      g.strokePath()
      g.lineStyle(2, c, 1)
      g.beginPath()
      g.moveTo(14, 0)
      for (let i = 1; i <= 4; i++) g.lineTo(14 - i * 8, zig(i))
      g.strokePath()
      // 蛇头：一个尖三角，朝着飞行方向
      g.fillStyle(0xfffbe0, 1)
      g.fillTriangle(18, 0, 9, -4, 9, 4)
      // 分叉的舌 —— 「蛇」这个字在名字里
      g.lineStyle(1.2, 0xff6a4d, 0.9)
      g.lineBetween(18, 0, 23, -2.5)
      g.lineBetween(18, 0, 23, 2.5)
      break
    }
    case 'xuanfeng': {
      // 旋风箭：白羽箭的杆 + **绕着它转的一圈风**。风是两段弧，
      // 相位相反，看着像螺旋。箭本身画得比白羽箭素一点，主角是那阵风
      g.lineStyle(3, 0x6b5a3c, 1)
      g.lineBetween(-12, 0, 7, 0)
      g.fillStyle(0xdfe6f2, 1)
      g.fillTriangle(14, 0, 5, -3, 5, 3)
      g.fillStyle(0xffffff, 0.9)
      g.fillTriangle(-12, 0, -6, -4, -4, 0)
      for (const [i, sign] of [[0, 1], [1, -1]] as const) {
        const p2 = phase * 16 + i * Math.PI
        g.lineStyle(1.8, c, 0.75 - i * 0.2)
        g.beginPath()
        for (let k = 0; k <= 10; k++) {
          const t = k / 10
          const x = -14 + t * 26
          const y = Math.sin(p2 + t * 6.5) * 6 * sign
          if (k === 0) g.moveTo(x, y)
          else g.lineTo(x, y)
        }
        g.strokePath()
      }
      break
    }
    case 'lingming': {
      // 灵鸣：核心 + 两道往后散的音环，读作「铃声在传」
      g.fillStyle(c, 0.95)
      g.fillCircle(0, 0, 5)
      g.fillStyle(0xffffff, 0.8)
      g.fillCircle(1, -1, 2.2)
      for (const [i, r] of [[1, 9], [2, 14]] as const) {
        g.lineStyle(1.5, c, 0.55 - i * 0.15)
        g.beginPath()
        g.arc(-r * 0.5, 0, r, Math.PI * 0.55, Math.PI * 1.45)
        g.strokePath()
      }
      break
    }
    default: {
      // 穷尽检查。原来 lingming 落在这个 default 里，是六个显式 case 之外
      // 唯一的兜底——往 ProjKind 添第 8 种弹丸而忘了配画法，会静默复用
      // lingming 的音环，而不是在 tsc 那一步就红
      const never: never = kind
      void never
    }
  }
}

export function spawnProjectileTrail(
  scene: Phaser.Scene, x: number, y: number, kind: ProjKind,
): void {
  const dot = scene.add
    .circle(x, screenY(y, FX_LIFT), 5, projColor(kind), 0.5)
    .setDepth(depthOf(y))
  fadeOut(scene, dot, { scale: 0.15, alpha: 0, duration: 220 })
}

/** 弹丸消失（命中或超程）时的小爆点。x/y 是世界坐标 */
export function playProjectileBurst(
  scene: Phaser.Scene, x: number, y: number, kind: ProjKind,
): void {
  const color = projColor(kind)
  const sy = screenY(y, FX_LIFT)
  // **必须先 setFillStyle() 清掉填充。** Phaser 的 add.circle 不给填充色时
  // 默认是不透明白色，setStrokeStyle 只加描边、不会去掉填充——所以这个
  // 「圆环」其实一直是一整块白饼。播放只有 240ms，看着像一次白闪，
  // 所以一直没人发现；用 shot.mjs 的 --freeze 冻帧才看出来是个实心白盘。
  // worldRing() 里就是这么处理的，这里漏了。
  const ring = scene.add.circle(x, sy, 5).setDepth(DEPTH_FX)
  ring.setFillStyle()
  ring.setStrokeStyle(3, color, 1)
  fadeOut(scene, ring, { radius: 22, alpha: 0, duration: 240, ease: 'Cubic.easeOut' })
  sparks(scene, x, sy, 6, 22, color, { size: 2.5, duration: 240 })
}


/**
 * 命中火花：从命中点炸开一圈短线 + 一个扩散的白环。
 *
 * 为什么值得加：原来打中只有「目标闪一下白 + 飘个数字」，**命中点本身什么都
 * 没发生**，所以打击感全靠飘字撑，读起来像在结算表格而不是在打架。
 *
 * 几何绕原点画好再整体缩放，这样 tween 一个 scale 就能做出扩散，
 * 不用每帧重画。
 */
export function playHitSpark(
  scene: Phaser.Scene, x: number, y: number, color: number, heavy: boolean,
): void {
  const g = borrowGraphics(scene)
  if (!g) return
  const sy = screenY(y)
  // 还池的对象带着上一次的几何，要先擦。重画 6~9 条线仍远比新建
  // 一个 Graphics + 它的 WebGL 资源便宜
  g.clear()
  g.setPosition(x, sy).setDepth(depthOf(y) + 2).setAlpha(1).setScale(1)
  const n = heavy ? 9 : 6
  const len = heavy ? 15 : 10
  g.lineStyle(heavy ? 3 : 2, color, 0.95)
  // 起始角带一点确定式抖动，每次火花朝向不同；几何走纯数据函数（见 impactFeel）
  const angles = hitSparkAngles(n, hitSparkSeq++ % 1024)
  for (const a of angles) {
    const r0 = heavy ? 5 : 3
    // 纵向压 Y_SCALE：火花是贴在地面那个平面上炸开的
    g.lineBetween(
      Math.cos(a) * r0, Math.sin(a) * r0 * Y_SCALE,
      Math.cos(a) * len, Math.sin(a) * len * Y_SCALE,
    )
  }
  g.lineStyle(2, 0xffffff, 0.9)
  g.strokeEllipse(0, 0, len * 1.1, len * 1.1 * Y_SCALE)
  scene.tweens.add({
    targets: g,
    scale: heavy ? 2.4 : 1.8,
    alpha: 0,
    duration: heavy ? 260 : 190,
    ease: 'Cubic.easeOut',
    onComplete: () => returnGraphics(scene, g),
  })
}

/**
 * 飘的伤害数字。
 *
 * 关键是**起手那一下的缩放冲击**：原来只是线性上飘再淡出，读起来软绵绵。
 * 现在是 1.7 倍瞬间弹出、80ms 收回 1 倍，再抛物线上抛落下。
 * 伤害越高字越大，一眼能分出「刮了一下」和「打实了」。
 */
/** 飘字散开的连击序号。纯表现计数，不进协议也不进存档；取模防止长会话溢出 */
let damageSeq = 0
/** 命中火花的序号，给射线抖动当种子。同为纯表现计数 */
let hitSparkSeq = 0
/** 重击土块的序号，给角度抖动当种子 */
let slamChunkSeq = 0

export function popDamage(
  scene: Phaser.Scene, x: number, y: number, amount: number,
  color: string, heavy: boolean,
): void {
  // 走对象池，池空就跳过这一条 —— 见文件上方 borrowText 的说明
  const t = borrowText(scene)
  if (!t) return
  const sy = screenY(y) - 44
  // 往两侧撒开：连击时数字叠在一条竖线上会互相盖住，看不清打了几下。
  // 用「伤害 + 连击序号」当种子，同一个输入散成同样的形状（见 impactFeel）
  const drift = damagePopDrift(safeDriftSeed(amount, damageSeq++ % 1000))
  const size = damagePopFontSize(amount, heavy)
  t.setText(`${amount}`)
    .setStyle({
      fontSize: `${size}px`, color,
      // 描边按字号缩放：13px 的字配 3px 描边会被描边吃掉，看着是一团黑
      stroke: '#1a1a1a', strokeThickness: size >= 18 ? 3 : 2,
      fontStyle: heavy ? 'bold' : 'normal',
    })
    .setOrigin(0.5, 1)
    .setDepth(1000000)
    .setPosition(x, sy)
    .setAlpha(1)
    .setScale(1.7)
  scene.tweens.add({ targets: t, scale: 1, duration: 80, ease: 'Back.easeOut' })
  scene.tweens.add({
    targets: t,
    x: x + drift,
    y: sy - 26,
    duration: 320, ease: 'Sine.easeOut',
    onComplete: () => {
      scene.tweens.add({
        targets: t, y: sy - 8, alpha: 0, duration: 340, ease: 'Sine.easeIn',
        onComplete: () => returnText(scene, t),
      })
    },
  })
}

/**
 * 落脚的尘土。一小片贴地的椭圆，往外扩一点、淡出。
 *
 * 为什么值得加：跑动时只有腿在摆、脚下什么都不发生，角色看着像贴在地上滑。
 * 一脚一小团土是最便宜的「有重量」信号。
 * 生命期只有 260ms，而且步频 1.75 步/秒，同屏残留量很小。
 */
export function playFootDust(scene: Phaser.Scene, x: number, y: number): void {
  const sy = screenY(y)
  const d = scene.add
    .ellipse(x + (Math.random() - 0.5) * 6, sy, 10, 10 * Y_SCALE, 0xcfc3a6, 0.4)
    .setDepth(depthOf(y) - 1)
  scene.tweens.add({
    targets: d,
    scaleX: 2.1, scaleY: 2.1, alpha: 0,
    y: sy - 5,
    duration: 260, ease: 'Sine.easeOut',
    onComplete: () => d.destroy(),
  })
}

/**
 * 死亡消散：原地留一个压扁变淡的方块。
 * x/y 是世界坐标的圆心，w/h 是渲染尺寸。
 */
export function playDeathPuff(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number, color: number,
): void {
  const sy = screenY(y)
  // **不再画那个矩形残影。** 那是「身体是一个 Phaser.Rectangle」时代留下的：
  // 现在角色是画出来的人形，而 drawPlayer 的 dead 分支已经画了倒地的形体
  // （压扁的轮廓 + 掉在旁边的武器）。再叠一块职业色的方板上去，读作
  // 「一块彩色的板子塌下去」，把倒地那一笔盖掉了。
  //
  // 这里只补倒地**带起来的东西**：一圈扬尘、几点职业色的余光、一道落地的冲击环。
  for (let i = 0; i < DEATH_PUFF_DUST; i++) {
    const t = deathPuffDust(i)
    const d = scene.add
      .ellipse(x + t.dx, sy, w * 0.7, w * 0.7 * Y_SCALE, 0xcfc3a6, 0.34)
      .setDepth(depthOf(y) - 1)
    fadeOut(scene, d, {
      x: x + t.dx + t.driftX,
      y: sy - t.riseY,
      scaleX: t.scale, scaleY: t.scale, alpha: 0,
      delay: t.delayMs, duration: t.durationMs, ease: 'Sine.easeOut',
    })
  }
  // 落地的冲击环：贴地、扩得快、很淡。它说的是「砸下来了」
  const ring = scene.add.ellipse(x, sy, 10, 10 * Y_SCALE).setDepth(depthOf(y) - 1)
  ring.setFillStyle()
  ring.setStrokeStyle(2, 0xe8e0cc, 0.55)
  fadeOut(scene, ring, { scaleX: 5, scaleY: 5, alpha: 0, duration: 380, ease: 'Cubic.easeOut' })
  // 职业色的余光往上散：一个人倒下时最后被记住的是他的颜色
  sparks(scene, x, sy - h * 0.35, 9, Math.max(w, h) * 0.9, color, {
    size: 3, duration: 520, riseBias: h * 0.5,
  })
}

/**
 * 升级。
 *
 * 上一版**完全没有画面表现**——只在屏幕中上方飘一行「升级！Lv.7」。
 * 升级是这个 demo 里最正面的一件事，而它发生在角色身上，提示却出现在
 * 屏幕另一头；玩家眼睛盯着战斗，很容易整个错过。
 *
 * 三层，全部从**角色脚下**长出来，所以视线不用离开战场：
 *   1. 三道金环自下而上升起并扩张（错开 110ms，读作「一层层涨上来」）
 *   2. 一道竖直的光柱，快速抽高再淡掉
 *   3. 一圈金色火花往上飘
 */
export function playLevelUp(scene: Phaser.Scene, x: number, y: number): void {
  const sy = screenY(y)
  const GOLD = 0xffd479
  const PALE = 0xfff4d0

  // 光柱：先画，让金环压在它上面。**很窄**——宽了就是一块黄幕布
  const beam = scene.add
    .ellipse(x, sy, 26, 10, PALE, 0.5)
    .setOrigin(0.5, 1)
    .setDepth(DEPTH_FX)
  scene.tweens.add({
    targets: beam, scaleY: 16, alpha: 0,
    duration: 520, ease: 'Cubic.easeOut',
    onComplete: () => beam.destroy(),
  })

  // 三道自下而上的金环。**y 一路往上走**是关键：原地扩张读作爆炸，
  // 边升边扩才读作「涨上来了」
  for (let i = 0; i < LEVEL_UP_RINGS; i++) {
    const ring = scene.add.ellipse(x, sy, 30, 30 * Y_SCALE).setDepth(DEPTH_FX)
    ring.setFillStyle()
    ring.setStrokeStyle(3, i === 1 ? PALE : GOLD, 0.9)
    const t = levelUpRing(i)
    fadeOut(scene, ring, {
      y: sy - t.riseY,
      scaleX: t.scale, scaleY: t.scale, alpha: 0,
      delay: t.delayMs, duration: t.durationMs, ease: 'Sine.easeOut',
    })
  }

  // 贴地一圈亮盘，给光柱一个「从这儿冒出来」的根
  const disc = scene.add
    .ellipse(x, sy, 70, 70 * Y_SCALE, GOLD, 0.35)
    .setDepth(DEPTH_FX_GROUND)
  fadeOut(scene, disc, { scaleX: 1.6, scaleY: 1.6, alpha: 0, duration: 460 })

  sparks(scene, x, sy - 8, 14, 46, GOLD, { size: 3, duration: 700, riseBias: 64 })
}
