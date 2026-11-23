import { describe, expect, it } from 'vitest'
import { questFoldState } from '../client/ui/questBarLayout'

/**
 * 追踪条的「收起 / 展开」按钮状态。原来的展开分支只在有追踪时才把字写回
 * 「收起」—— 只有引导、没有悬赏时展开，按钮会一直停在「展开」，点了却收起。
 * 抽成纯函数把「显示什么、要不要显示」一次算清。
 */

describe('questFoldState', () => {
  it('展开态写「收起」，收起态写「展开」', () => {
    expect(questFoldState(false, true, true)).toEqual({ label: '收起', visible: true })
    expect(questFoldState(true, true, true)).toEqual({ label: '展开', visible: true })
  })

  it('只有引导、没有悬赏时，展开态也必须写「收起」（旧代码的漏洞）', () => {
    expect(questFoldState(false, true, false).label).toBe('收起')
    expect(questFoldState(true, true, false).label).toBe('展开')
  })

  it('两行都没有时按钮不显示', () => {
    expect(questFoldState(false, false, false).visible).toBe(false)
    expect(questFoldState(true, false, false).visible).toBe(false)
  })
})
