import { describe, it, expect } from 'vitest'
import { validateShotOpts, type ShotOpts } from '../scripts/lib/shotArgs.mjs'
import { CLASS_IDS } from '../shared/classes'

const base: ShotOpts = {
  at: null, aim: null, moveto: null, drag: null, tap: null, click: null,
  bountyKilled: 0, daytime: null, slot: 1, wait: 3000, zoom: 1, bots: 0,
  notices: 0, freeze: null, eliteWindup: null,
  cls: 'jianshi', hud: 'on', via: 'key', weather: null, face: null, viewport: null,
}

describe('validateShotOpts（快照参数前置校验）', () => {
  it('合法参数返回 null', () => {
    expect(validateShotOpts(base)).toBeNull()
  })

  it.each([-1, 1.5])('bountyKilled=%s 报错', (v) => {
    expect(validateShotOpts({ ...base, bountyKilled: v })).toMatch(/bounty-killed/)
  })

  it.each([0, 8, 1.5])('slot=%s 报错（键位只有 Digit1..7）', (v) => {
    expect(validateShotOpts({ ...base, slot: v })).toMatch(/--slot/)
  })

  it.each([1, 7])('slot=%s 是合法边界', (v) => {
    expect(validateShotOpts({ ...base, slot: v })).toBeNull()
  })

  it('wait/zoom/bots/notices 负数和 NaN 报错', () => {
    for (const key of ['wait', 'zoom', 'bots', 'notices'] as const) {
      expect(validateShotOpts({ ...base, [key]: -1 })).toMatch(new RegExp(key))
      expect(validateShotOpts({ ...base, [key]: NaN })).toMatch(new RegExp(key))
    }
  })

  it.each([-0.1, 1.1, NaN])('daytime=%s 报错', (v) => {
    expect(validateShotOpts({ ...base, daytime: v })).toMatch(/--daytime/)
  })

  it.each([0, 1])('daytime=%s 是合法边界', (v) => {
    expect(validateShotOpts({ ...base, daytime: v })).toBeNull()
  })

  it('坐标类参数走统一解析器，错误带 flag', () => {
    expect(validateShotOpts({ ...base, at: 'abc' })).toMatch(/--at/)
    expect(validateShotOpts({ ...base, drag: '1,2,3' })).toMatch(/--drag/)
  })

  it.each(['nope', 'KEY', ''])('cls=%s 不在职业表里时报错', (v) => {
    expect(validateShotOpts({ ...base, cls: v })).toMatch(/--cls/)
  })

  it('每个合法职业都能通过', () => {
    for (const cls of CLASS_IDS) expect(validateShotOpts({ ...base, cls })).toBeNull()
  })

  it.each(['off', 'on'])('hud=%s 是合法值', (v) => {
    expect(validateShotOpts({ ...base, hud: v })).toBeNull()
  })

  it('hud/via/weather 非法值报错，face 非数字报错', () => {
    expect(validateShotOpts({ ...base, hud: 'maybe' })).toMatch(/--hud/)
    expect(validateShotOpts({ ...base, via: 'touch' })).toMatch(/--via/)
    expect(validateShotOpts({ ...base, weather: 'snow' })).toMatch(/--weather/)
    expect(validateShotOpts({ ...base, face: 'abc' })).toMatch(/--face/)
  })

  it.each(['abc', '390X844', '0x844'])('viewport=%s 在起浏览器前就报错', (v) => {
    expect(validateShotOpts({ ...base, viewport: v })).toMatch(/--viewport/)
  })

  it('合法 viewport 通过', () => {
    expect(validateShotOpts({ ...base, viewport: '390x844' })).toBeNull()
  })

  it('多参数同时非法时报第一个，顺序确定', () => {
    expect(validateShotOpts({ ...base, bountyKilled: -1, slot: 9, at: 'abc' })).toMatch(/bounty-killed/)
  })
})
