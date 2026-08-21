import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import { PLAYER_H } from '../../shared/constants'
import type { AnimName, ClassId } from '../../shared/types'
import { Y_SCALE } from './project'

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
   * 跑动权重 0..1。**由 ActorAnim 做过缓动**，不是 anim==='run' 的布尔值——
   * 直接用布尔会让停下的那一帧腿从大跨步瞬间并拢，看着像卡帧。
   */
  run: number
  /**
   * 挥击进度 0..1，**一次性**。由「收到出招事件」起算，不是从时间取模——
   * 取模出来的是连续锯齿，角色会一直在那儿风车一样地挥。
   */
  swing: number
  /** 受击闪白 0..1。1 = 全白 */
  flash: number
  dead: boolean
}

// ---------- 每个角色的动画状态 ----------

/** 一次挥击从起手到收招多久。太长会和 attackCd 打架，太短看不见 */
const SWING_MS = 300
/** 起手占整段的比例。快起慢收才有力道 */
const SWING_RISE = 0.28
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
  /** 上一帧迈步相位的符号，用来抓落脚的那一瞬 */
  private lastStrideSign = 0

  constructor(seed: string) {
    let h = 0
    for (let i = 0; i < seed.length; i++) h = (Math.imul(h, 31) + seed.charCodeAt(i)) | 0
    this.phase = (((h >>> 0) % 1000) / 1000) * 4
  }

  /** 收到一次出招（cast 事件，或本地预测里出招的那一步） */
  strike(nowMs: number): void {
    this.swingStart = nowMs
  }

  /** 每帧取一次。dtMs 用来做缓动，跳帧时也不会突变 */
  sample(
    nowMs: number, dtMs: number, anim: AnimName,
  ): { t: number; run: number; swing: number; footfall: boolean } {
    const target = anim === 'run' ? 1 : 0
    // 一阶低通。夹到 1 是为了掉帧时不过冲
    this.run += (target - this.run) * Math.min(1, dtMs / BLEND_MS)
    const t = nowMs / 1000 + this.phase
    const u = (nowMs - this.swingStart) / SWING_MS
    let swing = 0
    if (u >= 0 && u <= 1) swing = u < SWING_RISE ? u / SWING_RISE : 1 - (u - SWING_RISE) / (1 - SWING_RISE)

    // 落脚：迈步相位过零的那一帧。取符号变化而不是「相位接近 0」——
    // 后者在掉帧时会整步漏掉，或者一帧里报两次
    const sign = Math.sign(Math.sin(t * STRIDE_HZ))
    const footfall = this.run > 0.5 && sign !== 0 && sign !== this.lastStrideSign
    if (sign !== 0) this.lastStrideSign = sign

    return { t, run: this.run, swing, footfall }
  }
}

// ---------- 配色工具 ----------

/** 把颜色按比例压暗。背光面一律用它算，不手写第二个色号 */
function shade(c: number, k: number): number {
  const r = Math.min(255, Math.round(((c >> 16) & 0xff) * k))
  const g = Math.min(255, Math.round(((c >> 8) & 0xff) * k))
  const b = Math.min(255, Math.round((c & 0xff) * k))
  return (r << 16) | (g << 8) | b
}

/** 两色线性插值。受击闪白就是把所有颜色往白色混 */
function mix(a: number, b: number, t: number): number {
  const u = 1 - t
  const r = Math.round(((a >> 16) & 0xff) * u + ((b >> 16) & 0xff) * t)
  const g = Math.round(((a >> 8) & 0xff) * u + ((b >> 8) & 0xff) * t)
  const bl = Math.round((a & 0xff) * u + (b & 0xff) * t)
  return (r << 16) | (g << 8) | bl
}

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
  const rx = Math.cos(facing)
  const ry = Math.sin(facing) * Y_SCALE
  const len = Math.hypot(rx, ry) || 1
  const dx = rx / len
  const dy = ry / len
  return { dx, dy, px: -dy, py: dx, toward: Math.sin(facing), side: Math.cos(facing) }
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
  const charge = p.anim === 'cast' ? 0.5 + Math.sin(t * 9) * 0.5 : 0
  return {
    step: stride * run,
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
}

/** 剑侍：细长剑身 + 十字护手 + 剑镡。挥击时剑身从身侧扫到身前 */
function swordArm(g: Phaser.GameObjects.Graphics, k: Grip, pal: Palette): void {
  const { hx, hy, d } = k
  // 收招时剑往**身体外侧**斜垂，挥击时扫到正前方。
  // 原来收招角是 -0.9，剑横在身前把整个下半身划过去，读起来像抱着根棍子。
  const { ax, ay } = weaponDir(d, 0.7 - k.swing * 0.95)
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
  g.lineStyle(3, pal.trim, 1)
  g.lineBetween(gx + d.px * 7, gy + d.py * 7, gx - d.px * 7, gy - d.py * 7)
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
  const { ax, ay } = weaponDir(d, 0.95 - k.swing * 1.5)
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
  const cx = hx + d.dx * 14
  const cy = hy + d.dy * 14
  g.fillStyle(0xf2e6c8, 1)
  g.fillPoints([
    new Phaser.Geom.Point(cx + d.px * 5 - d.dx * 8, cy + d.py * 5 - d.dy * 8),
    new Phaser.Geom.Point(cx + d.px * 5 + d.dx * 8, cy + d.py * 5 + d.dy * 8),
    new Phaser.Geom.Point(cx - d.px * 5 + d.dx * 8, cy - d.py * 5 + d.dy * 8),
    new Phaser.Geom.Point(cx - d.px * 5 - d.dx * 8, cy - d.py * 5 - d.dy * 8),
  ], true)
  g.lineStyle(1, 0xc0392b, 0.9)
  g.lineBetween(cx - d.dx * 5, cy - d.dy * 5, cx + d.dx * 5, cy + d.dy * 5)
  // 火苗：三层，蓄气时整体拔高
  const s = 1 + charge * 1.1
  g.fillStyle(0xd94a1e, 0.9)
  g.fillTriangle(cx - 6, cy - 3, cx, cy - 20 * s, cx + 6, cy - 3)
  g.fillStyle(0xff8a2f, 0.95)
  g.fillTriangle(cx - 4, cy - 4, cx + 1, cy - 15 * s, cx + 4, cy - 4)
  g.fillStyle(0xffe08a, 0.95)
  g.fillTriangle(cx - 2, cy - 5, cx + 1, cy - 9 * s, cx + 2, cy - 5)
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
  // 背对镜头时看得见发髻，正面时它藏在头后面 —— 所以先画，且大小随背对程度长
  const bunScale = (1 - d.toward) / 2
  if (bunScale > 0.15) {
    g.fillStyle(pal.hair, 1)
    g.fillCircle(sx - d.dx * 3, cy - 4 - bunScale * 2, 3 + bunScale * 3.5)
  }
  // 颈
  g.fillStyle(pal.skinDark, 1)
  g.fillRect(sx - 3, sy + Y_HEAD - 2, 6, 5)
  // 头颅
  g.fillStyle(pal.skin, 1)
  g.fillEllipse(sx, cy, 15, 17)
  // 背对时整个后脑勺都是头发，正面只留顶上一圈
  if (d.toward < -0.1) {
    g.fillStyle(pal.hair, 1)
    g.fillEllipse(sx, cy - 1, 15, 15)
  } else {
    // 五官。眼睛随侧向偏移，侧脸时两眼挤到一边，正是俯视角该有的样子
    const eyeShift = d.side * 3.2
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
    g.fillEllipse(sx, cy - 6, 15, 7)
  }
  // 头巾/冠：一圈布 + 前额一块布结。全职业统一，用职业色滚边
  g.fillStyle(pal.hair, 1)
  g.fillEllipse(sx, cy - 7, 16, 8)
  g.fillStyle(pal.robe, 1)
  g.fillRect(sx - 8, cy - 8, 16, 3)
  if (d.toward > -0.1) {
    g.fillStyle(pal.trim, 1)
    g.fillRect(sx - 2.5 + d.side * 3, cy - 9, 5, 4)
  }
}

/** 躯干：甲身 + 交领 / 背甲 + 腰带 */
function torso(
  g: Phaser.GameObjects.Graphics, sx: number, sy: number, d: Dir, pal: Palette,
): void {
  // 战袍下摆：下宽上窄的梯形，把大腿半遮住，人形立刻有了"袍"的感觉
  // 下摆只到膝盖上方。原来盖到 Y_KNEE+3，腿只露出 8px，整个人读起来是
  // 一个下宽上窄的钟，不是个人。
  const skirtBot = Y_KNEE - 3
  g.fillStyle(pal.robe, 1)
  g.fillPoints([
    new Phaser.Geom.Point(sx - 8, sy + Y_SKIRT_TOP),
    new Phaser.Geom.Point(sx + 8, sy + Y_SKIRT_TOP),
    new Phaser.Geom.Point(sx + 10, sy + skirtBot),
    new Phaser.Geom.Point(sx - 10, sy + skirtBot),
  ], true)
  g.fillStyle(pal.robeDark, 0.55)
  g.fillRect(sx - 10, sy + skirtBot - 2, 20, 3)

  // 甲身：上宽下窄，肩比腰宽
  g.fillStyle(pal.robe, 1)
  g.fillPoints([
    new Phaser.Geom.Point(sx - 11, sy + Y_CHEST),
    new Phaser.Geom.Point(sx + 11, sy + Y_CHEST),
    new Phaser.Geom.Point(sx + 9, sy + Y_BELT),
    new Phaser.Geom.Point(sx - 9, sy + Y_BELT),
  ], true)
  // 侧面压暗，躯干才有圆度而不是一块平板
  g.fillStyle(pal.robeDark, 0.55)
  g.fillRect(sx + 6, sy + Y_CHEST, 5, Y_BELT - Y_CHEST)

  if (d.toward > -0.1) {
    // 正面：交领（汉服的斜襟）+ 胸甲两片
    g.fillStyle(pal.robeLight, 1)
    g.fillTriangle(
      sx - 6, sy + Y_CHEST + 1,
      sx + 6, sy + Y_CHEST + 1,
      sx + d.side * 2, sy + Y_CHEST + 12,
    )
    g.fillStyle(pal.armor, 1)
    g.fillRect(sx - 8, sy + Y_CHEST + 3, 6, 8)
    g.fillRect(sx + 2, sy + Y_CHEST + 3, 6, 8)
    g.lineStyle(1, pal.armorDark, 0.9)
    g.strokeRect(sx - 8, sy + Y_CHEST + 3, 6, 8)
    g.strokeRect(sx + 2, sy + Y_CHEST + 3, 6, 8)
  } else {
    // 背面：一整片背甲 + 中缝
    g.fillStyle(pal.armorDark, 1)
    g.fillRect(sx - 8, sy + Y_CHEST + 2, 16, 10)
    g.lineStyle(1, mix(pal.armor, 0xffffff, 0.2), 0.7)
    g.lineBetween(sx, sy + Y_CHEST + 2, sx, sy + Y_CHEST + 12)
  }

  // 腰带 + 带扣
  g.fillStyle(pal.leather, 1)
  g.fillRect(sx - 10, sy + Y_BELT - 3, 20, 5)
  g.fillStyle(pal.trim, 1)
  g.fillRect(sx - 3 + d.side * 2, sy + Y_BELT - 3, 6, 5)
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
  // 挡在身前时要盖得住躯干（躯干半宽 11），所以放宽；藏在身后时窄一点就够
  const w0 = inFront ? 12 : 8
  const w1 = inFront ? 15 : 11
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
  g.fillRect(bx - 6, top - 1, 12, 2)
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
    // 死亡：贴地一摊压扁的轮廓 + 掉在旁边的武器，比整体半透明更读得出"倒了"
    const pal = paletteOf(cfg.tint, 0)
    g.fillStyle(pal.robeDark, 0.55)
    g.fillEllipse(p.sx, p.sy - 4, 38, 38 * Y_SCALE)
    g.fillStyle(pal.skinDark, 0.5)
    g.fillCircle(p.sx + 13, p.sy - 6, 6)
    g.lineStyle(3, pal.armorDark, 0.5)
    g.lineBetween(p.sx - 18, p.sy - 2, p.sx - 2, p.sy - 8)
    return
  }

  const pal = paletteOf(cfg.tint, p.flash)
  const d = dirOf(p.facing)
  const m = motionOf(p)
  const sy = p.sy - m.bob
  const sx = p.sx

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
  ARMS[cls](g, { hx: hand.hx, hy: hand.hy, d, swing: m.swing }, pal, m.charge)
}

/**
 * 画一只怪的细节。(sx, sy) 是脚下那个点的屏幕坐标。
 *
 * 三种怪的形体依据的是名字本身：
 *   竹叶青 —— 蛇。三角头、竖瞳、分叉的舌，身体低平不立起来
 *   小猕猴 —— 猴。圆耳、长尾巴、浅色脸盘
 *   红貂   —— 貂。尖耳、细长身子、蓬松大尾
 * 这三个形体是按名字自创的（官方没有可机读的怪物外观说明），
 * 但「竹叶青是绿的」这一点是名字本身就写着的。
 */
export function drawMobDetail(
  g: Phaser.GameObjects.Graphics,
  shape: 'snake' | 'monkey' | 'marten',
  tint: number, sx: number, sy: number, facing: number, dead: boolean,
): void {
  g.clear()
  if (dead) return
  const d = dirOf(facing)
  facingPip(g, sx, sy, d, 12, tint)

  if (shape === 'snake') {
    const hx = sx + d.dx * 24
    const hy = sy - 9 + d.dy * 6
    g.fillStyle(tint, 1)
    g.fillTriangle(
      hx + d.dx * 11, hy + d.dy * 11,
      hx + d.px * 8, hy + d.py * 8,
      hx - d.px * 8, hy - d.py * 8,
    )
    g.fillStyle(0x1d1d1d, 1)
    g.fillCircle(hx + d.dx * 3 + d.px * 3, hy + d.dy * 3 + d.py * 3, 1.6)
    g.fillCircle(hx + d.dx * 3 - d.px * 3, hy + d.dy * 3 - d.py * 3, 1.6)
    g.lineStyle(1.5, 0xd94f6a, 1)
    const tx = hx + d.dx * 17
    const ty = hy + d.dy * 17
    g.lineBetween(hx + d.dx * 10, hy + d.dy * 10, tx, ty)
    g.lineBetween(tx, ty, tx + d.dx * 4 + d.px * 3, ty + d.dy * 4 + d.py * 3)
    g.lineBetween(tx, ty, tx + d.dx * 4 - d.px * 3, ty + d.dy * 4 - d.py * 3)
    g.fillStyle(0x3f6b23, 0.85)
    for (let i = -1; i <= 1; i++) {
      const bx = sx + d.dx * i * 11
      const by = sy - 9 + d.dy * i * 7
      g.fillTriangle(bx, by - 5, bx + 5, by, bx, by + 5)
    }
    return
  }

  if (shape === 'monkey') {
    const headY = sy - 34
    g.fillStyle(tint, 1)
    g.fillCircle(sx - 12, headY - 2, 5)
    g.fillCircle(sx + 12, headY - 2, 5)
    g.fillStyle(0xe0c39a, 1)
    g.fillEllipse(sx, headY + 2, 18, 15)
    g.fillStyle(0x2b2b2b, 1)
    g.fillCircle(sx - 4, headY, 1.7)
    g.fillCircle(sx + 4, headY, 1.7)
    g.lineStyle(1.2, 0x7a5c3a, 1)
    g.lineBetween(sx - 3, headY + 6, sx + 3, headY + 6)
    g.lineStyle(3, tint, 1)
    const bx = sx - d.dx * 14
    const by = sy - 8 - d.dy * 6
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(bx - d.dx * 10, by - 12)
    g.lineTo(bx - d.dx * 6, by - 24)
    g.strokePath()
    return
  }

  const headY = sy - 22
  const hx = sx + d.dx * 16
  g.fillStyle(tint, 1)
  g.fillTriangle(hx - 5, headY - 4, hx - 1, headY - 13, hx + 2, headY - 4)
  g.fillTriangle(hx + 3, headY - 4, hx + 7, headY - 12, hx + 10, headY - 4)
  g.fillEllipse(hx + 2, headY, 17, 13)
  g.fillStyle(0xf0e0d0, 1)
  g.fillTriangle(hx + d.dx * 8, headY + 1, hx + d.dx * 15, headY + 3, hx + d.dx * 8, headY + 6)
  g.fillStyle(0x2b2b2b, 1)
  g.fillCircle(hx + 1, headY - 1, 1.7)
  const tx0 = sx - d.dx * 16
  g.fillStyle(tint, 0.95)
  g.fillEllipse(tx0 - d.dx * 6, sy - 12, 14, 9)
  g.fillEllipse(tx0 - d.dx * 15, sy - 17, 17, 11)
  g.fillEllipse(tx0 - d.dx * 24, sy - 23, 14, 13)
}
