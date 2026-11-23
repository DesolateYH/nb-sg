import { describe, it, expect } from 'vitest'
import { weatherAt, CLEAR_WEATHER } from '../shared/weather'

/**
 * 性能：weatherAt 在非有限 tick 与晴天分支（周期里占多数）每次都造一个新对象，
 * 而它被多个 UI/渲染路径每帧调用。晴天结果复用同一个冻结常量。
 */
describe('weatherAt 晴天复用常量', () => {
  it('晴天周期返回共享的 CLEAR_WEATHER', () => {
    expect(weatherAt(0)).toBe(CLEAR_WEATHER)
  })

  it('非有限 tick 也返回同一个共享常量', () => {
    expect(weatherAt(NaN)).toBe(CLEAR_WEATHER)
    expect(weatherAt(Infinity)).toBe(CLEAR_WEATHER)
  })

  it('非晴天仍返回带强度的新结果', () => {
    const w = weatherAt(3500)
    expect(w.strength).toBeGreaterThan(0)
  })
})
