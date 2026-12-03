import { describe, expect, it } from 'vitest'
import { stackCapLine } from '../shared/stackCap'

describe('stackCap 异常叠层上限说明', () => {
  it('可叠加的异常写出上限层数', () => {
    expect(stackCapLine('zhuihunfengjian')).toBe('追魂风箭 最多叠 10 层')
    expect(stackCapLine('zhongshang')).toBe('重伤 最多叠 3 层')
  })

  it('默认只有一层的异常写不可叠加，未知 id 返回空串', () => {
    expect(stackCapLine('zhuihun')).toBe('追魂 不可叠加')
    expect(stackCapLine('toString' as never)).toBe('')
  })
})
