import { describe, it, expect } from 'vitest'
import { skyEventAt, SKY_EVENTS, SKY_PERIOD } from '../shared/world/skyEvent'

describe('skyEvent — 稀有天象（纯派生）', () => {
  it('四种稀有天象，各有名字与文案', () => {
    expect(SKY_EVENTS.length).toBe(4)
    for (const e of SKY_EVENTS) expect(e.text.length).toBeGreaterThan(0)
  })

  it('只在特定时段与天气同时满足时出现', () => {
    const e = SKY_EVENTS[0]
    const on = skyEventAt(e.startTick, e.weather)
    expect(on).not.toBeNull()
    expect(on!.id).toBe(e.id)
    expect(skyEventAt(e.startTick + 1, e.weather)).not.toBeNull()
    expect(skyEventAt(e.startTick + 200, e.weather)).toBeNull()
    expect(skyEventAt(e.startTick, 'nope')).toBeNull()
  })

  it('周期回绕：加一个周期后同一天象重现', () => {
    const e = SKY_EVENTS[0]
    expect(skyEventAt(e.startTick + SKY_PERIOD, e.weather)?.id).toBe(e.id)
  })

  it('坏输入不抛错', () => {
    expect(skyEventAt(NaN, 'clear')).toBeNull()
    expect(skyEventAt(-1, 'clear')).toBeNull()
    expect(skyEventAt(0, null as never)).toBeNull()
  })
})
