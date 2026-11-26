import { describe, it, expect } from 'vitest'
import { KEY, PREVENT, Keys } from '../client/input/Keys'

interface FakeKeyEvent {
  code: string
  target?: unknown
  repeat?: boolean
  prevented: number
  stopped: number
  preventDefault(): void
  stopImmediatePropagation(): void
}

function ev(code: string, target?: unknown, repeat = false): FakeKeyEvent {
  const e: FakeKeyEvent = {
    code,
    target,
    repeat,
    prevented: 0,
    stopped: 0,
    preventDefault() {
      e.prevented++
    },
    stopImmediatePropagation() {
      e.stopped++
    },
  }
  return e
}

function harness(): {
  keys: Keys
  fire: (type: string, e: FakeKeyEvent) => void
  optsOf: (type: string) => AddEventListenerOptions | undefined
} {
  const listeners = new Map<string, EventListener[]>()
  const opts = new Map<string, AddEventListenerOptions | undefined>()
  const target = {
    addEventListener(type: string, fn: EventListener, o?: AddEventListenerOptions) {
      listeners.set(type, [...(listeners.get(type) ?? []), fn])
      opts.set(type, o)
    },
    removeEventListener(type: string, fn: EventListener) {
      listeners.set(type, (listeners.get(type) ?? []).filter((f) => f !== fn))
    },
  } as unknown as EventTarget
  const keys = new Keys()
  keys.attach(target)
  return {
    keys,
    fire: (type, e) => {
      for (const fn of listeners.get(type) ?? []) fn(e as unknown as Event)
    },
    optsOf: (type) => opts.get(type),
  }
}

describe('PREVENT', () => {
  it('游戏用到的每个键位都在里面', () => {
    // 漏一个，那个键到插件那侧时 defaultPrevented 就是 false。
    // 而 D / C / S 正好是 Vimium 这类插件的常用键。
    for (const code of Object.values(KEY).flat()) expect(PREVENT.has(code), code).toBe(true)
  })

  it('还带上 Space —— 它不是游戏键，但会滚页面', () => {
    expect(PREVENT.has('Space')).toBe(true)
  })
})

describe('Keys 的按键守卫', () => {
  it('游戏键按下时 preventDefault 并掐断传播', () => {
    const { fire } = harness()
    const e = ev(KEY.useMedicine)
    fire('keydown', e)
    expect(e.prevented).toBe(1)
    expect(e.stopped).toBe(1)
  })

  it('没绑定的键一律不碰 —— 不越权拦浏览器自己的键', () => {
    const { fire } = harness()
    const e = ev('KeyZ')
    fire('keydown', e)
    expect(e.prevented).toBe(0)
    expect(e.stopped).toBe(0)
  })

  it('焦点在输入框里时不拦也不吃 —— 否则聊天框打不出字', () => {
    const { keys, fire } = harness()
    const e = ev(KEY.useMedicine, { tagName: 'INPUT' })
    fire('keydown', e)
    expect(e.prevented).toBe(0)
    expect(e.stopped).toBe(0)
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('Escape 在输入框里要能原样传下去 —— ChatBox 靠它关窗', () => {
    const { fire } = harness()
    const e = ev(KEY.cancel, { tagName: 'INPUT' })
    fire('keydown', e)
    expect(e.stopped).toBe(0)
  })

  it('Tab 即使在输入框里也要拦掉默认行为 —— 否则焦点跳到任务栏按钮上去', () => {
    const { fire } = harness()
    const e = ev(KEY.menu, { tagName: 'INPUT' })
    fire('keydown', e)
    expect(e.prevented).toBe(1)
    expect(e.stopped).toBe(0)
  })

  it('keydown / keyup 注册在捕获阶段', () => {
    const { optsOf } = harness()
    expect(optsOf('keydown')?.capture).toBe(true)
    expect(optsOf('keyup')?.capture).toBe(true)
  })

  it('照旧只采本帧刚按下的边沿', () => {
    const { keys, fire } = harness()
    fire('keydown', ev(KEY.slots[0]))
    expect(keys.consumePress(KEY.slots[0])).toBe(true)
    expect(keys.consumePress(KEY.slots[0])).toBe(false)
  })

  it.each([
    { tagName: 'INPUT' },
    { tagName: 'TEXTAREA' },
    { tagName: 'DIV', isContentEditable: true },
  ])('keyup 落在 $tagName 中仍要释放游戏里按下的键', (target) => {
    const { keys, fire } = harness()
    // Enter 开聊天时，keydown 在游戏上，keyup 已经落在获焦的输入框上。
    fire('keydown', ev(KEY.chat))
    expect(keys.consumePress(KEY.chat)).toBe(true)
    const up = ev(KEY.chat, target)
    fire('keyup', up)
    expect(up.prevented).toBe(0)
    expect(up.stopped).toBe(0)

    fire('keydown', ev(KEY.chat))
    expect(keys.consumePress(KEY.chat)).toBe(true)
  })

  it('窗口失焦要丢弃未消费的按下事件，避免返回后补发游戏操作', () => {
    const { keys, fire } = harness()
    fire('keydown', ev(KEY.useMedicine))
    fire('blur', ev(''))
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
  })

  it('窗口失焦后重新按同一个键仍能产生新的边沿', () => {
    const { keys, fire } = harness()
    fire('keydown', ev(KEY.slots[0]))
    expect(keys.consumePress(KEY.slots[0])).toBe(true)
    fire('blur', ev(''))
    fire('keydown', ev(KEY.slots[0]))
    expect(keys.consumePress(KEY.slots[0])).toBe(true)
  })

  it('detach 之后不再收键 —— 换的 target 要和 attach 时同一个', () => {
    const { keys, fire } = harness()
    keys.detach()
    fire('keydown', ev(KEY.slots[0]))
    expect(keys.consumePress(KEY.slots[0])).toBe(false)
  })

  it('UI 打开时丢弃未消费的非 UI_ALLOWED 边沿 —— 开菜单那一帧不该喝药', () => {
    const { keys, fire } = harness()
    fire('keydown', ev(KEY.useMedicine))
    fire('keydown', ev(KEY.slots[0]))
    keys.uiActive = true
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
    expect(keys.consumePress(KEY.slots[0])).toBe(false)
  })

  it('UI_ALLOWED 的待消费边沿在 UI 打开后仍保留 —— 否则 Enter 关不掉聊天框', () => {
    const { keys, fire } = harness()
    fire('keydown', ev(KEY.chat))
    keys.uiActive = true
    expect(keys.consumePress(KEY.chat)).toBe(true)
  })

  it('菜单里按住的游戏键，关菜单后不能靠自动重复补出一次边沿', () => {
    const { keys, fire } = harness()
    keys.uiActive = true
    // 在菜单里按下 D —— 被 UI 闸挡掉，但这一下是「物理按住」的开始。
    fire('keydown', ev(KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
    // 仍按着，浏览器发自动重复；UI 还开着，仍然不算游戏输入。
    fire('keydown', ev(KEY.useMedicine, undefined, true))
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
    // 用 Esc 关菜单时 D 还没松手；同一次按住的重复不该在关菜单那一刻变成喝药。
    keys.uiActive = false
    fire('keydown', ev(KEY.useMedicine, undefined, true))
    expect(keys.consumePress(KEY.useMedicine)).toBe(false)
    // 真松开后再按，仍要有新边沿 —— 别把守门做成永久禁键。
    fire('keyup', ev(KEY.useMedicine))
    fire('keydown', ev(KEY.useMedicine))
    expect(keys.consumePress(KEY.useMedicine)).toBe(true)
  })

  it('UI 关掉后，上一轮 UI 里按下却没被消费的开关键边沿不能留到下一次打开', () => {
    const { keys, fire } = harness()
    keys.uiActive = true
    // 菜单里按 Esc；菜单是被右上角关闭按钮点掉的，这条边沿没走 consumePress。
    fire('keydown', ev(KEY.cancel))
    fire('keyup', ev(KEY.cancel))
    keys.uiActive = false
    // 下一次打开菜单时，上一轮那个 Esc 还在的话会当场把新菜单关掉。
    keys.uiActive = true
    expect(keys.consumePress(KEY.cancel)).toBe(false)
  })
})
