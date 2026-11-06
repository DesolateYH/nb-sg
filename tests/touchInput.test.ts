import { EventEmitter } from 'node:events'
import type Phaser from 'phaser'
import { describe, expect, it } from 'vitest'
import { Touch } from '../client/input/Touch'
import { touchLayout } from '../client/ui/touchLayout'

interface PointerArgs {
  id: number
  x: number
  y: number
  wasTouch?: boolean
}

function pointer(args: PointerArgs): Phaser.Input.Pointer {
  return {
    ...args,
    wasTouch: args.wasTouch ?? true,
    worldX: args.x,
    worldY: args.y,
  } as Phaser.Input.Pointer
}

function setup() {
  const input = Object.assign(new EventEmitter(), { addPointer: (_quantity: number) => [] })
  const scene = { input, scale: { width: 390 } } as unknown as Phaser.Scene
  const touch = new Touch()
  const layout = touchLayout(390, 844, 7)
  touch.attach(scene)
  touch.setLayout(layout)
  return { input, touch, layout }
}

describe('Touch 多指摇杆', () => {
  it('额外左区触点按下、移动和抬起都不能抢走当前摇杆', () => {
    const { input, touch } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    const pose = touch.stickPose

    input.emit('pointerdown', pointer({ id: 2, x: 100, y: 400 }))
    expect(touch.stickPose).toEqual(pose)
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })

    input.emit('pointermove', pointer({ id: 2, x: 100, y: 300 }))
    expect(touch.stickPose).toEqual(pose)
    input.emit('pointerup', pointer({ id: 2, x: 100, y: 300 }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })

    input.emit('pointermove', pointer({ id: 1, x: 80, y: 440 }))
    expect(touch.moveVec).toEqual({ ux: 0, uy: -1 })
  })

  it('主触点抬起后不把仍按住的旧触点接管成摇杆', () => {
    const { input, touch } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointerdown', pointer({ id: 2, x: 100, y: 400 }))
    input.emit('pointerup', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 2, x: 100, y: 300 }))
    expect(touch.stickPose).toBeNull()
    expect(touch.moveVec).toBeNull()

    input.emit('pointerdown', pointer({ id: 3, x: 70, y: 450 }))
    input.emit('pointermove', pointer({ id: 3, x: 130, y: 450 }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })
  })

  it('摇杆按住时另一根手指仍能按按钮且不打断移动', () => {
    const { input, touch, layout } = setup()
    const attack = layout.buttons.find((b) => b.id === 'atk')!
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    input.emit('pointerdown', pointer({ id: 2, x: attack.x, y: attack.y }))
    expect(touch.consumePress('atk')).toBe(true)
    expect(touch.consumePress('atk')).toBe(false)
    input.emit('pointerup', pointer({ id: 2, x: attack.x, y: attack.y }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })
    expect(touch.consumeTaps()).toEqual([])
  })

  it('摇杆拖到按钮上仍是摇杆，不触发按钮或战场轻点', () => {
    const { input, touch, layout } = setup()
    const attack = layout.buttons.find((b) => b.id === 'atk')!
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: attack.x, y: attack.y }))
    expect(touch.stickPose).toEqual({ ox: 80, oy: 500, x: attack.x, y: attack.y })
    expect(touch.consumePress('atk')).toBe(false)
    expect(touch.consumeTaps()).toEqual([])
  })

  it('鼠标事件不会激活或抢占触屏摇杆', () => {
    const { input, touch } = setup()
    input.emit('pointerdown', pointer({ id: 0, x: 80, y: 500, wasTouch: false }))
    expect(touch.active).toBe(false)
    expect(touch.stickPose).toBeNull()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    input.emit('pointerdown', pointer({ id: 0, x: 100, y: 400, wasTouch: false }))
    input.emit('pointermove', pointer({ id: 0, x: 100, y: 300, wasTouch: false }))
    input.emit('pointerup', pointer({ id: 0, x: 100, y: 300, wasTouch: false }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })
  })
})
