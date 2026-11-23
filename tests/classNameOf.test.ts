import { describe, expect, it } from 'vitest'
import { classNameOf } from '../client/ui/classInfo'
import { CLASSES } from '../shared/classes'
import type { ClassId } from '../shared/types'

/**
 * 职业名。**纯函数**，不认识的职业退化成占位文字而不是让
 * `CLASSES[id].name` 把整页打白 —— 房间里有比本地客户端更新的职业时
 * （滚动发布）就会遇到。组队名单用的就是别人的快照里的 cls。
 */

describe('classNameOf', () => {
  it('已知职业给出职业名', () => {
    expect(classNameOf('jianshi')).toBe(CLASSES.jianshi.name)
    expect(classNameOf('youxia')).toBe(CLASSES.youxia.name)
  })

  it('未知职业、原型键、非字符串都返回占位文字，不抛错', () => {
    expect(classNameOf('new-class')).toBe('未知职业')
    expect(classNameOf('toString')).toBe('未知职业')
    expect(classNameOf('')).toBe('未知职业')
    expect(classNameOf(null as never)).toBe('未知职业')
  })
})
