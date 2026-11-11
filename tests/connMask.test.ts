import { describe, it, expect } from 'vitest'
import { maskView } from '../client/ui/connMask'
import type { ConnPhase, ConnState } from '../client/net/Connection'
import { RECONNECT_DELAYS_MS } from '../shared/constants'

/**
 * 遮罩的文案与出没规则。DOM 那一半（怎么摆、怎么写进去）由
 * scripts/reconnect-check.mjs 在真浏览器里验；这里只钉住纯规则部分。
 */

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

describe('什么时候盖遮罩', () => {
  it('在线时不盖', () => {
    expect(maskView(state('online')).show).toBe(false)
  })

  it('**第一次入场不盖** —— 那会儿画面本来就是空的，盖上只会挡住加载', () => {
    for (const p of ['dial', 'welcome', 'first'] as const) {
      expect(maskView(state(p)).show).toBe(false)
    }
  })

  it('重试过至少一次之后的每个阶段都盖着，中途不闪开', () => {
    for (const p of ['dial', 'welcome', 'first', 'retry'] as const) {
      expect(maskView(state(p, { attempt: 1 })).show).toBe(true)
    }
  })

  it('终止时一定盖着，哪怕一次都没重试过（入场就被拒）', () => {
    expect(maskView(state('stopped', { code: 'ALREADY_JOINED' })).show).toBe(true)
  })
})

describe('手动入口只在终止时出现', () => {
  it('重连途中不给按钮 —— 这时候它自己会回来，按钮只会诱人乱点', () => {
    expect(maskView(state('retry', { attempt: 2 })).manual).toBe(false)
    expect(maskView(state('welcome', { attempt: 2 })).manual).toBe(false)
  })

  it('终止时给', () => {
    expect(maskView(state('stopped', { attempt: 5 })).manual).toBe(true)
  })
})

describe('文案', () => {
  it('终止时照抄服务端给的原因', () => {
    const v = maskView(state('stopped', {
      code: 'ALREADY_JOINED', message: '这个角色已经在别处登录了',
    }))
    expect(v.detail).toBe('这个角色已经在别处登录了')
  })

  it('服务端没给原因（次数耗尽）时说清楚试了几次', () => {
    const v = maskView(state('stopped', { attempt: 5 }))
    expect(v.detail).toContain('5')
  })

  it('重连中报第几次、最多几次', () => {
    const v = maskView(state('retry', { attempt: 3 }))
    expect(v.detail).toContain('第 3 次')
    expect(v.detail).toContain(String(RECONNECT_DELAYS_MS.length))
  })

  it('三个连接阶段各说各的，玩家看得出卡在哪一步', () => {
    expect(maskView(state('dial', { attempt: 1 })).detail).toContain('建连')
    expect(maskView(state('welcome', { attempt: 1 })).detail).toContain('入场')
    expect(maskView(state('first', { attempt: 1 })).detail).toContain('首帧')
  })
})

describe('手动重试的一轮：遮罩不能闪没', () => {
  // retry() 会把 attempt 清零（玩家重新起一轮，退避从头算），但玩家点是
  // 「重试」——他已经见过终止遮罩了，这一轮就该一直盖着「正在接回」。
  // 用 attempt === 0 当「第一次入场」会把手动重试误判成首次入场。
  it('resumed 时 attempt 为 0 的三个阶段照样盖着', () => {
    for (const p of ['dial', 'welcome', 'first'] as const) {
      expect(maskView(state(p, { resumed: true })).show).toBe(true)
    }
  })

  it('resumed 且还没轮到退避时不写「第 0 次」——那是首次入场的措辞', () => {
    const v = maskView(state('dial', { resumed: true }))
    expect(v.detail).toContain('建连')
    expect(v.detail).not.toContain('第 0 次')
  })

  it('resumed 的终止态照样给手动入口', () => {
    expect(maskView(state('stopped', { resumed: true, attempt: 0 })).manual).toBe(true)
  })
})
