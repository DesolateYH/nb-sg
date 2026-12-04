import { describe, expect, it, vi } from 'vitest'
import { onGuardedEvent } from '../client/input/guard'

function ev(type: string, target: unknown, extra: Record<string, unknown> = {}) {
  return {
    type,
    target,
    button: 0,
    ctrlKey: false,
    preventDefault: vi.fn(),
    stopImmediatePropagation: vi.fn(),
    ...extra,
  }
}

describe('inputGuard 变异硬化：多行文本框与可编辑判定', () => {
  it('多行文本框（TEXTAREA）里的右键放行，和 INPUT 一样可编辑', () => {
    const e = ev('contextmenu', { tagName: 'TEXTAREA' })
    onGuardedEvent(e as never)
    expect(e.preventDefault).not.toHaveBeenCalled()
    expect(e.stopImmediatePropagation).not.toHaveBeenCalled()
  })

  it('普通 INPUT 里的右键同样放行（对照组）', () => {
    const e = ev('contextmenu', { tagName: 'INPUT' })
    onGuardedEvent(e as never)
    expect(e.preventDefault).not.toHaveBeenCalled()
  })
})
