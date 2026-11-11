import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatBox } from '../client/ui/ChatBox'
import { Keys } from '../client/input/Keys'

/** 使用原生事件派发，只替换输入框所需的状态与焦点接口。 */
class FakeInput extends EventTarget {
  hidden = true
  value = ''
  focused = false

  focus(): void { this.focused = true }
  blur(): void { this.focused = false }
}

interface KeydownArgs {
  key: string
  isComposing?: boolean
  keyCode?: number
}

function keydown(args: KeydownArgs): Event {
  const event = new Event('keydown', { bubbles: true, cancelable: true })
  Object.defineProperties(event, {
    key: { value: args.key },
    isComposing: { value: args.isComposing ?? false },
    keyCode: { value: args.keyCode ?? 0 },
  })
  return event
}

describe('ChatBox 输入与发送', () => {
  let input: FakeInput
  let keys: Keys
  let sent: string[]
  let chat: ChatBox

  beforeEach(() => {
    input = new FakeInput()
    keys = new Keys()
    sent = []
    vi.stubGlobal('document', { getElementById: () => input })
    chat = new ChatBox((text) => sent.push(text), keys)
    chat.open()
  })

  afterEach(() => { vi.unstubAllGlobals() })

  it.each([
    { key: 'Enter', isComposing: true },
    { key: 'Escape', isComposing: true },
    { key: 'Enter', keyCode: 229 },
    { key: 'Escape', keyCode: 229 },
  ])('输入法确认或取消候选时保留输入：%j', (args) => {
    input.value = '输入法候选'
    const event = keydown(args)
    input.dispatchEvent(event)

    expect(sent).toEqual([])
    expect(chat.isOpen).toBe(true)
    expect(input.value).toBe('输入法候选')
    expect(input.focused).toBe(true)
    expect(keys.uiActive).toBe(true)
    expect(event.defaultPrevented).toBe(false)

    // 候选处理结束后的独立 Enter 仍走正常发送流程。
    input.dispatchEvent(keydown({ key: 'Enter' }))
    expect(sent).toEqual(['输入法候选'])
    expect(chat.isOpen).toBe(false)
  })

  it('普通 Enter 去掉首尾空白后发送并收起输入框', () => {
    input.value = '  大家好  '
    input.dispatchEvent(keydown({ key: 'Enter' }))

    expect(sent).toEqual(['大家好'])
    expect(chat.isOpen).toBe(false)
    expect(input.value).toBe('')
    expect(input.focused).toBe(false)
    expect(keys.uiActive).toBe(false)
  })

  it('纯空白按 Enter 不发消息但结束输入', () => {
    input.value = ' \t '
    input.dispatchEvent(keydown({ key: 'Enter' }))

    expect(sent).toEqual([])
    expect(chat.isOpen).toBe(false)
    expect(input.value).toBe('')
    expect(keys.uiActive).toBe(false)
  })

  it('非组合 Escape 取消输入且不发送', () => {
    input.value = '不发这句'
    input.dispatchEvent(keydown({ key: 'Escape' }))

    expect(sent).toEqual([])
    expect(chat.isOpen).toBe(false)
    expect(input.value).toBe('')
    expect(input.focused).toBe(false)
    expect(keys.uiActive).toBe(false)
  })

  it('普通文字键保留内容、焦点和游戏按键屏蔽', () => {
    input.value = '正在输入'
    input.dispatchEvent(keydown({ key: 'a' }))

    expect(sent).toEqual([])
    expect(chat.isOpen).toBe(true)
    expect(input.value).toBe('正在输入')
    expect(input.focused).toBe(true)
    expect(keys.uiActive).toBe(true)
  })

  it('销毁旧实例后同一输入框的消息只交给新实例', () => {
    ;(chat as ChatBox & { destroy?: () => void }).destroy?.()
    const currentSent: string[] = []
    const current = new ChatBox((text) => currentSent.push(text), new Keys())
    current.open()
    input.value = '重进后发送'

    input.dispatchEvent(keydown({ key: 'Enter' }))

    expect(sent).toEqual([])
    expect(currentSent).toEqual(['重进后发送'])
  })

  it('销毁会取消输入并解除屏蔽，重复销毁不影响新输入框实例', () => {
    input.value = '未发送内容'
    ;(chat as ChatBox & { destroy?: () => void }).destroy?.()
    expect(chat.isOpen).toBe(false)
    expect(input.value).toBe('')
    expect(input.focused).toBe(false)
    expect(keys.uiActive).toBe(false)

    const currentKeys = new Keys()
    const current = new ChatBox(() => {}, currentKeys)
    current.open()
    input.value = '新输入'
    ;(chat as ChatBox & { destroy?: () => void }).destroy?.()
    expect(current.isOpen).toBe(true)
    expect(input.value).toBe('新输入')
    expect(currentKeys.uiActive).toBe(true)
  })

})
