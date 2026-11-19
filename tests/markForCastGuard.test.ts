import { describe, expect, it } from 'vitest'
import { markForCast } from '../client/render/scorch'
import type { ClassId } from '../shared/types'

/**
 * 出招烧痕。普攻那一支裸读 `CLASSES[ev.cls].attack`：滚动发布下服务端事件
 * 带来本地还没有的职业 id 时，读 undefined.attack 会把整帧渲染抛掉。
 * 和 skillBarSlots / statusIcons 一样，不认识的职业退化成「没有烧痕」。
 */

const ev = (cls: string, slot: number) => ({
  cls: cls as ClassId, slot, x: 100, y: 100, facing: 0,
})

describe('markForCast 未知职业守门', () => {
  it('未知职业的普攻不留烧痕，也不抛错', () => {
    expect(markForCast(ev('new-class', -1))).toBeNull()
    expect(markForCast(ev('', -1))).toBeNull()
  })

  it('未知职业的招式也不抛错', () => {
    expect(() => markForCast(ev('toString', 0))).not.toThrow()
  })

  it('已知职业的普攻行为不变（不抛错）', () => {
    expect(() => markForCast(ev('yinyangshi', -1))).not.toThrow()
    expect(() => markForCast(ev('jianshi', -1))).not.toThrow()
  })
})
