import Phaser from 'phaser'
import type { MapDef } from '../../shared/map'

/**
 * 渲染层与逻辑层的唯一接缝。
 * Task 18 接入 CC0 素材时只改这个文件，GameScene 与 shared 一行不动。
 */

export function drawPlatforms(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics()
  g.fillStyle(0x39404f, 1)
  for (const pl of map.platforms) g.fillRect(pl.x, pl.y, pl.w, pl.h)
  g.setDepth(-10)
}

export function makeBody(
  scene: Phaser.Scene, w: number, h: number, tint: number,
): Phaser.GameObjects.Rectangle {
  const r = scene.add.rectangle(0, 0, w, h, tint)
  r.setOrigin(0, 0)
  return r
}

export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, { fontSize: '13px', color: '#dfe3ec' })
    .setOrigin(0.5, 1)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number,
): void {
  const w = g.getData('w') as number
  g.clear()
  g.fillStyle(0x000000, 0.55)
  g.fillRect(x, y, w, 4)
  g.fillStyle(ratio > 0.3 ? 0x5ad46a : 0xe05252, 1)
  g.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), 4)
}
