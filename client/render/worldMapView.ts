import type Phaser from 'phaser'
import { bakeMinimap } from './minimap'
import type { MapDef } from '../../shared/map'
import { GATHER_NODES } from '../../shared/gather'
import {
  NODE_COLOR, legendItems, mapMarks, toMap, visitedCount, worldMapLayout,
  type MapLayout,
} from '../ui/worldMap'
import { DEPTH_UI } from '../ui/hudLayout'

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

export class WorldMapView {
  private open = false
  private dim: Phaser.GameObjects.Rectangle
  private base: Phaser.GameObjects.RenderTexture | null = null
  private g: Phaser.GameObjects.Graphics
  private texts: Phaser.GameObjects.Text[] = []
  private title: Phaser.GameObjects.Text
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
  }

  get isOpen(): boolean {
    return this.open
  }

  toggle(): void {
    this.open = !this.open
    if (!this.open) this.hide()
  }

  close(): void {
    if (!this.open) return
    this.open = false
    this.hide()
  }

  private hide(): void {
    this.dim.setVisible(false)
    this.g.setVisible(false).clear()
    this.base?.setVisible(false)
    this.title.setVisible(false)
    for (const t of this.texts) t.setVisible(false)
  }

  /** 每帧一次。关着的时候立刻返回，一条指令都不发 */
  update(vw: number, vh: number, visited: readonly string[], sx: number, sy: number): void {
    if (!this.open) return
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
      .setText(`巴郡东郊　4800 × 4800　驿站 ${c.got} / ${c.all}`)
      .setPosition(l.x + l.size / 2, l.titleY + 16)
      .setVisible(true)

    this.used = 0
    this.g.clear()
    this.g.setVisible(true)
    this.drawMarks(l, visited, sx, sy)
    this.drawLegend(l)
    // 这一帧没用上的全藏起来。**放在两个 draw 之后**：它们共用同一个计数
    for (let i = this.used; i < this.texts.length; i++) this.texts[i].setVisible(false)
  }

  private drawMarks(
    l: MapLayout, visited: readonly string[], sx: number, sy: number,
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
      if (m.kind === 'self') {
        g.fillStyle(0x000000, 0.6)
        g.fillCircle(p.x, p.y, 6)
        g.fillStyle(0xffe97a, 1)
        g.fillCircle(p.x, p.y, 4.5)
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

  private drawLegend(l: MapLayout): void {
    const items = legendItems()
    // 图例横着排开，整行在地图宽度里居中
    const step = l.size / (items.length + 1)
    items.forEach((it, i) => {
      const x = l.x + step * (i + 1) - 26
      this.g.fillStyle(0x000000, 0.5)
      this.g.fillRect(x - 4, l.legendY - 4, 8, 8)
      this.g.fillStyle(it.color, 1)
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
