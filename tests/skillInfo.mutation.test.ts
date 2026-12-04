import { afterEach, describe, expect, it } from 'vitest'
import { describeSpec, nextUnlockOf } from '../client/ui/skillInfo'
import { STATUSES } from '../shared/status'
import type { ClassId } from '../shared/types'

/** 变异硬化：叠层上限只在「大于 1」时出现；职业 id 必须是字符串，数组等强转键不放行。 */
describe('skillInfo 变异硬化', () => {
  const target = STATUSES.zhongdu as { maxStacks?: number }
  const original = target.maxStacks
  afterEach(() => {
    target.maxStacks = original
  })

  const extraOf = (id: string) => describeSpec({
    kind: 'targeted', range: 120,
    applies: [{ id, duration: 3, mag: 5 }],
  } as unknown as Parameters<typeof describeSpec>[0]).extra.join(' | ')

  it('叠层上限恰为 1 时不写「最多 1 层」（只有大于 1 才值得说）', () => {
    target.maxStacks = 1
    expect(extraOf('zhongdu')).not.toContain('最多')
  })

  it('叠层上限为 2 时写出「最多 2 层」', () => {
    target.maxStacks = 2
    expect(extraOf('zhongdu')).toContain('最多 2 层')
  })

  it('职业 id 不是字符串（即便数组强转后等于某个职业）时返回 null', () => {
    expect(nextUnlockOf(['jianshi'] as unknown as ClassId, 1)).toBeNull()
  })
})
