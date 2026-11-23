import type Phaser from 'phaser'
import type { ClassId, ProjKind } from '../../shared/types'
import { CLASSES, isClassId, moveOf } from '../../shared/classes'
import { clampToRange } from '../../shared/aim'
import { BAJUN_EAST } from '../../shared/map'
import { Y_SCALE, depthOf, screenY } from './project'

/**
 * 地面的元素残留 —— 火烧过的焦痕、冰打过的霜、雷落过的裂纹。
 *
 * 为什么值得加：一场架打完，地面**一点痕迹都没有**。所有技能特效都是即抛的
 * （最长 700ms），所以战斗结束的那一刻画面立刻回到「什么都没发生过」。
 * 而这个 demo 的地面本来就是烤死的静态贴图，最缺的正是「刚才这儿发生过事」。
 *
 * 和脚印（render/tracks.ts）同一套结构：一个定长环形缓冲，满了覆盖最旧的，
 * 一块常驻 Graphics 每帧重画。**不进世界状态、不进协议** —— 它是纯表现，
 * 两个玩家看到的痕迹不一样完全没有关系。
 *
 * 只有**元素**招式留痕：火、冰、雷。刀剑砸出来的坑不留是有意的 ——
 * 每一招都留痕的话地面会在两分钟内糊成一片，而「糊成一片」等于没有痕迹。
 */

export type MarkKind = 'scorch' | 'frost' | 'spark'

/** 痕迹活多久（毫秒）。比脚印（3.6 秒）长得多 —— 烧焦的地不会几秒就长回来 */
const LIFE_MS = 22000
/**
 * 最多同时存在几处。
 *
 * 160 与脚印同一个数量级。真实上限由「痕迹寿命 × 出招频率」定：
 * 一个阴阳士六秒一招、22 秒的寿命，一个人最多留四五处；
 * 满房间二十人也远到不了 160。给这个数是为了**有一个守得住的上界** ——
 * 「需要多少留多少」在混战里不是一个上界。
 */
const CAP = 160

interface Mark {
  x: number
  y: number
  r: number
  kind: MarkKind
  until: number
  /** 形状抖动用。同一处的碎裂纹每帧要一样，所以随机数存下来而不是每帧摇 */
  seed: number
}

/**
 * 这一招该留什么痕。返回 null = 不留。
 *
 * 判据是**弹丸的种类**（火 / 冰 / 雷各有自己的 ProjKind，见 shared/proj.ts），
 * 近战与非元素的远程一律不留。职业只在没有弹丸时用得上
 * （狂炎涌是点地圆，没有 ProjKind，但它显然是火）。
 */
export function markKindOf(cls: ClassId, proj: ProjKind | null): MarkKind | null {
  if (proj !== null) return markOfProj(proj)
  // 没有弹丸的招式：只有阴阳士那两条点地 / 群攻算火
  return cls === 'yinyangshi' ? 'scorch' : null
}

/**
 * 只看弹丸种类。**弹丸爆点那一处只有 kind、没有职业**（ProjNet 里就这两个
 * 字段），所以那个调用点需要一个不吃职业的入口 —— 而不是传一个假的职业进去。
 */
export function markOfProj(proj: ProjKind): MarkKind | null {
  if (proj === 'chiyanxi') return 'scorch'
  if (proj === 'jinshe') return 'spark'
  if (proj === 'hanbing') return 'frost'
  return null
}

export interface CastMark {
  x: number
  y: number
  /** 判定半径。画的时候还会往里收一档，见 Scorch.add */
  r: number
  kind: MarkKind
}

/**
 * **一次出招在地上留什么痕、留在哪。** 返回 null = 不留。
 *
 * 放在这个纯文件里而不是 GameScene 里，是因为这是一串**只吃数据的判断**
 * （职业 + 格位 → 招式规格 → 形状 + 落点），而藏在场景类里的话唯一的验法
 * 就是拍图。这一轮踩过：拿 `--slot 2` 去拍阴阳士的点地圆连拍三张空图 ——
 * 脚本的 slot 是 1 起的、第 1 格火炎是弹丸，而弹丸的痕在**爆点**落。
 * 「参数给错」和「功能没做」在截图上长得一模一样。
 *
 * `slot < 0` = 普攻。
 */
export function markForCast(ev: {
  cls: ClassId
  slot: number
  x: number
  y: number
  facing: number
  tx?: number
  ty?: number
}): CastMark | null {
  // slot<0 是普攻：直接取 attack，但未知职业 id 必须像 moveOf 那样守住返回 null。
  // 出招事件里的 cls 来自网络/脚本，可能是类型之外的字符串，裸取 CLASSES[cls].attack 会抛 TypeError。
  const move = ev.slot < 0
    ? (isClassId(ev.cls) ? CLASSES[ev.cls].attack : null)
    : moveOf(ev.cls, ev.slot)
  if (!move) return null
  const spec = move.spec
  // 弹丸出招时不留痕：痕在飞到头炸开的那一处落，走 markOfProj
  if (spec.kind === 'projectile') return null
  const kind = markKindOf(ev.cls, null)
  if (!kind) return null
  // 贴在自己脚下的圆
  if (spec.kind === 'self_aoe') return { x: ev.x, y: ev.y, r: spec.radius, kind }
  // 点地的圆：落点按 shared/aim 夹进射程 —— 与服务端结算、与画出来的圈同一个函数。
  // 三处对不上的话「烧焦的圈」就不是「吃伤害的圈」，而那种错没人看得出来
  if ('radius' in spec && 'range' in spec) {
    const land = clampToRange(BAJUN_EAST, ev.x, ev.y, ev.facing, spec.range, ev.tx, ev.ty)
    return { x: land.x, y: land.y, r: spec.radius, kind }
  }
  // 剩下的都不是「一块地」：锁定单体、直线、驱散、给友方的
  return null
}

const COLOR: Record<MarkKind, { fill: number; line: number }> = {
  // 焦痕：深褐几乎发黑，边上一圈更暗的线
  scorch: { fill: 0x3a2318, line: 0x1d120c },
  // 霜：偏白偏青，**比地面亮** —— 霜是覆在地上的，不是烧进去的
  frost: { fill: 0xd8f0ff, line: 0xffffff },
  // 雷痕：灰黑的裂纹 + 一点残余的金
  spark: { fill: 0x2c2a24, line: 0xffe14d },
}

export class Scorch {
  private buf: Mark[] = []
  private head = 0

  constructor(private readonly g: Phaser.GameObjects.Graphics) {}

  /** 落一处痕。r 是判定半径 —— 痕迹画得比它小一档，痕比爆点收得紧 */
  add(nowMs: number, x: number, y: number, r: number, kind: MarkKind): void {
    const m: Mark = {
      x, y, kind, r: Math.max(6, r * 0.72), until: nowMs + LIFE_MS,
      seed: Math.floor(Math.random() * 997),
    }
    if (this.buf.length < CAP) this.buf.push(m)
    else {
      this.buf[this.head] = m
      this.head = (this.head + 1) % CAP
    }
  }

  /** 每帧一次。过期的自然淡到 0，不需要单独清理 */
  draw(nowMs: number): void {
    const g = this.g
    g.clear()
    for (const m of this.buf) {
      const left = m.until - nowMs
      if (left <= 0) continue
      // 后半段才开始淡：一出现就淡的话最新那处和二十秒前那处一样浅
      const k = Math.min(1, (left / LIFE_MS) * 2.2)
      const a = k * (m.kind === 'frost' ? 0.3 : 0.45)
      if (a < 0.02) continue
      const sy = screenY(m.y)
      const c = COLOR[m.kind]
      g.fillStyle(c.fill, a)
      g.fillEllipse(m.x, sy, m.r * 2, m.r * 2 * Y_SCALE)
      // 边缘不规则：四片小椭圆压在外圈上。正圆读作「一个贴图」
      for (let i = 0; i < 4; i++) {
        const ang = ((m.seed + i * 251) % 360) * (Math.PI / 180)
        const rr = m.r * 0.5
        g.fillEllipse(
          m.x + Math.cos(ang) * m.r * 0.75,
          sy + Math.sin(ang) * m.r * 0.75 * Y_SCALE,
          rr, rr * Y_SCALE,
        )
      }
      if (m.kind === 'spark') {
        // 雷痕的裂纹：三道从中心岔出去的折线
        g.lineStyle(1.4, c.line, a * 1.6)
        for (let i = 0; i < 3; i++) {
          const ang = ((m.seed + i * 137) % 360) * (Math.PI / 180)
          const bend = ((m.seed % 7) - 3) * 0.2
          g.beginPath()
          g.moveTo(m.x, sy)
          g.lineTo(
            m.x + Math.cos(ang) * m.r * 0.6,
            sy + Math.sin(ang) * m.r * 0.6 * Y_SCALE,
          )
          g.lineTo(
            m.x + Math.cos(ang + bend) * m.r * 1.05,
            sy + Math.sin(ang + bend) * m.r * 1.05 * Y_SCALE,
          )
          g.strokePath()
        }
      } else {
        g.lineStyle(1.2, c.line, a * 0.7)
        g.strokeEllipse(m.x, sy, m.r * 2, m.r * 2 * Y_SCALE)
      }
    }
  }

  /** 现在有几处活着的。给测试与探针用 */
  liveCount(nowMs: number): number {
    return this.buf.filter((m) => m.until > nowMs).length
  }
}

/** 这一层画在什么深度上。**在脚印之下**：地被烧焦了，脚印踩在焦土上 */
export const SCORCH_DEPTH = depthOf(0) - 8
export { LIFE_MS as SCORCH_LIFE_MS, CAP as SCORCH_CAP }
