import Phaser from 'phaser'
import { CLASSES, type AttackSpec } from '../../shared/classes'
import { meleeBoxOf } from '../../shared/combat'
import { PLAYER_H, PLAYER_W } from '../../shared/constants'
import { BAJUN_EAST } from '../../shared/map'
import type { ClassId, Facing, ProjKind } from '../../shared/types'

/**
 * 技能特效。与 Sprites.ts 一样属于渲染层，纯 Graphics/Arc + Tween 画，不用任何素材。
 *
 * 铁律：**几何一律从 CLASSES[cls] 的 AttackSpec 现算**，这个文件里不写死任何半径、
 * 射程、命中盒尺寸。近战直接调 shared/combat.ts 的 meleeBoxOf——服务器 applyMelee
 * 判定用的就是这个函数，所以画出来的框就是真命中框；圆形范围一律用 spec.radius，
 * 落点一律用 cx + facing * spec.range，与 combatResolve 里的算式逐字对应。
 * 数值改了（有人在调 shared/classes.ts），特效自动跟着变，这里一行都不用动。
 *
 * 生命周期：每个特效都是即抛的 GameObject，统统挂 tween 的 onComplete 里 destroy，
 * 不进任何长期容器，多人同时放技能也只是多几个短命对象。
 */

/** 角色与弹丸之上、飘字之下 */
const DEPTH_FX = 25
/** 贴地表现（落点预警、爆炸底盘、射程光带）压在角色底下，不挡人 */
const DEPTH_FX_GROUND = -5

export interface CastFx {
  cls: ClassId
  which: 'attack' | 'skill'
  /** 玩家包围盒左上角，与 PlayerNet.x/y 同一坐标系 */
  x: number
  y: number
  facing: Facing
}

/** 弹丸配色，renderProjectiles 与枪口特效共用一处 */
export function projColor(kind: ProjKind): number {
  return kind === 'chiyanxi' ? 0xff8a3d : 0x7fd8ff
}

function centerOf(fx: { x: number; y: number }): { cx: number; cy: number } {
  return { cx: fx.x + PLAYER_W / 2, cy: fx.y + PLAYER_H / 2 }
}

/** 播完自毁。所有特效都从这里退场，避免漏 destroy */
function fadeOut(
  scene: Phaser.Scene,
  obj: Phaser.GameObjects.GameObject,
  cfg: Record<string, unknown>,
): void {
  scene.tweens.add({ targets: obj, ...cfg, onComplete: () => obj.destroy() })
}

/** 圆环扇形（annulus sector）的顶点，用来画挥砍弧 */
function annulusSector(
  rInner: number, rOuter: number, a0: number, a1: number,
): Phaser.Geom.Point[] {
  const steps = 14
  const pts: Phaser.Geom.Point[] = []
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps
    pts.push(new Phaser.Geom.Point(Math.cos(a) * rOuter, Math.sin(a) * rOuter))
  }
  for (let i = steps; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / steps
    pts.push(new Phaser.Geom.Point(Math.cos(a) * rInner, Math.sin(a) * rInner))
  }
  return pts
}

/** 一撮向外飞散的小点 */
function sparks(
  scene: Phaser.Scene,
  cx: number, cy: number,
  count: number, dist: number, color: number,
  opts: { size?: number; riseBias?: number; duration?: number; spread?: number; dir?: number } = {},
): void {
  const size = opts.size ?? 3
  const duration = opts.duration ?? 320
  const spread = opts.spread ?? Math.PI * 2
  const dir = opts.dir ?? 0
  for (let i = 0; i < count; i++) {
    const a = dir + spread * ((i + 0.5) / count - 0.5)
    const r = dist * (0.55 + 0.45 * ((i * 7) % 5) / 4)
    const dot = scene.add.circle(cx, cy, size, color, 0.95).setDepth(DEPTH_FX)
    fadeOut(scene, dot, {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r - (opts.riseBias ?? 0),
      alpha: 0,
      scale: 0.2,
      duration,
      ease: 'Quad.easeOut',
    })
  }
}

// ---------- 5 种判定原型各自的表现 ----------

function meleeFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'melee_box' }>,
  tint: number, heavy: boolean,
): void {
  // 服务器 applyMelee 用的就是这个盒子，画出来即真命中范围
  const box = meleeBoxOf(fx.x, fx.y, fx.facing, spec)
  const { cx, cy } = centerOf(fx)

  const outline = scene.add.graphics().setDepth(DEPTH_FX)
  outline.fillStyle(tint, heavy ? 0.26 : 0.16)
  outline.fillRect(box.x, box.y, box.w, box.h)
  outline.lineStyle(heavy ? 3 : 2, 0xffffff, 0.85)
  outline.strokeRect(box.x, box.y, box.w, box.h)
  fadeOut(scene, outline, { alpha: 0, duration: heavy ? 260 : 180 })

  // 挥砍弧：内外半径与张角全部由同一个 spec 推出。
  // half 是命中盒在人物中心处张开的半角，扇形本体只占 0.42，剩下的留给挥动，
  // 一来一回正好扫满 ±half——刀光不会甩到判定框外面去骗人。
  const rOuter = Math.max(6, spec.offsetX + spec.width / 2)
  // 内半径别小于半个身位，否则扇形会糊在人物身上变成一坨
  const rInner = Math.max(PLAYER_W / 2, spec.offsetX - spec.width / 2)
  const half = Math.min(Math.atan2(spec.height / 2, Math.max(spec.offsetX, 1)), Math.PI * 0.45)
  const base = fx.facing === 1 ? 0 : Math.PI
  const pts = annulusSector(rInner, rOuter, -half * 0.42, half * 0.42)

  const slash = scene.add.graphics().setDepth(DEPTH_FX)
  slash.fillStyle(heavy ? 0xfff0d0 : 0xffffff, heavy ? 0.85 : 0.7)
  slash.fillPoints(pts, true)
  slash.lineStyle(2, tint, 0.9)
  slash.strokePoints(pts, true)
  slash.setPosition(cx, cy)
  slash.rotation = base - fx.facing * half * 0.58
  fadeOut(scene, slash, {
    rotation: base + fx.facing * half * 0.58,
    alpha: 0,
    duration: heavy ? 240 : 170,
    ease: 'Quad.easeOut',
  })

  if (heavy) {
    // 霸王斧带昏迷，砸下去再补一层冲击火星
    const far = fx.facing === 1 ? box.x + box.w : box.x
    sparks(scene, far, cy, 7, spec.height * 0.8, tint, {
      dir: fx.facing === 1 ? 0 : Math.PI, spread: Math.PI * 1.1, size: 3.5, duration: 360,
    })
  }
}

function selfAoeFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'self_aoe' }>,
  tint: number,
): void {
  const { cx, cy } = centerOf(fx)

  // 底盘：终点半径就是 circleHitsBox 判定用的 spec.radius
  const disc = scene.add.circle(cx, cy, spec.radius, tint, 0.22).setDepth(DEPTH_FX_GROUND)
  disc.setScale(0.25)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 340, ease: 'Cubic.easeOut' })

  for (const delay of [0, 90]) {
    const ring = scene.add.circle(cx, cy, 10).setDepth(DEPTH_FX)
    ring.setStrokeStyle(delay === 0 ? 5 : 3, delay === 0 ? 0xffffff : tint, 1)
    fadeOut(scene, ring, {
      radius: spec.radius, alpha: 0, delay, duration: 330, ease: 'Cubic.easeOut',
    })
  }

  // 击退方向感：火星一路飞到判定边缘
  sparks(scene, cx, cy, 10, spec.radius, tint, { size: 3.5, duration: 340 })
}

/** 狂炎涌的落点，与 combatResolve.applyGroundAoe 的算式逐字一致（含贴边夹取） */
export function groundAoeLandingX(
  fx: { x: number; facing: Facing }, spec: Extract<AttackSpec, { kind: 'ground_aoe' }>,
): number {
  const cx = fx.x + PLAYER_W / 2
  return Math.max(0, Math.min(BAJUN_EAST.width, cx + fx.facing * spec.range))
}

const FIRE_CORE = 0xff7a2f
const FIRE_EDGE = 0xffd98a

function groundAoeFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ground_aoe' }>,
): void {
  const { cy } = centerOf(fx)
  const landX = groundAoeLandingX(fx, spec)

  const disc = scene.add.circle(landX, cy, spec.radius, FIRE_CORE, 0.5).setDepth(DEPTH_FX_GROUND)
  disc.setScale(0.5)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 420, ease: 'Cubic.easeOut' })

  const ring = scene.add.circle(landX, cy, 12).setDepth(DEPTH_FX)
  ring.setStrokeStyle(5, FIRE_EDGE, 1)
  fadeOut(scene, ring, { radius: spec.radius, alpha: 0, duration: 380, ease: 'Cubic.easeOut' })

  const core = scene.add.circle(landX, cy, spec.radius * 0.35, 0xfff3c4, 0.95).setDepth(DEPTH_FX)
  fadeOut(scene, core, { scale: 0.2, alpha: 0, duration: 260 })

  sparks(scene, landX, cy, 12, spec.radius, FIRE_EDGE, {
    size: 4, duration: 430, riseBias: spec.radius * 0.35,
  })
}

function allyAreaFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'ally_area' }>,
): void {
  const { cx, cy } = centerOf(fx)
  const green = 0x7bf5a8

  const disc = scene.add.circle(cx, cy, spec.radius, green, 0.18).setDepth(DEPTH_FX_GROUND)
  disc.setScale(0.3)
  fadeOut(scene, disc, { scale: 1, alpha: 0, duration: 520, ease: 'Cubic.easeOut' })

  const ring = scene.add.circle(cx, cy, 10).setDepth(DEPTH_FX)
  ring.setStrokeStyle(4, green, 1)
  fadeOut(scene, ring, { radius: spec.radius, alpha: 0, duration: 500, ease: 'Cubic.easeOut' })

  // 光点从判定圆边缘往上飘，一眼看出圈多大
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * 2 * i) / 9
    const px = cx + Math.cos(a) * spec.radius * 0.9
    const py = cy + Math.sin(a) * spec.radius * 0.5
    const mote = scene.add.circle(px, py, 3, green, 0.9).setDepth(DEPTH_FX)
    fadeOut(scene, mote, { y: py - 46, alpha: 0, duration: 620, ease: 'Sine.easeOut' })
  }
}

function projectileFx(
  scene: Phaser.Scene, fx: CastFx,
  spec: Extract<AttackSpec, { kind: 'projectile' }>,
): void {
  const { cx, cy } = centerOf(fx)
  const color = projColor(spec.proj)
  // 与 combatResolve.spawnProjectile 的出生点一致
  const mx = cx + fx.facing * (PLAYER_W / 2 + 6)

  // 淡光带：长度 = maxRange，厚度 = 2 × 命中半径，把射程与粗细一次说清
  const beam = scene.add
    .rectangle(
      fx.facing === 1 ? mx : mx - spec.maxRange,
      cy - spec.radius,
      spec.maxRange, spec.radius * 2, color, 0.13,
    )
    .setOrigin(0, 0)
    .setDepth(DEPTH_FX_GROUND)
  fadeOut(scene, beam, { alpha: 0, duration: 280 })

  const flash = scene.add.circle(mx, cy, spec.radius + 6, color, 0.9).setDepth(DEPTH_FX)
  fadeOut(scene, flash, { scale: 0.25, alpha: 0, duration: 190, ease: 'Quad.easeOut' })
}

/** 出招总入口：按 AttackSpec 的 kind 分派 */
export function playCastEffect(scene: Phaser.Scene, fx: CastFx): void {
  const cfg = CLASSES[fx.cls]
  const spec: AttackSpec = fx.which === 'attack' ? cfg.attack : cfg.skill
  switch (spec.kind) {
    case 'melee_box': meleeFx(scene, fx, spec, cfg.tint, fx.which === 'skill'); break
    case 'self_aoe': selfAoeFx(scene, fx, spec, cfg.tint); break
    case 'ground_aoe': groundAoeFx(scene, fx, spec); break
    case 'ally_area': allyAreaFx(scene, fx, spec); break
    case 'projectile': projectileFx(scene, fx, spec); break
  }
}

// ---------- 蓄气预警（狂炎涌 0.6s） ----------

export interface CasterPose {
  cls: ClassId
  x: number
  y: number
  facing: Facing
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
  for (const pose of poses) {
    const spec = CLASSES[pose.cls].skill
    if (spec.kind !== 'ground_aoe') continue
    const cy = pose.y + PLAYER_H / 2
    const cx = pose.x + PLAYER_W / 2
    const landX = groundAoeLandingX(pose, spec)

    g.fillStyle(FIRE_CORE, 0.1 + 0.1 * pulse)
    g.fillCircle(landX, cy, spec.radius)
    g.lineStyle(2, FIRE_EDGE, 0.45 + 0.45 * pulse)
    g.strokeCircle(landX, cy, spec.radius)
    // 里面那圈随蓄气脉动，看着像在"充能"
    g.lineStyle(2, FIRE_CORE, 0.35 + 0.4 * pulse)
    g.strokeCircle(landX, cy, spec.radius * (0.25 + 0.6 * pulse))
    // 施法者 → 落点的指示线
    g.lineStyle(1, FIRE_EDGE, 0.3 + 0.2 * pulse)
    g.lineBetween(cx, cy, landX, cy)
  }
}

// ---------- 零碎表现 ----------

/** 弹丸拖尾的一颗残影 */
export function spawnProjectileTrail(
  scene: Phaser.Scene, x: number, y: number, kind: ProjKind,
): void {
  const dot = scene.add.circle(x, y, 5, projColor(kind), 0.5).setDepth(DEPTH_FX_GROUND)
  fadeOut(scene, dot, { scale: 0.15, alpha: 0, duration: 220 })
}

/** 弹丸消失（命中或超程）时的小爆点 */
export function playProjectileBurst(
  scene: Phaser.Scene, x: number, y: number, kind: ProjKind,
): void {
  const color = projColor(kind)
  const ring = scene.add.circle(x, y, 5).setStrokeStyle(3, color, 1).setDepth(DEPTH_FX)
  fadeOut(scene, ring, { radius: 22, alpha: 0, duration: 240, ease: 'Cubic.easeOut' })
  sparks(scene, x, y, 6, 22, color, { size: 2.5, duration: 240 })
}

/** 受击闪白。颜色由调用方给回，避免连续两次受击把白色当成底色存下来 */
export function flashHit(
  scene: Phaser.Scene, body: Phaser.GameObjects.Rectangle, baseColor: number,
): void {
  body.setFillStyle(0xffffff)
  scene.time.delayedCall(70, () => {
    if (body.active) body.setFillStyle(baseColor)
  })
}

/** 死亡消散：原地留一个放大变淡的方块 */
export function playDeathPuff(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number, color: number,
): void {
  const ghost = scene.add.rectangle(x, y, w, h, color, 0.7).setOrigin(0, 0).setDepth(DEPTH_FX)
  fadeOut(scene, ghost, { scaleX: 1.6, scaleY: 0.4, y: y + h * 0.4, alpha: 0, duration: 420 })
  sparks(scene, x + w / 2, y + h / 2, 8, Math.max(w, h), color, { size: 3, duration: 420 })
}
