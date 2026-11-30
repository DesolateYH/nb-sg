#!/usr/bin/env python3
# 生成 r8 lane 1000 轮定义：Name|Cn|Fn|FU|Pred|Th|T1|T2|T3|L1|L2|L3
# 全部为 demo 自创的 NPC 读数维度（形容词 + 维度后缀），不进协议存档。
WORDS = """
聪慧 睿智 机敏 伶俐 敏锐 果敢 坚毅 沉稳 沉着 冷静 从容 镇定 果断 决绝
刚强 倔强 执着 勤勉 勤快 刻苦 认真 严谨 细致 细心 耐心 踏实 稳重 老实
忠厚 诚恳 热忱 热情 开朗 乐观 豁达 大度 宽容 和善 温和 亲切 谦逊 虚心
谨慎 小心 警觉 机警 精明 老练 圆滑 世故 正直 耿直 刚直 仗义 侠义 仁厚
慈悲 善良 纯真 朴实 幽默 诙谐 风趣 滑稽 自信 自强 自立 勇猛 英勇 无畏
大胆 豪爽 豪迈 粗犷 豪放 直率 坦率 真诚 细腻 温柔 体贴 周到 勤俭 朴素
节俭 节约 廉洁 清白 守信 守时 负责 担当 无私 慷慨 大方 细心 专心 恒心
毅力 恒心 机智 灵巧 灵活 变通 圆融 通透 明理 懂事 识礼 知趣 稳妥 可靠
""".split()
# 去重保序
seen = set()
words = []
for w in WORDS:
    if w not in seen:
        seen.add(w); words.append(w)
assert len(words) >= 100, len(words)
words = words[:100]

SUFFIXES = [
    '度', '感', '性', '心', '气', '神', '韵', '骨', '胆', '锋',
    '志', '情', '意', '念', '思', '见', '识', '品', '格', '怀',
    '风', '姿', '态', '魂', '魄', '锐', '韧', '朗', '肃', '穆',
]

lines = []
for i in range(3000):
    word = words[i % 100]
    suffix = SUFFIXES[i // 100]
    cn = word + suffix
    n = i + 1
    tag = 'R8d%04d' % n
    fn = 'r8d%04d' % n
    fu = 'R8D%04d' % n
    pred = 'is' + fu
    th = (i % 5) + 1
    t1 = '他向来%s' % word
    t2 = '说到%s他最有话说' % word
    t3 = '对%s他一向看得淡' % word
    l1 = (i * 7 + 3) % 10
    l2 = (i * 3 + 5) % 10
    l3 = (i * 11 + 1) % 10
    lines.append('|'.join([tag, cn, fn, fu, pred, str(th), t1, t2, t3, str(l1), str(l2), str(l3)]))

with open('.self-iteration/r8-defs.tsv', 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines) + '\n')
print('wrote %d defs' % len(lines))
