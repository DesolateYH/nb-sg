import type Phaser from 'phaser'
import { ringAt } from '../../shared/map'
import { screenY, Y_SCALE } from './project'

/**
 * 脚印。
 *
 * 跑过的地面上什么都不留。落脚已经有一小团扬尘（playFootDust，260ms），
 * 但那是「这一瞬有动作」，不是「这儿有人走过」。**留下痕迹是让世界显得
 * 被使用过的最便宜的一笔**——一串正在淡去的脚印同时说明了「刚才有人往那边跑」
 * 和「这地面是软的」。
 *
 * 实现是一个**环形缓冲**，不是一堆带 tween 的对象：
 *   - 一个跑动的角色每秒踩 1.75 步，脚印活 3.6 秒 → 每人 6 个
 *   - 二十人同屏就是 120 个对象，每个各带一条 tween
 * 环形缓冲只有一块 Graphics，每帧按剩余寿命重画，容量写死、不会涨。
 *
 * 石板与水面上不留脚印（踩不出坑），这一点按 ringAt 判。
 */

interface Track {
  x: number
  y: number
  /** 到期时刻，与 scene.time.now 同一时钟 */
  until: number
  /** 朝向，弧度。脚印是有方向的，朝向错了就读作一串斑点 */
  angle: number
  /** 左脚还是右脚。交替错开才是一串脚印，不是一条虚线 */
  side: number
  /** 深浅。软地（草 / 砂）留得深，硬地留得浅 */
  strength: number
}

/** 脚印活多久 */
const LIFE_MS = 3600
/**
 * 容量。20 人同屏、每人每秒 1.75 步、活 3.6 秒 → 126 个。给 160 有余量，
 * 而且**满了就覆盖最旧的**，所以极端情况下只是脚印变短，不会漏对象。
 */
const CAP = 160

/** 各环的地面软硬。石板与湿泥留不下清楚的脚印 */
export function strengthAt(x: number, y: number): number {
  switch (ringAt(x, y)) {
    case 'bamboo': return 1        // 草地下面是土，最清楚
    case 'creek': return 0.85      // 砂地，边缘会塌，稍浅
    case 'ruins': return 0.45      // 石板与碎料，只留一点灰印
    default: return 0.25           // 乱石岗：全是碎石，几乎留不下印
  }
}

export class Tracks {
  private buf: Track[] = []
  private head = 0

  constructor(private readonly g: Phaser.GameObjects.Graphics) {}

  /** 落脚时叫一次。angle 是这一步的朝向，side 取 ±1 交替 */
  add(nowMs: number, x: number, y: number, angle: number, side: number): void {
    const t: Track = {
      x, y, until: nowMs + LIFE_MS, angle, side, strength: strengthAt(x, y),
    }
    if (this.buf.length < CAP) this.buf.push(t)
    else {
      this.buf[this.head] = t
      this.head = (this.head + 1) % CAP
    }
  }

  /**
   * 每帧一次。过期的自然淡到 0，不需要单独清理。
   *
   * `fadeMul` 是天气给的褪色倍率：雨天冲得快、扬尘埋得快（见 render/weather.ts）。
   * 乘在**剩余寿命**上而不是改 LIFE_MS —— 已经存在的脚印也要跟着一起褪，
   * 而 until 是落脚那一刻就算死的
   */
  draw(nowMs: number, fadeMul = 1): void {
    const g = this.g
    g.clear()
    for (const t of this.buf) {
      const left = t.until - nowMs
      if (left <= 0) continue
      // 前四分之一寿命保持满浓度再开始淡：一出现就开始淡的话，
      // 最新那个脚印和三秒前那个看起来一样浅，读不出方向
      const k = Math.min(1, (left / LIFE_MS) * 1.35 / fadeMul)
      // 浓度按截图调过一次：0.3 在草地上几乎看不出来（拍过一张，1350 条绘制
      // 指令都在，就是看不见）。脚印是**要能看见**的痕迹，不是一层脏
      const a = k * 0.5 * t.strength
      if (a < 0.01) continue
      const sy = screenY(t.y)
      const c = Math.cos(t.angle)
      const s = Math.sin(t.angle)
      // 侧向偏移：左右脚错开，一串才是脚印
      const ox = -s * t.side * 4.2
      const oy = c * t.side * 4.2 * Y_SCALE
      g.fillStyle(0x2b2318, a)
      // 一枚脚印是一个沿朝向拉长的小椭圆。Graphics 没有旋转椭圆，
      // 所以用三个沿朝向排开的小圆近似——比一个正椭圆更像脚掌。
      //
      // 尺寸**刻意夸张**。按比例算：角色 58px 高约当 1.7m，那么一只脚约 8px，
      // 而 8px 的印子在有颗粒有色斑的地面上根本读不出来（拍过，只能靠
      // 洋红大点的判定实验才确认它在画）。放到 16px 上下才看得见，
      // 这是可读性优先于比例的一处取舍。
      for (let i = -1; i <= 1; i++) {
        const r = i === 1 ? 4 : i === 0 ? 3.4 : 2.4
        g.fillEllipse(
          t.x + ox + c * i * 3, sy + oy + s * i * 3 * Y_SCALE,
          r * 2, r * 2 * Y_SCALE + 1.5, 8,
        )
      }
    }
  }
}
