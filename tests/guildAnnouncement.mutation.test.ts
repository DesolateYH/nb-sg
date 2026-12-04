import { describe, expect, it } from 'vitest'
import { announcementText } from '../shared/guildAnnouncement'

describe('guildAnnouncement 变异硬化', () => {
  it('只有一个字的公告照常显示，不被当成空公告换成占位文案', () => {
    expect(announcementText('x', true)).toBe('x')
  })
})
