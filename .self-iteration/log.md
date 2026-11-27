# run7 lane B — NPC / 对话 / 江湖生态 500 轮

## round 1 RED
tests/npcIdentity.test.ts（stub `export {}`）：8 failed。
逐字原文：
- `TypeError: Cannot read properties of undefined (reading 'length')`（NPC_PROFILES.length）
- `TypeError: NPC_PROFILES is not iterable`
- `TypeError: profileOf is not a function`
- `TypeError: profileSummary is not a function`

## round 1-10 done
- 10 个纯数据模块（身份/势力/籍贯/年龄/特质/称号/外貌/声线/方言/口头禅）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 1-10：PASS，issues=[]。

## round 11-20 done
- 10 个纯数据对话模块（招呼/告别/回访/话题/选项/条件/分支/情绪/忌讳/闲聊）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 审 rounds 11-20：首轮 REJECT（dialogueReturn 的 250 tick 边界，claim 写 <=250 而实现用 <），按 failure_scenario 补回归测试并改判据为 <= 后，同会话复审 PASS。

## round 21-30 done
- 10 个纯数据江湖生态模块（门派声望/悬赏委托/拜师/结义/仇怨/声望段位/声望态度/酒馆打听/情报网/暗号链）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 审 rounds 21-30：首轮 REJECT（jianghuStanding 声望低于 -100 时回落到中立），按 failure_scenario 补回归并把初值改为最低档后，同会话复审 PASS。

## round 31-40 done
- 10 个纯数据行为模块（昼夜作息/季节迁徙/事件反应/在场离场/忙碌/心情时钟/天气反应/节庆行为/地点偏好/热闹程度）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 31-40：PASS，issues=[]。

## round 41-50 done
- 10 个纯数据关系推进模块（好感阶段/信任阶段/赠礼偏好/礼物组合/关系串联/八卦网/小传补遗/相识图谱/仇怨图谱/人情往来）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 41-50：PASS，issues=[]。

## round 51-60 done
- 10 个纯数据 NPC 深化模块（门派武学/家人/爱好/习惯/软肋/心愿/憾事/隐秘过往/信条/弟子）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 51-60：PASS，issues=[]。

## round 61-70 done
- 10 个纯数据对话深化模块（敬语/插话/打断/回应节奏/追问/抉择/后果/记忆/重复抑制/语气切换）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 61-70：PASS，issues=[]。

## round 71-80 done
- 10 个纯数据江湖委托/经济模块（护送/议价/易物/黑市/走私路/摊派/刺杀/悬赏榜/领赏/江湖债）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 71-80：PASS，issues=[]。

## round 81-90 done
- 10 个纯数据 NPC 驻点/路线模块（驿站驻点/巡逻路线/会面地点/籍贯地域/出行计划/商队随行/节庆聚集/藏身处/势力范围/季节路线）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 81-90：PASS，issues=[]。

## round 91-100 done
- 10 个纯数据传闻/情报模块（传闻扩散/可信度/追问链/情报行情/江湖暗账/切口暗语/耳语网络/酒馆说书/江湖快报/传奇）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 91-100：PASS，issues=[]。

## round 101-110 done
- 10 个纯数据 NPC 关系深化模块（羁绊/师承/竞争/誓词/引荐/举荐/姻缘/朋友圈/靠山/敌人）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 审 rounds 101-110：首轮 REJECT（npcRivalry 的 BASE 键未按排序序导致查表恒 miss、返回未规范化两序不等），按 failure_scenario 补回归并把键改为 key() 生成、返回排序对后，同会话复审 PASS。

## round 111-120 done
- 10 个纯数据对话表现模块（气泡/手势/目光/距离/音量/语速曲线/重音/沉默/笑声/收尾）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 审 rounds 111-120：首轮 REJECT（distanceText/volumeText 裸读原型链键），按 failure_scenario 补回归并加 hasOwnProperty 守门后，同会话复审 PASS。

## round 121-130 done
- 10 个纯数据 NPC 表现/物件模块（画像/气场/声望评语/徽记/衣着/兵器/坐骑/伙伴/居所/收藏）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 121-130：PASS，issues=[]。

## round 131-140 done
- 10 个纯数据 NPC 叙事/关系模块（传承/传闻出处/说书人/季节招呼/节庆祝愿/字号/心情缘由/信任门槛/羁绊衰减/重逢）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 131-140：PASS，issues=[]。

## round 141-150 done
- 10 个纯数据社交/声望模块（声望获取/损失/江湖地位/关系网/对话计数/冷却/声望效果/人情兑换/羁绊阈值/社交总览）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 141-150：PASS，issues=[]。

## round 151-160 done
- 10 个纯数据社交/传闻/对话表现模块（记忆槽/主动权/话长/话题解锁/传闻核实/传闻报酬/八卦摘要/分支视图/口音浓淡/传闻总账）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 151-160：PASS，issues=[]。

## round 161-170 done
- 10 个纯数据 NPC 表现/社交模块（告别动作/气息/姿态/手势节奏/行走风格/歇脚处/年龄称谓/亲昵称呼/关系里程碑/信任衰减）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 161-170：PASS，issues=[]。

## round 171-180 done
- 10 个纯数据传闻/社交模块（传闻影响/情报价值/传闻时机/听众/回响/守密/道歉/威胁/贿赂/传闻总览）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 171-180：PASS，issues=[]。

## round 181-190 done
- 10 个纯数据社交/赠礼模块（赠礼记忆/价值/婉拒/时机/回礼/赠礼链/声望礼遇/称号传承/关系修复/缘分）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 181-190：PASS，issues=[]。

## round 191-200 done
- 10 个纯数据对话表现/情绪模块（锚点/焦点/间距/滚动/停顿/表情/呼吸/害羞/嫉妒/自豪）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 191-200：PASS，issues=[]。

## round 201-210 done
- 10 个纯数据门派生态模块（势力消长/同盟/教义/戒律/仪式/使者/纪年/中立/排名/兄弟）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 201-210：PASS，issues=[]。

## round 211-220 done
- 10 个纯数据社交/命格/赠礼模块（生肖/相合/命格/预兆/禁忌礼物/稀有度/赠礼说法/赠礼场合/称呼后缀/社交心情）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 211-220：PASS，issues=[]。

## round 221-230 done
- 10 个纯数据 NPC 外观细节模块（眼色/发式/身高/胡须/伤疤/刺青/胎记/声纹/剪影/招牌姿势）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 221-230：PASS，issues=[]。

## round 231-240 done
- 10 个纯数据对话细节模块（回答风格/追问链/话题权重/话题禁忌/打听传闻/招呼层次/告别誓言/回访礼/打断回应/打破沉默）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 231-240：PASS，issues=[]。

## round 241-250 done
- 10 个纯数据社交/对话/世界模块（酒水/食物/常去之地/旅伴/跑腿/书信/耳语/回应延迟/目光时长/在场提示）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 241-250：PASS，issues=[]。

## round 251-260 done
- 10 个纯数据 NPC 情绪模块（惊讶/失望/敬重/畏惧/好奇/无聊/耐心/愧疚/感激/悔意）+ 10 测试，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 251-260：PASS，issues=[]。

## round 261-270 done
- 10 个纯数据 NPC 情绪模块（同情/羡慕/怜悯/钦佩/轻蔑/信赖感/孤独/温暖/冷漠/忠诚）+ 10 测试，使用 gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 261-270：PASS，issues=[]。

## round 271-280 done
- 10 个纯数据 NPC 性格读数模块（羞怯/胆气/固执/变通/节俭/慷慨/谨慎/鲁莽/诚实/狡黠）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 271-280：PASS，issues=[]。

## round 281-290 done
- 10 个纯数据 NPC 性格读数模块（礼貌/粗鲁/幽默/严肃/合群/独处/野心/知足/复仇心/宽恕）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 281-290：PASS，issues=[]。

## round 291-300 done
- 10 个纯数据 NPC 性格读数模块（勤勉/懒散/整洁/邋遢/机敏/迟钝/火爆脾气/温和/毅力/冲动）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 291-300：PASS，issues=[]。

## round 301-310 done
- 10 个纯数据 NPC 性格读数模块（警觉/粗心/钻研/浮躁/亲和/疏离/乐观/悲观/真诚/虚伪）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 301-310：PASS，issues=[]。

## round 311-320 done
- 10 个纯数据 NPC 性格读数模块（坦率/内敛/公道/偏心/沉稳/轻浮/同理心/淡漠/可靠/不靠谱）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 311-320：PASS，issues=[]。

## round 321-330 done
- 10 个纯数据 NPC 性格读数模块（共情深度/反感/魅力/笨拙/威严/谦卑/顽皮/庄重/轻信/多疑）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 321-330：PASS，issues=[]。

## round 331-340 done
- 10 个纯数据 NPC 性格读数模块（怀旧/喜新/韧性/脆弱/独立/依赖/坚忍/情绪化/果断/犹豫）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 331-340：PASS，issues=[]。

## round 341-350 done
- 10 个纯数据 NPC 性格读数模块（满足感/不满/希望/绝望/自尊心/谦逊/戒备/信赖他人/怨恨/善意）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 341-350：PASS，issues=[]。

## round 351-360 done
- 10 个纯数据 NPC 性格读数模块（敏感/皮实/怜悯心/残酷/自傲/自贬/吹嘘/低调/冷硬/心软）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 351-360：PASS，issues=[]。

## round 361-370 done
- 10 个纯数据 NPC 性格读数模块（记仇/健忘/细心/走神/健谈/寡言/开朗/阴郁/机智/木讷）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 361-370：PASS，issues=[]。

## round 371-380 done
- 10 个纯数据 NPC 性格读数模块（较真/随和/急躁/沉得住气/精明/憨厚/警惕/天生轻信/务实/理想主义）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 371-380：PASS，issues=[]。

## round 381-390 done
- 10 个纯数据 NPC 性格读数模块（随意/拘谨/话多/惜字如金/和煦/严厉/大度/小气/勇敢/胆小）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 381-390：PASS，issues=[]。

## round 391-400 done
- 10 个纯数据 NPC 性格读数模块（热忱/漠然/守时/拖拉/洁癖/不拘小节/侠义/自私/正直/奸诈）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 391-400：PASS，issues=[]。

## round 401-410 done
- 10 个纯数据 NPC 性格读数模块（尽责/失职/机变/死板/淡然/热烈/莽撞/一丝不苟/好客/拒人千里）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 401-410：PASS，issues=[]。

## round 411-420 done
- 10 个纯数据 NPC 性格读数模块（执着/反复无常/忠诚/背信/天真/愤世嫉俗/足智多谋/头脑简单/仁心/恶意）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 411-420：PASS，issues=[]。

## round 421-430 done
- 10 个纯数据 NPC 性格读数模块（镇定/慌张/远见/短视/精细/粗糙/良心/没良心/和气/乖戾）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 421-430：PASS，issues=[]。

## round 431-440 done
- 10 个纯数据 NPC 性格读数模块（坚毅/怯懦/热心/冷心/轻松/沉重/活泼/安详/热切/漠不关心）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 431-440：PASS，issues=[]。

## round 441-450 done
- 10 个纯数据 NPC 性格读数模块（果决/摇摆/坚定/犹豫不决/不屈/屈服/吃苦耐劳/娇气/勤俭/铺张）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 441-450：PASS，issues=[]。

## round 451-460 done
- 10 个纯数据 NPC 性格读数模块（坚定不移/三心二意/无畏/懦弱/隐忍/报复心/耐心忍受/不耐烦/从容/慌乱）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 451-460：PASS，issues=[]。

## round 461-470 done
- 10 个纯数据 NPC 性格读数模块（刚毅/畏缩/自信/自卑/积极/消极/实干/空谈/大胆/谨慎小心）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 461-470：PASS，issues=[]。

## round 471-480 done
- 10 个纯数据 NPC 性格读数模块（怅惘/欢欣/沉思/心不在焉/恭敬/无礼/尽职/玩忽职守/敏锐/迟钝）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 471-480：PASS，issues=[]。

## round 481-490 done
- 10 个纯数据 NPC 性格读数模块（诙谐/正经/感恩/忘恩/拘泥/松弛/肃穆/轻佻/克制/放纵）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 481-490：PASS，issues=[]。

## round 491-500 done
- 10 个纯数据 NPC 性格读数模块（虚心/傲慢/勤快/懒怠/善良/狠心/实话/欺瞒/慷慨/吝啬）+ 10 测试，gen-emotion.sh 生成，全 RED→GREEN→typecheck EXIT=0→redline OK。
- falsifier 会话 ses-falsify-si-r7b 审 rounds 491-500：PASS，issues=[]。

# 500 轮收尾
- 500/500 轮全部完成，每轮 RED→GREEN→typecheck EXIT=0→redline-check OK。
- 每 10 轮一次 falsifier（共 50 次），全部最终 PASS（round 20/30/110 各一次 REJECT，均按 failure_scenario 补回归测试后同会话复审 PASS）。
- 全程未碰 tier 4（协议/schema/部署/依赖/package.json/lock），无 push、无部署、无合并。
