import { describe, it, expect } from 'vitest'
import { maskView } from '../client/ui/connMask'
import type { ConnState } from '../client/net/Connection'
import { RECONNECT_DELAYS_MS } from '../shared/constants'

function stopped(message: string | null): ConnState {
  return {
    phase: 'stopped', attempt: 5, maxAttempt: RECONNECT_DELAYS_MS.length,
    code: 'ALREADY_JOINED', message, resumed: false,
  }
}

describe('终止遮罩的空原因', () => {
  it('空串或纯空白不冒充原因，退回「重试 N 次都没连上」', () => {
    expect(maskView(stopped('')).detail).toContain('重试')
    expect(maskView(stopped('   ')).detail).toContain('重试')
  })

  it('有内容的原因照抄', () => {
    expect(maskView(stopped('这个角色已经在别处登录了')).detail)
      .toBe('这个角色已经在别处登录了')
  })
})
