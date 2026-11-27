import { describe, it, expect } from 'vitest'
import { skillInfoGuide } from '../shared/companion/skillInfoGuide'
import { moveOf } from '../shared/classes'

describe('skillInfoGuide', () => {
  it('matches move data', () => {
    const r = skillInfoGuide('jianshi', 1)
    expect(r!.name).toBe(moveOf('jianshi', 1)!.name)
    expect(r!.cd).toBe(moveOf('jianshi', 1)!.cd)
  })
  it('bad slot gives null', () => { expect(skillInfoGuide('jianshi', -1)).toBeNull() })
})
