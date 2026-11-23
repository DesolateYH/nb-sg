import { describe, it, expect } from 'vitest'
import { formatCdpMessage } from '../scripts/lib/cdpFormat.mjs'

describe('formatCdpMessage（CDP 消息格式化）', () => {
  it('异常详情拼成一行并 trim', () => {
    expect(formatCdpMessage({ method: 'Runtime.exceptionThrown', params: { exceptionDetails: { text: 'boom', exception: { description: 'at f' } } } }))
      .toEqual({ kind: 'error', text: 'boom at f' })
  })

  it('console 输出按类型分类（bracket 风格）', () => {
    const m = { method: 'Runtime.consoleAPICalled', params: { type: 'warning', args: [{ value: 'a' }, { description: 'b' }] } }
    expect(formatCdpMessage(m)).toEqual({ kind: 'log', text: '[warning] a b' })
  })

  it('Log.error 与 URL 一起记录', () => {
    expect(formatCdpMessage({ method: 'Log.entryAdded', params: { entry: { level: 'error', text: '404', url: 'http://x' } } }))
      .toEqual({ kind: 'error', text: '[log] 404 http://x' })
  })

  it('guide 风格只收 console.error，并用 description 优先', () => {
    const m = { method: 'Runtime.consoleAPICalled', params: { type: 'error', args: [{ description: 'D', value: 'V' }] } }
    expect(formatCdpMessage(m, { style: 'guide' })).toEqual({ kind: 'error', text: 'console.error: D' })
    expect(formatCdpMessage({ ...m, params: { ...m.params, type: 'log' } }, { style: 'guide' })).toBeNull()
  })

  it('guide 风格不把 Log.entryAdded 当页面异常（原脚本不收它）', () => {
    const m = { method: 'Log.entryAdded', params: { entry: { level: 'error', text: '404', url: 'http://x' } } }
    expect(formatCdpMessage(m, { style: 'guide' })).toBeNull()
  })

  it('响应消息与其它事件被忽略', () => {
    expect(formatCdpMessage({ id: 1, result: {} })).toBeNull()
    expect(formatCdpMessage({ method: 'Page.frameStoppedLoading' })).toBeNull()
    expect(formatCdpMessage(null)).toBeNull()
  })

  it('缺字段时不抛', () => {
    expect(() => formatCdpMessage({ method: 'Runtime.exceptionThrown' })).not.toThrow()
    expect(() => formatCdpMessage({ method: 'Runtime.consoleAPICalled' })).not.toThrow()
  })
})
