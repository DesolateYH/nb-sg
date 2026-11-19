import { describe, expect, it } from 'vitest'
import { GUIDE_KEY_PREFIX, guideKeyOf } from '../client/ui/guide'

/**
 * 引导记录的存储键。坏凭据（null / 非字符串）现在会在 credential.length 上抛，
 * 而 welcome 消息来自网络 —— 一条坏消息不该把入场打断。退化成空凭据的键。
 */

describe('guideKeyOf 坏凭据守门', () => {
  it('正常凭据给出稳定的前缀 + 8 位 hex', () => {
    const k = guideKeyOf('sg-token-abc')
    expect(k.startsWith(GUIDE_KEY_PREFIX)).toBe(true)
    expect(k.slice(GUIDE_KEY_PREFIX.length)).toMatch(/^[0-9a-f]{8}$/)
  })

  it('非字符串 / null 不抛，退化成空凭据的键', () => {
    expect(guideKeyOf(null as never)).toBe(guideKeyOf(''))
    expect(guideKeyOf(undefined as never)).toBe(guideKeyOf(''))
    expect(guideKeyOf(123 as never)).toBe(guideKeyOf(''))
  })
})
