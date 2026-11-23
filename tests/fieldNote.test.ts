import { describe, it, expect } from 'vitest'
import { fieldNoteOf, noteStage, NOTE_STAGES } from '../shared/world/fieldNote'

describe('fieldNote — 随击杀数变化的怪物观察笔记', () => {
  it('四段笔记随击杀数推进', () => {
    expect(NOTE_STAGES.map((s) => s.min)).toEqual([0, 1, 5, 20])
    expect(noteStage(0)).toBe(0)
    expect(noteStage(1)).toBe(1)
    expect(noteStage(4)).toBe(1)
    expect(noteStage(5)).toBe(2)
    expect(noteStage(19)).toBe(2)
    expect(noteStage(20)).toBe(3)
  })

  it('四种怪的笔记随阶段变化且非空', () => {
    for (const t of ['zhuyeqing', 'xiaomihou', 'hongdiao', 'xiaohongzhu']) {
      const texts = [0, 1, 5, 20].map((k) => fieldNoteOf(t, k))
      expect(texts.every((s) => s.length > 0)).toBe(true)
      expect(new Set(texts).size).toBe(4)
    }
  })

  it('坏输入：未知怪种 / 原型键 / NaN 击杀安全处理', () => {
    expect(fieldNoteOf('nope', 3)).toBe('')
    expect(fieldNoteOf('toString', 3)).toBe('')
    expect(noteStage(NaN)).toBe(0)
    expect(noteStage(-5)).toBe(0)
    expect(noteStage(1.9)).toBe(0)
    expect(fieldNoteOf('zhuyeqing', NaN).length).toBeGreaterThan(0)
  })
})
