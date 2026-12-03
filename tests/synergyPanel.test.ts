import { describe, expect, it } from 'vitest'
import { synergyPanelLines } from '../shared/synergyPanel'

describe('synergyPanel 技能页协同面板', () => {
  it('没有可用协同时给出一句引导，不留空面板', () => {
    expect(synergyPanelLines('youxia', 1)).toEqual(['尚无可用的招式协同，学会更多招式后再看'])
    expect(synergyPanelLines('nope' as never, 80)).toEqual(['尚无可用的招式协同，学会更多招式后再看'])
  })

  it('学会相关招式后逐条列出协同提示，每条一行', () => {
    const lines = synergyPanelLines('youxia', 80)
    expect(lines).toContain('先用「旋风箭」挂上「追魂风箭」，再用「追风逐电」可消耗其层数追加伤害')
    expect(lines).toContain('先用「炙火长箭」挂上「缚足」，再用「星火长羽」对带其的目标必定暴击')
    expect(lines.length).toBeGreaterThanOrEqual(3)
  })
})
