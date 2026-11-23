import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { LoadMask } from '../client/ui/loadMask'
import { loadView } from '../client/ui/loadProgress'

/**
 * 加载遮罩的 DOM 装配。和 connMaskDom.test.ts 同一套路：node 不是 jsdom，
 * 用一个最小的假 DOM 钉住「挂上 body / 写进度 / 摘掉」这条线。真正的画面
 * 另由 .self-iteration/shot-loading.mjs 在 WebGL 浏览器里截图自查。
 */
class FakeStyle {
  display = ''
  width = ''
  transition = ''
  pointerEvents = ''
  /** 由下面的 defineProperty 接管读写；这里先声明出来让 TS 知道有这个属性 */
  cssText = ''
  private decls: Record<string, string> = {}
  constructor() {
    Object.defineProperty(this, 'cssText', {
      configurable: true,
      get: () => Object.entries(this.decls).map(([k, v]) => `${k}:${v}`).join(';'),
      set: (v: string) => {
        for (const decl of v.split(';')) {
          const i = decl.indexOf(':')
          if (i < 0) continue
          const k = decl.slice(0, i).trim()
          const val = decl.slice(i + 1).trim()
          this.decls[k] = val
          if (k === 'display') this.display = val
        }
      },
    })
  }
}

class FakeElement {
  id = ''
  textContent = ''
  style = new FakeStyle()
  children: FakeElement[] = []
  parent: FakeElement | null = null
  removed = false
  removeCalls = 0
  private attrs: Record<string, string> = {}
  private listeners: Record<string, Array<() => void>> = {}

  append(...kids: FakeElement[]): void {
    for (const k of kids) { k.parent = this; this.children.push(k) }
  }
  setAttribute(k: string, v: string): void { this.attrs[k] = v }
  getAttribute(k: string): string | null { return this.attrs[k] ?? null }
  addEventListener(type: string, cb: () => void): void {
    (this.listeners[type] ??= []).push(cb)
  }
  remove(): void {
    this.removeCalls++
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

let body: FakeElement

beforeEach(() => {
  body = new FakeElement()
  vi.stubGlobal('document', {
    createElement: (_tag: string) => new FakeElement(),
    body,
  })
})

afterEach(() => vi.unstubAllGlobals())

describe('LoadMask 的 DOM 装配', () => {
  it('构造即挂到 body 上：有主题色底、盖住全屏、带 ARIA progressbar', () => {
    new LoadMask()
    expect(body.children).toHaveLength(1)
    const root = body.children[0]
    expect(root.id).toBe('load-mask')
    expect(root.getAttribute('role')).toBe('progressbar')
    expect(root.getAttribute('aria-valuemin')).toBe('0')
    expect(root.getAttribute('aria-valuemax')).toBe('100')
    const css = root.style.cssText
    expect(css).toContain('radial-gradient')
    expect(css).toContain('position:fixed')
    expect(walk(root, 'load-mask-label')).not.toBeNull()
    expect(walk(root, 'load-mask-percent')).not.toBeNull()
    expect(walk(root, 'load-mask-fill')).not.toBeNull()
  })

  it('update 把阶段文案、百分比、条宽与 ARIA 一次写齐', () => {
    const mask = new LoadMask()
    const root = body.children[0]
    mask.update(loadView('baking'))
    expect(walk(root, 'load-mask-label')!.textContent).toBe('正在描绘山川屋舍…')
    expect(walk(root, 'load-mask-percent')!.textContent).toBe('55%')
    expect(walk(root, 'load-mask-fill')!.style.width).toBe('55%')
    expect(root.getAttribute('aria-valuenow')).toBe('55')
    mask.update(loadView('sceneReady'))
    expect(walk(root, 'load-mask-label')!.textContent).toBe('正在点亮人物与灯火…')
    expect(walk(root, 'load-mask-percent')!.textContent).toBe('82%')
    expect(walk(root, 'load-mask-fill')!.style.width).toBe('82%')
    expect(root.getAttribute('aria-valuenow')).toBe('82')
  })

  it('重复写同一阶段不产生额外 DOM，也不改变已有节点', () => {
    const mask = new LoadMask()
    const root = body.children[0]
    mask.update(loadView('booting'))
    const before = root.children.length
    mask.update(loadView('booting'))
    expect(root.children.length).toBe(before)
    expect(walk(root, 'load-mask-percent')!.textContent).toBe('22%')
  })

  it('层级低于断线遮罩（60），连接失败时重试/返回按钮仍点得到', () => {
    new LoadMask()
    const css = body.children[0].style.cssText
    // 加载遮罩 50，ConnMask 60：首连失败时 ConnMask 能盖上来，玩家有手动出口。
    // 高于 10/25/30 的入场页与任务栏，所以正常加载期间画面仍被遮住。
    expect(css).toContain('z-index:50')
  })

  it('加载中吞输入、ARIA 标 busy；就绪后放开输入并停播报', () => {
    const mask = new LoadMask()
    const root = body.children[0]
    mask.update(loadView('baking'))
    expect(root.style.pointerEvents).toBe('auto')
    expect(root.getAttribute('aria-live')).toBe('polite')
    expect(root.getAttribute('aria-busy')).toBe('true')
    mask.update(loadView('worldReady'))
    expect(root.style.pointerEvents).toBe('none')
    expect(root.getAttribute('aria-live')).toBe('off')
    expect(root.getAttribute('aria-busy')).toBe('false')
  })

  it('减少动效偏好下进度条不做宽度动画', () => {
    const normal = new LoadMask()
    normal.update(loadView('baking'))
    const normalFill = walk(body.children[0], 'load-mask-fill')!
    expect(normalFill.style.transition).toContain('width')

    body = new FakeElement()
    vi.stubGlobal('document', { createElement: () => new FakeElement(), body })
    const reduced = new LoadMask(true)
    reduced.update(loadView('baking'))
    const reducedFill = walk(body.children[0], 'load-mask-fill')!
    expect(reducedFill.style.transition).toBe('none')
  })

  it('destroy 把整块从 body 摘掉，不留挡输入的残留', () => {
    const mask = new LoadMask()
    const root = body.children[0]
    mask.update(loadView('baking'))
    mask.destroy()
    expect(root.removed).toBe(true)
    expect(body.children).toHaveLength(0)
  })

  it('destroy 幂等：摘两次也不会伤到别的 DOM 或抛异常', () => {
    const mask = new LoadMask()
    const other = new FakeElement()
    other.id = 'hud'
    body.append(other)
    const root = body.children[0]
    mask.destroy()
    mask.destroy()
    expect(root.removed).toBe(true)
    expect(root.removeCalls).toBe(1)
    expect(body.children).toEqual([other])
    expect(other.removed).toBe(false)
  })
})
