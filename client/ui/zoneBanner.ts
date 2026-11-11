import type Phaser from 'phaser'
import { MAP_H, MAP_W, PLAYER_R } from '../../shared/constants'
import type { Terrain } from '../../shared/map'
import { DEPTH_UI, SKILL_BAR_BOTTOM } from './hudLayout'

/**
 * 地带播报与撞界提示。
 *
 * 三环的难度是递增的（内环竹叶青 1 级、中环小猕猴 2 级、外环红貂 3 级），
 * 但游戏从来没告诉过玩家这件事。地面颜色是变了，可「颜色变了」和
 * 「这一带的怪更强」之间没有任何提示把它们连起来。谷壁那一轮同理：
 * 走到墙根会停住，屏幕上没有任何东西说明这是世界的边而不是卡住了。
 *
 * **纯逻辑与画面分开**：下面这几个函数/类不碰 Phaser，能直接单测——
 * 「沿着地带边界走会不会刷屏」这种问题正是要断言的，而它在截图里看不出来。
 */

/** 跨带之后要站住多久才播报。地带边界是不规则的，沿着边界走会一帧内外一帧内里 */
export const HOLD_MS = 700
/** 横幅活多久（含两头的淡进淡出） */
export const BANNER_MS = 2400
/** 撞界提示的冷却。贴着墙走时不能每帧一条 */
export const EDGE_NOTICE_COOLDOWN_MS = 8000
/** 离图边多近算撞上了。判太宽的话在外环走两步就弹一条 */
const EDGE_EPS = 6

/**
 * 跨带播报的去抖。喂当前所在地带与帧间隔，返回这一帧要播报的地带（没有则 null）。
 *
 * 「没站住就退回去」必须等于没跨过：只更新 pending，不动 shown。
 * 否则沿边界来回走会两条提示交替刷屏。
 */
export class ZoneWatch {
  private shown: Terrain | null = null
  private pending: Terrain | null = null
  private held = 0

  step(now: Terrain, dtMs: number): Terrain | null {
    // 非有限/负的 dt 当 0：坏时钟喂 NaN 时 held 会变 NaN，held < HOLD_MS 恒假，
    // 第一帧就播报；负数则会把进度倒回去，沿边界走时永远攒不满。
    const dt = Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0
    if (now === this.shown) {
      this.pending = null
      this.held = 0
      return null
    }
    if (now !== this.pending) {
      this.pending = now
      this.held = 0
    }
    this.held += dt
    if (this.held < HOLD_MS) return null
    this.shown = now
    this.pending = null
    this.held = 0
    return now
  }
}

/** 四带的名字与副题。副题说清「这一带的怪多强」——分带的意义就是难度递增 */
export function zoneTitle(t: Terrain): { name: string; sub: string } {
  switch (t) {
    case 'bamboo':
      return { name: '一带 · 竹林', sub: '中心村的腹地，竹叶青出没' }
    case 'creek':
      return { name: '二带 · 溪谷', sub: '溪水绕行，小猕猴成群' }
    case 'ruins':
      return { name: '三带 · 古迹', sub: '残墙焦土，红貂最凶' }
    default:
      return { name: '四带 · 乱石岗', sub: '谷壁脚下的碎石，守关的都在这儿' }
  }
}

/** 贴在图边的墙根上了吗。碰撞把实体钳在 [r, W-r]，所以判据是「离那条线还有几像素」 */
export function atMapEdge(x: number, y: number): boolean {
  return x <= PLAYER_R + EDGE_EPS || x >= MAP_W - PLAYER_R - EDGE_EPS
    || y <= PLAYER_R + EDGE_EPS || y >= MAP_H - PLAYER_R - EDGE_EPS
}

/** 撞界提示的限流。冷却在**不贴墙的时候**也走，所以离开再回来要等满冷却 */
export class EdgeWatch {
  private cool = 0

  step(atEdge: boolean, dtMs: number): boolean {
    // 同上：NaN 的 cool - dt = NaN，cool > 0 恒假，贴着墙每帧弹一条。
    const dt = Number.isFinite(dtMs) && dtMs > 0 ? dtMs : 0
    this.cool = Math.max(0, this.cool - dt)
    if (!atEdge || this.cool > 0) return false
    this.cool = EDGE_NOTICE_COOLDOWN_MS
    return true
  }
}

/**
 * 横幅的纵向位置（主标题的中心）。
 *
 * 第一版放在屏幕上三分之一处，正好压在角色的名字上——角色永远在屏幕中心
 * 附近，那个位置是整块屏幕**唯一不能放东西**的地方。上方也不行：y=90 起
 * 是系统提示的位置。剩下的只有屏幕底部那一排控件的上面那一条。
 *
 * `bottomUsed` 是底部被占掉的高度。桌面端就是技能栏（默认值）；**触屏端要大
 * 得多**——技能按钮在窄屏上会换到三四行，用默认值的话横幅正好压在第三行上。
 *
 * 下界 140 是给极矮窗口兜底：算出来比它还小的话横幅会压到角色身上，
 * 那还不如让它和系统提示挤在一起。但下界不能把横幅顶出屏幕 —— 120/150 px
 * 高的窗口里 140 已经越过底边。上界留 36 px：副标题中心在 +26，15px 的字形
 * 底边还要再往下 7.5px，留 36 才够那半个字。
 */
export function bannerY(viewH: number, bottomUsed = SKILL_BAR_BOTTOM + 52): number {
  if (!Number.isFinite(viewH)) return 1
  const bu = Number.isFinite(bottomUsed) ? bottomUsed : SKILL_BAR_BOTTOM + 52
  return Math.max(1, Math.min(Math.max(140, viewH - bu - 66), viewH - 36))
}

/** 横幅的不透明度。两头各占 22% 淡进淡出，硬切的横幅读作弹窗 */
export function bannerAlpha(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0 || elapsedMs >= BANNER_MS) return 0
  const k = elapsedMs / BANNER_MS
  const fade = 0.22
  if (k < fade) return k / fade
  if (k > 1 - fade) return (1 - k) / fade
  return 1
}

/**
 * 横幅本体。两行字居中压在屏幕上三分之一处 —— 再往上会被系统提示挤到，
 * 再往下会压住角色。
 */
export class ZoneBanner {
  private name: Phaser.GameObjects.Text
  private sub: Phaser.GameObjects.Text
  private shownAt = -Infinity

  constructor(scene: Phaser.Scene) {
    const mk = (size: string, color: string): Phaser.GameObjects.Text => scene.add
      .text(0, 0, '', {
        fontSize: size, color,
        stroke: '#05070b', strokeThickness: 4,
        fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
      })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH_UI + 2)
      .setAlpha(0)
    this.name = mk('30px', '#f4e7c4')
    this.sub = mk('15px', '#b9ae92')
  }

  show(t: Terrain, now: number): void {
    const title = zoneTitle(t)
    this.name.setText(title.name)
    this.sub.setText(title.sub)
    this.shownAt = now
  }

  update(now: number, viewW: number, viewH: number, bottomUsed?: number): void {
    const a = bannerAlpha(now - this.shownAt)
    this.name.setAlpha(a)
    this.sub.setAlpha(a * 0.9)
    if (a === 0) return
    const cy = bannerY(viewH, bottomUsed)
    this.name.setPosition(viewW / 2, cy)
    this.sub.setPosition(viewW / 2, cy + 26)
  }
}
