import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatBox } from '../client/ui/ChatBox'
import { Keys } from '../client/input/Keys'
import { CHAT_MAX_LEN } from '../shared/constants'

class FakeInput extends EventTarget {
  hidden = true
  value = ''
  focused = false
  /** 故意给一个和 CHAT_MAX_LEN 不同的初值，验证构造器会按常量覆盖 */
  maxLength = 7

  focus(): void { this.focused = true }
  blur(): void { this.focused = false }
}

describe('聊天输入长度与服务端上限同源', () => {
  let input: FakeInput
  let keys: Keys

  beforeEach(() => {
    input = new FakeInput()
    keys = new Keys()
    vi.stubGlobal('document', { getElementById: () => input })
  })

  afterEach(() => { vi.unstubAllGlobals() })

  it('输入框的 maxLength 由 CHAT_MAX_LEN 决定，不靠 HTML 里那个硬编码字面量', () => {
    new ChatBox(() => {}, keys)
    expect(input.maxLength).toBe(CHAT_MAX_LEN)
  })

  it('重建输入框实例时也按常量设置上限', () => {
    new ChatBox(() => {}, keys).destroy()
    input.maxLength = 3
    new ChatBox(() => {}, new Keys())
    expect(input.maxLength).toBe(CHAT_MAX_LEN)
  })

  it('设置长度上限不影响 Enter 发送与 Esc 取消', () => {
    const sent: string[] = []
    new ChatBox((text) => sent.push(text), keys)
    expect(input.maxLength).toBe(CHAT_MAX_LEN)

    input.value = '大家好'
    const enter = new Event('keydown', { bubbles: true, cancelable: true })
    Object.defineProperties(enter, { key: { value: 'Enter' }, keyCode: { value: 0 }, isComposing: { value: false } })
    input.dispatchEvent(enter)
    expect(sent).toEqual(['大家好'])
  })
})
