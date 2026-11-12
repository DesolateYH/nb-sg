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
  wasCanceled?: boolean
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
  return { input, touch, layout, scene }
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

describe('Touch 场景生命周期', () => {
  it('场景解绑后不保留按住的摇杆方向和姿态', () => {
    const { input, touch, scene } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })

    touch.detach(scene)
    expect(touch.moveVec).toBeNull()
    expect(touch.stickPose).toBeNull()
    // 收到过触点是设备识别信息，不随场景关闭而遗忘。
    expect(touch.active).toBe(true)
  })

  it('场景解绑后丢弃还未消费的按钮边沿', () => {
    const { input, touch, layout, scene } = setup()
    const attack = layout.buttons.find((b) => b.id === 'atk')!
    input.emit('pointerdown', pointer({ id: 1, x: attack.x, y: attack.y }))

    touch.detach(scene)
    expect(touch.consumePress('atk')).toBe(false)
  })

  it('场景解绑后丢弃还未消费的战场轻点', () => {
    const { input, touch, scene } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 300, y: 300 }))

    touch.detach(scene)
    expect(touch.consumeTaps()).toEqual([])
  })

  it('重新绑定前清掉旧排版，新排版到达后才命中按钮', () => {
    const { touch, layout, scene } = setup()
    const nextInput = Object.assign(new EventEmitter(), { addPointer: (_quantity: number) => [] })
    const nextScene = { input: nextInput, scale: { width: 844 } } as unknown as Phaser.Scene
    const attack = layout.buttons.find((b) => b.id === 'atk')!
    touch.detach(scene)
    touch.attach(nextScene)

    // 新场景的首帧排版还没喂入，不能把上个场景的坐标当成按钮。
    nextInput.emit('pointerdown', pointer({ id: 1, x: attack.x, y: attack.y }))
    expect(touch.consumePress('atk')).toBe(false)
    expect(touch.consumeTaps()).toEqual([])
    nextInput.emit('pointerup', pointer({ id: 1, x: attack.x, y: attack.y }))

    const nextLayout = touchLayout(844, 390, 7)
    touch.setLayout(nextLayout)
    const nextAttack = nextLayout.buttons.find((b) => b.id === 'atk')!
    nextInput.emit('pointerdown', pointer({ id: 2, x: nextAttack.x, y: nextAttack.y }))
    expect(touch.consumePress('atk')).toBe(true)
  })

  it('旧场景事件完全解绑，同一实例重进场景后只接收新输入', () => {
    const { input, touch, layout, scene } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    touch.detach(scene)
    for (const event of ['pointerdown', 'pointermove', 'pointerup', 'pointerupoutside']) {
      expect(input.listenerCount(event)).toBe(0)
    }
    input.emit('pointerdown', pointer({ id: 2, x: 300, y: 300 }))
    expect(touch.consumeTaps()).toEqual([])

    touch.attach(scene)
    touch.setLayout(layout)
    expect(touch.moveVec).toBeNull()
    input.emit('pointermove', pointer({ id: 1, x: 80, y: 440 }))
    expect(touch.moveVec).toBeNull()
    input.emit('pointerdown', pointer({ id: 1, x: 100, y: 400 }))
    input.emit('pointermove', pointer({ id: 1, x: 40, y: 400 }))
    expect(touch.moveVec).toEqual({ ux: -1, uy: 0 })
  })
})

// 审计/测试强化：Phaser 把 touchcancel 转成这两种抬起事件，无需新增输入事件。
describe('Touch 取消触点', () => {
  it.each(['pointerup', 'pointerupoutside'])('%s 会释放被系统取消的主摇杆', (event) => {
    const { input, touch } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })

    input.emit(event, pointer({ id: 1, x: 140, y: 500, wasCanceled: true }))
    expect(touch.moveVec).toBeNull()
    expect(touch.stickPose).toBeNull()
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 440 }))
    expect(touch.moveVec).toBeNull()

    input.emit('pointerdown', pointer({ id: 2, x: 100, y: 400 }))
    input.emit('pointermove', pointer({ id: 2, x: 40, y: 400 }))
    expect(touch.moveVec).toEqual({ ux: -1, uy: 0 })
  })

  it('取消额外左区触点不打断主手继续推摇杆', () => {
    const { input, touch } = setup()
    input.emit('pointerdown', pointer({ id: 1, x: 80, y: 500 }))
    input.emit('pointermove', pointer({ id: 1, x: 140, y: 500 }))
    input.emit('pointerdown', pointer({ id: 2, x: 100, y: 400 }))
    input.emit('pointerupoutside', pointer({ id: 2, x: 100, y: 400, wasCanceled: true }))
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })

    input.emit('pointermove', pointer({ id: 1, x: 80, y: 440 }))
    expect(touch.moveVec).toEqual({ ux: 0, uy: -1 })
  })
})

describe('Touch 非有限战场坐标', () => {
  it('非有限 worldX/worldY 的战场轻点不入队', () => {
    const { input, touch } = setup()
    // x=300 落在右半屏 => field 角色
    input.emit('pointerdown', { id: 1, x: 300, y: 400, wasTouch: true, worldX: Infinity, worldY: 400 } as any)
    input.emit('pointerdown', { id: 2, x: 320, y: 420, wasTouch: true, worldX: 320, worldY: NaN } as any)
    expect(touch.consumeTaps()).toEqual([])
  })
})
