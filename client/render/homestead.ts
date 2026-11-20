import type Phaser from 'phaser'
import type { GridRect } from '../../shared/homestead/layout'
import type { HomesteadLayout } from '../../shared/homestead/types'
import {
  DEFAULT_CELL_PX,
  ghostColor,
  layoutDrawList,
  placementCells,
  rectToScreen,
} from '../ui/homesteadGuide'

/**
 * 家园地块的 Phaser 画法。
 *
 * 实际几何与配色**不在这里**：全来自 client/ui/homesteadGuide.ts 的纯数据
 * （那个模块能在 node 单测）。这里只把数据变成几笔 Graphics 调用 —— 和
 * 仓库里「drawScenery / 特效从 spec 现算，不写死数值」同一条规矩。
 *
 * 纯附加：这个文件目前没被 GameScene import，因此不改任何既有渲染路径；
 * 真要接进场景时把 drawHomestead 挂到一块独立的家园图层即可（那属于新场景，
 * 需要新协议，见 DEFERRED.md）。
 */

export interface HomesteadGhost {
  rect: GridRect
  ok: boolean
}

/**
 * 在 (ox, oy) 处画出整块宅基地。调用方负责 g.clear() 与图层深度。
 * 每栋之间留 2px 缝，读到的是「一栋一栋」而不是糊成一片的色块。
 */
export function drawHomestead(
  g: Phaser.GameObjects.Graphics,
  layout: HomesteadLayout | null | undefined,
  ox: number,
  oy: number,
  cellPx = DEFAULT_CELL_PX,
  ghost?: HomesteadGhost | null,
): void {
  for (const item of layoutDrawList(layout, cellPx)) {
    const { x, y, w, h } = item.rect
    g.fillStyle(item.color, 0.9)
    g.fillRect(ox + x, oy + y, w - 2, h - 2)
    g.lineStyle(1, 0x2a2018, 0.85)
    g.strokeRect(ox + x, oy + y, w - 2, h - 2)
  }
  if (!ghost) return
  const color = ghostColor(ghost.ok)
  for (const cell of placementCells(ghost.rect)) {
    const r = rectToScreen({ gx: cell.gx, gy: cell.gy, w: 1, h: 1 }, cellPx)
    if (!r) continue
    g.fillStyle(color, 0.45)
    g.fillRect(ox + r.x, oy + r.y, r.w - 2, r.h - 2)
  }
}
