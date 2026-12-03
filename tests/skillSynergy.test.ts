import { describe, expect, it } from 'vitest'
import { synergyOf, synergyHint } from '../shared/skillSynergy'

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
