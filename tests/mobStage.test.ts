import { describe, it, expect } from 'vitest'
import { mobConfigOf, MOB_FALLBACK } from '../client/render/mobStage'
import { MOBS } from '../shared/mobs'

/**
 * 渲染层的脏 type 守门。
 *
 * stepMob 早就挡住了 `MOBS['toString']` 这类原型链键（tests/stepMobUnknownType.test.ts），
 * 但 GameScene 的 renderMobs / puffTarget 仍然直接 `MOBS[net.type]`：
 * 拿到函数后 cfg.tint / cfg.shape / cfg.rw 全是 undefined，画出来的怪要么消失，
 * 要么把 NaN 喂进 Graphics。这里把守门抽成纯函数，两端共用同一口径。
 */
describe('mobConfigOf —— 渲染层脏 type 守门', () => {
  it('合法类型返回原配置对象（不拷贝，保持既有行为）', () => {
    for (const type of Object.keys(MOBS) as (keyof typeof MOBS)[]) {
      expect(mobConfigOf(type)).toBe(MOBS[type])
    }
  })

  it('原型链键一律返回兜底，绝不把函数/对象当配置', () => {
    for (const bad of ['toString', '__proto__', 'constructor', 'hasOwnProperty', 'valueOf']) {
      const cfg = mobConfigOf(bad)
      expect(cfg).toBe(MOB_FALLBACK)
      expect(typeof cfg.tint).toBe('number')
      expect(['snake', 'monkey', 'marten', 'boar']).toContain(cfg.shape)
      expect(Number.isFinite(cfg.rw)).toBe(true)
      expect(Number.isFinite(cfg.rh)).toBe(true)
    }
  })

  it('未知字符串、空串、非字符串一律返回兜底', () => {
    for (const bad of ['ghost', '', 'Zhuyequing', null, undefined, 3, {}, NaN]) {
      expect(mobConfigOf(bad)).toBe(MOB_FALLBACK)
    }
  })

  it('兜底配置本身可被既有画法安全消费', () => {
    expect(MOB_FALLBACK.name).toBeTruthy()
    expect(MOB_FALLBACK.drops).toEqual([])
    expect(MOB_FALLBACK.maxHp).toBeGreaterThanOrEqual(0)
    expect(MOB_FALLBACK.attackCd).toBeGreaterThanOrEqual(0)
    expect(Number.isFinite(MOB_FALLBACK.tint)).toBe(true)
  })
})
