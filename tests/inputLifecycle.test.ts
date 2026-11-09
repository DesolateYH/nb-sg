import { describe, it, expect } from 'vitest'
import { EventEmitter } from 'node:events'
import type Phaser from 'phaser'
import { KEY, Keys } from '../client/input/Keys'
import { Mouse } from '../client/input/Mouse'
import { Touch } from '../client/input/Touch'

function keyEvent(type: string, code: string): Event {
  return Object.assign(new Event(type, { cancelable: true }), { code })
}

function mouseScene(): { scene: Phaser.Scene; down: (worldX?: number) => void } {
  const input = new EventEmitter()
  return {
    scene: { input } as unknown as Phaser.Scene,
    down(worldX = 1200) {
      input.emit('pointerdown', { button: 0, wasTouch: false, worldX, worldY: 480 })
    },
  }
}

describe('Keys 的监听生命周期', () => {
  it('同目标重复绑定保留待消费边沿与按住状态', () => {
    const target = new EventTarget()
    const keys = new Keys()
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    keys.attach(target)
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('切换目标丢弃旧目标的待消费按键', () => {
    const oldTarget = new EventTarget()
    const keys = new Keys()
    keys.attach(oldTarget)
    oldTarget.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    keys.attach(new EventTarget())
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('切换后旧目标不再拦截或采样按键', () => {
    const oldTarget = new EventTarget()
    const keys = new Keys()
    keys.attach(oldTarget)
    keys.attach(new EventTarget())
    const down = keyEvent('keydown', KEY.useMedicine)
    oldTarget.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(false)
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('切换目标后同一个键能产生新的按下边沿', () => {
    const oldTarget = new EventTarget()
    const target = new EventTarget()
    const keys = new Keys()
    keys.attach(oldTarget)
    oldTarget.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
  })

  it('旧目标释放按键不能解除新目标的按住状态', () => {
    const oldTarget = new EventTarget()
    const target = new EventTarget()
    const keys = new Keys()
    keys.attach(oldTarget)
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
    oldTarget.dispatchEvent(keyEvent('keyup', KEY.useMedicine))
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('旧目标失焦不能清掉新目标的待消费边沿', () => {
    const oldTarget = new EventTarget()
    const target = new EventTarget()
    const keys = new Keys()
    keys.attach(oldTarget)
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    oldTarget.dispatchEvent(new Event('blur'))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
  })

  it('重复卸载丢弃旧边沿且不再拦截输入', () => {
    const target = new EventTarget()
    const keys = new Keys()
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    keys.detach()
    keys.detach()
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
    const down = keyEvent('keydown', KEY.slots[0])
    target.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(false)
    expect(keys.consumePress(KEY.slots[0])).toBe(false)
  })

  it('卸载再绑定不会把旧的按住状态带入新一轮', () => {
    const target = new EventTarget()
    const keys = new Keys()
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
    keys.detach()
    keys.attach(target)
    target.dispatchEvent(keyEvent('keydown', KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
  })
})

function touchScene(): { scene: Phaser.Scene; press: (id: number, x: number, y: number) => void; start: (id: number, x: number, y: number) => void } {
  const input = Object.assign(new EventEmitter(), { addPointer: (_quantity: number) => [] })
  const scene = { input, scale: { width: 390 } } as unknown as Phaser.Scene
  return {
    scene,
    press(id: number, x: number, y: number): void {
      input.emit('pointerdown', { id, x, y, wasTouch: true, worldX: x, worldY: y })
    },
    start(id: number, x: number, y: number): void {
      input.emit('pointerdown', { id, x, y, wasTouch: true, worldX: x, worldY: y })
      input.emit('pointermove', { id, x: x + 60, y, wasTouch: true, worldX: x + 60, worldY: y })
    },
  }
}

describe('Touch 的监听生命周期', () => {
  it('同场景重复绑定时每次触点只采样一次', () => {
    const { scene, press } = touchScene()
    const touch = new Touch()
    touch.attach(scene)
    press(1, 300, 400)
    touch.attach(scene)
    press(2, 300, 400)
    expect(touch.consumeTaps()).toHaveLength(2)
  })

  it('切换场景后旧场景的触点不再采样', () => {
    const oldS = touchScene()
    const nextS = touchScene()
    const touch = new Touch()
    touch.attach(oldS.scene)
    touch.attach(nextS.scene)
    oldS.press(1, 300, 400)
    nextS.press(2, 300, 400)
    expect(touch.consumeTaps()).toHaveLength(1)
  })

  it('旧场景延迟卸载不清掉新场景的摇杆状态', () => {
    const oldS = touchScene()
    const nextS = touchScene()
    const touch = new Touch()
    touch.attach(oldS.scene)
    touch.attach(nextS.scene)
    nextS.start(1, 80, 500)
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })
    touch.detach(oldS.scene)
    expect(touch.stickPose).not.toBeNull()
    expect(touch.moveVec).toEqual({ ux: 1, uy: 0 })
  })
})

describe('Mouse 的监听生命周期', () => {
  it('同场景重复绑定保留已有队列且每次点击仅入队一次', () => {
    const { scene, down } = mouseScene()
    const mouse = new Mouse()
    mouse.attach(scene)
    down(100)
    mouse.attach(scene)
    down(200)
    expect(mouse.consume()).toEqual([
      { button: 'left', wx: 100, wy: 800 },
      { button: 'left', wx: 200, wy: 800 },
    ])
  })

  it('切换场景丢弃旧点击且只采样新场景', () => {
    const old = mouseScene()
    const next = mouseScene()
    const mouse = new Mouse()
    mouse.attach(old.scene)
    old.down(100)
    mouse.attach(next.scene)
    old.down(200)
    next.down(300)
    expect(mouse.consume()).toEqual([{ button: 'left', wx: 300, wy: 800 }])
  })

  it('旧场景延迟卸载不清掉新场景队列或监听器', () => {
    const old = mouseScene()
    const next = mouseScene()
    const mouse = new Mouse()
    mouse.attach(old.scene)
    mouse.attach(next.scene)
    next.down(100)
    mouse.detach(old.scene)
    next.down(200)
    expect(mouse.consume()).toEqual([
      { button: 'left', wx: 100, wy: 800 },
      { button: 'left', wx: 200, wy: 800 },
    ])
  })

  it('重复卸载丢弃旧点击并停止采样', () => {
    const { scene, down } = mouseScene()
    const mouse = new Mouse()
    mouse.attach(scene)
    down()
    mouse.detach(scene)
    mouse.detach(scene)
    down()
    expect(mouse.consume()).toEqual([])
  })

  it('卸载再绑定只接收新一轮的点击', () => {
    const { scene, down } = mouseScene()
    const mouse = new Mouse()
    mouse.attach(scene)
    down(100)
    mouse.detach(scene)
    mouse.attach(scene)
    down(200)
    expect(mouse.consume()).toEqual([{ button: 'left', wx: 200, wy: 800 }])
  })
})
