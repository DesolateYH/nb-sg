import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { WORLD_EVENT_SPELL_S, worldEventAt, worldEventName } from '../shared/worldEvent'

const PERIOD = TICK_RATE * WORLD_EVENT_SPELL_S
const SPANS = 7

describe('世界事件变异硬化（worldEvent）', () => {
  it('一场 420 秒，一轮 7 场（太平、商队、太平、妖雾、太平、守关、太平）', () => {
    expect(WORLD_EVENT_SPELL_S).toBe(420)
    const ids = Array.from({ length: SPANS }, (_, i) => worldEventAt(i * PERIOD + PERIOD / 2).id)
    expect(ids).toEqual(['peace', 'caravan', 'peace', 'mist', 'peace', 'fervor', 'peace'])
  })

  it('场界按整数 tick 切换：差一个 tick 仍在上一场，整场开始那一刻换场', () => {
    expect(worldEventAt(PERIOD - 1).id).toBe('peace')
    expect(worldEventAt(PERIOD).id).toBe('caravan')
    expect(worldEventAt(2 * PERIOD - 1).id).toBe('caravan')
    expect(worldEventAt(2 * PERIOD).id).toBe('peace')
  })

  it('负 tick 按一轮取模回到正确的场次（-8401 落在第 5 场守关）', () => {
    expect(worldEventAt(-PERIOD - 1).id).toBe('fervor')
    expect(worldEventAt(-1).id).toBe('peace')
  })

  it('非有限 tick 退回第一场「太平无事」', () => {
    expect(worldEventAt(Number.NaN).id).toBe('peace')
    expect(worldEventAt(Number.POSITIVE_INFINITY).id).toBe('peace')
  })

  it('四种事件的中文名字面值被钉住', () => {
    expect(worldEventName('peace')).toBe('太平无事')
    expect(worldEventName('caravan')).toBe('商队过境')
    expect(worldEventName('mist')).toBe('妖雾渐起')
    expect(worldEventName('fervor')).toBe('守关躁动')
  })

  it('返回值的名字与 id 对应同一场', () => {
    const e = worldEventAt(PERIOD + 1)
    expect(e).toEqual({ id: 'caravan', name: '商队过境' })
  })
})
