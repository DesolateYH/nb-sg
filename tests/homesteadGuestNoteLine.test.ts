import { describe, expect, it } from 'vitest'
import { guestNoteLine } from '../shared/homestead/guestNoteLine'

describe('guestNoteLine 留言板单行文案', () => {
  it('有日龄时拼成「名字（日龄）：正文」', () => {
    expect(guestNoteLine({ visitorId: 'v1', name: '小满', text: '院子真好看', day: 98 }, 100)).toBe(
      '小满（2 日前）：院子真好看',
    )
    expect(guestNoteLine({ visitorId: 'v1', name: '小满', text: '再来', day: 100 }, 100)).toBe('小满（今日）：再来')
  })

  it('日龄为空（未来或非法日序号）时省掉括号', () => {
    expect(guestNoteLine({ visitorId: 'v1', name: '小满', text: '你好', day: 101 }, 100)).toBe('小满：你好')
  })

  it('名字为空或非字符串时用「访客」代替', () => {
    expect(guestNoteLine({ visitorId: 'v1', name: '', text: '嗨', day: 100 }, 100)).toBe('访客（今日）：嗨')
    expect(guestNoteLine({ visitorId: 'v1', name: 7 as unknown as string, text: '嗨', day: 100 }, 100)).toBe(
      '访客（今日）：嗨',
    )
  })

  it('正文非字符串时按空串处理，行尾仍保留冒号', () => {
    expect(guestNoteLine({ visitorId: 'v1', name: '小满', text: undefined as unknown as string, day: 100 }, 100)).toBe(
      '小满（今日）：',
    )
  })

  it('空、非对象或 null 的留言给空串', () => {
    expect(guestNoteLine(null, 100)).toBe('')
    expect(guestNoteLine(undefined, 100)).toBe('')
    expect(guestNoteLine('x' as unknown as never, 100)).toBe('')
  })
})
