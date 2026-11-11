import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { ConnMask } from '../client/ui/connMask'
import type { ConnPhase, ConnState } from '../client/net/Connection'
import { RECONNECT_DELAYS_MS } from '../shared/constants'

/**
 * 审计/测试强化，未修复产品代码。
 *
 * connMask.test.ts 只钉住纯函数 maskView；DOM 那一半（真的挂上 body、
 * 显示/隐藏、写标题详情、手动按钮的出现、destroy 摘掉）原来只有
 * scripts/reconnect-check.mjs 在真浏览器里验。这里用一个最小的假 DOM
 * 把那条路也钉住，以后改 ConnMask 的 DOM 结构时不用开浏览器。
 */

class FakeStyle {
  display = ''
  constructor() {
    Object.defineProperty(this, 'cssText', {
      configurable: true,
      get: () => (this.display ? `display:${this.display}` : ''),
      set: (v: string) => {
        for (const decl of v.split(';')) {
          const i = decl.indexOf(':')
          if (i < 0) continue
          if (decl.slice(0, i).trim() === 'display') this.display = decl.slice(i + 1).trim()
        }
      },
    })
  }
}

class FakeElement {
  id = ''
  type = ''
  className = ''
  textContent = ''
  style = new FakeStyle()
  children: FakeElement[] = []
  parent: FakeElement | null = null
  removed = false
  private listeners: Record<string, Array<() => void>> = {}

  append(...kids: FakeElement[]): void {
    for (const k of kids) { k.parent = this; this.children.push(k) }
  }

  addEventListener(type: string, cb: () => void): void {
    (this.listeners[type] ??= []).push(cb)
  }

  click(): void {
    for (const cb of [...(this.listeners.click ?? [])]) cb()
  }

  remove(): void {
    this.removed = true
    if (this.parent) {
      const i = this.parent.children.indexOf(this)
      if (i >= 0) this.parent.children.splice(i, 1)
    }
  }
}

function walk(el: FakeElement, id: string): FakeElement | null {
  if (el.id === id) return el
  for (const c of el.children) {
    const r = walk(c, id)
    if (r) return r
  }
  return null
}

function state(phase: ConnPhase, extra: Partial<ConnState> = {}): ConnState {
  return {
    phase,
    attempt: 0,
    maxAttempt: RECONNECT_DELAYS_MS.length,
    code: null,
    message: null,
    resumed: false,
    ...extra,
  }
}

let body: FakeElement

beforeEach(() => {
  body = new FakeElement()
  vi.stubGlobal('document', {
    createElement: (_tag: string) => new FakeElement(),
    body,
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ConnMask 的 DOM 装配', () => {
  it('构造时挂到 body 上、默认藏着，两颗手动按钮都在', () => {
    new ConnMask({ onRetry: () => {}, onBack: () => {} })
    expect(body.children.length).toBe(1)
    const root = body.children[0]
    expect(root.id).toBe('conn-mask')
    expect(root.style.display).toBe('none')
    expect(walk(root, 'conn-retry')).not.toBeNull()
    expect(walk(root, 'conn-back')).not.toBeNull()
  })

  it('在线藏着；重连时写清标题详情、藏起手动按钮', () => {
    const mask = new ConnMask({ onRetry: () => {}, onBack: () => {} })
    const root = body.children[0]
    mask.update(state('online'))
    expect(root.style.display).toBe('none')

    mask.update(state('retry', { attempt: 2 }))
    expect(root.style.display).toBe('flex')
    expect(walk(root, 'conn-mask-title')?.textContent).toBe('连接中断，正在重连')
    expect(walk(root, 'conn-mask-detail')?.textContent).toContain('第 2 次')
    expect(walk(root, 'conn-retry')!.parent!.style.display).toBe('none')
  })

  it('终止时给出手动入口，回到在线时整块收起来', () => {
    const mask = new ConnMask({ onRetry: () => {}, onBack: () => {} })
    const root = body.children[0]
    const btns = walk(root, 'conn-retry')!.parent!

    mask.update(state('stopped', { attempt: 5 }))
    expect(root.style.display).toBe('flex')
    expect(btns.style.display).toBe('block')

    mask.update(state('online'))
    expect(root.style.display).toBe('none')
  })

  it('点「重试」/「返回入场页」会调到自己那个 hook', () => {
    const onRetry = vi.fn()
    const onBack = vi.fn()
    new ConnMask({ onRetry, onBack })
    const root = body.children[0]
    walk(root, 'conn-retry')!.click()
    walk(root, 'conn-back')!.click()
    expect(onRetry).toHaveBeenCalledOnce()
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('destroy 把整块从 body 上摘掉', () => {
    const mask = new ConnMask({ onRetry: () => {}, onBack: () => {} })
    const root = body.children[0]
    mask.destroy()
    expect(root.removed).toBe(true)
    expect(body.children).toHaveLength(0)
  })
})
