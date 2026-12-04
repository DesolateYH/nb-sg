import type Phaser from 'phaser'
import { bakeMinimap } from './minimap'
import type { MapDef } from '../../shared/map'
import { MAP_H, MAP_W } from '../../shared/constants'
import { GATHER_NODES } from '../../shared/gather'
import type { BountyState } from '../../shared/bounty'
import { bountySpots, type TargetSpots } from '../../shared/domain/targetSpots'
import {
  NODE_COLOR, NPC_COLOR, bandMarks, facingRay, legendItems, mapMarks, markerLegend, spotCircle, toMap, visitedCount,
  worldMapLayout, zoneLegendItems, type MapLayout, type NpcMarkKind,
} from '../ui/worldMap'
import { nextWaystationFoot, spotsFoot, villageFoot } from '../ui/targetSpots'
import { storyWaypointFoot } from '../ui/storyFocus'
import type { StoryWaypoint } from '../../shared/storyQuestWaypoint'
import { DEPTH_UI } from '../ui/hudLayout'
import { worldMapGridLines } from '../ui/worldMapGrid'
import { worldRulerLayout } from '../ui/worldMapRuler'
import { worldBandShareLine } from '../ui/worldMapShare'

/**
 * 全屏世界地图的**画法**。排版与「标什么」在 client/ui/worldMap.ts（纯数据、可单测），
 * 这里只管怎么画。
 *
 * 底图**复用 bakeMinimap**，只是尺寸给大的那一档。不另写一份：地带轮廓、
 * 障碍、边框那套画法只该有一处出处，两份迟早对不上（而「小地图上的边界
 * 和脚下的地面对不上」正是 minimap.ts 开头那三条规矩要防的事）。
 *
 * 底图是**开第一次时才烤**的：多数会话根本不会按那个键，而一张 600² 的
 * RenderTexture 是 1.4 MB 显存。
 */

/** 压在 HUD 之上 —— 它是全屏覆盖，开着的时候就该盖住别的 */
const DEPTH = DEPTH_UI + 100

/** 目标高亮的暖色。和系统提示、驿站名同一族金黄 —— 玩家已经认得这个色是「要紧」 */
const TARGET_COLOR = 0xffd479

/** 朝上的等腰三角，中心村那三位用它。r 是外接半径 */
function triangle(x: number, y: number, r: number): { x: number; y: number }[] {
  return [
    { x, y: y - r },
    { x: x + r * 0.9, y: y + r * 0.7 },
    { x: x - r * 0.9, y: y + r * 0.7 },
  ]
}

export interface WorldMapUpdate {
  viewW: number
  viewH: number
  visited: readonly string[]
  selfX: number
  selfY: number
  /** 自己的朝向弧度，画在「我」那个点上的朝向须 */
  facing: number
  /**
   * 手上那张悬赏。**传状态而不是传算好的位置**：这块 UI 关着的时候一条指令都
   * 不该发，算目标位置也一样（每帧筛一遍 MOB_SPAWNS 是白花的）。
   * 所以在 update 的提前返回之后才现算。
   */
  bounty: BountyState | null
  /**
   * 主线当前一步要圈的刷新点 / 采集点，由 GameScene 每帧从主线状态现算（见 client/ui/storyFocus.ts）。
   * 只在没有悬赏时画：悬赏是玩家主动接的，两者同时在图上时悬赏的圈优先。
   */
  story: TargetSpots | null
  /** 主线当前一步是找 NPC / 去驿站时的那个点，同样只在没有悬赏时画（见 client/ui/storyFocus.ts） */
  storyPoint: StoryWaypoint | null
  /** 标题上的「此刻 …」一行，由 GameScene 从 tick + 坐标现算 */
  status: string
}


/** 全屏世界地图标题。尺寸取自地图常量，避免放大地图后标题还停在旧尺寸。 */
export function worldMapTitle(got: number, all: number, status?: string): string {
  // 计数理论上从 visitedCount 现算，但坏快照里非有限值会把 NaN / Infinity
  // 直接画进标题文本；退化成 0，比让玩家看见一串乱码好
  const n = (v: number): number => (Number.isFinite(v) ? v : 0)
  const base = `巴郡东郊　${MAP_W} × ${MAP_H}　驿站 ${n(got)} / ${n(all)}`
  // 没传 status 时逐字等于旧标题 —— 没打开地图的会话与旧调用一字不变
  return status ? `${base}　·　${status}` : base
}

export class WorldMapView {
  /** 开着吗。**字段不叫 open**：那个名字要留给下面那个方法（`查看位置` 要用） */
  private shown = false
  private dim: Phaser.GameObjects.Rectangle
  private base: Phaser.GameObjects.RenderTexture | null = null
  private g: Phaser.GameObjects.Graphics
  private texts: Phaser.GameObjects.Text[] = []
  private title: Phaser.GameObjects.Text
  /** 地图下方那两行说明。常驻一行 + 追踪时一行，见 MapLayout.footY */
  private foot: Phaser.GameObjects.Text[] = []
  /** 地图右下角内侧：四带各占多大。内容在构造时算一次（采样不便宜），之后只挪位置 */
  private share: Phaser.GameObjects.Text
  /** 上一次烤底图用的边长。窗口变了要重烤 —— 拉伸一张小图会糊 */
  private bakedSize = 0
  /**
   * 这一帧用到第几个 Text 了。**必须跨 drawMarks 与 drawLegend 共享一个计数** ——
   * 各自从 0 数的话后画的那一批会盖掉前一批，而各自从 texts.length 数的话
   * 数组每帧都会变长（第一版就是这个 bug：每帧多四个 Text，一分钟一万四千个）
   */
  private used = 0

  constructor(private scene: Phaser.Scene, private map: MapDef) {
    this.dim = scene.add
      .rectangle(0, 0, 10, 10, 0x05070b, 0.82)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH)
      .setVisible(false)
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH + 2).setVisible(false)
    this.title = scene.add
      .text(0, 0, '', {
        fontSize: '15px', color: '#ffd479', stroke: '#05070b', strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setScrollFactor(0)
      .setDepth(DEPTH + 3)
      .setVisible(false)
    // 两行说明各一个常驻 Text（不走 next() 那个池子：它们的位置与字号固定，
    // 而池子里那些每帧被 drawMarks / drawLegend 重新指派）
    for (let i = 0; i < 2; i++) {
      this.foot.push(scene.add
        .text(0, 0, '', {
          fontSize: '12px', color: '#cbd3e6', stroke: '#05070b', strokeThickness: 3,
        })
        // 左对齐，靠屏幕左缘。理由见 MapLayout.footX —— 右下角那一排任务栏
        // 是 DOM，暗罩盖不住它，跟着地图居中的话这两行会被它压掉一半
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(DEPTH + 3)
        .setVisible(false))
    }
    this.share = scene.add
      .text(0, 0, worldBandShareLine(), {
        fontSize: '11px', color: '#cbd3e6', stroke: '#05070b', strokeThickness: 3,
      })
      .setOrigin(1, 1)
      .setScrollFactor(0)
      .setDepth(DEPTH + 3)
      .setVisible(false)
  }

  get isOpen(): boolean {
    return this.shown
  }

  toggle(): void {
    this.shown = !this.shown
    if (!this.shown) this.hide()
  }

  /**
   * 打开（已经开着就保持开着）。追踪条上那颗「查看位置」走这条 ——
   * 不能复用 toggle：地图已经开着的时候再点一次会把它关掉，
   * 而玩家点「查看位置」的意思从来不是「关掉地图」。
   */
  open(): void {
    this.shown = true
  }

  close(): void {
    if (!this.shown) return
    this.shown = false
    this.hide()
  }

  private hide(): void {
    this.dim.setVisible(false)
    this.g.setVisible(false).clear()
    this.base?.setVisible(false)
    this.title.setVisible(false)
    for (const t of this.texts) t.setVisible(false)
    for (const t of this.foot) t.setVisible(false)
    this.share.setVisible(false)
  }

  /** 每帧一次。关着的时候立刻返回，一条指令都不发 */
  update(v: WorldMapUpdate): void {
    if (!this.shown) return
    const { viewW: vw, viewH: vh, visited, selfX: sx, selfY: sy, facing, status } = v
    const l = worldMapLayout(vw, vh)
    this.dim.setSize(vw, vh).setVisible(true)

    // 底图：第一次开、或者窗口尺寸变了才烤
    if (!this.base || this.bakedSize !== l.size) {
      this.base?.destroy()
      this.base = bakeMinimap(this.scene, this.map, l.size)
        .setScrollFactor(0)
        .setDepth(DEPTH + 1)
      this.bakedSize = l.size
    }
    this.base.setPosition(l.x, l.y).setVisible(true)

    const c = visitedCount(visited)
    this.title
      .setText(worldMapTitle(c.got, c.all, status))
      .setPosition(l.x + l.size / 2, l.titleY + 16)
      .setVisible(true)

    this.used = 0
    this.g.clear()
    this.g.setVisible(true)
    // 方格线最先画：压在底图上，带名与采集点都压在它上面
    this.drawGrid(l)
    // 带名的字标先画，采集点/驿站的小方块压在它上面
    this.drawBands(l)
    this.drawMarks(l, visited, sx, sy, facing)
    this.drawRuler(l)
    this.share.setPosition(l.x + l.size - 10, l.y + l.size - 6).setVisible(true)
    this.drawLegend(l)
    // 这一帧没用上的全藏起来。**放在这些 draw 之后**：它们共用同一个计数
    for (let i = this.used; i < this.texts.length; i++) this.texts[i].setVisible(false)

    // 目标高亮**画在最后**：它压在采集点与驿站之上。圈里那几个小方点照样看得见
    // （圈是描边的），而反过来把圈压在下面，四十四个点里被圈住的那几个就找不出来
    const target = bountySpots(v.bounty) ?? v.story
    if (target === null) {
      // 没在追踪时第一行让给中心村那三个三角 —— 图上只有三个小三角，
      // 名字挤不进去（见 client/ui/worldMap.ts 的 mapMarks）
      this.foot[0].setText(villageFoot()).setColor('#cbd3e6')
        .setPosition(l.footX, l.footY).setVisible(true)
      // 主线要找人 / 去驿站：圈在图上，第二行说方位。比「下一座未踏勘驿站」更要紧，
      // 所以排在它前面，那一行本轮不显示
      if (v.storyPoint !== null) {
        this.drawTarget([spotCircle(v.storyPoint, l)])
        this.foot[1].setText(storyWaypointFoot(v.storyPoint)).setColor('#ffe6a8')
          .setPosition(l.footX, l.foot2Y).setVisible(true)
        return
      }
      // 没在追悬赏时第二行让给「下一座未踏勘驿站」——追「走遍巴郡」时玩家
      // 开这张图就是为了找它。全踏勘过了返回空串，那一行照旧不显示
      const next = nextWaystationFoot(sx, sy, visited)
      this.foot[1].setText(next).setColor('#cbd3e6')
        .setPosition(l.footX, l.foot2Y).setVisible(next.length > 0)
      return
    }
    this.drawTarget(target.spots.map((s) => spotCircle(s, l)))
    const foot = spotsFoot(target, sx, sy)
    this.foot[0].setText(foot.what).setColor('#ffe6a8')
      .setPosition(l.footX, l.footY).setVisible(true)
    this.foot[1].setText(foot.where).setColor('#ffe6a8')
      .setPosition(l.footX, l.foot2Y).setVisible(true)
  }

  /**
   * 当前悬赏要去的那几处。**一律画成圈，不画成点**：怪的坐标是刷新点
   * （它在半径 PATROL_RADIUS 的巡逻圆上转），圈出来的是一片活动区域；
   * 画成一个点的话玩家会读成「它此刻站在这儿」，跑过去看见空地会当成 bug。
   * 那一整句话写在地图下方第二行，见 client/ui/targetSpots.ts 的 spotsFoot。
   */
  private drawTarget(circles: { x: number; y: number; r: number }[]): void {
    const g = this.g
    for (const c of circles) {
      // 先一道黑描边再一道暖色：底图上有砂地也有暗竹林，单色的圈在其中一种上
      // 必然看不清 —— 和 HUD 一律给文字描边是同一条理由
      g.lineStyle(3, 0x05070b, 0.75)
      g.strokeCircle(c.x, c.y, c.r)
      g.lineStyle(1.5, TARGET_COLOR, 0.95)
      g.strokeCircle(c.x, c.y, c.r)
      // 圆心一个小十字：圈大到十几像素时，圈本身读不出「中心在哪」
      g.lineStyle(1, TARGET_COLOR, 0.8)
      g.lineBetween(c.x - 3, c.y, c.x + 3, c.y)
      g.lineBetween(c.x, c.y - 3, c.x, c.y + 3)
    }
  }

  /** 内部方格线（A1-H8 的分隔）。淡色细线，只给读格号时定位用，不抢地名与目标的注意力 */
  private drawGrid(l: MapLayout): void {
    const g = this.g
    const lines = worldMapGridLines(l)
    g.lineStyle(1, 0xd8cfa8, 0.18)
    for (const x of lines.xs) g.lineBetween(x, l.y, x, l.y + l.size)
    for (const y of lines.ys) g.lineBetween(l.x, y, l.x + l.size, y)
  }

  /** 四带的字标。淡金色压在底图上，读起来是「地名」而不是「目标」 */
  private drawBands(l: MapLayout): void {
    for (const b of bandMarks()) {
      const p = toMap(b.x, b.y, l)
      const t = this.next()
      t.setText(b.label)
        .setColor('#c9b78f')
        .setPosition(p.x, p.y)
        .setVisible(true)
      // 带名底下挂一行「产什么 · 出什么怪」。颜色压一档，读起来是注解不是目标
      const h = this.next()
      h.setText(b.hint)
        .setColor('#9a937f')
        .setFontSize(10)
        .setPosition(p.x, p.y + 15)
        .setVisible(b.hint.length > 0)
    }
  }

  private drawMarks(
    l: MapLayout, visited: readonly string[], sx: number, sy: number, facing: number,
  ): void {
    const g = this.g
    for (const m of mapMarks(visited, sx, sy)) {
      const p = toMap(m.x, m.y, l)
      if (m.kind === 'node') {
        // 采集点：一个小方点，色按产什么分。**不写字** —— 四十四个名字会糊掉
        const item = GATHER_NODES.find((n) => n.x === m.x && n.y === m.y)?.item
        g.fillStyle(0x000000, 0.5)
        g.fillRect(p.x - 2.5, p.y - 2.5, 5, 5)
        g.fillStyle((item && NODE_COLOR[item]) ?? 0xffffff, 0.95)
        g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3)
        continue
      }
      if (m.kind === 'elite') {
        // 守关精英：暗红的菱形 + 一圈更暗的边。形状和金色的驿站菱形分开，
        // 色号沿用 eliteAura 的那对红 —— 这套画面里暗红只表示威胁
        g.fillStyle(0x05070b, 0.7)
        g.fillPoints([
          { x: p.x, y: p.y - 8 }, { x: p.x + 8, y: p.y },
          { x: p.x, y: p.y + 8 }, { x: p.x - 8, y: p.y },
        ] as never[], true)
        g.fillStyle(0x8a2f2f, 1)
        g.fillPoints([
          { x: p.x, y: p.y - 5.5 }, { x: p.x + 5.5, y: p.y },
          { x: p.x, y: p.y + 5.5 }, { x: p.x - 5.5, y: p.y },
        ] as never[], true)
        g.fillStyle(0xd94f4f, 1)
        g.fillPoints([
          { x: p.x, y: p.y - 3 }, { x: p.x + 3, y: p.y },
          { x: p.x, y: p.y + 3 }, { x: p.x - 3, y: p.y },
        ] as never[], true)
        continue
      }
      if (m.kind === 'self') {
        // 朝向须：和小地图同一条规矩 —— 没有它「我」就只是个点，读不出正朝哪走
        const ray = facingRay(facing, 9)
        if (ray.dx !== 0 || ray.dy !== 0) {
          g.lineStyle(1.6, 0x000000, 0.55)
          g.lineBetween(p.x, p.y, p.x + ray.dx, p.y + ray.dy)
          g.lineStyle(1.2, 0xffe97a, 1)
          g.lineBetween(p.x, p.y, p.x + ray.dx, p.y + ray.dy)
        }
        g.fillStyle(0x000000, 0.6)
        g.fillCircle(p.x, p.y, 6)
        g.fillStyle(0xffe97a, 1)
        g.fillCircle(p.x, p.y, 4.5)
        continue
      }
      if (m.kind === 'board' || m.kind === 'merchant' || m.kind === 'smith') {
        // 中心村那三位：朝上的小三角，色按各自的形体分（见 NPC_COLOR）。
        // **形状要和采集点的方块、驿站的菱形都不一样** —— 三位全挤在中心村
        // 那十几个像素里，只靠颜色分的话它们会读成「又三处采集点」
        g.fillStyle(0x000000, 0.55)
        g.fillPoints(triangle(p.x, p.y, 6) as never[], true)
        g.fillStyle(NPC_COLOR[m.kind as NpcMarkKind], 1)
        g.fillPoints(triangle(p.x, p.y, 4) as never[], true)
        continue
      }
      // 驿站：菱形 + 名字。没踏勘过的整体压暗，但**照样画** ——
      // 藏起来的话玩家不知道世界上还有那几座
      const known = m.kind === 'station'
      const a = known ? 1 : 0.45
      g.fillStyle(0x000000, 0.55 * a + 0.2)
      g.fillPoints([
        { x: p.x, y: p.y - 7 }, { x: p.x + 7, y: p.y },
        { x: p.x, y: p.y + 7 }, { x: p.x - 7, y: p.y },
      ] as never[], true)
      g.fillStyle(0xe0a53c, a)
      g.fillPoints([
        { x: p.x, y: p.y - 4.5 }, { x: p.x + 4.5, y: p.y },
        { x: p.x, y: p.y + 4.5 }, { x: p.x - 4.5, y: p.y },
      ] as never[], true)

      const t = this.next()
      t.setText(m.label)
        .setColor(known ? '#ffe6a8' : '#7b8090')
        .setPosition(p.x, p.y + 9)
        .setVisible(true)
    }
  }

  /**
   * 左下角比例尺：一条带黑边的细线加一个字。标签用 next() 借来的字，
   * 与其它每帧文字共用同一个计数，关着的那几个由 update 末尾统一藏掉。
   */
  private drawRuler(l: MapLayout): void {
    const r = worldRulerLayout(l)
    if (!r) return
    const g = this.g
    g.lineStyle(3, 0x05070b, 0.75)
    g.lineBetween(r.x, r.y, r.x + r.px, r.y)
    g.lineStyle(1.5, 0xcbd3e6, 0.9)
    g.lineBetween(r.x, r.y, r.x + r.px, r.y)
    const t = this.next()
    t.setText(r.label)
      .setColor('#cbd3e6')
      .setPosition(r.x + r.px / 2, r.y - 16)
      .setVisible(true)
  }

  private drawLegend(l: MapLayout): void {
    // 材料一色 + 标记四色 + 四带底色共一排，标签都压在三个字以内
    const items = [...legendItems(), ...markerLegend(), ...zoneLegendItems()]
    // 图例横着排开，整行在地图宽度里居中
    const step = l.size / (items.length + 1)
    items.forEach((it, i) => {
      const x = l.x + step * (i + 1) - 26
      this.g.fillStyle(0x000000, 0.5)
      this.g.fillRect(x - 4, l.legendY - 4, 8, 8)
      this.g.fillStyle(it.color, it.alpha ?? 1)
      this.g.fillRect(x - 2.5, l.legendY - 2.5, 5, 5)
      const t = this.next()
      t.setText(it.text)
        .setColor('#cbd3e6')
        .setPosition(x + 16, l.legendY - 8)
        .setVisible(true)
    })
  }

  /** 借这一帧的下一个 Text。按需增长再复用 —— 每帧新建 Text 会把 GC 打爆 */
  private next(): Phaser.GameObjects.Text {
    const i = this.used++
    while (this.texts.length <= i) {
      this.texts.push(this.scene.add
        .text(0, 0, '', { fontSize: '11px', stroke: '#05070b', strokeThickness: 3 })
        .setOrigin(0.5, 0)
        .setScrollFactor(0)
        .setDepth(DEPTH + 3)
        .setVisible(false))
    }
    return this.texts[i]
  }
}
