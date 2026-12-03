import { describe, expect, it } from 'vitest'
import { synergyOf, synergyHint, synergyUnlockedOf } from '../shared/skillSynergy'

describe('skillSynergy 招式协同', () => {
  it('游侠：旋风箭挂的追魂风箭可被追风逐电消耗、被风驰箭走吸血', () => {
    const list = synergyOf('youxia')
    expect(list).toContainEqual({ from: '旋风箭', to: '追风逐电', status: 'zhuihunfengjian', kind: 'stack' })
    expect(list).toContainEqual({ from: '旋风箭', to: '风驰箭走', status: 'zhuihunfengjian', kind: 'lifesteal' })
  })

  it('游侠：炙火长箭挂的缚足让星火长羽必定暴击', () => {
    const list = synergyOf('youxia')
    expect(list).toContainEqual({ from: '炙火长箭', to: '星火长羽', status: 'fuzu', kind: 'forcedCrit' })
  })

  it('不产生自己接自己的协同，未知职业返回空数组', () => {
    expect(synergyOf('youxia').every((s) => s.from !== s.to)).toBe(true)
    expect(synergyOf('nope' as never)).toEqual([])
    expect(synergyOf('constructor' as never)).toEqual([])
  })

  it('协同提示用玩家可读的一句话，状态名取自 STATUSES', () => {
    const s = synergyOf('youxia').find((x) => x.from === '旋风箭' && x.to === '追风逐电')
    expect(s).toBeDefined()
    expect(synergyHint(s!)).toBe('先用「旋风箭」挂上「追魂风箭」，再用「追风逐电」可消耗其层数追加伤害')
  })
})

describe('skillSynergy 按等级过滤', () => {
  it('只返回前后两招都已学会的协同，未学会的不提前剧透', () => {
    expect(synergyUnlockedOf('youxia', 44)).toEqual([])
    const at45 = synergyUnlockedOf('youxia', 45)
    expect(at45.some((s) => s.to === '风驰箭走')).toBe(true)
    expect(at45.some((s) => s.to === '追风逐电')).toBe(false)
    const at60 = synergyUnlockedOf('youxia', 60)
    expect(at60.some((s) => s.to === '追风逐电')).toBe(true)
    expect(at60.some((s) => s.to === '星火长羽')).toBe(false)
  })
})
