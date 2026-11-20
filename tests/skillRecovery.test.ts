import { describe, expect, it } from 'vitest'
import {
  RECOVERY_CANCEL_RATIO, skillRecovery,
} from '../client/render/skillRecovery'

describe('skillRecovery 技能前摇与后摇', () => {
  it('刚放完还在前摇（蓄气）阶段', () => {
    expect(skillRecovery(5.5, 6, 0.6).phase).toBe('cast')
    expect(skillRecovery(6, 6, 0.6).phase).toBe('cast')
  })

  it('前摇走完进入后摇，后摇早段不可取消', () => {
    const r = skillRecovery(5, 6, 0.6)
    expect(r.phase).toBe('recovery')
    expect(r.cancelable).toBe(false)
    expect(r.ratio).toBeCloseTo(5 / 6, 10)
  })

  it('后摇末段可以取消进移动或下一招', () => {
    const r = skillRecovery(0.5, 6, 0.6)
    expect(r.phase).toBe('recovery')
    expect(r.cancelable).toBe(true)
    expect(r.ratio).toBeLessThanOrEqual(RECOVERY_CANCEL_RATIO)
  })

  it('CD 走完就是就绪，没有后摇', () => {
    expect(skillRecovery(0, 6, 0.6)).toEqual({ phase: 'ready', ratio: 0, cancelable: false })
  })

  it('没有前摇的招式从一开始就处在后摇', () => {
    expect(skillRecovery(5.5, 6, 0).phase).toBe('recovery')
  })

  it('前摇长过总 CD 时整段都是前摇，不会出现后摇', () => {
    expect(skillRecovery(1, 6, 9).phase).toBe('cast')
    expect(skillRecovery(0.1, 6, 9).cancelable).toBe(false)
  })

  it('坏输入与非法总时长退化为就绪', () => {
    const ready = { phase: 'ready', ratio: 0, cancelable: false }
    expect(skillRecovery(NaN, 6, 0.6)).toEqual(ready)
    expect(skillRecovery(1, 0, 0.6)).toEqual(ready)
    expect(skillRecovery(1, Infinity, 0.6)).toEqual(ready)
    expect(skillRecovery(1, 6, NaN)).toEqual(ready)
  })
})
