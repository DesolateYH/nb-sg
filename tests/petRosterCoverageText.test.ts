import { describe, it, expect } from 'vitest'
import { petRosterCoverageText } from '../shared/petRosterCoverageText'

const kun = { id: 'kun' }
const lingdie = { id: 'lingdie' }

describe('petRosterCoverageText 阵容五行覆盖的一行文案', () => {
  it('没有有效灵兽时提示尚无出战灵兽', () => {
    expect(petRosterCoverageText([])).toBe('尚无出战灵兽')
    expect(petRosterCoverageText([{ id: 'nope' }])).toBe('尚无出战灵兽')
  })

  it('部分覆盖：列出已克制与仍有缺口的属性', () => {
    expect(petRosterCoverageText([kun, lingdie])).toBe('克制覆盖：火、土；缺口：水、木、金')
  })

  it('五行全覆盖时缺口写无', () => {
    const all = [kun, lingdie, { id: 'juzhong' }, { id: 'luanniao' }, { id: 'xuangui' }]
    expect(petRosterCoverageText(all)).toBe('克制覆盖：全部五行；缺口：无')
  })
})
