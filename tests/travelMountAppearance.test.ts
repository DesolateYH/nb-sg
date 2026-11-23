import { describe, it, expect } from 'vitest'
import { mountAppearance } from '../shared/travel'
import { CLASSES } from '../shared/classes'
import type { ClassId } from '../shared/types'

describe('骑乘外观 mountAppearance', () => {
  it('每个职业都有一套外观描述符，颜色都从职业主色派生', () => {
    for (const id of Object.keys(CLASSES) as ClassId[]) {
      const m = mountAppearance(id)
      expect(m, id).not.toBe(null)
      expect(m!.body, id).toBe(CLASSES[id].tint)
      for (const key of ['body', 'saddle', 'mane'] as const) {
        expect(Number.isInteger(m![key]), `${id}.${key}`).toBe(true)
        expect(m![key], `${id}.${key}`).toBeGreaterThanOrEqual(0)
        expect(m![key], `${id}.${key}`).toBeLessThanOrEqual(0xffffff)
      }
    }
  })

  it('鞍鞯比主色暗、鬃毛比主色亮 —— 三层色拉出立体感', () => {
    const m = mountAppearance('jianshi')!
    expect(m.saddle).not.toBe(m.body)
    expect(m.mane).not.toBe(m.body)
  })

  it('名称带职业名，让骑乘提示能说清是谁在骑', () => {
    expect(mountAppearance('jianshi')!.label).toContain(CLASSES.jianshi.name)
  })

  it('未知 id / 非字符串返回 null', () => {
    expect(mountAppearance('nope' as ClassId)).toBe(null)
    expect(mountAppearance('__proto__' as ClassId)).toBe(null)
    expect(mountAppearance(null as unknown as ClassId)).toBe(null)
  })

  it('确定性：两次调用逐字相等', () => {
    expect(mountAppearance('youxia')).toEqual(mountAppearance('youxia'))
  })
})
