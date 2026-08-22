import { describe, it, expect } from 'vitest'
import {
  GUARD_TYPES,
  installInputGuard,
  onGuardedEvent,
  type GuardEvent,
} from '../client/input/guard'

interface FakeEvent extends GuardEvent {
  prevented: number
  stopped: number
}

function ev(type: string, extra: Partial<GuardEvent> = {}): FakeEvent {
  const e: FakeEvent = {
    type,
    prevented: 0,
    stopped: 0,
    preventDefault() {
      e.prevented++
    },
    stopImmediatePropagation() {
      e.stopped++
    },
    ...extra,
  }
  return e
}

/** 假的 <input> —— guard 只看 tagName / isContentEditable，不需要 jsdom */
const inputEl = { tagName: 'INPUT' }

interface Registered {
  type: string
  opts: AddEventListenerOptions | undefined
}

function collect(): { regs: Registered[]; target: EventTarget } {
  const regs: Registered[] = []
  const target = {
    addEventListener(type: string, _fn: unknown, opts?: AddEventListenerOptions) {
      regs.push({ type, opts })
    },
  } as unknown as EventTarget
  return { regs, target }
}

describe('onGuardedEvent', () => {
  it('mousedown / mouseup 一个都不许碰 —— 碰了右键点地移动就废了', () => {
    // Phaser 的 MouseManager.onMouseDown 开头就是 `if (!event.defaultPrevented ...)`，
    // 被 preventDefault 过的鼠标事件它**整个丢掉**。而 window 的捕获阶段
    // 早于 canvas，所以在这里拦右键 = Phaser 永远收不到 pointerdown。
    expect(GUARD_TYPES).not.toContain('mousedown')
    expect(GUARD_TYPES).not.toContain('mouseup')
  })

  it('contextmenu 既 preventDefault 也掐断传播', () => {
    const e = ev('contextmenu')
    onGuardedEvent(e)
    expect(e.prevented).toBe(1)
    expect(e.stopped).toBe(1)
  })

  it('dragstart / selectstart 拦掉 —— 「鼠标滑动」被认成拖拽或选文本的源头', () => {
    for (const type of ['dragstart', 'selectstart']) {
      const e = ev(type)
      onGuardedEvent(e)
      expect(e.prevented, type).toBe(1)
      expect(e.stopped, type).toBe(1)
    }
  })

  it('auxclick 拦掉中键，但左键放行 —— Phaser 不听 auxclick，拦它是安全的', () => {
    const mid = ev('auxclick', { button: 1 })
    const left = ev('auxclick', { button: 0 })
    onGuardedEvent(mid)
    onGuardedEvent(left)
    expect(mid.prevented).toBe(1)
    expect(left.prevented).toBe(0)
  })

  it('ctrl+滚轮拦掉（浏览器缩放），普通滚轮放行', () => {
    const zoom = ev('wheel', { ctrlKey: true })
    const scroll = ev('wheel', { ctrlKey: false })
    onGuardedEvent(zoom)
    onGuardedEvent(scroll)
    expect(zoom.prevented).toBe(1)
    expect(scroll.prevented).toBe(0)
  })

  it('target 是输入框时全部放行 —— 昵称框要能右键粘贴、聊天框要能选字', () => {
    for (const type of GUARD_TYPES) {
      const e = ev(type, { button: 2, ctrlKey: true, target: inputEl })
      onGuardedEvent(e)
      expect(e.prevented, type).toBe(0)
      expect(e.stopped, type).toBe(0)
    }
  })

  it('contenteditable 也算输入框', () => {
    const e = ev('contextmenu', { target: { tagName: 'DIV', isContentEditable: true } })
    onGuardedEvent(e)
    expect(e.prevented).toBe(0)
  })
})

describe('installInputGuard', () => {
  it('每个类型都注册在捕获阶段 —— 冒泡阶段太晚，默认行为已经开始了', () => {
    const { regs, target } = collect()
    installInputGuard(target)
    expect(regs.map((r) => r.type).sort()).toEqual([...GUARD_TYPES].sort())
    for (const r of regs) expect(r.opts?.capture, r.type).toBe(true)
  })

  it('wheel 必须 passive: false，否则 preventDefault 被浏览器忽略', () => {
    const { regs, target } = collect()
    installInputGuard(target)
    expect(regs.find((r) => r.type === 'wheel')?.opts?.passive).toBe(false)
  })
})
