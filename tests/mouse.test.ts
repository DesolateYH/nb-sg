import { describe, it, expect } from 'vitest'
import { EventEmitter } from 'node:events'
import type Phaser from 'phaser'
import { MAP_H, MAP_W } from '../shared/constants'
import { clampToMap, Mouse } from '../client/input/Mouse'
import { screenY } from '../client/render/project'

function harness(): {
  mouse: Mouse
  down: (pointer: Partial<Phaser.Input.Pointer>) => void
} {
  const input = new EventEmitter()
  const mouse = new Mouse()
  mouse.attach({ input } as unknown as Phaser.Scene)
  return {
    mouse,
    down(pointer) {
      input.emit('pointerdown', { button: 0, wasTouch: false, worldX: 1200, worldY: 480, ...pointer })
    },
  }
}

describe('clampToMap', () => {
  it('图内的点原样放行', () => {
    expect(clampToMap(1200, 800)).toEqual({ x: 1200, y: 800 })
  })

  it('点到谷壁上要钳回图内 —— 摄像机放宽之后图外是能点到的，'
    + '不钳的话落点标记会画在崖上，而角色只走到墙根', () => {
    expect(clampToMap(-140, MAP_H + 200).x).toBe(0)
    expect(clampToMap(-140, MAP_H + 200).y).toBe(MAP_H)
    expect(clampToMap(MAP_W + 90, -30)).toEqual({ x: MAP_W, y: 0 })
  })
})

describe('Mouse 的按钮采样', () => {
  it.each([1, 3, 4])('按钮 %i 不产生左键施法输入', (button) => {
    const { mouse, down } = harness()
    down({ button })
    expect(mouse.consume()).toEqual([])
  })

  it('左右键按顺序输出反投影与钳图后的落点，消费后清空', () => {
    const { mouse, down } = harness()
    down({ button: 0, worldX: 1200, worldY: screenY(800) })
    down({ button: 2, worldX: MAP_W + 90, worldY: screenY(-30) })
    expect(mouse.consume()).toEqual([
      { button: 'left', wx: 1200, wy: 800 },
      { button: 'right', wx: MAP_W, wy: 0 },
    ])
    expect(mouse.consume()).toEqual([])
  })

  it('触摸不进入鼠标队列，仍由触屏输入处理', () => {
    const { mouse, down } = harness()
    down({ button: 0, wasTouch: true })
    down({ button: 2, wasTouch: true })
    expect(mouse.consume()).toEqual([])
  })

  it('非有限的世界坐标不入队 —— NaN/Infinity 落点会变成真命令或真 cast，'
    + '让下游的 finiteNum / sim 守门直接丢掉更干净', () => {
    const { mouse, down } = harness()
    down({ button: 0, worldX: NaN, worldY: 480 })
    down({ button: 2, worldX: 1200, worldY: Infinity })
    expect(mouse.consume()).toEqual([])
  })
})
