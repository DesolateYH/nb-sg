import { describe, expect, it } from 'vitest'
import { synergyNotesFor } from '../shared/synergyNotes'

describe('synergyNotes 单招的协同提示', () => {
  it('旋风箭是三条协同的前招，按后招的等级顺序列出', () => {
    const notes = synergyNotesFor('youxia', 80, '旋风箭')
    expect(notes).toEqual([
      '先用「旋风箭」挂上「追魂风箭」，再用「风驰箭走」可按其层数吸血',
      '先用「旋风箭」挂上「追魂风箭」，再用「追风逐电」可消耗其层数追加伤害',
      '先用「旋风箭」挂上「追魂风箭」，再用「星火长羽」对带其的目标必定暴击',
    ])
  })

  it('只列已学会的协同：45 级前风驰箭走未学，旋风箭无提示', () => {
    expect(synergyNotesFor('youxia', 44, '旋风箭')).toEqual([])
    expect(synergyNotesFor('youxia', 50, '旋风箭')).toHaveLength(1)
    expect(synergyNotesFor('youxia', 80, '追风逐电')).toHaveLength(1)
  })

  it('招式名不在协同里或职业未知时返回空数组', () => {
    expect(synergyNotesFor('youxia', 80, '箭阵')).toEqual([])
    expect(synergyNotesFor('nope' as never, 80, '旋风箭')).toEqual([])
  })
})
