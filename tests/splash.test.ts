import { describe, expect, it } from 'vitest'
import { splashDamage, splashTargets, type SplashTarget } from '../shared/splash'

const t = (id: string, x: number, y: number, dead = false): SplashTarget =>
  ({ id, x, y, r: 10, dead })

describe('溅射：命中主目标时对周围敌人造成部分伤害', () => {
  it('挑出主目标半径内的其他敌人，不含主目标自己', () => {
    const primary = t('p', 100, 100)
    const cands = [primary, t('near', 130, 100), t('far', 400, 100)]
    expect(splashTargets(primary, cands, 50).map((c) => c.id)).toEqual(['near'])
  })

  it('死的、坐标非法的、自己以外的脏条目不算', () => {
    const primary = t('p', 0, 0)
    const cands = [
      primary,
      t('dead', 10, 0, true),
      { ...t('nan', 10, 0), x: Number.NaN },
      null as unknown as SplashTarget,
      { ...t('bad-id', 10, 0), id: undefined as unknown as string },
    ]
    expect(splashTargets(primary, cands, 50)).toEqual([])
  })

  it('溅射伤害 = 主伤害 × 比例，向下取整，比例夹在 0~1', () => {
    expect(splashDamage(100, 0.5)).toBe(50)
    expect(splashDamage(99, 0.5)).toBe(49)
    expect(splashDamage(100, 2)).toBe(100)
    expect(splashDamage(100, -1)).toBe(0)
  })

  it('脏输入不抛错不产 NaN', () => {
    expect(splashDamage(Number.NaN, 0.5)).toBe(0)
    expect(splashDamage(100, Number.NaN)).toBe(0)
    expect(splashTargets(null as unknown as SplashTarget, [], 50)).toEqual([])
  })
})
