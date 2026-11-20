import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import { PLAYER_H } from '../../shared/constants'
import type { AnimName, ClassId } from '../../shared/types'
import { blinkOpen, breathe } from './blink'
import { chargeStep } from './charge'
import { DEATH_MS, deathPose } from './deathPose'
import { approach } from './easing'
import { hitReactionOf, mobLungeOf } from './mobStage'
import { litColor, mix, shade, shadowOffset } from './light'
import { mobSeed } from './mobSeed'
import { Y_SCALE } from './project'
import { softShadow } from './shadow'
import { SWING_MS, SWING_RISE, shouldRestartStrike, swingInfoAt, weaponAngle, type SwingPhase } from './swing'

/**
 * 角色的**全部**画法：人形、甲胄、武器、朝向、动作。
 *
 * 上一版玩家的身体是一个 `Phaser.Rectangle`，这一层只往上加头、腰带和武器，
 * 结果角色读起来是「一块彩色的砖上面顶了个头」。这一版把整个人形都画进
 * Graphics 里，身体矩形不再需要——受击闪白改成把所有颜色往白色混（见 Pose.flash），
 * 比原来只闪一块躯干更醒目。
 *
 * 为什么一人一块 Graphics：一块 Graphics 只能有一个深度，共享的话武器会盖到
 * 站在它前面的角色身上。一人一块（20 人 + 8 怪 = 28 块）每帧只重画几十条指令，
 * 开销可以忽略。
 *
 * 俯视角人形最难的是**朝向**。世界里的 facing 是连续弧度，投影到屏幕之后
 * 只剩两个可用信号：
 *   - `d.dy` 竖直分量：+1 是面朝镜头（看得见脸），-1 是背对镜头（看得见发髻与披风）
 *   - `d.dx` 水平分量：决定五官、武器手往哪一侧偏
 * 全身的前后关系都从这两个数推，所以任何角度都说得通，不需要 8 张朝向图。
 *
 * 武器形制的依据（如实标注）：
 *   剑侍   长剑   —— 招式名「横剑击」「剑荡八荒」，剑无疑
 *   豪杰   大斧   —— 招式名「斧击 / 开山斧」「霸王斧」，斧无疑
 *   唤灵   法铃   —— 官方职业页明写「武器：法铃」，见 reference 文档第 3 节
 *   阴阳士 火符   —— 官方未见武器说明；招式「炽炎袭」「狂炎涌」是火系，按火系法器自创
 *   仙术士 法杖   —— 官方未见武器说明；招式「寒冰刺」「真元入体」是冰系加治疗，自创
 *   游侠   弓     —— 官方定位「弓弩，远程物理」，招式「白羽箭」，弓无疑
 */

/** 一个角色这一帧的姿态。绘制函数本身无状态，动画相位与闪白都从这里进来 */
export interface Pose {
  /** 脚下那个点的屏幕坐标 */
  sx: number
  sy: number
  /** 世界朝向，弧度 */
  facing: number
  anim: AnimName
  /** 动画相位，秒。连续递增即可，不要求从 0 开始 */
  t: number
  /**
   * 按实体 id 哈希得到的稳定相位，供怪物眨眼 / 呼吸错开。
   * 可选：外部临时摆 pose 时省略，drawMob 会退化成旧的按 t 取值。
   */
  seed?: number
  /**
   * 跑动权重 0..1。**由 ActorAnim 做过缓动**，不是 anim==='run' 的布尔值——
   * 直接用布尔会让停下的那一帧腿从大跨步瞬间并拢，看着像卡帧。
   */
  run: number
  /**
   * 挥击进度 0..1，**一次性**。由「收到出招事件」起算，不是从时间取模——
   * 取模出来的是连续锯齿，角色会一直在那儿风车一样地挥。
   */
  swing: number
  /** 挥击当前在起手还是收招；收招走带跟随的另一条武器路径。缺省视为无阶段 */
  swingPhase?: SwingPhase | null
  /** 受击闪白 0..1。1 = 全白 */
  flash: number
  /** 重击起手的下蹲 / 抖动（像素）。普通怪为 0，见 render/mobStage.chargePoseOf */
  crouch?: number
  tremor?: number
  dead: boolean
  /** 死亡后经过的毫秒；缺省 0 表示完整站姿（旧调用方画法不变） */
  deadT?: number
  /** 蓄气强度 0..1，由 ActorAnim 按帧推进；缺省时回退到按时间直算 */
  charge?: number
}

// ---------- 每个角色的动画状态 ----------

/** 跑动的步频，rad/s。1.75 步/秒，和 speed 220px/s 配起来不打滑 */
const STRIDE_HZ = 11
/** 跑↔停的缓动时间常数，毫秒 */
const BLEND_MS = 130

/**
 * 一个角色的动画状态机。绘制函数（drawPlayer）是**无状态**的，
 * 所有跟时间有关的量都攒在这里，一个角色一个实例。
 *
 * 为什么不放在 drawPlayer 里按 anim 现算：
 *   - 出招是**事件**，不是状态。服务端只告诉你「这一帧 anim 是 attack」，
 *     没告诉你挥到哪儿了。想要一次干脆的挥击就得自己记起手时刻。
 *   - 跑→停需要缓动，缓动必须有上一帧的值。
 */
export class ActorAnim {
  /** 相位偏移，秒。每人不同，否则一屏人会像军训一样同步迈步 */
  readonly phase: number
  private run = 0
  private swingStart = -Infinity
  /** 蓄气强度，跨帧推进，离开 cast 时逐渐退下而不是一帧归零 */
  private charge = 0
  /** 上一帧迈步相位的符号，用来抓落脚的那一瞬 */
  private lastStrideSign = 0

  constructor(seed: string) {
    let h = 0
    for (let i = 0; i < seed.length; i++) h = (Math.imul(h, 31) + seed.charCodeAt(i)) | 0
    this.phase = (((h >>> 0) % 1000) / 1000) * 4
  }

  /** 收到一次出招（cast 事件，或本地预测里出招的那一步） */
  strike(nowMs: number): void {
    // 坏时间戳不能覆盖上一次有效出招：否则这一帧起 swing 永久为 0，
    // 直到下一次有效 strike。宁可忽略这次坏事件，也不毒化状态。
    if (!Number.isFinite(nowMs)) return
    // 高攻速下起手阶段的重入不能把上一挥打回 0，否则武器永远伸不出去
    if (!shouldRestartStrike(nowMs, this.swingStart, SWING_MS, SWING_RISE)) return
    this.swingStart = nowMs
  }

  /** 每帧取一次。dtMs 用来做缓动，跳帧时也不会突变 */
  sample(
    nowMs: number, dtMs: number, anim: AnimName,
  ): { t: number; run: number; swing: number; footfall: boolean; foot: number; seed: number; swingPhase: SwingPhase | null; charge: number } {
    const target = anim === 'run' ? 1 : 0
    // 坏帧的 dt/时间戳不能把状态毒成 NaN：非有限 dt 当 0（这一帧不缓动），
    // 非有限 nowMs 当 0。否则 this.run 变 NaN 后永远收敛不回来。
    const dt = Number.isFinite(dtMs) ? Math.max(0, dtMs) : 0
    const ms = Number.isFinite(nowMs) ? nowMs : 0
    // 指数低通：帧率无关，且收敛后吸附到目标，不留长尾抖动
    this.run = approach(this.run, target, dt, BLEND_MS)
    const t = ms / 1000 + this.phase
    this.charge = chargeStep(this.charge, anim === 'cast', t, dt)
    const info = swingInfoAt(ms, this.swingStart, SWING_MS, SWING_RISE)
    const swing = info.amount

    // 落脚：迈步相位过零的那一帧。取符号变化而不是「相位接近 0」——
    // 后者在掉帧时会整步漏掉，或者一帧里报两次
    const sign = Math.sign(Math.sin(t * STRIDE_HZ))
    const footfall = this.run > 0.5 && sign !== 0 && sign !== this.lastStrideSign
    if (sign !== 0) this.lastStrideSign = sign

    // 迈步相位的符号就是左脚 / 右脚。脚印要左右交替错开，否则一串脚印
    // 读作一条虚线；这个信息本来就在 sign 里，不必另外记
    return { t, run: this.run, swing, footfall, foot: sign || 1, seed: this.phase, swingPhase: info.phase, charge: this.charge }
  }
}

// ---------- 配色工具 ----------
// shade / mix 原来在这里各写一份，现在统一走 render/light.ts ——
// 「背光面 = 基色 × k」这条规则不该每个文件各自实现一遍，
// 而且光照方向也得和地形、道具那几层对得上。

/**
 * 脚下的接触阴影。**画在角色自己那块 Graphics 里**，不再是一个独立的
 * Ellipse 对象。
 *
 * 原来玩家的阴影是 GameScene 建的一个 `Phaser.GameObjects.Ellipse`，
 * 等浓度硬边、正对着脚下；怪则各自在自己的绘制函数里画一个硬边椭圆。
 * 三处画法、两种对象类型，而场景里的障碍与道具早就换成了 shadow.ts 的
 * 软阴影——同一屏里角色的影子是硬边的、房子的影子是化开的，一眼看得出
 * 不是一套东西。
 *
 * 这里统一走 softShadow，并按 light.ts 的光向偏移。层数只给 3：
 * 角色是**每帧重画**的，静态层那 6 层的开销在这里要乘 28 个角色 × 60 帧。
 *
 * **偏移量只取 shadowOffset 的两成。** 直接给 shadowOffset(PLAYER_H) 试过：
 * 58px 高算出 13px 右、12px 下，角色整个看着浮在影子上方十几像素——
 * 那个偏移量描述的是「物体顶端在地上的投影落在哪」，适合房子那种整体
 * 侧向投影的大块，而角色脚下这一片是**接地面**，它几乎不动。房子看着对
 * 是因为它的足迹本来就有几十像素，十来像素的偏移读作透视。
 */
const ACTOR_SHADOW_LAYERS = 3
const CONTACT_OFFSET = 0.2

export function actorShadow(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number,
  r: number, h: number, alpha = 0.32,
): void {
  const off = shadowOffset(h * CONTACT_OFFSET)
  softShadow(g, sx + off.dx, sy + off.dy, r, alpha, ACTOR_SHADOW_LAYERS)
}

const SHADOW = 0x000000
const SKIN = 0xe8c9a0
const SKIN_DARK = 0xc9a578
const HAIR = 0x241f26
const LEATHER = 0x5b4632
const IRON = 0x8f96a3
const GOLD = 0xc8a24a

/** 一个角色的整套色号。职业色只决定战袍，甲胄与皮件全职业统一 */
interface Palette {
  robe: number
  robeDark: number
  robeLight: number
  armor: number
  armorDark: number
  trim: number
  skin: number
  skinDark: number
  hair: number
  leather: number
}

function paletteOf(tint: number, flash: number): Palette {
  const f = (c: number) => (flash > 0 ? mix(c, 0xffffff, flash) : c)
  return {
    robe: f(tint),
    robeDark: f(shade(tint, 0.62)),
    robeLight: f(mix(tint, 0xffffff, 0.22)),
    armor: f(IRON),
    armorDark: f(shade(IRON, 0.66)),
    trim: f(GOLD),
    skin: f(SKIN),
    skinDark: f(SKIN_DARK),
    hair: f(HAIR),
    leather: f(LEATHER),
  }
}

// ---------- 朝向 ----------

interface Dir {
  /** 屏幕空间的前向单位向量 */
  dx: number
  dy: number
  /** 屏幕空间的右手侧单位向量（前向转 90°） */
  px: number
  py: number
  /** 面朝镜头的程度：+1 看得见脸，-1 背对 */
  toward: number
  /** 侧向程度：-1 朝屏幕左，+1 朝屏幕右 */
  side: number
}

/**
 * 把世界朝向投影成屏幕方向。**纵向必须压 Y_SCALE**，否则斜向的武器
 * 指出去的角度和角色实际走的方向对不上。
 */
function dirOf(facing: number): Dir {
  // 快照里的朝向可能是 NaN/Infinity：cos/sin 得 NaN 后整只角色的几何都是 NaN。
  // `|| 1` 只挡得住 len 为 0，挡不住 NaN —— 在计算前先把非有限朝向归一成 0。
  const f = Number.isFinite(facing) ? facing : 0
  const rx = Math.cos(f)
  const ry = Math.sin(f) * Y_SCALE
  const len = Math.hypot(rx, ry) || 1
  const dx = rx / len
  const dy = ry / len
  return { dx, dy, px: -dy, py: dx, toward: Math.sin(f), side: Math.cos(f) }
}

/**
 * 侧身时各部位的横向收缩系数。
 *
 * 俯视角下正对 / 背对镜头看到的是身体的**宽**，侧对看到的是身体的**厚**。
 * 人的厚度大约是宽度的六成，所以侧身时横向收到 0.62。
 *
 * 不收的后果（实测）：躯干、下摆、头永远是正面那么宽，而肩甲、手臂、腿却
 * 跟着朝向转 —— 侧身时就成了「正面的躯干配侧面的四肢」，整个人读起来是
 * 一块立着的板子。这是上一轮报告里「侧面视角最弱」的真正原因。
 */
function widthOf(d: Dir): number {
  return 0.62 + 0.38 * Math.abs(d.toward)
}

/** 脚下的朝向标记：一个贴地的小三角，指着角色面朝的方向 */
function facingPip(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir,
  r: number, color: number,
): void {
  g.fillStyle(color, 0.45)
  g.fillTriangle(
    sx + d.dx * r * 1.35, sy + d.dy * r * 1.35,
    sx + d.px * r * 0.42, sy + d.py * r * 0.42,
    sx - d.px * r * 0.42, sy - d.py * r * 0.42,
  )
}

// ---------- 动作 ----------

/**
 * 这一帧的动作量。全部是无量纲的 -1..1 或 0..1，具体位移由各部位自己乘系数——
 * 这样调一个部位的幅度不会牵连别的部位。
 */
interface Motion {
  /** 迈步相位 -1..1：+1 是持武器那侧的腿在前 */
  step: number
  /** 跑动权重 0..1。怪物的摆幅、步态、尾巴都按它缩放 */
  run: number
  /** 上下起伏，像素 */
  bob: number
  /** 挥击进度 0..1，0 是收招完毕 */
  swing: number
  /** 蓄气进度 0..1 */
  charge: number
}

function motionOf(p: Pose): Motion {
  const { t, run, swing } = p
  // 迈步与起伏按跑动权重线性混进待机的呼吸里，跑→停不会突然并腿
  const stride = Math.sin(t * STRIDE_HZ)
  const breathe = Math.sin(t * 2.2) * 0.9
  // charge 由 ActorAnim 按帧推进（进出都平滑）；外部临时 pose 没给时回退到旧的按时间直算
  const charge = p.charge ?? (p.anim === 'cast' ? 0.5 + Math.sin(t * 9) * 0.5 : 0)
  return {
    step: stride * run,
    run,
    bob: breathe * (1 - run) + Math.abs(stride) * 2.2 * run + (p.anim === 'jump' ? -4 : 0),
    swing,
    charge,
  }
}

// ---------- 武器 ----------

/**
 * 武器的指向。**不能直接拿朝向系的方向用**：背对镜头时「前方」在屏幕上是朝上，
 * 剑就会从脑袋里穿出去（实测背对时剑尖直插头顶）。
 *
 * 真实感来自**屏幕空间的重力**——不管人朝哪边，垂着的武器在屏幕上总是往下。
 * 所以把朝向系算出来的方向压扁（× 0.45）再加一个恒定的向下量，
 * 侧向信息还在，但纵向永远偏下。
 */
function weaponDir(d: Dir, a: number): { ax: number; ay: number } {
  const rx = d.dx * Math.cos(a) - d.px * Math.sin(a)
  const ry = d.dy * Math.cos(a) - d.py * Math.sin(a)
  const gy = ry * 0.45 + 0.62
  const len = Math.hypot(rx, gy) || 1
  return { ax: rx / len, ay: gy / len }
}

/** 武器的握持点与朝向。各武器函数只管从这个点往外画 */
interface Grip {
  hx: number
  hy: number
  d: Dir
  /** 挥击进度，0..1。近战武器据此把刃口往前甩 */
  swing: number
  /** 起手 / 收招。收招走带跟随的另一条角度路径 */
  phase: SwingPhase | null
}

/** 剑侍：细长剑身 + 十字护手 + 剑镡。挥击时剑身从身侧扫到身前 */
function swordArm(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette): void {
  const { hx, hy, d } = k
  // 收招时剑往**身体外侧**斜垂，挥击时扫到正前方。
  // 原来收招角是 -0.9，剑横在身前把整个下半身划过去，读起来像抱着根棍子。
  const { ax, ay } = weaponDir(d, weaponAngle(k.swing, k.phase, 0.7, 0.95, 0.28))
  const gx = hx + ax * 7
  const gy = hy + ay * 7
  // 剑身 26px。原来 38px，占了 58px 身高的三分之二，读起来是长枪不是剑
  const tx = hx + ax * 26
  const ty = hy + ay * 26
  // 剑身：两段不同亮度，宽的暗、窄的亮，读作有刃的截面
  g.lineStyle(4, 0x9aa4b4, 1)
  g.lineBetween(gx, gy, tx, ty)
  g.lineStyle(2, 0xeef3fb, 1)
  g.lineBetween(gx, gy, tx, ty)
  // 护手
  // 护手收到 ±5：侧身时它在屏幕上是竖着的，±7 那一条 14px 的金条比剑身还抢眼
  g.lineStyle(3, pal.trim, 1)
  g.lineBetween(gx + d.px * 5, gy + d.py * 5, gx - d.px * 5, gy - d.py * 5)
  // 剑柄与镡
  g.lineStyle(3, pal.leather, 1)
  g.lineBetween(hx - ax * 5, hy - ay * 5, gx, gy)
  g.fillStyle(pal.trim, 1)
  g.fillCircle(hx - ax * 6, hy - ay * 6, 2.5)
  // 挥击时补一道刃光
  if (k.swing > 0.15) {
    g.lineStyle(2, 0xffffff, k.swing * 0.7)
    g.lineBetween(gx + ax * 10, gy + ay * 10, tx + ax * 4, ty + ay * 4)
  }
}

/** 豪杰：粗柄 + 梯形斧刃。斧头明显比剑大一圈，挥起来幅度也更大 */
function axeArm(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette): void {
  const { hx, hy, d } = k
  const { ax, ay } = weaponDir(d, weaponAngle(k.swing, k.phase, 0.95, 1.5, 0.35))
  const px = -ay
  const py = ax
  const bx = hx - ax * 8
  const by = hy - ay * 8
  const ex = hx + ax * 30
  const ey = hy + ay * 30
  g.lineStyle(5, pal.leather, 1)
  g.lineBetween(bx, by, ex, ey)
  // 斧刃：一片梯形，外缘再压一道亮边当刃口
  g.fillStyle(pal.armor, 1)
  g.fillPoints([
    new Phaser.Geom.Point(ex + px * 12, ey + py * 12),
    new Phaser.Geom.Point(ex + ax * 12 + px * 8, ey + ay * 12 + py * 8),
    new Phaser.Geom.Point(ex + ax * 12 - px * 8, ey + ay * 12 - py * 8),
    new Phaser.Geom.Point(ex - px * 12, ey - py * 12),
  ], true)
  g.lineStyle(2, 0xeef3fb, 0.95)
  g.lineBetween(ex + ax * 12 + px * 8, ey + ay * 12 + py * 8, ex + ax * 12 - px * 8, ey + ay * 12 - py * 8)
  // 柄末的配重
  g.fillStyle(pal.trim, 1)
  g.fillCircle(bx, by, 3)
  if (k.swing > 0.15) {
    g.lineStyle(3, 0xffe9b0, k.swing * 0.6)
    g.lineBetween(ex + ax * 16, ey + ay * 16, ex + ax * 22, ey + ay * 22)
  }
}

/** 阴阳士：手边一枚火符，蓄气时火苗涨起来 */
function fireTalisman(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette, charge: number): void {
  const { hx, hy, d } = k
  const cx = hx + d.dx * 11
  const cy = hy + d.dy * 11
  // 符纸收到 8×3.5。原来 16×10 在 58px 高的人身上是一张大白卡片
  g.fillStyle(0xf2e6c8, 1)
  g.fillPoints([
    new Phaser.Geom.Point(cx + d.px * 3.5 - d.dx * 5.5, cy + d.py * 3.5 - d.dy * 5.5),
    new Phaser.Geom.Point(cx + d.px * 3.5 + d.dx * 5.5, cy + d.py * 3.5 + d.dy * 5.5),
    new Phaser.Geom.Point(cx - d.px * 3.5 + d.dx * 5.5, cy - d.py * 3.5 + d.dy * 5.5),
    new Phaser.Geom.Point(cx - d.px * 3.5 - d.dx * 5.5, cy - d.py * 3.5 - d.dy * 5.5),
  ], true)
  g.lineStyle(1, 0xc0392b, 0.9)
  g.lineBetween(cx - d.dx * 3.5, cy - d.dy * 3.5, cx + d.dx * 3.5, cy + d.dy * 3.5)
  // 火苗：三层。**蓄气的放大系数压到 0.45**——原来是 1.1，蓄满时火苗 42px，
  // 比人的躯干还高，整个人被一团橙色盖住
  const s = 1 + charge * 0.45
  g.fillStyle(0xd94a1e, 0.9)
  g.fillTriangle(cx - 4, cy - 2, cx, cy - 13 * s, cx + 4, cy - 2)
  g.fillStyle(0xff8a2f, 0.95)
  g.fillTriangle(cx - 2.6, cy - 3, cx + 0.6, cy - 10 * s, cx + 2.6, cy - 3)
  g.fillStyle(0xffe08a, 0.95)
  g.fillTriangle(cx - 1.4, cy - 3.5, cx + 0.6, cy - 6 * s, cx + 1.4, cy - 3.5)
  void pal
}

/** 仙术士：长法杖 + 杖头冰晶。蓄气时冰晶周围浮出碎冰 */
function iceStaff(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette, charge: number): void {
  const { hx, hy, d } = k
  const tx = hx + d.dx * 10
  const ty = hy + d.dy * 10 - 26
  g.lineStyle(4, pal.leather, 1)
  g.lineBetween(hx, hy + 8, tx, ty)
  g.lineStyle(2, mix(pal.leather, 0xffffff, 0.25), 1)
  g.lineBetween(hx - 1, hy + 8, tx - 1, ty)
  // 杖头缠的皮绳
  g.lineStyle(2, pal.trim, 1)
  g.lineBetween(tx - d.dx * 2 - 2, ty + 8, tx + 2, ty + 6)
  // 冰晶：菱形 + 内层高光
  g.fillStyle(0x4fb8e8, 1)
  g.fillPoints([
    new Phaser.Geom.Point(tx, ty - 11),
    new Phaser.Geom.Point(tx + 7, ty),
    new Phaser.Geom.Point(tx, ty + 11),
    new Phaser.Geom.Point(tx - 7, ty),
  ], true)
  g.fillStyle(0xc7f0ff, 0.95)
  g.fillPoints([
    new Phaser.Geom.Point(tx, ty - 6),
    new Phaser.Geom.Point(tx + 3, ty),
    new Phaser.Geom.Point(tx, ty + 5),
    new Phaser.Geom.Point(tx - 3, ty),
  ], true)
  if (charge > 0.05) {
    g.fillStyle(0xc7f0ff, charge * 0.8)
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + charge * 3
      g.fillCircle(tx + Math.cos(a) * 13, ty + Math.sin(a) * 13 * Y_SCALE, 2)
    }
  }
}

/** 唤灵：法铃（官方明写的武器）+ 两条飘着的符 */
function spiritBell(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette, charge: number): void {
  const { hx, hy, d } = k
  const bx = hx + d.dx * 14
  const by = hy + d.dy * 14 - 2
  // 提梁与手的连线
  g.lineStyle(2, pal.leather, 1)
  g.lineBetween(hx, hy, bx, by - 10)
  // 铃身：上窄下宽，正面亮一档
  g.fillStyle(shade(0xe8c24a, 0.7), 1)
  g.fillPoints([
    new Phaser.Geom.Point(bx - 6, by - 9),
    new Phaser.Geom.Point(bx + 6, by - 9),
    new Phaser.Geom.Point(bx + 9, by + 5),
    new Phaser.Geom.Point(bx - 9, by + 5),
  ], true)
  g.fillStyle(0xf0d271, 1)
  g.fillPoints([
    new Phaser.Geom.Point(bx - 4, by - 8),
    new Phaser.Geom.Point(bx + 2, by - 8),
    new Phaser.Geom.Point(bx + 4, by + 4),
    new Phaser.Geom.Point(bx - 6, by + 4),
  ], true)
  g.fillStyle(0x8a6a1e, 1)
  g.fillRect(bx - 9, by + 4, 18, 2)
  g.fillCircle(bx, by + 8, 2.5)
  // 符咒：两条飘在铃后的纸条，蓄气时飘得更开
  const drift = 1 + charge
  g.fillStyle(0xf2e6c8, 0.9)
  g.fillRect(bx - d.dx * 10 - 2, by - d.dy * 10 - 16 * drift, 4, 12)
  g.fillRect(bx - d.dx * 16 - 1, by - d.dy * 16 - 12 * drift, 3, 10)
}

/** 游侠：拉开的弓 + 搭在弦上的箭。蓄气时弦拉得更满 */
function bow(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette, charge: number): void {
  const { hx, hy, d } = k
  const cx = hx + d.dx * 12
  const cy = hy + d.dy * 12
  const t1x = cx + d.px * 17 - d.dx * 5
  const t1y = cy + d.py * 17 - d.dy * 5
  const t2x = cx - d.px * 17 - d.dx * 5
  const t2y = cy - d.py * 17 - d.dy * 5
  // 弓背：三段折线近似一段弧
  g.lineStyle(4, pal.leather, 1)
  g.beginPath()
  g.moveTo(t1x, t1y)
  g.lineTo(cx + d.dx * 6, cy + d.dy * 6)
  g.lineTo(t2x, t2y)
  g.strokePath()
  g.lineStyle(2, mix(pal.leather, 0xffffff, 0.3), 1)
  g.beginPath()
  g.moveTo(t1x, t1y)
  g.lineTo(cx + d.dx * 6, cy + d.dy * 6)
  g.lineTo(t2x, t2y)
  g.strokePath()
  // 弓弦：被箭往后拉出一个尖，拉距随蓄气加深
  const pull = 6 + charge * 7
  g.lineStyle(1, 0xe8e2d0, 0.95)
  g.beginPath()
  g.moveTo(t1x, t1y)
  g.lineTo(cx - d.dx * pull, cy - d.dy * pull)
  g.lineTo(t2x, t2y)
  g.strokePath()
  // 白羽箭
  g.lineStyle(2, 0xdfe6f2, 1)
  g.lineBetween(cx - d.dx * pull, cy - d.dy * pull, cx + d.dx * 15, cy + d.dy * 15)
  g.fillStyle(0xffffff, 0.95)
  g.fillTriangle(
    cx - d.dx * pull, cy - d.dy * pull,
    cx - d.dx * (pull + 7) + d.px * 4, cy - d.dy * (pull + 7) + d.py * 4,
    cx - d.dx * (pull + 7) - d.px * 4, cy - d.dy * (pull + 7) - d.py * 4,
  )
}

type ArmFn = (g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette, charge: number) => void

const ARMS: Record<ClassId, ArmFn> = {
  jianshi: swordArm,
  haojie: axeArm,
  yinyangshi: fireTalisman,
  xianshushi: iceStaff,
  huanling: spiritBell,
  youxia: bow,
}

/** 近战两职业挥武器时手要往前送，法系不需要 */
const MELEE: Record<ClassId, boolean> = {
  jianshi: true, haojie: true,
  yinyangshi: false, xianshushi: false, huanling: false, youxia: false,
}

// ---------- 人形各部位 ----------
// 全部以脚下那个点为原点，y 往上为负。总高 58px，与 label 的 sy-PLAYER_H-10 对齐。

const Y_BOOT = -6
const Y_KNEE = -17
const Y_SKIRT_TOP = -30
const Y_BELT = -31
const Y_CHEST = -45
const Y_SHOULDER = -43
const Y_HEAD = -47
// 头顶必须和 label 的位置对齐，所以从常量推，别写死
const Y_CROWN = -(PLAYER_H + 10)

/**
 * 人形头顶相对脚下那个点的偏移（负数）。**血条与名字必须画在它之上。**
 * 原来 GameScene 里写死 `sy - PLAYER_H - 6`，换成人形之后那个高度正好
 * 落在眼睛上，血条把脸糊住了。导出这个常量，两边就不会再漂。
 */
export const FIGURE_TOP = Y_CROWN

/** 一条腿。stride 是它沿朝向的前后位移，正数往前 */
function leg(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir,
  lateral: number, stride: number, pal: Palette, lit: boolean,
): void {
  const ox = d.px * lateral + d.dx * stride
  const oy = d.py * lateral + d.dy * stride
  // 裤腿
  g.fillStyle(lit ? pal.robeDark : shade(pal.robeDark, 0.8), 1)
  g.fillRect(sx + ox - 3.5, sy + Y_KNEE - 4, 7, Y_BOOT - Y_KNEE + 4)
  // 靴：比裤腿宽一点，靴口一道皮色
  g.fillStyle(lit ? pal.leather : shade(pal.leather, 0.8), 1)
  g.fillRect(sx + ox - 4.5, sy + Y_BOOT, 9, -Y_BOOT)
  g.fillStyle(mix(pal.leather, 0x000000, 0.35), 1)
  g.fillRect(sx + ox - 4.5, sy + Y_BOOT, 9, 2)
}

/** 一条手臂。extend 是沿朝向前伸的量 */
function arm(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir,
  lateral: number, extend: number, drop: number, pal: Palette, lit: boolean,
): { hx: number; hy: number } {
  const shx = sx + d.px * lateral
  const shy = sy + Y_SHOULDER + d.py * lateral
  const hx = shx + d.dx * extend + d.px * lateral * 0.4
  // **extend 的纵向分量要压掉大半。** 直接用 d.dy * extend 的话，背对镜头时
  // 「往前伸」在屏幕上是往上，正好把 drop 抵消掉，整条手臂缩成 4px 的小疙瘩。
  // 手臂垂着这件事是屏幕空间的（重力），和人朝哪边无关，同 weaponDir 一个道理。
  const hy = shy + d.dy * extend * 0.35 + drop
  // 肘在肩与手之间，往外侧撇一点，手臂才不是一根直棍
  // 肘略偏向手那一侧（0.45 而不是 0.5），上臂比小臂短一点，比例更像人
  const ex = shx + (hx - shx) * 0.45 + d.px * lateral * 0.25
  const ey = shy + (hy - shy) * 0.45

  // 上臂＝袍袖。**必须描一道深边**：袖子和躯干同色，不描边整条手臂
  // 就糊进躯干里，人物看着像没有胳膊。
  g.lineStyle(7, shade(pal.robeDark, 0.7), 1)
  g.lineBetween(shx, shy, ex, ey)
  g.lineStyle(5, lit ? pal.robe : pal.robeDark, 1)
  g.lineBetween(shx, shy, ex, ey)
  // 袖口
  g.lineStyle(5, lit ? pal.trim : shade(pal.trim, 0.7), 1)
  g.lineBetween(ex, ey, ex + (hx - ex) * 0.3, ey + (hy - ey) * 0.3)
  // 小臂：卷起的袖口露出的皮肤，和袍袖形成明暗对比
  g.lineStyle(4.5, shade(lit ? pal.skin : pal.skinDark, 0.78), 1)
  g.lineBetween(ex, ey, hx, hy)
  g.lineStyle(3, lit ? pal.skin : pal.skinDark, 1)
  g.lineBetween(ex, ey, hx, hy)
  // 手。半径压到 2.6：再大就成了戴着手套的圆疙瘩
  g.fillStyle(lit ? pal.skin : pal.skinDark, 1)
  g.fillCircle(hx, hy, 2.6)
  g.lineStyle(1, shade(pal.skinDark, 0.8), 0.8)
  g.strokeCircle(hx, hy, 2.6)
  return { hx, hy }
}

/** 头：发 → 脸 → 冠/巾。前后关系全部由 d.toward 决定 */
function head(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir, pal: Palette,
): void {
  const cy = sy + (Y_HEAD + Y_CROWN) / 2
  const w = widthOf(d)
  // 背对镜头时看得见发髻，正面时它藏在头后面 —— 所以先画，且大小随背对程度长
  const bunScale = (1 - d.toward) / 2
  if (bunScale > 0.15) {
    g.fillStyle(pal.hair, 1)
    g.fillCircle(sx - d.dx * 3, cy - 4 - bunScale * 2, 3 + bunScale * 3.5)
  }
  // 颈
  g.fillStyle(pal.skinDark, 1)
  g.fillRect(sx - 3 * w, sy + Y_HEAD - 2, 6 * w, 5)
  // 头颅
  g.fillStyle(pal.skin, 1)
  g.fillEllipse(sx, cy, 15 * w, 17)
  // 背对时整个后脑勺都是头发，正面只留顶上一圈
  if (d.toward < -0.1) {
    g.fillStyle(pal.hair, 1)
    g.fillEllipse(sx, cy - 1, 15 * w, 15)
  } else {
    // 五官。眼睛随侧向偏移，侧脸时两眼挤到一边，正是俯视角该有的样子
    const eyeShift = d.side * 3.2 * w
    const openness = Math.max(0.25, d.toward)
    g.fillStyle(0x2b2b2b, 1)
    g.fillEllipse(sx - 3.4 + eyeShift, cy + 1, 2.6, 2.2 * openness + 1)
    g.fillEllipse(sx + 3.4 + eyeShift, cy + 1, 2.6, 2.2 * openness + 1)
    // 眉：一道比眼睛长的短线，人物立刻有了神情
    g.lineStyle(1.2, pal.hair, 0.9)
    g.lineBetween(sx - 5.4 + eyeShift, cy - 2.4, sx - 1.6 + eyeShift, cy - 3)
    g.lineBetween(sx + 1.6 + eyeShift, cy - 3, sx + 5.4 + eyeShift, cy - 2.4)
    // 刘海
    g.fillStyle(pal.hair, 1)
    g.fillEllipse(sx, cy - 6, 15 * w, 7)
  }
  // 头巾/冠：一圈布 + 前额一块布结。全职业统一，用职业色滚边
  g.fillStyle(pal.hair, 1)
  g.fillEllipse(sx, cy - 7, 16 * w, 8)
  g.fillStyle(pal.robe, 1)
  g.fillRect(sx - 8 * w, cy - 8, 16 * w, 3)
  if (d.toward > -0.1) {
    g.fillStyle(pal.trim, 1)
    g.fillRect(sx - 2.5 + d.side * 3, cy - 9, 5, 4)
  }
}

/** 躯干：甲身 + 交领 / 背甲 + 腰带 */
function torso(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir, pal: Palette,
): void {
  const w = widthOf(d)
  // 战袍下摆：下宽上窄的梯形，把大腿半遮住，人形立刻有了"袍"的感觉
  // 下摆只到膝盖上方。原来盖到 Y_KNEE+3，腿只露出 8px，整个人读起来是
  // 一个下宽上窄的钟，不是个人。
  const skirtBot = Y_KNEE - 3
  g.fillStyle(pal.robe, 1)
  g.fillPoints([
    new Phaser.Geom.Point(sx - 8 * w, sy + Y_SKIRT_TOP),
    new Phaser.Geom.Point(sx + 8 * w, sy + Y_SKIRT_TOP),
    new Phaser.Geom.Point(sx + 10 * w, sy + skirtBot),
    new Phaser.Geom.Point(sx - 10 * w, sy + skirtBot),
  ], true)
  g.fillStyle(pal.robeDark, 0.55)
  g.fillRect(sx - 10 * w, sy + skirtBot - 2, 20 * w, 3)

  // 甲身：上宽下窄，肩比腰宽
  g.fillStyle(pal.robe, 1)
  g.fillPoints([
    new Phaser.Geom.Point(sx - 11 * w, sy + Y_CHEST),
    new Phaser.Geom.Point(sx + 11 * w, sy + Y_CHEST),
    new Phaser.Geom.Point(sx + 9 * w, sy + Y_BELT),
    new Phaser.Geom.Point(sx - 9 * w, sy + Y_BELT),
  ], true)
  // 侧面压暗，躯干才有圆度而不是一块平板
  g.fillStyle(pal.robeDark, 0.55)
  g.fillRect(sx + 6 * w, sy + Y_CHEST, 5 * w, Y_BELT - Y_CHEST)

  if (d.toward > -0.1) {
    // 正面：交领（汉服的斜襟）+ 胸甲两片
    g.fillStyle(pal.robeLight, 1)
    g.fillTriangle(
      sx - 6 * w, sy + Y_CHEST + 1,
      sx + 6 * w, sy + Y_CHEST + 1,
      sx + d.side * 2, sy + Y_CHEST + 12,
    )
    g.fillStyle(pal.armor, 1)
    g.fillRect(sx - 8 * w, sy + Y_CHEST + 3, 6 * w, 8)
    g.fillRect(sx + 2 * w, sy + Y_CHEST + 3, 6 * w, 8)
    g.lineStyle(1, pal.armorDark, 0.9)
    g.strokeRect(sx - 8 * w, sy + Y_CHEST + 3, 6 * w, 8)
    g.strokeRect(sx + 2 * w, sy + Y_CHEST + 3, 6 * w, 8)
  } else {
    // 背面：一整片背甲 + 中缝
    g.fillStyle(pal.armorDark, 1)
    g.fillRect(sx - 8 * w, sy + Y_CHEST + 2, 16 * w, 10)
    g.lineStyle(1, mix(pal.armor, 0xffffff, 0.2), 0.7)
    g.lineBetween(sx, sy + Y_CHEST + 2, sx, sy + Y_CHEST + 12)
  }

  // 腰带 + 带扣
  g.fillStyle(pal.leather, 1)
  g.fillRect(sx - 10 * w, sy + Y_BELT - 3, 20 * w, 5)
  g.fillStyle(pal.trim, 1)
  g.fillRect(sx - 3 * w + d.side * 2, sy + Y_BELT - 3, 6 * w, 5)
}

/** 肩甲：两片压在手臂根上的弧形甲片 */
function pauldrons(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir, pal: Palette,
): void {
  for (const s of [-1, 1]) {
    // 横向到 12：10 的时候肩甲顶着脖子，脑袋像陷在两块石头之间
    const ox = d.px * 12 * s
    const oy = d.py * 12 * s
    g.fillStyle(pal.armor, 1)
    g.fillEllipse(sx + ox, sy + Y_SHOULDER + oy + 1, 12, 9)
    g.fillStyle(pal.armorDark, 0.8)
    g.fillEllipse(sx + ox, sy + Y_SHOULDER + oy + 4, 12, 4)
    g.fillStyle(pal.trim, 0.9)
    g.fillEllipse(sx + ox, sy + Y_SHOULDER + oy - 2, 6, 3)
  }
}

/**
 * 披风：背对镜头时才明显。用一个梯形加下缘的两个尖，
 * 跑动时按迈步相位左右摆——不摆的话披风看着像块钉在背上的板子。
 */
function cape(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir,
  m: Motion, pal: Palette, inFront: boolean,
): void {
  // **只在真的背对镜头时才画。** 原来阈值 0.12、底色 alpha 起步就 0.55，
  // 正面朝镜头时披风也画出来，而且比躯干还宽，读起来是身后立了块蓝板子。
  const vis = (1 - d.toward) / 2
  if (vis < 0.34) return
  const a = ((vis - 0.34) / 0.66) * 0.9
  const bx = sx - d.dx * 3
  const sway = m.step * 3
  const top = sy + Y_SHOULDER - 2
  const bot = sy + Y_KNEE - 1
  // 挡在身前时要盖得住躯干（躯干半宽 11），所以放宽；藏在身后时窄一点就够。
  // **也要跟着侧身收窄**：披风是挂在背上的一片布，侧看是看它的边，
  // 不收的话侧身时会在躯干旁边露出一片比躯干还宽的板子（实测就是这样）。
  const w = widthOf(d)
  const w0 = (inFront ? 12 : 8) * w
  const w1 = (inFront ? 15 : 11) * w
  // 压到 0.34：原来是 0.55，和裤腿的 robeDark（0.62）几乎同色，
  // 背对时披风、躯干、裤子糊成一整片蓝
  g.fillStyle(shade(pal.robe, inFront ? 0.34 : 0.3), inFront ? 0.96 : a)
  g.fillPoints([
    new Phaser.Geom.Point(bx - w0, top),
    new Phaser.Geom.Point(bx + w0, top),
    new Phaser.Geom.Point(bx + w1 + sway, bot),
    new Phaser.Geom.Point(bx + sway, bot + 4),
    new Phaser.Geom.Point(bx - w1 + sway, bot),
  ], true)
  if (inFront) {
    // 中缝一道暗线 + 下缘一道亮滚边，一整片布才有褶、才和裤腿分得开
    g.lineStyle(1.5, shade(pal.robe, 0.16), 0.8)
    g.lineBetween(bx + sway * 0.4, top + 2, bx + sway, bot + 2)
    g.lineStyle(2, pal.trim, 0.65)
    g.beginPath()
    g.moveTo(bx - w1 + sway, bot)
    g.lineTo(bx + sway, bot + 4)
    g.lineTo(bx + w1 + sway, bot)
    g.strokePath()
  }
  // 领口的系带
  g.fillStyle(pal.trim, inFront ? 0.95 : a)
  g.fillRect(bx - 6 * w, top - 1, 12 * w, 2)
}

// ---------- 对外 ----------

/**
 * 画一个玩家。调用方负责 setDepth()，clear() 在这里做。
 *
 * 画的顺序就是屏幕上的前后顺序：披风 → 后腿 → 前腿 → 下摆躯干 →
 * 后臂 → 肩甲 → 头 → 前臂与武器。顺序错了就会出现「披风盖住脸」这类问题。
 */
export function drawPlayer(
  g: Phaser.GameObjects.Graphics, cls: ClassId, p: Pose,
): void {
  g.clear()
  const cfg = CLASSES[cls]
  if (p.dead) {
    // 死亡：贴地一摊压扁的轮廓 + 掉在旁边的武器，比整体半透明更读得出"倒了"。
    // 塌陷按死亡后的时间推进，t=0 与旧画法完全一致（不传 deadT 的调用方不受影响）。
    const pz = deathPose(p.deadT ?? 0, DEATH_MS)
    const pal = paletteOf(cfg.tint, 0)
    g.fillStyle(pal.robeDark, 0.55 * pz.alpha)
    g.fillEllipse(p.sx, p.sy - 4 * pz.squashY, 38 * pz.stretchX, 38 * Y_SCALE * pz.squashY)
    g.fillStyle(pal.skinDark, 0.5 * pz.alpha)
    g.fillCircle(p.sx + 13 * pz.stretchX, p.sy - 6 * pz.squashY, 6 * pz.squashY)
    g.lineStyle(3 * pz.squashY, pal.armorDark, 0.5 * pz.alpha)
    g.lineBetween(
      p.sx - 18 * pz.stretchX, p.sy - 2 * pz.squashY,
      p.sx - 2 * pz.stretchX, p.sy - 8 * pz.squashY,
    )
    return
  }

  const pal = paletteOf(cfg.tint, p.flash)
  const d = dirOf(p.facing)
  const m = motionOf(p)
  const sy = p.sy - m.bob
  const sx = p.sx

  // 接触阴影**先画**：它在角色脚下，同一块 Graphics 里靠画序定前后。
  // 半径按肩宽给（11 × widthOf），不按碰撞半径——影子该贴着看得见的身体
  actorShadow(g, p.sx, p.sy, 11 * widthOf(d) + 2, PLAYER_H)
  facingPip(g, p.sx, p.sy, d, 9, cfg.tint)

  // 背对镜头时披风在身体与镜头之间，**必须画在躯干之后**；面朝镜头时它在
  // 身后，画在最前面。上一版一律先画，结果背对时整片披风被躯干盖住，
  // 明明背对着却一点披风也看不见。
  const capeInFront = d.toward < -0.05
  if (!capeInFront) cape(g, sx, sy, d, m, pal, false)
  // 后腿先画。迈步时一条往前一条往后，站定时并排
  leg(g, sx, sy, d, -6, -m.step * 5, pal, false)
  // 两腿之间压一道暗缝：同色并排的两条腿会糊成一根柱子
  g.fillStyle(shade(pal.robeDark, 0.45), 0.8)
  g.fillRect(sx - 1.5, sy + Y_KNEE - 4, 3, -Y_KNEE + 4)
  leg(g, sx, sy, d, 6, m.step * 5, pal, true)
  // 空手那条臂：**手要垂到胯边**（drop 14），不能停在肩高——两条臂都停在肩高时
  // 会在胸前连成一道横的肉色带子，读起来像抱着个东西。
  // 跑动时与腿反向摆，这是走路看起来自然的关键。
  arm(g, sx, sy, d, -10, 2 - m.step * 5, 14, pal, false)
  torso(g, sx, sy, d, pal)
  if (capeInFront) cape(g, sx, sy, d, m, pal, true)
  pauldrons(g, sx, sy, d, pal)
  head(g, sx, sy, d, pal)
  // 持武器那条臂。近战挥击时手往前送，法系保持在身侧
  const reach = MELEE[cls] ? 5 + m.swing * 13 : 7
  const hand = arm(g, sx, sy, d, 10, reach + m.step * 3, 11 - m.swing * 7, pal, true)
  ARMS[cls](g, { hx: hand.hx, hy: hand.hy, d, swing: m.swing, phase: p.swingPhase ?? null }, pal, m.charge)
  rimLight(g, sx, sy, d, pal)
}

/**
 * 受光边。沿身体**左侧轮廓**压一道亮线（光在左上）。
 *
 * 为什么需要：人形的每一块都已经分了亮暗，但整个人和背景之间没有分界——
 * 蓝袍站在深绿草地上时轮廓糊在一起。真实场景里这条分界来自轮廓光：
 * 侧后方的天光在人的边缘上打出一道亮边。
 *
 * 只画左侧三段（下摆、甲身、头），**不描一整圈边**：描一圈是卡通勾线的做法，
 * 和这套「靠明暗读体积」的画法冲突，而且一圈深边会让角色显得是贴上去的。
 * 画在最后，所以压在武器与手臂之上——轮廓光本来就在最外层。
 */
function rimLight(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir, pal: Palette,
): void {
  const w = widthOf(d)
  const c = mix(pal.robeLight, 0xffffff, 0.35)
  g.lineStyle(1.4, c, 0.5)
  // 下摆左沿
  g.lineBetween(sx - 8.2 * w, sy + Y_SKIRT_TOP, sx - 10.2 * w, sy + Y_KNEE - 3)
  // 甲身左沿
  g.lineBetween(sx - 11.2 * w, sy + Y_CHEST, sx - 9.2 * w, sy + Y_BELT)
  // 头颅左上：一段短弧近似成两笔
  const cy = sy + (Y_HEAD + Y_CROWN) / 2
  g.lineStyle(1.2, mix(pal.skin, 0xffffff, 0.45), 0.45)
  g.lineBetween(sx - 7.5 * w, cy + 3, sx - 7.2 * w, cy - 3)
  g.lineBetween(sx - 7.2 * w, cy - 3, sx - 4 * w, cy - 7.5)
}

// ---------- 怪物 ----------

export type MobShape = 'snake' | 'monkey' | 'marten' | 'boar'

/**
 * 各怪种的视觉高度（像素）。血条与名字挂在这个高度之上。
 * **不能共用 MOBS.rh**：rh 是碰撞盒的渲染尺寸，蛇趴着、猴立着，
 * 两者的「头顶在哪」和 rh 没有固定关系。
 */
export const MOB_TOP: Record<MobShape, number> = {
  snake: 22,
  monkey: 46,
  marten: 34,
  // 猪比貂矮一点、但肩峰高：从脚下量到肩峰顶
  boar: 38,
}

/** 沿朝向排一串椭圆当身体。返回每一节的屏幕坐标，供后续挂腿、挂花纹 */
function spine(
  d: Dir, sx: number, sy: number,
  n: number, spacing: number, wave: number, phase: number,
): { x: number; y: number; k: number }[] {
  const out: { x: number; y: number; k: number }[] = []
  for (let i = 0; i < n; i++) {
    // k: 0 = 尾，1 = 头
    const k = i / (n - 1)
    const along = (k - 0.5) * spacing * (n - 1)
    // 行波：相位沿身体推移，尾巴摆得比头大——这是蛇/貂游动的关键，
    // 所有节同相位摆动只会像一根整体平移的棍子
    const lat = Math.sin(phase - k * 3.2) * wave * (1 - k * 0.65)
    out.push({
      x: sx + d.dx * along + d.px * lat,
      y: sy + d.dy * along + d.py * lat,
      k,
    })
  }
  return out
}

/** 竹叶青：贴地的一条蛇。三角头、竖瞳、分叉的舌、背上的菱纹 */
function snakeBody(
  g: Phaser.GameObjects.Graphics, d: Dir, sx: number, sy: number,
  tint: number, m: Motion, t: number,
): void {
  const dark = shade(tint, 0.62)
  const belly = mix(tint, 0xf0e8c0, 0.45)
  // 游动幅度：待机时也微微动，跑起来更大
  const wave = 3 + m.run * 5
  const segs = spine(d, sx, sy - 6, 9, 5.2, wave, t * (2.2 + m.run * 5))

  // 地面阴影：沿身体铺一串软椭圆，比单个大椭圆更贴合蜿蜒的形状。
  // 蛇贴地，所以投影偏移按很小的高度算——偏多了影子会从身子底下滑出来
  for (const s of segs) actorShadow(g, s.x, s.y + 5, (15 - s.k * 3) / 2, 8, 0.2)

  // 身体：从尾到头逐节画，后画的压前一节，形成鳞片一样的叠压
  for (const s of segs) {
    const r = 4 + s.k * 4.5              // 尾细头粗
    g.fillStyle(s.k > 0.5 ? tint : dark, 1)
    g.fillEllipse(s.x, s.y, r * 2.4, r * 2.4 * Y_SCALE + r * 0.8)
    // 腹侧一道浅色，蛇才有上下
    g.fillStyle(belly, 0.5)
    g.fillEllipse(s.x, s.y + r * 0.55, r * 1.7, r * 0.9)
  }
  // 鳞列：每节上画两三道短弧，读作一圈圈鳞。**这一笔让蛇身从「一串珠子」
  // 变成「一条有皮的蛇」**——珠子之间原来只靠明暗分节，没有表面纹理
  g.lineStyle(1, shade(tint, 0.66), 0.5)
  for (const s of segs) {
    const r = 4 + s.k * 4.5
    for (let k = -1; k <= 1; k++) {
      g.lineBetween(
        s.x - r * 0.7, s.y + k * r * 0.42,
        s.x + r * 0.7, s.y + k * r * 0.42,
      )
    }
  }
  // 背脊一道亮线：光在上方，蛇背是最受光的一条
  g.lineStyle(1.5, mix(tint, 0xffffff, 0.3), 0.45)
  for (let i = 1; i < segs.length; i++) {
    g.lineBetween(segs[i - 1].x, segs[i - 1].y - 2.5, segs[i].x, segs[i].y - 2.5)
  }

  // 背上的菱纹：竹叶青的名字来源，隔一节一个
  g.fillStyle(0x2c4f18, 0.8)
  for (let i = 1; i < segs.length - 1; i += 2) {
    const s = segs[i]
    const r = 3.5 + s.k * 3
    g.fillTriangle(s.x, s.y - r, s.x + r, s.y, s.x, s.y + r * 0.7)
    g.fillTriangle(s.x, s.y - r, s.x - r, s.y, s.x, s.y + r * 0.7)
  }

  // 头：三角形，比身体略抬起
  const h = segs[segs.length - 1]
  const hx = h.x + d.dx * 7
  const hy = h.y + d.dy * 7 - 2
  g.fillStyle(tint, 1)
  g.fillTriangle(
    hx + d.dx * 10, hy + d.dy * 10,
    hx + d.px * 7, hy + d.py * 7,
    hx - d.px * 7, hy - d.py * 7,
  )
  g.fillStyle(dark, 0.5)
  g.fillTriangle(
    hx + d.dx * 10, hy + d.dy * 10,
    hx + d.px * 7, hy + d.py * 7,
    hx + d.dx * 2, hy + d.dy * 2,
  )
  // 竖瞳。**蛇不眨眼**——蛇没有眼睑，眼睛永远睁着。别的怪走 blinkOpen，
  // 这里刻意不走：给竹叶青加眨眼反而是错的
  g.fillStyle(0xf2d94a, 1)
  g.fillCircle(hx + d.dx * 2 + d.px * 3.2, hy + d.dy * 2 + d.py * 3.2, 2)
  g.fillCircle(hx + d.dx * 2 - d.px * 3.2, hy + d.dy * 2 - d.py * 3.2, 2)
  g.fillStyle(0x1a1a1a, 1)
  g.fillRect(hx + d.dx * 2 + d.px * 3.2 - 0.5, hy + d.dy * 2 + d.py * 3.2 - 2, 1, 4)
  g.fillRect(hx + d.dx * 2 - d.px * 3.2 - 0.5, hy + d.dy * 2 - d.py * 3.2 - 2, 1, 4)
  // 分叉的舌：吐信的节奏比游动快，而且是间歇的
  const flick = Math.sin(t * 7)
  if (flick > 0.55) {
    const bx = hx + d.dx * 11
    const by = hy + d.dy * 11
    const tx = bx + d.dx * 7
    const ty = by + d.dy * 7
    g.lineStyle(1.5, 0xd94f6a, 1)
    g.lineBetween(bx, by, tx, ty)
    g.lineBetween(tx, ty, tx + d.dx * 4 + d.px * 3, ty + d.dy * 4 + d.py * 3)
    g.lineBetween(tx, ty, tx + d.dx * 4 - d.px * 3, ty + d.dy * 4 - d.py * 3)
  }
}

/** 一条兽腿。四足动物的腿短，只画「大腿 + 蹄/掌」两段就够读 */
function beastLeg(
  g: Phaser.GameObjects.Graphics, x: number, y: number,
  swing: number, tint: number, len: number,
): void {
  const kx = x + swing * 3
  g.lineStyle(3.5, shade(tint, 0.55), 1)
  g.lineBetween(x, y, kx, y + len)
  g.fillStyle(shade(tint, 0.4), 1)
  g.fillEllipse(kx, y + len, 5, 3)
}

/**
 * 红貂：细长的身子 + 四条短腿 + 蓬松大尾 + 尖吻。
 *
 * 上一版的问题：身子用 6 节等大的椭圆、尾巴又接 3 节等大的，一共 9 颗一样的
 * 珠子串成一条，读起来是毛毛虫不是貂。而且尾巴额外加了 `-i * 4` 的屏幕纵向
 * 抬升，不管人朝哪，尾巴都往屏幕上方翘出去。
 *
 * 这一版：身子只 4 节且**互相重叠**，读成一整条；尾巴的尺寸从根部往梢**递减**，
 * 且抬升量压到 i*2；头明显比躯干窄，配一个楔形的白吻。
 */
function martenBody(
  g: Phaser.GameObjects.Graphics, d: Dir, sx: number, sy: number,
  tint: number, m: Motion, t: number, seed = 0,
): void {
  const dark = shade(tint, 0.6)
  const pale = mix(tint, 0xf5e6d2, 0.6)
  const phase = t * (2 + m.run * 7)
  // 4 节、间距 6：相邻椭圆宽 19 而间距只有 6，重叠得足够多才读成一整条
  const segs = spine(d, sx, sy - 11, 4, 6, 1.2 + m.run * 2.4, phase)
  const head = segs[segs.length - 1]
  const rear = segs[0]

  actorShadow(g, sx, sy, 19, MOB_TOP.marten, 0.26)

  // 蓬松大尾：根粗梢细，抬升很小。先画，让躯干压在尾根上
  for (let i = 1; i <= 3; i++) {
    const w = [0, 13, 11, 8][i]
    const sway = Math.sin(phase - 0.7 - i * 0.4) * (2 + i * 1.2)
    g.fillStyle(i === 3 ? pale : i === 2 ? tint : dark, 0.97)
    g.fillEllipse(
      rear.x - d.dx * i * 7 + d.px * sway,
      rear.y - d.dy * i * 7 - i * 2,
      w, w * 0.8,
    )
  }

  // 四条腿：对角步态（左前与右后同相），四足动物走路就是这样
  const gait = Math.sin(phase) * m.run
  for (const [i, side] of [[0, -1], [0, 1], [3, -1], [3, 1]] as const) {
    const sg = segs[i]
    const ph = (i === 3 ? 1 : -1) * side * gait
    beastLeg(g, sg.x + d.px * side * 4.5, sg.y + d.py * side * 4.5 + 2, ph, tint, 8)
  }

  // 躯干：肩略粗于臀，中间那两节最粗，读起来才是有腰的动物。
  // 呼吸：站着不动时躯干纵向微涨微缩，跑起来被步态盖掉，所以按 1-run 加权
  const br = breathe(t, seed) * 0.7 * (1 - m.run)
  for (const sg of segs) {
    const r = 8 + Math.sin(sg.k * Math.PI) * 1.6 + br
    g.fillStyle(sg.k > 0.55 ? tint : dark, 1)
    g.fillEllipse(sg.x, sg.y, r * 2.3, r * 1.85)
  }
  // 腹侧浅色
  g.fillStyle(pale, 0.4)
  for (const sg of segs) g.fillEllipse(sg.x, sg.y + 4, 15, 5)

  // 颈与头：头要**明显比躯干窄**，否则整条还是一样粗
  const hx = head.x + d.dx * 9
  const hy = head.y + d.dy * 9 - 2
  g.fillStyle(tint, 1)
  g.fillEllipse((head.x + hx) / 2, (head.y + hy) / 2, 13, 11)
  // 尖耳
  g.fillTriangle(hx - d.px * 5 - 1, hy - 3, hx - d.px * 4, hy - 11, hx - d.px * 1, hy - 2)
  g.fillTriangle(hx + d.px * 1, hy - 2, hx + d.px * 4, hy - 11, hx + d.px * 5 + 1, hy - 3)
  g.fillEllipse(hx, hy, 14, 12)
  // 尖吻：貂的脸最认得出的就是这个楔形
  g.fillStyle(pale, 1)
  g.fillTriangle(
    hx + d.dx * 3 + d.px * 3.5, hy + d.dy * 3,
    hx + d.dx * 12, hy + d.dy * 12 + 2,
    hx + d.dx * 3 - d.px * 3.5, hy + d.dy * 3 + 4,
  )
  g.fillStyle(0x1a1a1a, 1)
  g.fillCircle(hx + d.dx * 12, hy + d.dy * 12 + 2, 1.4)   // 鼻
  // 眼睛按 blinkOpen 压扁。压高度而不是改透明度：闭眼是眼睑合上，不是眼睛消失
  const eye = blinkOpen(t, seed)
  for (const side of [-1, 1]) {
    g.fillStyle(0x1a1a1a, 1)
    g.fillEllipse(hx + d.px * 3.6 * side, hy - 1, 3.6, 3.6 * eye + 0.6)
    if (eye > 0.5) {
      // 眼里一点高光，睁着时才有
      g.fillStyle(0xffffff, 0.7)
      g.fillEllipse(hx + d.px * 3.6 * side - 0.8, hy - 1.8, 1.2, 1.2 * eye)
    }
  }
  // 颊边几撮毛：貂的辨识度一半在那身厚毛上，光滑的椭圆读作橡皮玩具
  g.lineStyle(1, shade(tint, 0.62), 0.6)
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const bx = hx + d.px * (5 + k * 0.6) * side
      const by = hy + 1 + k * 2.2
      g.lineBetween(bx, by, bx + d.px * 3.4 * side, by + 1.4)
    }
  }
}

/**
 * 小红猪：粗矮的桶身 + 高耸的肩峰 + 短腿 + 一对獠牙 + 一条小卷尾。
 *
 * 辨识度全押在**肩峰**与**獠牙**上：野猪和别的四足兽的分别，
 * 一是前身明显比后身高一截（那个驼起来的肩），二是嘴角那两颗朝上的牙。
 * 少了这两样，它就只是一只胖了的貂。
 *
 * 身子用 spine 拼，但 wave 给得很小（0.4）—— 猪不像貂那样游动式地扭，
 * 它是整块往前拱的。躯干宽度按 k 从后往前**递增**，这就是那个肩峰。
 */
function boarBody(
  g: Phaser.GameObjects.Graphics, d: Dir, sx: number, sy: number,
  tint: number, m: Motion, t: number, seed = 0,
): void {
  const dark = shade(tint, 0.58)
  const pale = mix(tint, 0xe8d6c0, 0.45)
  const phase = t * (2 + m.run * 6.5)
  const segs = spine(d, sx, sy - 13, 4, 7, 0.4 + m.run * 0.9, phase)
  const head = segs[segs.length - 1]
  const rear = segs[0]

  actorShadow(g, sx, sy, 21, MOB_TOP.boar, 0.3)

  // 小卷尾：一根往上翘的短线加一个小球
  {
    const sway = Math.sin(phase - 0.6) * (1.5 + m.run * 2)
    g.lineStyle(2, dark, 1)
    g.lineBetween(
      rear.x - d.dx * 6, rear.y - d.dy * 6 - 2,
      rear.x - d.dx * 11 + d.px * sway, rear.y - d.dy * 11 - 8,
    )
    g.fillStyle(dark, 1)
    g.fillCircle(rear.x - d.dx * 11 + d.px * sway, rear.y - d.dy * 11 - 8, 2.2)
  }

  // 四条短腿。**比貂短一截**（len 6 对 8）：猪腿短是它的比例特征
  const gait = Math.sin(phase) * m.run
  for (const [i, side] of [[0, -1], [0, 1], [3, -1], [3, 1]] as const) {
    const sg = segs[i]
    const ph = (i === 3 ? 1 : -1) * side * gait
    beastLeg(g, sg.x + d.px * side * 5.5, sg.y + d.py * side * 5.5 + 3, ph, dark, 6)
  }

  // 躯干：**宽度从尾到肩递增**，那道递增就是肩峰
  const br = breathe(t, seed) * 0.8 * (1 - m.run)
  for (const sg of segs) {
    const r = 9 + sg.k * 3.4 + br
    g.fillStyle(sg.k > 0.5 ? tint : dark, 1)
    g.fillEllipse(sg.x, sg.y - sg.k * 3, r * 2.2, r * 1.9)
  }
  // 背脊那一道竖起来的硬鬃。野猪的鬃是立着的，不是趴着的
  g.lineStyle(1.6, mix(dark, 0x000000, 0.3), 0.85)
  for (const sg of segs) {
    const h = 4 + sg.k * 4
    g.lineBetween(sg.x, sg.y - sg.k * 3 - 7, sg.x + d.px * 1.5, sg.y - sg.k * 3 - 7 - h)
  }
  // 腹侧浅色
  g.fillStyle(pale, 0.35)
  for (const sg of segs) g.fillEllipse(sg.x, sg.y + 5, 17, 6)

  // 头：短脖子、大方脑袋，**直接接在肩上**（猪几乎没有脖子）
  const hx = head.x + d.dx * 11
  const hy = head.y + d.dy * 11 - 3
  g.fillStyle(tint, 1)
  g.fillEllipse(hx, hy, 17, 15)
  // 小三角耳，往后倒
  g.fillStyle(dark, 1)
  for (const side of [-1, 1]) {
    g.fillTriangle(
      hx + d.px * 4 * side - d.dx * 2, hy - 5,
      hx + d.px * 6.5 * side - d.dx * 5, hy - 11,
      hx + d.px * 7.5 * side - d.dx * 1, hy - 4,
    )
  }
  // 猪鼻：一个往前伸的圆盘 + 两个鼻孔。这是「猪」最省事的一笔
  const nx = hx + d.dx * 10
  const ny = hy + d.dy * 10 + 2
  g.fillStyle(pale, 1)
  g.fillEllipse(nx, ny, 11, 9)
  g.fillStyle(0x2a1c16, 1)
  g.fillEllipse(nx - d.px * 2.2, ny, 2, 2.6)
  g.fillEllipse(nx + d.px * 2.2, ny, 2, 2.6)
  // 獠牙：嘴角朝上的两颗。**要够明显**，这是第二个辨识点
  g.fillStyle(0xf2ead6, 1)
  for (const side of [-1, 1]) {
    const bx = nx + d.px * 4.5 * side - d.dx * 2
    g.fillTriangle(bx, ny + 2, bx + d.px * 1.6 * side, ny - 8, bx + d.px * 3.4 * side, ny + 1)
  }
  // 眼：小而靠上，压扁做眨眼
  const eye = blinkOpen(t, seed)
  for (const side of [-1, 1]) {
    g.fillStyle(0x1a1a1a, 1)
    g.fillEllipse(hx + d.px * 4.4 * side - d.dx * 1, hy - 3, 3, 3 * eye + 0.5)
    if (eye > 0.5) {
      g.fillStyle(0xffffff, 0.65)
      g.fillEllipse(hx + d.px * 4.4 * side - d.dx * 1.6, hy - 3.8, 1, 1 * eye)
    }
  }
}

/** 小猕猴：蹲踞的身子 + 浅色脸盘 + 圆耳 + 长卷尾 */
function monkeyBody(
  g: Phaser.GameObjects.Graphics, d: Dir, sx: number, sy: number,
  tint: number, m: Motion, t: number, seed = 0,
): void {
  const dark = shade(tint, 0.62)
  const face = 0xe0c39a
  const bob = Math.sin(t * (2.4 + m.run * 6)) * (0.8 + m.run * 2)
  const y = sy - bob

  actorShadow(g, sx, sy, 15, MOB_TOP.monkey, 0.28)

  // 尾巴：从身后翘起再往回卷。三段折线近似一段卷曲
  const tx = sx - d.dx * 11
  const ty = y - 12 - d.dy * 6
  const sway = Math.sin(t * (2.4 + m.run * 6) - 0.9) * (2 + m.run * 4)
  g.lineStyle(5.5, dark, 1)
  g.beginPath()
  g.moveTo(tx, ty)
  g.lineTo(tx - d.dx * 9 + sway, ty - 13)
  g.lineTo(tx - d.dx * 3 + sway * 1.6, ty - 26)
  g.lineTo(tx + d.dx * 6 + sway * 1.4, ty - 30)
  g.strokePath()

  // 后腿：蹲着，膝盖朝外
  const step = Math.sin(t * (2.4 + m.run * 6)) * m.run
  for (const side of [-1, 1]) {
    const lx = sx + d.px * side * 7
    g.lineStyle(4.5, dark, 1)
    g.lineBetween(lx, y - 14, lx + side * 2 + step * side * 3, y - 3)
    g.fillStyle(shade(tint, 0.45), 1)
    g.fillEllipse(lx + side * 2 + step * side * 3, y - 2, 7, 4)
  }

  // 躯干：上窄下宽的蹲姿。呼吸让它微涨微缩（跑动时被步态盖掉）
  const br = breathe(t, seed) * 0.9 * (1 - m.run)
  g.fillStyle(tint, 1)
  g.fillEllipse(sx, y - 20, 24 + br, 22 + br)
  g.fillStyle(mix(tint, 0xf0e0c8, 0.35), 0.7)
  g.fillEllipse(sx, y - 16, 15, 13)
  // 胸腹的毛：几道顺着身形的短弧。光滑的椭圆读作气球
  g.lineStyle(1, shade(tint, 0.7), 0.45)
  for (let k = -1; k <= 1; k++) {
    g.lineBetween(sx - 8, y - 22 + k * 5, sx - 3, y - 20 + k * 5)
    g.lineBetween(sx + 3, y - 20 + k * 5, sx + 8, y - 22 + k * 5)
  }

  // 前肢：垂在身前，跑动时与后腿反相
  for (const side of [-1, 1]) {
    const ax = sx + d.px * side * 10
    g.lineStyle(3.5, tint, 1)
    g.lineBetween(ax, y - 27, ax + side * 3 - step * side * 3, y - 15)
    g.fillStyle(face, 1)
    g.fillCircle(ax + side * 3 - step * side * 3, y - 14, 2.6)
  }

  // 头
  const hy = y - 36
  g.fillStyle(tint, 1)
  g.fillCircle(sx - 11, hy + 1, 5.5)          // 圆耳
  g.fillCircle(sx + 11, hy + 1, 5.5)
  g.fillStyle(dark, 1)
  g.fillCircle(sx - 11, hy + 1, 3)
  g.fillCircle(sx + 11, hy + 1, 3)
  g.fillStyle(tint, 1)
  g.fillEllipse(sx, hy, 22, 20)
  // 脸盘：浅色，一眼看出是猴
  g.fillStyle(face, 1)
  g.fillEllipse(sx + d.side * 1.5, hy + 2, 17, 15)
  // 眼睛按 blinkOpen 压扁
  const eye = blinkOpen(t, seed)
  g.fillStyle(0x2b2b2b, 1)
  for (const side of [-1, 1]) {
    g.fillEllipse(sx + side * 4 + d.side * 2, hy, 3.6, 3.6 * eye + 0.6)
  }
  if (eye > 0.5) {
    g.fillStyle(0xffffff, 0.65)
    for (const side of [-1, 1]) {
      g.fillEllipse(sx + side * 4 + d.side * 2 - 0.8, hy - 0.9, 1.2, 1.2 * eye)
    }
  }
  g.lineStyle(1.2, 0x8a6a45, 1)
  g.lineBetween(sx - 3 + d.side * 2, hy + 6, sx + 3 + d.side * 2, hy + 6)
  // 眉骨：猴脸的辨识度大半在这道横棱上
  g.fillStyle(shade(face, 0.82), 1)
  g.fillRect(sx - 8 + d.side * 2, hy - 4, 16, 2.5)
  // 头顶一圈立起来的毛：猕猴的头毛是竖的，这一圈把「光滑的球」变成「有毛的头」
  g.lineStyle(1.1, shade(tint, 0.78), 0.7)
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.82 + (i / 6) * Math.PI * 0.64
    const r0 = 10.5
    g.lineBetween(
      sx + Math.cos(a) * r0, hy + Math.sin(a) * r0 * 0.92,
      sx + Math.cos(a) * (r0 + 3), hy + Math.sin(a) * (r0 + 3) * 0.92,
    )
  }
}

/**
 * 画一只怪。(sx, sy) 是脚下那个点的屏幕坐标。
 *
 * 四种怪的形体依据的是名字本身（官方没有可机读的怪物外观说明）：
 *   竹叶青 —— 蛇。三角头、竖瞳、分叉的舌、背上的菱纹，贴地不立起来
 *   小猕猴 —— 猴。蹲踞、浅色脸盘、圆耳、长卷尾
 *   红貂   —— 貂。细长身子、四条短腿、尖吻、蓬松大尾
 *   小红猪 —— 野猪。桶身、高肩峰、短腿、猪鼻、一对朝上的獠牙
 * 「竹叶青是绿的」这一点是名字本身就写着的，有 tests/sim.mob.test.ts 按 RGB 断言。
 *
 * 身子一律用「沿朝向排一串椭圆」（spine）拼，而不是一个矩形：
 * 上一版三种怪的躯干都是同一个 Phaser.Rectangle，读起来红貂像马、小猕猴像熊。
 */
export function drawMob(
  g: Phaser.GameObjects.Graphics, shape: MobShape, tint: number, p: Pose,
): void {
  g.clear()
  if (p.dead) return
  const c = p.flash > 0 ? mix(tint, 0xffffff, p.flash) : tint
  const d = dirOf(p.facing)
  const m = motionOf(p)
  // 出招沿朝向前扑：swing 此前只在玩家武器上用，怪算了却不消费，
  // 于是一帧 attack 在画面上和待机一模一样。脚下朝向标记留在原地
  const lunge = mobLungeOf(p.swing, p.anim)
  // 刚被打到的一瞬身体往后仰一下。闪白与击退硬直共用同一时间窗，
  // 不必再往协议里加字段；这只改画面位置，不改碰撞与命中
  const hit = hitReactionOf(p.flash)
  const tremor = Number.isFinite(p.tremor) ? p.tremor as number : 0
  const crouch = Number.isFinite(p.crouch) ? p.crouch as number : 0
  const bx = p.sx + d.dx * (lunge.forward - hit.lean) + tremor
  const by = p.sy + d.dy * (lunge.forward - hit.lean) - lunge.rise - hit.lift + crouch
  // 眨眼与呼吸要按**每只怪**错开相位，否则一屏怪像在合唱。
  // seed 必须由 ActorAnim 按 id 哈希得到的稳定相位给出；拿 p.t 的小数位算
  // 会让 seed 每秒跳 997 次，眨眼周期被打碎成抖动。
  const seed = typeof p.seed === 'number' && Number.isFinite(p.seed)
    ? mobSeed(p.seed)
    : mobSeed(p.t)
  facingPip(g, p.sx, p.sy, d, 9, tint)
  if (shape === 'snake') snakeBody(g, d, bx, by, c, m, p.t)
  else if (shape === 'marten') martenBody(g, d, bx, by, c, m, p.t, seed)
  else if (shape === 'boar') boarBody(g, d, bx, by, c, m, p.t, seed)
  else monkeyBody(g, d, bx, by, c, m, p.t, seed)
}
