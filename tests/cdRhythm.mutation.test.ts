import { describe, expect, it } from 'vitest'
import { READY_BEAT_S, cooldownBeat } from '../client/ui/cdRhythm'

describe('cooldownBeat — 变异硬化（节拍窗口边界）', () => {
  it('剩余恰等于节拍窗口时仍在节拍内，亮度为 0（窗口是闭区间起点）', () => {
    const b = cooldownBeat(READY_BEAT_S, 10)
    expect(b.nearReady).toBe(true)
    expect(b.glow).toBe(0)
    expect(b.hint).toBe('即将就绪')
  })
})
