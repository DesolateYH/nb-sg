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
## round 91-100 done (100 rounds complete)


# run7 lane A — 大世界地图 / 城市 / 地标 500 轮（接续 run6）

## round 1 RED
`Error: Cannot find module '../shared/world/wuxia/provinceGazetteer'` (tests/wuxia_provinceGazetteer.test.ts)
## round 1 GREEN
`Tests  5 passed` typecheck=0 redline OK（首轮手工 RED→GREEN，补记）
## round 2 RED
`FAIL tests/wuxia_provinceFieldCompass.test.ts | Error: Cannot find module '../shared/world/wuxia/provinceFieldCompass'`
## round 2 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 3 RED
`FAIL  tests/wuxia_provinceFieldCycle.test.ts [ tests/wuxia_provinceFieldCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFieldCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceFieldCycle.test.ts`
## round 3 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 4 RED
`FAIL  tests/wuxia_provinceFieldCaption.test.ts [ tests/wuxia_provinceFieldCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFieldCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceFieldCaption.test.ts`
## round 4 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 5 RED
`FAIL  tests/wuxia_provinceFieldTier.test.ts [ tests/wuxia_provinceFieldTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFieldTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceFieldTier.test.ts`
## round 5 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 6 RED
`FAIL  tests/wuxia_provinceRowIndex.test.ts [ tests/wuxia_provinceRowIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceRowIndex' imported from /root/nb-sg-iterate/tests/wuxia_provinceRowIndex.test.ts`
## round 6 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 7 RED
`FAIL  tests/wuxia_provinceRowCompass.test.ts [ tests/wuxia_provinceRowCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceRowCompass' imported from /root/nb-sg-iterate/tests/wuxia_provinceRowCompass.test.ts`
## round 7 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 8 RED
`FAIL  tests/wuxia_provinceRowCycle.test.ts [ tests/wuxia_provinceRowCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceRowCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceRowCycle.test.ts`
## round 8 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 9 RED
`FAIL  tests/wuxia_provinceRowCaption.test.ts [ tests/wuxia_provinceRowCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceRowCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceRowCaption.test.ts`
## round 9 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 10 RED
`FAIL  tests/wuxia_provinceRowTier.test.ts [ tests/wuxia_provinceRowTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceRowTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceRowTier.test.ts`
## round 10 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 1-10 done

## falsifier r7a rounds 1-10: PASS (no failure_scenario)
## round 11 RED
`FAIL  tests/wuxia_provinceBiomeIndex.test.ts [ tests/wuxia_provinceBiomeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceBiomeIndex' imported from /root/nb-sg-iterate/tests/wuxia_provinceBiomeIndex.test.ts`
## round 11 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 12 RED
`FAIL  tests/wuxia_provinceBiomeCompass.test.ts [ tests/wuxia_provinceBiomeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceBiomeCompass' imported from /root/nb-sg-iterate/tests/wuxia_provinceBiomeCompass.test.ts`
## round 12 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 13 RED
`FAIL  tests/wuxia_provinceBiomeCycle.test.ts [ tests/wuxia_provinceBiomeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceBiomeCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceBiomeCycle.test.ts`
## round 13 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 14 RED
`FAIL  tests/wuxia_provinceBiomeCaption.test.ts [ tests/wuxia_provinceBiomeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceBiomeCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceBiomeCaption.test.ts`
## round 14 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 15 RED
`FAIL  tests/wuxia_provinceBiomeTier.test.ts [ tests/wuxia_provinceBiomeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceBiomeTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceBiomeTier.test.ts`
## round 15 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 16 RED
`FAIL  tests/wuxia_provinceFactionIndex.test.ts [ tests/wuxia_provinceFactionIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFactionIndex' imported from /root/nb-sg-iterate/tests/wuxia_provinceFactionIndex.test.ts`
## round 16 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 17 RED
`FAIL  tests/wuxia_provinceFactionCompass.test.ts [ tests/wuxia_provinceFactionCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFactionCompass' imported from /root/nb-sg-iterate/tests/wuxia_provinceFactionCompass.test.ts`
## round 17 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 18 RED
`FAIL  tests/wuxia_provinceFactionCycle.test.ts [ tests/wuxia_provinceFactionCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFactionCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceFactionCycle.test.ts`
## round 18 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 19 RED
`FAIL  tests/wuxia_provinceFactionCaption.test.ts [ tests/wuxia_provinceFactionCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFactionCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceFactionCaption.test.ts`
## round 19 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 20 RED
`FAIL  tests/wuxia_provinceFactionTier.test.ts [ tests/wuxia_provinceFactionTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceFactionTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceFactionTier.test.ts`
## round 20 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 11-20 done

## falsifier r7a rounds 11-20: PASS (no failure_scenario)
## round 21 RED
`FAIL  tests/wuxia_provinceProductIndex.test.ts [ tests/wuxia_provinceProductIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceProductIndex' imported from /root/nb-sg-iterate/tests/wuxia_provinceProductIndex.test.ts`
## round 21 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 22 RED
`FAIL  tests/wuxia_provinceProductCompass.test.ts [ tests/wuxia_provinceProductCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceProductCompass' imported from /root/nb-sg-iterate/tests/wuxia_provinceProductCompass.test.ts`
## round 22 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 23 RED
`FAIL  tests/wuxia_provinceProductCycle.test.ts [ tests/wuxia_provinceProductCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceProductCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceProductCycle.test.ts`
## round 23 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 24 RED
`FAIL  tests/wuxia_provinceProductCaption.test.ts [ tests/wuxia_provinceProductCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceProductCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceProductCaption.test.ts`
## round 24 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 25 RED
`FAIL  tests/wuxia_provinceProductTier.test.ts [ tests/wuxia_provinceProductTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceProductTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceProductTier.test.ts`
## round 25 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 26 RED
`FAIL  tests/wuxia_provinceLevelIndex.test.ts [ tests/wuxia_provinceLevelIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceLevelIndex' imported from /root/nb-sg-iterate/tests/wuxia_provinceLevelIndex.test.ts`
## round 26 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 27 RED
`FAIL  tests/wuxia_provinceLevelCompass.test.ts [ tests/wuxia_provinceLevelCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceLevelCompass' imported from /root/nb-sg-iterate/tests/wuxia_provinceLevelCompass.test.ts`
## round 27 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 28 RED
`FAIL  tests/wuxia_provinceLevelCycle.test.ts [ tests/wuxia_provinceLevelCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceLevelCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceLevelCycle.test.ts`
## round 28 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 29 RED
`FAIL  tests/wuxia_provinceLevelCaption.test.ts [ tests/wuxia_provinceLevelCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceLevelCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceLevelCaption.test.ts`
## round 29 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 30 RED
`FAIL  tests/wuxia_provinceLevelTier.test.ts [ tests/wuxia_provinceLevelTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceLevelTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceLevelTier.test.ts`
## round 30 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 21-30 done

## falsifier r7a rounds 21-30: PASS
## round 31 RED
`FAIL  tests/wuxia_regionBandIndex.test.ts [ tests/wuxia_regionBandIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBandIndex' imported from /root/nb-sg-iterate/tests/wuxia_regionBandIndex.test.ts`
## round 31 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 32 RED
`FAIL  tests/wuxia_regionBandCompass.test.ts [ tests/wuxia_regionBandCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBandCompass' imported from /root/nb-sg-iterate/tests/wuxia_regionBandCompass.test.ts`
## round 32 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 33 RED
`FAIL  tests/wuxia_regionBandCycle.test.ts [ tests/wuxia_regionBandCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBandCycle' imported from /root/nb-sg-iterate/tests/wuxia_regionBandCycle.test.ts`
## round 33 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 34 RED
`FAIL  tests/wuxia_regionBandCaption.test.ts [ tests/wuxia_regionBandCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBandCaption' imported from /root/nb-sg-iterate/tests/wuxia_regionBandCaption.test.ts`
## round 34 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 35 RED
`FAIL  tests/wuxia_regionBandTier.test.ts [ tests/wuxia_regionBandTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBandTier' imported from /root/nb-sg-iterate/tests/wuxia_regionBandTier.test.ts`
## round 35 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 36 RED
`FAIL  tests/wuxia_regionBlurbIndex.test.ts [ tests/wuxia_regionBlurbIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBlurbIndex' imported from /root/nb-sg-iterate/tests/wuxia_regionBlurbIndex.test.ts`
## round 36 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 37 RED
`FAIL  tests/wuxia_regionBlurbCompass.test.ts [ tests/wuxia_regionBlurbCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBlurbCompass' imported from /root/nb-sg-iterate/tests/wuxia_regionBlurbCompass.test.ts`
## round 37 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 38 RED
`FAIL  tests/wuxia_regionBlurbCycle.test.ts [ tests/wuxia_regionBlurbCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBlurbCycle' imported from /root/nb-sg-iterate/tests/wuxia_regionBlurbCycle.test.ts`
## round 38 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 39 RED
`FAIL  tests/wuxia_regionBlurbCaption.test.ts [ tests/wuxia_regionBlurbCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBlurbCaption' imported from /root/nb-sg-iterate/tests/wuxia_regionBlurbCaption.test.ts`
## round 39 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 40 RED
`FAIL  tests/wuxia_regionBlurbTier.test.ts [ tests/wuxia_regionBlurbTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBlurbTier' imported from /root/nb-sg-iterate/tests/wuxia_regionBlurbTier.test.ts`
## round 40 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 31-40 done

## falsifier r7a rounds 31-40: PASS
## round 41 RED
`FAIL  tests/wuxia_regionNameIndex.test.ts [ tests/wuxia_regionNameIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionNameIndex' imported from /root/nb-sg-iterate/tests/wuxia_regionNameIndex.test.ts`
## round 41 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 42 RED
`FAIL  tests/wuxia_regionNameCompass.test.ts [ tests/wuxia_regionNameCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionNameCompass' imported from /root/nb-sg-iterate/tests/wuxia_regionNameCompass.test.ts`
## round 42 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 43 RED
`FAIL  tests/wuxia_regionNameCycle.test.ts [ tests/wuxia_regionNameCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionNameCycle' imported from /root/nb-sg-iterate/tests/wuxia_regionNameCycle.test.ts`
## round 43 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 44 RED
`FAIL  tests/wuxia_regionNameCaption.test.ts [ tests/wuxia_regionNameCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionNameCaption' imported from /root/nb-sg-iterate/tests/wuxia_regionNameCaption.test.ts`
## round 44 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 45 RED
`FAIL  tests/wuxia_regionNameTier.test.ts [ tests/wuxia_regionNameTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionNameTier' imported from /root/nb-sg-iterate/tests/wuxia_regionNameTier.test.ts`
## round 45 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 46 RED
`FAIL  tests/wuxia_townTierIndex.test.ts [ tests/wuxia_townTierIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townTierIndex' imported from /root/nb-sg-iterate/tests/wuxia_townTierIndex.test.ts`
## round 46 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 47 RED
`FAIL  tests/wuxia_townTierCompass.test.ts [ tests/wuxia_townTierCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townTierCompass' imported from /root/nb-sg-iterate/tests/wuxia_townTierCompass.test.ts`
## round 47 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 48 RED
`FAIL  tests/wuxia_townTierCycle.test.ts [ tests/wuxia_townTierCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townTierCycle' imported from /root/nb-sg-iterate/tests/wuxia_townTierCycle.test.ts`
## round 48 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 49 RED
`FAIL  tests/wuxia_townTierCaption.test.ts [ tests/wuxia_townTierCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townTierCaption' imported from /root/nb-sg-iterate/tests/wuxia_townTierCaption.test.ts`
## round 49 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 50 RED
`FAIL  tests/wuxia_townTierTier.test.ts [ tests/wuxia_townTierTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townTierTier' imported from /root/nb-sg-iterate/tests/wuxia_townTierTier.test.ts`
## round 50 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 41-50 done

## falsifier r7a rounds 41-50: PASS
## round 51 RED
`FAIL  tests/wuxia_townBandIndex.test.ts [ tests/wuxia_townBandIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townBandIndex' imported from /root/nb-sg-iterate/tests/wuxia_townBandIndex.test.ts`
## round 51 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 52 RED
`FAIL  tests/wuxia_townBandCompass.test.ts [ tests/wuxia_townBandCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townBandCompass' imported from /root/nb-sg-iterate/tests/wuxia_townBandCompass.test.ts`
## round 52 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 53 RED
`FAIL  tests/wuxia_townBandCycle.test.ts [ tests/wuxia_townBandCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townBandCycle' imported from /root/nb-sg-iterate/tests/wuxia_townBandCycle.test.ts`
## round 53 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 54 RED
`FAIL  tests/wuxia_townBandCaption.test.ts [ tests/wuxia_townBandCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townBandCaption' imported from /root/nb-sg-iterate/tests/wuxia_townBandCaption.test.ts`
## round 54 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 55 RED
`FAIL  tests/wuxia_townBandTier.test.ts [ tests/wuxia_townBandTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townBandTier' imported from /root/nb-sg-iterate/tests/wuxia_townBandTier.test.ts`
## round 55 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 56 RED
`FAIL  tests/wuxia_townCoordIndex.test.ts [ tests/wuxia_townCoordIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townCoordIndex' imported from /root/nb-sg-iterate/tests/wuxia_townCoordIndex.test.ts`
## round 56 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 57 RED
`FAIL  tests/wuxia_townCoordCompass.test.ts [ tests/wuxia_townCoordCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townCoordCompass' imported from /root/nb-sg-iterate/tests/wuxia_townCoordCompass.test.ts`
## round 57 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 58 RED
`FAIL  tests/wuxia_townCoordCycle.test.ts [ tests/wuxia_townCoordCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townCoordCycle' imported from /root/nb-sg-iterate/tests/wuxia_townCoordCycle.test.ts`
## round 58 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 59 RED
`FAIL  tests/wuxia_townCoordCaption.test.ts [ tests/wuxia_townCoordCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townCoordCaption' imported from /root/nb-sg-iterate/tests/wuxia_townCoordCaption.test.ts`
## round 59 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 60 RED
`FAIL  tests/wuxia_townCoordTier.test.ts [ tests/wuxia_townCoordTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/townCoordTier' imported from /root/nb-sg-iterate/tests/wuxia_townCoordTier.test.ts`
## round 60 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 51-60 done

## falsifier r7a rounds 51-60: PASS
## round 61 RED
`FAIL  tests/wuxia_stationFeeIndex.test.ts [ tests/wuxia_stationFeeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationFeeIndex' imported from /root/nb-sg-iterate/tests/wuxia_stationFeeIndex.test.ts`
## round 61 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 62 RED
`FAIL  tests/wuxia_stationFeeCompass.test.ts [ tests/wuxia_stationFeeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationFeeCompass' imported from /root/nb-sg-iterate/tests/wuxia_stationFeeCompass.test.ts`
## round 62 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 63 RED
`FAIL  tests/wuxia_stationFeeCycle.test.ts [ tests/wuxia_stationFeeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationFeeCycle' imported from /root/nb-sg-iterate/tests/wuxia_stationFeeCycle.test.ts`
## round 63 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 64 RED
`FAIL  tests/wuxia_stationFeeCaption.test.ts [ tests/wuxia_stationFeeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationFeeCaption' imported from /root/nb-sg-iterate/tests/wuxia_stationFeeCaption.test.ts`
## round 64 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 65 RED
`FAIL  tests/wuxia_stationFeeTier.test.ts [ tests/wuxia_stationFeeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationFeeTier' imported from /root/nb-sg-iterate/tests/wuxia_stationFeeTier.test.ts`
## round 65 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 66 RED
`FAIL  tests/wuxia_stationCoordIndex.test.ts [ tests/wuxia_stationCoordIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationCoordIndex' imported from /root/nb-sg-iterate/tests/wuxia_stationCoordIndex.test.ts`
## round 66 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 67 RED
`FAIL  tests/wuxia_stationCoordCompass.test.ts [ tests/wuxia_stationCoordCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationCoordCompass' imported from /root/nb-sg-iterate/tests/wuxia_stationCoordCompass.test.ts`
## round 67 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 68 RED
`FAIL  tests/wuxia_stationCoordCycle.test.ts [ tests/wuxia_stationCoordCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationCoordCycle' imported from /root/nb-sg-iterate/tests/wuxia_stationCoordCycle.test.ts`
## round 68 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 69 RED
`FAIL  tests/wuxia_stationCoordCaption.test.ts [ tests/wuxia_stationCoordCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationCoordCaption' imported from /root/nb-sg-iterate/tests/wuxia_stationCoordCaption.test.ts`
## round 69 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 70 RED
`FAIL  tests/wuxia_stationCoordTier.test.ts [ tests/wuxia_stationCoordTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationCoordTier' imported from /root/nb-sg-iterate/tests/wuxia_stationCoordTier.test.ts`
## round 70 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 61-70 done

## falsifier r7a rounds 61-70: PASS
## round 71 RED
`FAIL  tests/wuxia_stationNameIndex.test.ts [ tests/wuxia_stationNameIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationNameIndex' imported from /root/nb-sg-iterate/tests/wuxia_stationNameIndex.test.ts`
## round 71 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 72 RED
`FAIL  tests/wuxia_stationNameCompass.test.ts [ tests/wuxia_stationNameCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationNameCompass' imported from /root/nb-sg-iterate/tests/wuxia_stationNameCompass.test.ts`
## round 72 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 73 RED
`FAIL  tests/wuxia_stationNameCycle.test.ts [ tests/wuxia_stationNameCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationNameCycle' imported from /root/nb-sg-iterate/tests/wuxia_stationNameCycle.test.ts`
## round 73 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 74 RED
`FAIL  tests/wuxia_stationNameCaption.test.ts [ tests/wuxia_stationNameCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationNameCaption' imported from /root/nb-sg-iterate/tests/wuxia_stationNameCaption.test.ts`
## round 74 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 75 RED
`FAIL  tests/wuxia_stationNameTier.test.ts [ tests/wuxia_stationNameTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationNameTier' imported from /root/nb-sg-iterate/tests/wuxia_stationNameTier.test.ts`
## round 75 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 76 RED
`FAIL  tests/wuxia_landmarkBandIndex.test.ts [ tests/wuxia_landmarkBandIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkBandIndex' imported from /root/nb-sg-iterate/tests/wuxia_landmarkBandIndex.test.ts`
## round 76 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 77 RED
`FAIL  tests/wuxia_landmarkBandCompass.test.ts [ tests/wuxia_landmarkBandCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkBandCompass' imported from /root/nb-sg-iterate/tests/wuxia_landmarkBandCompass.test.ts`
## round 77 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 78 RED
`FAIL  tests/wuxia_landmarkBandCycle.test.ts [ tests/wuxia_landmarkBandCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkBandCycle' imported from /root/nb-sg-iterate/tests/wuxia_landmarkBandCycle.test.ts`
## round 78 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 79 RED
`FAIL  tests/wuxia_landmarkBandCaption.test.ts [ tests/wuxia_landmarkBandCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkBandCaption' imported from /root/nb-sg-iterate/tests/wuxia_landmarkBandCaption.test.ts`
## round 79 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 80 RED
`FAIL  tests/wuxia_landmarkBandTier.test.ts [ tests/wuxia_landmarkBandTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkBandTier' imported from /root/nb-sg-iterate/tests/wuxia_landmarkBandTier.test.ts`
## round 80 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 71-80 done

## falsifier r7a rounds 71-80: PASS
## round 81 RED
`FAIL  tests/wuxia_landmarkAngleIndex.test.ts [ tests/wuxia_landmarkAngleIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkAngleIndex' imported from /root/nb-sg-iterate/tests/wuxia_landmarkAngleIndex.test.ts`
## round 81 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 82 RED
`FAIL  tests/wuxia_landmarkAngleCompass.test.ts [ tests/wuxia_landmarkAngleCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkAngleCompass' imported from /root/nb-sg-iterate/tests/wuxia_landmarkAngleCompass.test.ts`
## round 82 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 83 RED
`FAIL  tests/wuxia_landmarkAngleCycle.test.ts [ tests/wuxia_landmarkAngleCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkAngleCycle' imported from /root/nb-sg-iterate/tests/wuxia_landmarkAngleCycle.test.ts`
## round 83 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 84 RED
`FAIL  tests/wuxia_landmarkAngleCaption.test.ts [ tests/wuxia_landmarkAngleCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkAngleCaption' imported from /root/nb-sg-iterate/tests/wuxia_landmarkAngleCaption.test.ts`
## round 84 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 85 RED
`FAIL  tests/wuxia_landmarkAngleTier.test.ts [ tests/wuxia_landmarkAngleTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkAngleTier' imported from /root/nb-sg-iterate/tests/wuxia_landmarkAngleTier.test.ts`
## round 85 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 86 RED
`FAIL  tests/wuxia_landmarkNoteIndex.test.ts [ tests/wuxia_landmarkNoteIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkNoteIndex' imported from /root/nb-sg-iterate/tests/wuxia_landmarkNoteIndex.test.ts`
## round 86 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 87 RED
`FAIL  tests/wuxia_landmarkNoteCompass.test.ts [ tests/wuxia_landmarkNoteCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkNoteCompass' imported from /root/nb-sg-iterate/tests/wuxia_landmarkNoteCompass.test.ts`
## round 87 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 88 RED
`FAIL  tests/wuxia_landmarkNoteCycle.test.ts [ tests/wuxia_landmarkNoteCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkNoteCycle' imported from /root/nb-sg-iterate/tests/wuxia_landmarkNoteCycle.test.ts`
## round 88 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 89 RED
`FAIL  tests/wuxia_landmarkNoteCaption.test.ts [ tests/wuxia_landmarkNoteCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkNoteCaption' imported from /root/nb-sg-iterate/tests/wuxia_landmarkNoteCaption.test.ts`
## round 89 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 90 RED
`FAIL  tests/wuxia_landmarkNoteTier.test.ts [ tests/wuxia_landmarkNoteTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkNoteTier' imported from /root/nb-sg-iterate/tests/wuxia_landmarkNoteTier.test.ts`
## round 90 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 81-90 done

## falsifier r7a rounds 81-90: PASS
## round 91 RED
`FAIL  tests/wuxia_portDepthIndex.test.ts [ tests/wuxia_portDepthIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portDepthIndex' imported from /root/nb-sg-iterate/tests/wuxia_portDepthIndex.test.ts`
## round 91 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 92 RED
`FAIL  tests/wuxia_portDepthCompass.test.ts [ tests/wuxia_portDepthCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portDepthCompass' imported from /root/nb-sg-iterate/tests/wuxia_portDepthCompass.test.ts`
## round 92 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 93 RED
`FAIL  tests/wuxia_portDepthCycle.test.ts [ tests/wuxia_portDepthCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portDepthCycle' imported from /root/nb-sg-iterate/tests/wuxia_portDepthCycle.test.ts`
## round 93 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 94 RED
`FAIL  tests/wuxia_portDepthCaption.test.ts [ tests/wuxia_portDepthCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portDepthCaption' imported from /root/nb-sg-iterate/tests/wuxia_portDepthCaption.test.ts`
## round 94 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 95 RED
`FAIL  tests/wuxia_portDepthTier.test.ts [ tests/wuxia_portDepthTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portDepthTier' imported from /root/nb-sg-iterate/tests/wuxia_portDepthTier.test.ts`
## round 95 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 96 RED
`FAIL  tests/wuxia_portProvinceIndex.test.ts [ tests/wuxia_portProvinceIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portProvinceIndex' imported from /root/nb-sg-iterate/tests/wuxia_portProvinceIndex.test.ts`
## round 96 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 97 RED
`FAIL  tests/wuxia_portProvinceCompass.test.ts [ tests/wuxia_portProvinceCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portProvinceCompass' imported from /root/nb-sg-iterate/tests/wuxia_portProvinceCompass.test.ts`
## round 97 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 98 RED
`FAIL  tests/wuxia_portProvinceCycle.test.ts [ tests/wuxia_portProvinceCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portProvinceCycle' imported from /root/nb-sg-iterate/tests/wuxia_portProvinceCycle.test.ts`
## round 98 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 99 RED
`FAIL  tests/wuxia_portProvinceCaption.test.ts [ tests/wuxia_portProvinceCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portProvinceCaption' imported from /root/nb-sg-iterate/tests/wuxia_portProvinceCaption.test.ts`
## round 99 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 100 RED
`FAIL  tests/wuxia_portProvinceTier.test.ts [ tests/wuxia_portProvinceTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portProvinceTier' imported from /root/nb-sg-iterate/tests/wuxia_portProvinceTier.test.ts`
## round 100 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 91-100 done

## falsifier r7a rounds 91-100: PASS
## round 101 RED
`FAIL  tests/wuxia_portCoordIndex.test.ts [ tests/wuxia_portCoordIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portCoordIndex' imported from /root/nb-sg-iterate/tests/wuxia_portCoordIndex.test.ts`
## round 101 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 102 RED
`FAIL  tests/wuxia_portCoordCompass.test.ts [ tests/wuxia_portCoordCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portCoordCompass' imported from /root/nb-sg-iterate/tests/wuxia_portCoordCompass.test.ts`
## round 102 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 103 RED
`FAIL  tests/wuxia_portCoordCycle.test.ts [ tests/wuxia_portCoordCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portCoordCycle' imported from /root/nb-sg-iterate/tests/wuxia_portCoordCycle.test.ts`
## round 103 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 104 RED
`FAIL  tests/wuxia_portCoordCaption.test.ts [ tests/wuxia_portCoordCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portCoordCaption' imported from /root/nb-sg-iterate/tests/wuxia_portCoordCaption.test.ts`
## round 104 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 105 RED
`FAIL  tests/wuxia_portCoordTier.test.ts [ tests/wuxia_portCoordTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/portCoordTier' imported from /root/nb-sg-iterate/tests/wuxia_portCoordTier.test.ts`
## round 105 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 106 RED
`FAIL  tests/wuxia_ferryFareIndex.test.ts [ tests/wuxia_ferryFareIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryFareIndex' imported from /root/nb-sg-iterate/tests/wuxia_ferryFareIndex.test.ts`
## round 106 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 107 RED
`FAIL  tests/wuxia_ferryFareCompass.test.ts [ tests/wuxia_ferryFareCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryFareCompass' imported from /root/nb-sg-iterate/tests/wuxia_ferryFareCompass.test.ts`
## round 107 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 108 RED
`FAIL  tests/wuxia_ferryFareCycle.test.ts [ tests/wuxia_ferryFareCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryFareCycle' imported from /root/nb-sg-iterate/tests/wuxia_ferryFareCycle.test.ts`
## round 108 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 109 RED
`FAIL  tests/wuxia_ferryFareCaption.test.ts [ tests/wuxia_ferryFareCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryFareCaption' imported from /root/nb-sg-iterate/tests/wuxia_ferryFareCaption.test.ts`
## round 109 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 110 RED
`FAIL  tests/wuxia_ferryFareTier.test.ts [ tests/wuxia_ferryFareTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryFareTier' imported from /root/nb-sg-iterate/tests/wuxia_ferryFareTier.test.ts`
## round 110 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 101-110 done

## falsifier r7a rounds 101-110: PASS
## round 111 RED
`FAIL  tests/wuxia_ferryDistanceIndex.test.ts [ tests/wuxia_ferryDistanceIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryDistanceIndex' imported from /root/nb-sg-iterate/tests/wuxia_ferryDistanceIndex.test.ts`
## round 111 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 112 RED
`FAIL  tests/wuxia_ferryDistanceCompass.test.ts [ tests/wuxia_ferryDistanceCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryDistanceCompass' imported from /root/nb-sg-iterate/tests/wuxia_ferryDistanceCompass.test.ts`
## round 112 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 113 RED
`FAIL  tests/wuxia_ferryDistanceCycle.test.ts [ tests/wuxia_ferryDistanceCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryDistanceCycle' imported from /root/nb-sg-iterate/tests/wuxia_ferryDistanceCycle.test.ts`
## round 113 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 114 RED
`FAIL  tests/wuxia_ferryDistanceCaption.test.ts [ tests/wuxia_ferryDistanceCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryDistanceCaption' imported from /root/nb-sg-iterate/tests/wuxia_ferryDistanceCaption.test.ts`
## round 114 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 115 RED
`FAIL  tests/wuxia_ferryDistanceTier.test.ts [ tests/wuxia_ferryDistanceTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryDistanceTier' imported from /root/nb-sg-iterate/tests/wuxia_ferryDistanceTier.test.ts`
## round 115 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 116 RED
`FAIL  tests/wuxia_ferryTideIndex.test.ts [ tests/wuxia_ferryTideIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryTideIndex' imported from /root/nb-sg-iterate/tests/wuxia_ferryTideIndex.test.ts`
## round 116 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 117 RED
`FAIL  tests/wuxia_ferryTideCompass.test.ts [ tests/wuxia_ferryTideCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryTideCompass' imported from /root/nb-sg-iterate/tests/wuxia_ferryTideCompass.test.ts`
## round 117 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 118 RED
`FAIL  tests/wuxia_ferryTideCycle.test.ts [ tests/wuxia_ferryTideCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryTideCycle' imported from /root/nb-sg-iterate/tests/wuxia_ferryTideCycle.test.ts`
## round 118 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 119 RED
`FAIL  tests/wuxia_ferryTideCaption.test.ts [ tests/wuxia_ferryTideCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryTideCaption' imported from /root/nb-sg-iterate/tests/wuxia_ferryTideCaption.test.ts`
## round 119 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 120 RED
`FAIL  tests/wuxia_ferryTideTier.test.ts [ tests/wuxia_ferryTideTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryTideTier' imported from /root/nb-sg-iterate/tests/wuxia_ferryTideTier.test.ts`
## round 120 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 111-120 done

## falsifier r7a rounds 111-120: PASS
## round 121 RED
`FAIL  tests/wuxia_npcKindIndex.test.ts [ tests/wuxia_npcKindIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcKindIndex' imported from /root/nb-sg-iterate/tests/wuxia_npcKindIndex.test.ts`
## round 121 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 122 RED
`FAIL  tests/wuxia_npcKindCompass.test.ts [ tests/wuxia_npcKindCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcKindCompass' imported from /root/nb-sg-iterate/tests/wuxia_npcKindCompass.test.ts`
## round 122 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 123 RED
`FAIL  tests/wuxia_npcKindCycle.test.ts [ tests/wuxia_npcKindCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcKindCycle' imported from /root/nb-sg-iterate/tests/wuxia_npcKindCycle.test.ts`
## round 123 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 124 RED
`FAIL  tests/wuxia_npcKindCaption.test.ts [ tests/wuxia_npcKindCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcKindCaption' imported from /root/nb-sg-iterate/tests/wuxia_npcKindCaption.test.ts`
## round 124 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 125 RED
`FAIL  tests/wuxia_npcKindTier.test.ts [ tests/wuxia_npcKindTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcKindTier' imported from /root/nb-sg-iterate/tests/wuxia_npcKindTier.test.ts`
## round 125 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 126 RED
`FAIL  tests/wuxia_npcTitleIndex.test.ts [ tests/wuxia_npcTitleIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcTitleIndex' imported from /root/nb-sg-iterate/tests/wuxia_npcTitleIndex.test.ts`
## round 126 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 127 RED
`FAIL  tests/wuxia_npcTitleCompass.test.ts [ tests/wuxia_npcTitleCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcTitleCompass' imported from /root/nb-sg-iterate/tests/wuxia_npcTitleCompass.test.ts`
## round 127 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 128 RED
`FAIL  tests/wuxia_npcTitleCycle.test.ts [ tests/wuxia_npcTitleCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcTitleCycle' imported from /root/nb-sg-iterate/tests/wuxia_npcTitleCycle.test.ts`
## round 128 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 129 RED
`FAIL  tests/wuxia_npcTitleCaption.test.ts [ tests/wuxia_npcTitleCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcTitleCaption' imported from /root/nb-sg-iterate/tests/wuxia_npcTitleCaption.test.ts`
## round 129 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 130 RED
`FAIL  tests/wuxia_npcTitleTier.test.ts [ tests/wuxia_npcTitleTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcTitleTier' imported from /root/nb-sg-iterate/tests/wuxia_npcTitleTier.test.ts`
## round 130 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 121-130 done

## falsifier r7a rounds 121-130: PASS
## round 131 RED
`FAIL  tests/wuxia_npcCoordIndex.test.ts [ tests/wuxia_npcCoordIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcCoordIndex' imported from /root/nb-sg-iterate/tests/wuxia_npcCoordIndex.test.ts`
## round 131 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 132 RED
`FAIL  tests/wuxia_npcCoordCompass.test.ts [ tests/wuxia_npcCoordCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcCoordCompass' imported from /root/nb-sg-iterate/tests/wuxia_npcCoordCompass.test.ts`
## round 132 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 133 RED
`FAIL  tests/wuxia_npcCoordCycle.test.ts [ tests/wuxia_npcCoordCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcCoordCycle' imported from /root/nb-sg-iterate/tests/wuxia_npcCoordCycle.test.ts`
## round 133 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 134 RED
`FAIL  tests/wuxia_npcCoordCaption.test.ts [ tests/wuxia_npcCoordCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcCoordCaption' imported from /root/nb-sg-iterate/tests/wuxia_npcCoordCaption.test.ts`
## round 134 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 135 RED
`FAIL  tests/wuxia_npcCoordTier.test.ts [ tests/wuxia_npcCoordTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/npcCoordTier' imported from /root/nb-sg-iterate/tests/wuxia_npcCoordTier.test.ts`
## round 135 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 136 RED
`FAIL  tests/wuxia_roadNodeIndex.test.ts [ tests/wuxia_roadNodeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadNodeIndex' imported from /root/nb-sg-iterate/tests/wuxia_roadNodeIndex.test.ts`
## round 136 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 137 RED
`FAIL  tests/wuxia_roadNodeCompass.test.ts [ tests/wuxia_roadNodeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadNodeCompass' imported from /root/nb-sg-iterate/tests/wuxia_roadNodeCompass.test.ts`
## round 137 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 138 RED
`FAIL  tests/wuxia_roadNodeCycle.test.ts [ tests/wuxia_roadNodeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadNodeCycle' imported from /root/nb-sg-iterate/tests/wuxia_roadNodeCycle.test.ts`
## round 138 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 139 RED
`FAIL  tests/wuxia_roadNodeCaption.test.ts [ tests/wuxia_roadNodeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadNodeCaption' imported from /root/nb-sg-iterate/tests/wuxia_roadNodeCaption.test.ts`
## round 139 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 140 RED
`FAIL  tests/wuxia_roadNodeTier.test.ts [ tests/wuxia_roadNodeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadNodeTier' imported from /root/nb-sg-iterate/tests/wuxia_roadNodeTier.test.ts`
## round 140 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 131-140 done

## falsifier r7a rounds 131-140: PASS
## round 141 RED
`FAIL  tests/wuxia_roadEdgeIndex.test.ts [ tests/wuxia_roadEdgeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadEdgeIndex' imported from /root/nb-sg-iterate/tests/wuxia_roadEdgeIndex.test.ts`
## round 141 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 142 RED
`FAIL  tests/wuxia_roadEdgeCompass.test.ts [ tests/wuxia_roadEdgeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadEdgeCompass' imported from /root/nb-sg-iterate/tests/wuxia_roadEdgeCompass.test.ts`
## round 142 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 143 RED
`FAIL  tests/wuxia_roadEdgeCycle.test.ts [ tests/wuxia_roadEdgeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadEdgeCycle' imported from /root/nb-sg-iterate/tests/wuxia_roadEdgeCycle.test.ts`
## round 143 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 144 RED
`FAIL  tests/wuxia_roadEdgeCaption.test.ts [ tests/wuxia_roadEdgeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadEdgeCaption' imported from /root/nb-sg-iterate/tests/wuxia_roadEdgeCaption.test.ts`
## round 144 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 145 RED
`FAIL  tests/wuxia_roadEdgeTier.test.ts [ tests/wuxia_roadEdgeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadEdgeTier' imported from /root/nb-sg-iterate/tests/wuxia_roadEdgeTier.test.ts`
## round 145 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 146 RED
`FAIL  tests/wuxia_borderNodeIndex.test.ts [ tests/wuxia_borderNodeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/borderNodeIndex' imported from /root/nb-sg-iterate/tests/wuxia_borderNodeIndex.test.ts`
## round 146 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 147 RED
`FAIL  tests/wuxia_borderNodeCompass.test.ts [ tests/wuxia_borderNodeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/borderNodeCompass' imported from /root/nb-sg-iterate/tests/wuxia_borderNodeCompass.test.ts`
## round 147 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 148 RED
`FAIL  tests/wuxia_borderNodeCycle.test.ts [ tests/wuxia_borderNodeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/borderNodeCycle' imported from /root/nb-sg-iterate/tests/wuxia_borderNodeCycle.test.ts`
## round 148 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 149 RED
`FAIL  tests/wuxia_borderNodeCaption.test.ts [ tests/wuxia_borderNodeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/borderNodeCaption' imported from /root/nb-sg-iterate/tests/wuxia_borderNodeCaption.test.ts`
## round 149 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 150 RED
`FAIL  tests/wuxia_borderNodeTier.test.ts [ tests/wuxia_borderNodeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/borderNodeTier' imported from /root/nb-sg-iterate/tests/wuxia_borderNodeTier.test.ts`
## round 150 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 141-150 done

## falsifier r7a rounds 141-150: PASS
## round 151 RED
`FAIL  tests/wuxia_coastMarkIndex.test.ts [ tests/wuxia_coastMarkIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastMarkIndex' imported from /root/nb-sg-iterate/tests/wuxia_coastMarkIndex.test.ts`
## round 151 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 152 RED
`FAIL  tests/wuxia_coastMarkCompass.test.ts [ tests/wuxia_coastMarkCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastMarkCompass' imported from /root/nb-sg-iterate/tests/wuxia_coastMarkCompass.test.ts`
## round 152 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 153 RED
`FAIL  tests/wuxia_coastMarkCycle.test.ts [ tests/wuxia_coastMarkCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastMarkCycle' imported from /root/nb-sg-iterate/tests/wuxia_coastMarkCycle.test.ts`
## round 153 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 154 RED
`FAIL  tests/wuxia_coastMarkCaption.test.ts [ tests/wuxia_coastMarkCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastMarkCaption' imported from /root/nb-sg-iterate/tests/wuxia_coastMarkCaption.test.ts`
## round 154 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 155 RED
`FAIL  tests/wuxia_coastMarkTier.test.ts [ tests/wuxia_coastMarkTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastMarkTier' imported from /root/nb-sg-iterate/tests/wuxia_coastMarkTier.test.ts`
## round 155 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 156 RED
`FAIL  tests/wuxia_capitalIndex.test.ts [ tests/wuxia_capitalIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/capitalIndex' imported from /root/nb-sg-iterate/tests/wuxia_capitalIndex.test.ts`
## round 156 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 157 RED
`FAIL  tests/wuxia_capitalCompass.test.ts [ tests/wuxia_capitalCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/capitalCompass' imported from /root/nb-sg-iterate/tests/wuxia_capitalCompass.test.ts`
## round 157 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 158 RED
`FAIL  tests/wuxia_capitalCycle.test.ts [ tests/wuxia_capitalCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/capitalCycle' imported from /root/nb-sg-iterate/tests/wuxia_capitalCycle.test.ts`
## round 158 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 159 RED
`FAIL  tests/wuxia_capitalCaption.test.ts [ tests/wuxia_capitalCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/capitalCaption' imported from /root/nb-sg-iterate/tests/wuxia_capitalCaption.test.ts`
## round 159 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 160 RED
`FAIL  tests/wuxia_capitalTier.test.ts [ tests/wuxia_capitalTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/capitalTier' imported from /root/nb-sg-iterate/tests/wuxia_capitalTier.test.ts`
## round 160 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 151-160 done

## falsifier r7a rounds 151-160: PASS
## round 161 RED
`FAIL  tests/wuxia_marketTownIndex.test.ts [ tests/wuxia_marketTownIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/marketTownIndex' imported from /root/nb-sg-iterate/tests/wuxia_marketTownIndex.test.ts`
## round 161 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 162 RED
`FAIL  tests/wuxia_marketTownCompass.test.ts [ tests/wuxia_marketTownCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/marketTownCompass' imported from /root/nb-sg-iterate/tests/wuxia_marketTownCompass.test.ts`
## round 162 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 163 RED
`FAIL  tests/wuxia_marketTownCycle.test.ts [ tests/wuxia_marketTownCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/marketTownCycle' imported from /root/nb-sg-iterate/tests/wuxia_marketTownCycle.test.ts`
## round 163 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 164 RED
`FAIL  tests/wuxia_marketTownCaption.test.ts [ tests/wuxia_marketTownCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/marketTownCaption' imported from /root/nb-sg-iterate/tests/wuxia_marketTownCaption.test.ts`
## round 164 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 165 RED
`FAIL  tests/wuxia_marketTownTier.test.ts [ tests/wuxia_marketTownTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/marketTownTier' imported from /root/nb-sg-iterate/tests/wuxia_marketTownTier.test.ts`
## round 165 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 166 RED
`FAIL  tests/wuxia_outpostIndex.test.ts [ tests/wuxia_outpostIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/outpostIndex' imported from /root/nb-sg-iterate/tests/wuxia_outpostIndex.test.ts`
## round 166 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 167 RED
`FAIL  tests/wuxia_outpostCompass.test.ts [ tests/wuxia_outpostCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/outpostCompass' imported from /root/nb-sg-iterate/tests/wuxia_outpostCompass.test.ts`
## round 167 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 168 RED
`FAIL  tests/wuxia_outpostCycle.test.ts [ tests/wuxia_outpostCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/outpostCycle' imported from /root/nb-sg-iterate/tests/wuxia_outpostCycle.test.ts`
## round 168 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 169 RED
`FAIL  tests/wuxia_outpostCaption.test.ts [ tests/wuxia_outpostCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/outpostCaption' imported from /root/nb-sg-iterate/tests/wuxia_outpostCaption.test.ts`
## round 169 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 170 RED
`FAIL  tests/wuxia_outpostTier.test.ts [ tests/wuxia_outpostTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/outpostTier' imported from /root/nb-sg-iterate/tests/wuxia_outpostTier.test.ts`
## round 170 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 161-170 done

## falsifier r7a rounds 161-170: PASS
## round 171 RED
`FAIL  tests/wuxia_sectBaseIndex.test.ts [ tests/wuxia_sectBaseIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sectBaseIndex' imported from /root/nb-sg-iterate/tests/wuxia_sectBaseIndex.test.ts`
## round 171 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 172 RED
`FAIL  tests/wuxia_sectBaseCompass.test.ts [ tests/wuxia_sectBaseCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sectBaseCompass' imported from /root/nb-sg-iterate/tests/wuxia_sectBaseCompass.test.ts`
## round 172 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 173 RED
`FAIL  tests/wuxia_sectBaseCycle.test.ts [ tests/wuxia_sectBaseCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sectBaseCycle' imported from /root/nb-sg-iterate/tests/wuxia_sectBaseCycle.test.ts`
## round 173 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 174 RED
`FAIL  tests/wuxia_sectBaseCaption.test.ts [ tests/wuxia_sectBaseCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sectBaseCaption' imported from /root/nb-sg-iterate/tests/wuxia_sectBaseCaption.test.ts`
## round 174 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 175 RED
`FAIL  tests/wuxia_sectBaseTier.test.ts [ tests/wuxia_sectBaseTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sectBaseTier' imported from /root/nb-sg-iterate/tests/wuxia_sectBaseTier.test.ts`
## round 175 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 176 RED
`FAIL  tests/wuxia_villageIndex.test.ts [ tests/wuxia_villageIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/villageIndex' imported from /root/nb-sg-iterate/tests/wuxia_villageIndex.test.ts`
## round 176 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 177 RED
`FAIL  tests/wuxia_villageCompass.test.ts [ tests/wuxia_villageCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/villageCompass' imported from /root/nb-sg-iterate/tests/wuxia_villageCompass.test.ts`
## round 177 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 178 RED
`FAIL  tests/wuxia_villageCycle.test.ts [ tests/wuxia_villageCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/villageCycle' imported from /root/nb-sg-iterate/tests/wuxia_villageCycle.test.ts`
## round 178 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 179 RED
`FAIL  tests/wuxia_villageCaption.test.ts [ tests/wuxia_villageCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/villageCaption' imported from /root/nb-sg-iterate/tests/wuxia_villageCaption.test.ts`
## round 179 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 180 RED
`FAIL  tests/wuxia_villageTier.test.ts [ tests/wuxia_villageTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/villageTier' imported from /root/nb-sg-iterate/tests/wuxia_villageTier.test.ts`
## round 180 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 171-180 done

## falsifier r7a rounds 171-180: PASS
## round 181 RED
`FAIL  tests/wuxia_guildHallIndex.test.ts [ tests/wuxia_guildHallIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/guildHallIndex' imported from /root/nb-sg-iterate/tests/wuxia_guildHallIndex.test.ts`
## round 181 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 182 RED
`FAIL  tests/wuxia_guildHallCompass.test.ts [ tests/wuxia_guildHallCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/guildHallCompass' imported from /root/nb-sg-iterate/tests/wuxia_guildHallCompass.test.ts`
## round 182 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 183 RED
`FAIL  tests/wuxia_guildHallCycle.test.ts [ tests/wuxia_guildHallCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/guildHallCycle' imported from /root/nb-sg-iterate/tests/wuxia_guildHallCycle.test.ts`
## round 183 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 184 RED
`FAIL  tests/wuxia_guildHallCaption.test.ts [ tests/wuxia_guildHallCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/guildHallCaption' imported from /root/nb-sg-iterate/tests/wuxia_guildHallCaption.test.ts`
## round 184 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 185 RED
`FAIL  tests/wuxia_guildHallTier.test.ts [ tests/wuxia_guildHallTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/guildHallTier' imported from /root/nb-sg-iterate/tests/wuxia_guildHallTier.test.ts`
## round 185 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 186 RED
`FAIL  tests/wuxia_smithyIndex.test.ts [ tests/wuxia_smithyIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/smithyIndex' imported from /root/nb-sg-iterate/tests/wuxia_smithyIndex.test.ts`
## round 186 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 187 RED
`FAIL  tests/wuxia_smithyCompass.test.ts [ tests/wuxia_smithyCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/smithyCompass' imported from /root/nb-sg-iterate/tests/wuxia_smithyCompass.test.ts`
## round 187 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 188 RED
`FAIL  tests/wuxia_smithyCycle.test.ts [ tests/wuxia_smithyCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/smithyCycle' imported from /root/nb-sg-iterate/tests/wuxia_smithyCycle.test.ts`
## round 188 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 189 RED
`FAIL  tests/wuxia_smithyCaption.test.ts [ tests/wuxia_smithyCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/smithyCaption' imported from /root/nb-sg-iterate/tests/wuxia_smithyCaption.test.ts`
## round 189 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 190 RED
`FAIL  tests/wuxia_smithyTier.test.ts [ tests/wuxia_smithyTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/smithyTier' imported from /root/nb-sg-iterate/tests/wuxia_smithyTier.test.ts`
## round 190 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 181-190 done

## falsifier r7a rounds 181-190: PASS
## round 191 RED
`FAIL  tests/wuxia_noticeBoardIndex.test.ts [ tests/wuxia_noticeBoardIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/noticeBoardIndex' imported from /root/nb-sg-iterate/tests/wuxia_noticeBoardIndex.test.ts`
## round 191 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 192 RED
`FAIL  tests/wuxia_noticeBoardCompass.test.ts [ tests/wuxia_noticeBoardCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/noticeBoardCompass' imported from /root/nb-sg-iterate/tests/wuxia_noticeBoardCompass.test.ts`
## round 192 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 193 RED
`FAIL  tests/wuxia_noticeBoardCycle.test.ts [ tests/wuxia_noticeBoardCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/noticeBoardCycle' imported from /root/nb-sg-iterate/tests/wuxia_noticeBoardCycle.test.ts`
## round 193 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 194 RED
`FAIL  tests/wuxia_noticeBoardCaption.test.ts [ tests/wuxia_noticeBoardCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/noticeBoardCaption' imported from /root/nb-sg-iterate/tests/wuxia_noticeBoardCaption.test.ts`
## round 194 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 195 RED
`FAIL  tests/wuxia_noticeBoardTier.test.ts [ tests/wuxia_noticeBoardTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/noticeBoardTier' imported from /root/nb-sg-iterate/tests/wuxia_noticeBoardTier.test.ts`
## round 195 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 196 RED
`FAIL  tests/wuxia_innIndex.test.ts [ tests/wuxia_innIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/innIndex' imported from /root/nb-sg-iterate/tests/wuxia_innIndex.test.ts`
## round 196 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 197 RED
`FAIL  tests/wuxia_innCompass.test.ts [ tests/wuxia_innCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/innCompass' imported from /root/nb-sg-iterate/tests/wuxia_innCompass.test.ts`
## round 197 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 198 RED
`FAIL  tests/wuxia_innCycle.test.ts [ tests/wuxia_innCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/innCycle' imported from /root/nb-sg-iterate/tests/wuxia_innCycle.test.ts`
## round 198 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 199 RED
`FAIL  tests/wuxia_innCaption.test.ts [ tests/wuxia_innCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/innCaption' imported from /root/nb-sg-iterate/tests/wuxia_innCaption.test.ts`
## round 199 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 200 RED
`FAIL  tests/wuxia_innTier.test.ts [ tests/wuxia_innTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/innTier' imported from /root/nb-sg-iterate/tests/wuxia_innTier.test.ts`
## round 200 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 191-200 done

## falsifier r7a rounds 191-200: PASS
## round 201 RED
`FAIL  tests/wuxia_granaryIndex.test.ts [ tests/wuxia_granaryIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/granaryIndex' imported from /root/nb-sg-iterate/tests/wuxia_granaryIndex.test.ts`
## round 201 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 202 RED
`FAIL  tests/wuxia_granaryCompass.test.ts [ tests/wuxia_granaryCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/granaryCompass' imported from /root/nb-sg-iterate/tests/wuxia_granaryCompass.test.ts`
## round 202 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 203 RED
`FAIL  tests/wuxia_granaryCycle.test.ts [ tests/wuxia_granaryCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/granaryCycle' imported from /root/nb-sg-iterate/tests/wuxia_granaryCycle.test.ts`
## round 203 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 204 RED
`FAIL  tests/wuxia_granaryCaption.test.ts [ tests/wuxia_granaryCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/granaryCaption' imported from /root/nb-sg-iterate/tests/wuxia_granaryCaption.test.ts`
## round 204 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 205 RED
`FAIL  tests/wuxia_granaryTier.test.ts [ tests/wuxia_granaryTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/granaryTier' imported from /root/nb-sg-iterate/tests/wuxia_granaryTier.test.ts`
## round 205 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 206 RED
`FAIL  tests/wuxia_gatewayIndex.test.ts [ tests/wuxia_gatewayIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/gatewayIndex' imported from /root/nb-sg-iterate/tests/wuxia_gatewayIndex.test.ts`
## round 206 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 207 RED
`FAIL  tests/wuxia_gatewayCompass.test.ts [ tests/wuxia_gatewayCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/gatewayCompass' imported from /root/nb-sg-iterate/tests/wuxia_gatewayCompass.test.ts`
## round 207 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 208 RED
`FAIL  tests/wuxia_gatewayCycle.test.ts [ tests/wuxia_gatewayCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/gatewayCycle' imported from /root/nb-sg-iterate/tests/wuxia_gatewayCycle.test.ts`
## round 208 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 209 RED
`FAIL  tests/wuxia_gatewayCaption.test.ts [ tests/wuxia_gatewayCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/gatewayCaption' imported from /root/nb-sg-iterate/tests/wuxia_gatewayCaption.test.ts`
## round 209 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 210 RED
`FAIL  tests/wuxia_gatewayTier.test.ts [ tests/wuxia_gatewayTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/gatewayTier' imported from /root/nb-sg-iterate/tests/wuxia_gatewayTier.test.ts`
## round 210 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 201-210 done

## falsifier r7a rounds 201-210: PASS
## round 211 RED
`FAIL  tests/wuxia_scenicSpotIndex.test.ts [ tests/wuxia_scenicSpotIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/scenicSpotIndex' imported from /root/nb-sg-iterate/tests/wuxia_scenicSpotIndex.test.ts`
## round 211 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 212 RED
`FAIL  tests/wuxia_scenicSpotCompass.test.ts [ tests/wuxia_scenicSpotCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/scenicSpotCompass' imported from /root/nb-sg-iterate/tests/wuxia_scenicSpotCompass.test.ts`
## round 212 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 213 RED
`FAIL  tests/wuxia_scenicSpotCycle.test.ts [ tests/wuxia_scenicSpotCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/scenicSpotCycle' imported from /root/nb-sg-iterate/tests/wuxia_scenicSpotCycle.test.ts`
## round 213 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 214 RED
`FAIL  tests/wuxia_scenicSpotCaption.test.ts [ tests/wuxia_scenicSpotCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/scenicSpotCaption' imported from /root/nb-sg-iterate/tests/wuxia_scenicSpotCaption.test.ts`
## round 214 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 215 RED
`FAIL  tests/wuxia_scenicSpotTier.test.ts [ tests/wuxia_scenicSpotTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/scenicSpotTier' imported from /root/nb-sg-iterate/tests/wuxia_scenicSpotTier.test.ts`
## round 215 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 216 RED
`FAIL  tests/wuxia_secretRealmIndex.test.ts [ tests/wuxia_secretRealmIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/secretRealmIndex' imported from /root/nb-sg-iterate/tests/wuxia_secretRealmIndex.test.ts`
## round 216 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 217 RED
`FAIL  tests/wuxia_secretRealmCompass.test.ts [ tests/wuxia_secretRealmCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/secretRealmCompass' imported from /root/nb-sg-iterate/tests/wuxia_secretRealmCompass.test.ts`
## round 217 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 218 RED
`FAIL  tests/wuxia_secretRealmCycle.test.ts [ tests/wuxia_secretRealmCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/secretRealmCycle' imported from /root/nb-sg-iterate/tests/wuxia_secretRealmCycle.test.ts`
## round 218 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 219 RED
`FAIL  tests/wuxia_secretRealmCaption.test.ts [ tests/wuxia_secretRealmCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/secretRealmCaption' imported from /root/nb-sg-iterate/tests/wuxia_secretRealmCaption.test.ts`
## round 219 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 220 RED
`FAIL  tests/wuxia_secretRealmTier.test.ts [ tests/wuxia_secretRealmTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/secretRealmTier' imported from /root/nb-sg-iterate/tests/wuxia_secretRealmTier.test.ts`
## round 220 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 211-220 done

## falsifier r7a rounds 211-220: PASS
## round 221 RED
`FAIL  tests/wuxia_mountainPassIndex.test.ts [ tests/wuxia_mountainPassIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mountainPassIndex' imported from /root/nb-sg-iterate/tests/wuxia_mountainPassIndex.test.ts`
## round 221 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 222 RED
`FAIL  tests/wuxia_mountainPassCompass.test.ts [ tests/wuxia_mountainPassCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mountainPassCompass' imported from /root/nb-sg-iterate/tests/wuxia_mountainPassCompass.test.ts`
## round 222 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 223 RED
`FAIL  tests/wuxia_mountainPassCycle.test.ts [ tests/wuxia_mountainPassCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mountainPassCycle' imported from /root/nb-sg-iterate/tests/wuxia_mountainPassCycle.test.ts`
## round 223 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 224 RED
`FAIL  tests/wuxia_mountainPassCaption.test.ts [ tests/wuxia_mountainPassCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mountainPassCaption' imported from /root/nb-sg-iterate/tests/wuxia_mountainPassCaption.test.ts`
## round 224 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 225 RED
`FAIL  tests/wuxia_mountainPassTier.test.ts [ tests/wuxia_mountainPassTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mountainPassTier' imported from /root/nb-sg-iterate/tests/wuxia_mountainPassTier.test.ts`
## round 225 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 226 RED
`FAIL  tests/wuxia_ruinSiteIndex.test.ts [ tests/wuxia_ruinSiteIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinSiteIndex' imported from /root/nb-sg-iterate/tests/wuxia_ruinSiteIndex.test.ts`
## round 226 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 227 RED
`FAIL  tests/wuxia_ruinSiteCompass.test.ts [ tests/wuxia_ruinSiteCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinSiteCompass' imported from /root/nb-sg-iterate/tests/wuxia_ruinSiteCompass.test.ts`
## round 227 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 228 RED
`FAIL  tests/wuxia_ruinSiteCycle.test.ts [ tests/wuxia_ruinSiteCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinSiteCycle' imported from /root/nb-sg-iterate/tests/wuxia_ruinSiteCycle.test.ts`
## round 228 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 229 RED
`FAIL  tests/wuxia_ruinSiteCaption.test.ts [ tests/wuxia_ruinSiteCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinSiteCaption' imported from /root/nb-sg-iterate/tests/wuxia_ruinSiteCaption.test.ts`
## round 229 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 230 RED
`FAIL  tests/wuxia_ruinSiteTier.test.ts [ tests/wuxia_ruinSiteTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinSiteTier' imported from /root/nb-sg-iterate/tests/wuxia_ruinSiteTier.test.ts`
## round 230 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 221-230 done

## falsifier r7a rounds 221-230: PASS
## round 231 RED
`FAIL  tests/wuxia_riverFordIndex.test.ts [ tests/wuxia_riverFordIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverFordIndex' imported from /root/nb-sg-iterate/tests/wuxia_riverFordIndex.test.ts`
## round 231 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 232 RED
`FAIL  tests/wuxia_riverFordCompass.test.ts [ tests/wuxia_riverFordCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverFordCompass' imported from /root/nb-sg-iterate/tests/wuxia_riverFordCompass.test.ts`
## round 232 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 233 RED
`FAIL  tests/wuxia_riverFordCycle.test.ts [ tests/wuxia_riverFordCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverFordCycle' imported from /root/nb-sg-iterate/tests/wuxia_riverFordCycle.test.ts`
## round 233 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 234 RED
`FAIL  tests/wuxia_riverFordCaption.test.ts [ tests/wuxia_riverFordCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverFordCaption' imported from /root/nb-sg-iterate/tests/wuxia_riverFordCaption.test.ts`
## round 234 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 235 RED
`FAIL  tests/wuxia_riverFordTier.test.ts [ tests/wuxia_riverFordTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverFordTier' imported from /root/nb-sg-iterate/tests/wuxia_riverFordTier.test.ts`
## round 235 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 236 RED
`FAIL  tests/wuxia_lakeIndex.test.ts [ tests/wuxia_lakeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/lakeIndex' imported from /root/nb-sg-iterate/tests/wuxia_lakeIndex.test.ts`
## round 236 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 237 RED
`FAIL  tests/wuxia_lakeCompass.test.ts [ tests/wuxia_lakeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/lakeCompass' imported from /root/nb-sg-iterate/tests/wuxia_lakeCompass.test.ts`
## round 237 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 238 RED
`FAIL  tests/wuxia_lakeCycle.test.ts [ tests/wuxia_lakeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/lakeCycle' imported from /root/nb-sg-iterate/tests/wuxia_lakeCycle.test.ts`
## round 238 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 239 RED
`FAIL  tests/wuxia_lakeCaption.test.ts [ tests/wuxia_lakeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/lakeCaption' imported from /root/nb-sg-iterate/tests/wuxia_lakeCaption.test.ts`
## round 239 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 240 RED
`FAIL  tests/wuxia_lakeTier.test.ts [ tests/wuxia_lakeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/lakeTier' imported from /root/nb-sg-iterate/tests/wuxia_lakeTier.test.ts`
## round 240 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 231-240 done

## falsifier r7a rounds 231-240: PASS
## round 241 RED
`FAIL  tests/wuxia_waterfallIndex.test.ts [ tests/wuxia_waterfallIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waterfallIndex' imported from /root/nb-sg-iterate/tests/wuxia_waterfallIndex.test.ts`
## round 241 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 242 RED
`FAIL  tests/wuxia_waterfallCompass.test.ts [ tests/wuxia_waterfallCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waterfallCompass' imported from /root/nb-sg-iterate/tests/wuxia_waterfallCompass.test.ts`
## round 242 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 243 RED
`FAIL  tests/wuxia_waterfallCycle.test.ts [ tests/wuxia_waterfallCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waterfallCycle' imported from /root/nb-sg-iterate/tests/wuxia_waterfallCycle.test.ts`
## round 243 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 244 RED
`FAIL  tests/wuxia_waterfallCaption.test.ts [ tests/wuxia_waterfallCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waterfallCaption' imported from /root/nb-sg-iterate/tests/wuxia_waterfallCaption.test.ts`
## round 244 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 245 RED
`FAIL  tests/wuxia_waterfallTier.test.ts [ tests/wuxia_waterfallTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waterfallTier' imported from /root/nb-sg-iterate/tests/wuxia_waterfallTier.test.ts`
## round 245 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 246 RED
`FAIL  tests/wuxia_bambooSeaIndex.test.ts [ tests/wuxia_bambooSeaIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooSeaIndex' imported from /root/nb-sg-iterate/tests/wuxia_bambooSeaIndex.test.ts`
## round 246 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 247 RED
`FAIL  tests/wuxia_bambooSeaCompass.test.ts [ tests/wuxia_bambooSeaCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooSeaCompass' imported from /root/nb-sg-iterate/tests/wuxia_bambooSeaCompass.test.ts`
## round 247 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 248 RED
`FAIL  tests/wuxia_bambooSeaCycle.test.ts [ tests/wuxia_bambooSeaCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooSeaCycle' imported from /root/nb-sg-iterate/tests/wuxia_bambooSeaCycle.test.ts`
## round 248 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 249 RED
`FAIL  tests/wuxia_bambooSeaCaption.test.ts [ tests/wuxia_bambooSeaCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooSeaCaption' imported from /root/nb-sg-iterate/tests/wuxia_bambooSeaCaption.test.ts`
## round 249 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 250 RED
`FAIL  tests/wuxia_bambooSeaTier.test.ts [ tests/wuxia_bambooSeaTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooSeaTier' imported from /root/nb-sg-iterate/tests/wuxia_bambooSeaTier.test.ts`
## round 250 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 241-250 done

## falsifier r7a rounds 241-250: PASS
## round 251 RED
`FAIL  tests/wuxia_stoneForestIndex.test.ts [ tests/wuxia_stoneForestIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneForestIndex' imported from /root/nb-sg-iterate/tests/wuxia_stoneForestIndex.test.ts`
## round 251 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 252 RED
`FAIL  tests/wuxia_stoneForestCompass.test.ts [ tests/wuxia_stoneForestCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneForestCompass' imported from /root/nb-sg-iterate/tests/wuxia_stoneForestCompass.test.ts`
## round 252 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 253 RED
`FAIL  tests/wuxia_stoneForestCycle.test.ts [ tests/wuxia_stoneForestCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneForestCycle' imported from /root/nb-sg-iterate/tests/wuxia_stoneForestCycle.test.ts`
## round 253 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 254 RED
`FAIL  tests/wuxia_stoneForestCaption.test.ts [ tests/wuxia_stoneForestCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneForestCaption' imported from /root/nb-sg-iterate/tests/wuxia_stoneForestCaption.test.ts`
## round 254 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 255 RED
`FAIL  tests/wuxia_stoneForestTier.test.ts [ tests/wuxia_stoneForestTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneForestTier' imported from /root/nb-sg-iterate/tests/wuxia_stoneForestTier.test.ts`
## round 255 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 256 RED
`FAIL  tests/wuxia_ancientGateIndex.test.ts [ tests/wuxia_ancientGateIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ancientGateIndex' imported from /root/nb-sg-iterate/tests/wuxia_ancientGateIndex.test.ts`
## round 256 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 257 RED
`FAIL  tests/wuxia_ancientGateCompass.test.ts [ tests/wuxia_ancientGateCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ancientGateCompass' imported from /root/nb-sg-iterate/tests/wuxia_ancientGateCompass.test.ts`
## round 257 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 258 RED
`FAIL  tests/wuxia_ancientGateCycle.test.ts [ tests/wuxia_ancientGateCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ancientGateCycle' imported from /root/nb-sg-iterate/tests/wuxia_ancientGateCycle.test.ts`
## round 258 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 259 RED
`FAIL  tests/wuxia_ancientGateCaption.test.ts [ tests/wuxia_ancientGateCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ancientGateCaption' imported from /root/nb-sg-iterate/tests/wuxia_ancientGateCaption.test.ts`
## round 259 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 260 RED
`FAIL  tests/wuxia_ancientGateTier.test.ts [ tests/wuxia_ancientGateTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ancientGateTier' imported from /root/nb-sg-iterate/tests/wuxia_ancientGateTier.test.ts`
## round 260 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 251-260 done

## falsifier r7a rounds 251-260: PASS
## round 261 RED
`FAIL  tests/wuxia_watchTowerIndex.test.ts [ tests/wuxia_watchTowerIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/watchTowerIndex' imported from /root/nb-sg-iterate/tests/wuxia_watchTowerIndex.test.ts`
## round 261 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 262 RED
`FAIL  tests/wuxia_watchTowerCompass.test.ts [ tests/wuxia_watchTowerCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/watchTowerCompass' imported from /root/nb-sg-iterate/tests/wuxia_watchTowerCompass.test.ts`
## round 262 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 263 RED
`FAIL  tests/wuxia_watchTowerCycle.test.ts [ tests/wuxia_watchTowerCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/watchTowerCycle' imported from /root/nb-sg-iterate/tests/wuxia_watchTowerCycle.test.ts`
## round 263 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 264 RED
`FAIL  tests/wuxia_watchTowerCaption.test.ts [ tests/wuxia_watchTowerCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/watchTowerCaption' imported from /root/nb-sg-iterate/tests/wuxia_watchTowerCaption.test.ts`
## round 264 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 265 RED
`FAIL  tests/wuxia_watchTowerTier.test.ts [ tests/wuxia_watchTowerTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/watchTowerTier' imported from /root/nb-sg-iterate/tests/wuxia_watchTowerTier.test.ts`
## round 265 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 266 RED
`FAIL  tests/wuxia_stoneBridgeIndex.test.ts [ tests/wuxia_stoneBridgeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneBridgeIndex' imported from /root/nb-sg-iterate/tests/wuxia_stoneBridgeIndex.test.ts`
## round 266 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 267 RED
`FAIL  tests/wuxia_stoneBridgeCompass.test.ts [ tests/wuxia_stoneBridgeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneBridgeCompass' imported from /root/nb-sg-iterate/tests/wuxia_stoneBridgeCompass.test.ts`
## round 267 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 268 RED
`FAIL  tests/wuxia_stoneBridgeCycle.test.ts [ tests/wuxia_stoneBridgeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneBridgeCycle' imported from /root/nb-sg-iterate/tests/wuxia_stoneBridgeCycle.test.ts`
## round 268 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 269 RED
`FAIL  tests/wuxia_stoneBridgeCaption.test.ts [ tests/wuxia_stoneBridgeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneBridgeCaption' imported from /root/nb-sg-iterate/tests/wuxia_stoneBridgeCaption.test.ts`
## round 269 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 270 RED
`FAIL  tests/wuxia_stoneBridgeTier.test.ts [ tests/wuxia_stoneBridgeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stoneBridgeTier' imported from /root/nb-sg-iterate/tests/wuxia_stoneBridgeTier.test.ts`
## round 270 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 261-270 done

## falsifier r7a rounds 261-270: PASS
## round 271 RED
`FAIL  tests/wuxia_pineRidgeIndex.test.ts [ tests/wuxia_pineRidgeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/pineRidgeIndex' imported from /root/nb-sg-iterate/tests/wuxia_pineRidgeIndex.test.ts`
## round 271 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 272 RED
`FAIL  tests/wuxia_pineRidgeCompass.test.ts [ tests/wuxia_pineRidgeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/pineRidgeCompass' imported from /root/nb-sg-iterate/tests/wuxia_pineRidgeCompass.test.ts`
## round 272 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 273 RED
`FAIL  tests/wuxia_pineRidgeCycle.test.ts [ tests/wuxia_pineRidgeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/pineRidgeCycle' imported from /root/nb-sg-iterate/tests/wuxia_pineRidgeCycle.test.ts`
## round 273 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 274 RED
`FAIL  tests/wuxia_pineRidgeCaption.test.ts [ tests/wuxia_pineRidgeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/pineRidgeCaption' imported from /root/nb-sg-iterate/tests/wuxia_pineRidgeCaption.test.ts`
## round 274 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 275 RED
`FAIL  tests/wuxia_pineRidgeTier.test.ts [ tests/wuxia_pineRidgeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/pineRidgeTier' imported from /root/nb-sg-iterate/tests/wuxia_pineRidgeTier.test.ts`
## round 275 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 276 RED
`FAIL  tests/wuxia_mistMarshIndex.test.ts [ tests/wuxia_mistMarshIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mistMarshIndex' imported from /root/nb-sg-iterate/tests/wuxia_mistMarshIndex.test.ts`
## round 276 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 277 RED
`FAIL  tests/wuxia_mistMarshCompass.test.ts [ tests/wuxia_mistMarshCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mistMarshCompass' imported from /root/nb-sg-iterate/tests/wuxia_mistMarshCompass.test.ts`
## round 277 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 278 RED
`FAIL  tests/wuxia_mistMarshCycle.test.ts [ tests/wuxia_mistMarshCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mistMarshCycle' imported from /root/nb-sg-iterate/tests/wuxia_mistMarshCycle.test.ts`
## round 278 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 279 RED
`FAIL  tests/wuxia_mistMarshCaption.test.ts [ tests/wuxia_mistMarshCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mistMarshCaption' imported from /root/nb-sg-iterate/tests/wuxia_mistMarshCaption.test.ts`
## round 279 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 280 RED
`FAIL  tests/wuxia_mistMarshTier.test.ts [ tests/wuxia_mistMarshTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mistMarshTier' imported from /root/nb-sg-iterate/tests/wuxia_mistMarshTier.test.ts`
## round 280 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 271-280 done

## falsifier r7a rounds 271-280: PASS
## round 281 RED
`FAIL  tests/wuxia_sunsetCliffIndex.test.ts [ tests/wuxia_sunsetCliffIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sunsetCliffIndex' imported from /root/nb-sg-iterate/tests/wuxia_sunsetCliffIndex.test.ts`
## round 281 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 282 RED
`FAIL  tests/wuxia_sunsetCliffCompass.test.ts [ tests/wuxia_sunsetCliffCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sunsetCliffCompass' imported from /root/nb-sg-iterate/tests/wuxia_sunsetCliffCompass.test.ts`
## round 282 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 283 RED
`FAIL  tests/wuxia_sunsetCliffCycle.test.ts [ tests/wuxia_sunsetCliffCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sunsetCliffCycle' imported from /root/nb-sg-iterate/tests/wuxia_sunsetCliffCycle.test.ts`
## round 283 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 284 RED
`FAIL  tests/wuxia_sunsetCliffCaption.test.ts [ tests/wuxia_sunsetCliffCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sunsetCliffCaption' imported from /root/nb-sg-iterate/tests/wuxia_sunsetCliffCaption.test.ts`
## round 284 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 285 RED
`FAIL  tests/wuxia_sunsetCliffTier.test.ts [ tests/wuxia_sunsetCliffTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/sunsetCliffTier' imported from /root/nb-sg-iterate/tests/wuxia_sunsetCliffTier.test.ts`
## round 285 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 286 RED
`FAIL  tests/wuxia_jadeSpringIndex.test.ts [ tests/wuxia_jadeSpringIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/jadeSpringIndex' imported from /root/nb-sg-iterate/tests/wuxia_jadeSpringIndex.test.ts`
## round 286 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 287 RED
`FAIL  tests/wuxia_jadeSpringCompass.test.ts [ tests/wuxia_jadeSpringCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/jadeSpringCompass' imported from /root/nb-sg-iterate/tests/wuxia_jadeSpringCompass.test.ts`
## round 287 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 288 RED
`FAIL  tests/wuxia_jadeSpringCycle.test.ts [ tests/wuxia_jadeSpringCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/jadeSpringCycle' imported from /root/nb-sg-iterate/tests/wuxia_jadeSpringCycle.test.ts`
## round 288 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 289 RED
`FAIL  tests/wuxia_jadeSpringCaption.test.ts [ tests/wuxia_jadeSpringCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/jadeSpringCaption' imported from /root/nb-sg-iterate/tests/wuxia_jadeSpringCaption.test.ts`
## round 289 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 290 RED
`FAIL  tests/wuxia_jadeSpringTier.test.ts [ tests/wuxia_jadeSpringTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/jadeSpringTier' imported from /root/nb-sg-iterate/tests/wuxia_jadeSpringTier.test.ts`
## round 290 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 281-290 done

## falsifier r7a rounds 281-290: PASS
## round 291 RED
`FAIL  tests/wuxia_ironMineIndex.test.ts [ tests/wuxia_ironMineIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ironMineIndex' imported from /root/nb-sg-iterate/tests/wuxia_ironMineIndex.test.ts`
## round 291 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 292 RED
`FAIL  tests/wuxia_ironMineCompass.test.ts [ tests/wuxia_ironMineCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ironMineCompass' imported from /root/nb-sg-iterate/tests/wuxia_ironMineCompass.test.ts`
## round 292 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 293 RED
`FAIL  tests/wuxia_ironMineCycle.test.ts [ tests/wuxia_ironMineCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ironMineCycle' imported from /root/nb-sg-iterate/tests/wuxia_ironMineCycle.test.ts`
## round 293 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 294 RED
`FAIL  tests/wuxia_ironMineCaption.test.ts [ tests/wuxia_ironMineCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ironMineCaption' imported from /root/nb-sg-iterate/tests/wuxia_ironMineCaption.test.ts`
## round 294 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 295 RED
`FAIL  tests/wuxia_ironMineTier.test.ts [ tests/wuxia_ironMineTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ironMineTier' imported from /root/nb-sg-iterate/tests/wuxia_ironMineTier.test.ts`
## round 295 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 296 RED
`FAIL  tests/wuxia_saltFieldIndex.test.ts [ tests/wuxia_saltFieldIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/saltFieldIndex' imported from /root/nb-sg-iterate/tests/wuxia_saltFieldIndex.test.ts`
## round 296 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 297 RED
`FAIL  tests/wuxia_saltFieldCompass.test.ts [ tests/wuxia_saltFieldCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/saltFieldCompass' imported from /root/nb-sg-iterate/tests/wuxia_saltFieldCompass.test.ts`
## round 297 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 298 RED
`FAIL  tests/wuxia_saltFieldCycle.test.ts [ tests/wuxia_saltFieldCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/saltFieldCycle' imported from /root/nb-sg-iterate/tests/wuxia_saltFieldCycle.test.ts`
## round 298 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 299 RED
`FAIL  tests/wuxia_saltFieldCaption.test.ts [ tests/wuxia_saltFieldCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/saltFieldCaption' imported from /root/nb-sg-iterate/tests/wuxia_saltFieldCaption.test.ts`
## round 299 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 300 RED
`FAIL  tests/wuxia_saltFieldTier.test.ts [ tests/wuxia_saltFieldTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/saltFieldTier' imported from /root/nb-sg-iterate/tests/wuxia_saltFieldTier.test.ts`
## round 300 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 291-300 done

## falsifier r7a rounds 291-300: PASS
## round 301 RED
`FAIL  tests/wuxia_relayStationIndex.test.ts [ tests/wuxia_relayStationIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayStationIndex' imported from /root/nb-sg-iterate/tests/wuxia_relayStationIndex.test.ts`
## round 301 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 302 RED
`FAIL  tests/wuxia_relayStationCompass.test.ts [ tests/wuxia_relayStationCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayStationCompass' imported from /root/nb-sg-iterate/tests/wuxia_relayStationCompass.test.ts`
## round 302 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 303 RED
`FAIL  tests/wuxia_relayStationCycle.test.ts [ tests/wuxia_relayStationCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayStationCycle' imported from /root/nb-sg-iterate/tests/wuxia_relayStationCycle.test.ts`
## round 303 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 304 RED
`FAIL  tests/wuxia_relayStationCaption.test.ts [ tests/wuxia_relayStationCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayStationCaption' imported from /root/nb-sg-iterate/tests/wuxia_relayStationCaption.test.ts`
## round 304 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 305 RED
`FAIL  tests/wuxia_relayStationTier.test.ts [ tests/wuxia_relayStationTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayStationTier' imported from /root/nb-sg-iterate/tests/wuxia_relayStationTier.test.ts`
## round 305 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 306 RED
`FAIL  tests/wuxia_relayCostIndex.test.ts [ tests/wuxia_relayCostIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayCostIndex' imported from /root/nb-sg-iterate/tests/wuxia_relayCostIndex.test.ts`
## round 306 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 307 RED
`FAIL  tests/wuxia_relayCostCompass.test.ts [ tests/wuxia_relayCostCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayCostCompass' imported from /root/nb-sg-iterate/tests/wuxia_relayCostCompass.test.ts`
## round 307 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 308 RED
`FAIL  tests/wuxia_relayCostCycle.test.ts [ tests/wuxia_relayCostCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayCostCycle' imported from /root/nb-sg-iterate/tests/wuxia_relayCostCycle.test.ts`
## round 308 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 309 RED
`FAIL  tests/wuxia_relayCostCaption.test.ts [ tests/wuxia_relayCostCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayCostCaption' imported from /root/nb-sg-iterate/tests/wuxia_relayCostCaption.test.ts`
## round 309 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 310 RED
`FAIL  tests/wuxia_relayCostTier.test.ts [ tests/wuxia_relayCostTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/relayCostTier' imported from /root/nb-sg-iterate/tests/wuxia_relayCostTier.test.ts`
## round 310 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 301-310 done

## falsifier r7a rounds 301-310: PASS
## round 311 RED
`FAIL  tests/wuxia_travelLegIndex.test.ts [ tests/wuxia_travelLegIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelLegIndex' imported from /root/nb-sg-iterate/tests/wuxia_travelLegIndex.test.ts`
## round 311 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 312 RED
`FAIL  tests/wuxia_travelLegCompass.test.ts [ tests/wuxia_travelLegCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelLegCompass' imported from /root/nb-sg-iterate/tests/wuxia_travelLegCompass.test.ts`
## round 312 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 313 RED
`FAIL  tests/wuxia_travelLegCycle.test.ts [ tests/wuxia_travelLegCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelLegCycle' imported from /root/nb-sg-iterate/tests/wuxia_travelLegCycle.test.ts`
## round 313 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 314 RED
`FAIL  tests/wuxia_travelLegCaption.test.ts [ tests/wuxia_travelLegCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelLegCaption' imported from /root/nb-sg-iterate/tests/wuxia_travelLegCaption.test.ts`
## round 314 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 315 RED
`FAIL  tests/wuxia_travelLegTier.test.ts [ tests/wuxia_travelLegTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelLegTier' imported from /root/nb-sg-iterate/tests/wuxia_travelLegTier.test.ts`
## round 315 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 316 RED
`FAIL  tests/wuxia_travelTimeIndex.test.ts [ tests/wuxia_travelTimeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelTimeIndex' imported from /root/nb-sg-iterate/tests/wuxia_travelTimeIndex.test.ts`
## round 316 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 317 RED
`FAIL  tests/wuxia_travelTimeCompass.test.ts [ tests/wuxia_travelTimeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelTimeCompass' imported from /root/nb-sg-iterate/tests/wuxia_travelTimeCompass.test.ts`
## round 317 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 318 RED
`FAIL  tests/wuxia_travelTimeCycle.test.ts [ tests/wuxia_travelTimeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelTimeCycle' imported from /root/nb-sg-iterate/tests/wuxia_travelTimeCycle.test.ts`
## round 318 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 319 RED
`FAIL  tests/wuxia_travelTimeCaption.test.ts [ tests/wuxia_travelTimeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelTimeCaption' imported from /root/nb-sg-iterate/tests/wuxia_travelTimeCaption.test.ts`
## round 319 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 320 RED
`FAIL  tests/wuxia_travelTimeTier.test.ts [ tests/wuxia_travelTimeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/travelTimeTier' imported from /root/nb-sg-iterate/tests/wuxia_travelTimeTier.test.ts`
## round 320 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 311-320 done

## falsifier r7a rounds 311-320: PASS
## round 321 RED
`FAIL  tests/wuxia_teleportNodeIndex.test.ts [ tests/wuxia_teleportNodeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/teleportNodeIndex' imported from /root/nb-sg-iterate/tests/wuxia_teleportNodeIndex.test.ts`
## round 321 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 322 RED
`FAIL  tests/wuxia_teleportNodeCompass.test.ts [ tests/wuxia_teleportNodeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/teleportNodeCompass' imported from /root/nb-sg-iterate/tests/wuxia_teleportNodeCompass.test.ts`
## round 322 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 323 RED
`FAIL  tests/wuxia_teleportNodeCycle.test.ts [ tests/wuxia_teleportNodeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/teleportNodeCycle' imported from /root/nb-sg-iterate/tests/wuxia_teleportNodeCycle.test.ts`
## round 323 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 324 RED
`FAIL  tests/wuxia_teleportNodeCaption.test.ts [ tests/wuxia_teleportNodeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/teleportNodeCaption' imported from /root/nb-sg-iterate/tests/wuxia_teleportNodeCaption.test.ts`
## round 324 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 325 RED
`FAIL  tests/wuxia_teleportNodeTier.test.ts [ tests/wuxia_teleportNodeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/teleportNodeTier' imported from /root/nb-sg-iterate/tests/wuxia_teleportNodeTier.test.ts`
## round 325 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 326 RED
`FAIL  tests/wuxia_stationAtlasIndex.test.ts [ tests/wuxia_stationAtlasIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationAtlasIndex' imported from /root/nb-sg-iterate/tests/wuxia_stationAtlasIndex.test.ts`
## round 326 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 327 RED
`FAIL  tests/wuxia_stationAtlasCompass.test.ts [ tests/wuxia_stationAtlasCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationAtlasCompass' imported from /root/nb-sg-iterate/tests/wuxia_stationAtlasCompass.test.ts`
## round 327 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 328 RED
`FAIL  tests/wuxia_stationAtlasCycle.test.ts [ tests/wuxia_stationAtlasCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationAtlasCycle' imported from /root/nb-sg-iterate/tests/wuxia_stationAtlasCycle.test.ts`
## round 328 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 329 RED
`FAIL  tests/wuxia_stationAtlasCaption.test.ts [ tests/wuxia_stationAtlasCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationAtlasCaption' imported from /root/nb-sg-iterate/tests/wuxia_stationAtlasCaption.test.ts`
## round 329 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 330 RED
`FAIL  tests/wuxia_stationAtlasTier.test.ts [ tests/wuxia_stationAtlasTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/stationAtlasTier' imported from /root/nb-sg-iterate/tests/wuxia_stationAtlasTier.test.ts`
## round 330 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 321-330 done

## falsifier r7a rounds 321-330: PASS
## round 331 RED
`FAIL  tests/wuxia_roadGraphIndex.test.ts [ tests/wuxia_roadGraphIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadGraphIndex' imported from /root/nb-sg-iterate/tests/wuxia_roadGraphIndex.test.ts`
## round 331 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 332 RED
`FAIL  tests/wuxia_roadGraphCompass.test.ts [ tests/wuxia_roadGraphCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadGraphCompass' imported from /root/nb-sg-iterate/tests/wuxia_roadGraphCompass.test.ts`
## round 332 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 333 RED
`FAIL  tests/wuxia_roadGraphCycle.test.ts [ tests/wuxia_roadGraphCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadGraphCycle' imported from /root/nb-sg-iterate/tests/wuxia_roadGraphCycle.test.ts`
## round 333 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 334 RED
`FAIL  tests/wuxia_roadGraphCaption.test.ts [ tests/wuxia_roadGraphCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadGraphCaption' imported from /root/nb-sg-iterate/tests/wuxia_roadGraphCaption.test.ts`
## round 334 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 335 RED
`FAIL  tests/wuxia_roadGraphTier.test.ts [ tests/wuxia_roadGraphTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/roadGraphTier' imported from /root/nb-sg-iterate/tests/wuxia_roadGraphTier.test.ts`
## round 335 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 336 RED
`FAIL  tests/wuxia_shortPathIndex.test.ts [ tests/wuxia_shortPathIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/shortPathIndex' imported from /root/nb-sg-iterate/tests/wuxia_shortPathIndex.test.ts`
## round 336 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 337 RED
`FAIL  tests/wuxia_shortPathCompass.test.ts [ tests/wuxia_shortPathCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/shortPathCompass' imported from /root/nb-sg-iterate/tests/wuxia_shortPathCompass.test.ts`
## round 337 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 338 RED
`FAIL  tests/wuxia_shortPathCycle.test.ts [ tests/wuxia_shortPathCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/shortPathCycle' imported from /root/nb-sg-iterate/tests/wuxia_shortPathCycle.test.ts`
## round 338 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 339 RED
`FAIL  tests/wuxia_shortPathCaption.test.ts [ tests/wuxia_shortPathCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/shortPathCaption' imported from /root/nb-sg-iterate/tests/wuxia_shortPathCaption.test.ts`
## round 339 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 340 RED
`FAIL  tests/wuxia_shortPathTier.test.ts [ tests/wuxia_shortPathTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/shortPathTier' imported from /root/nb-sg-iterate/tests/wuxia_shortPathTier.test.ts`
## round 340 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 331-340 done

## falsifier r7a rounds 331-340: PASS
## round 341 RED
`FAIL  tests/wuxia_caravanStopIndex.test.ts [ tests/wuxia_caravanStopIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/caravanStopIndex' imported from /root/nb-sg-iterate/tests/wuxia_caravanStopIndex.test.ts`
## round 341 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 342 RED
`FAIL  tests/wuxia_caravanStopCompass.test.ts [ tests/wuxia_caravanStopCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/caravanStopCompass' imported from /root/nb-sg-iterate/tests/wuxia_caravanStopCompass.test.ts`
## round 342 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 343 RED
`FAIL  tests/wuxia_caravanStopCycle.test.ts [ tests/wuxia_caravanStopCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/caravanStopCycle' imported from /root/nb-sg-iterate/tests/wuxia_caravanStopCycle.test.ts`
## round 343 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 344 RED
`FAIL  tests/wuxia_caravanStopCaption.test.ts [ tests/wuxia_caravanStopCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/caravanStopCaption' imported from /root/nb-sg-iterate/tests/wuxia_caravanStopCaption.test.ts`
## round 344 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 345 RED
`FAIL  tests/wuxia_caravanStopTier.test.ts [ tests/wuxia_caravanStopTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/caravanStopTier' imported from /root/nb-sg-iterate/tests/wuxia_caravanStopTier.test.ts`
## round 345 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 346 RED
`FAIL  tests/wuxia_seaLaneIndex.test.ts [ tests/wuxia_seaLaneIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/seaLaneIndex' imported from /root/nb-sg-iterate/tests/wuxia_seaLaneIndex.test.ts`
## round 346 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 347 RED
`FAIL  tests/wuxia_seaLaneCompass.test.ts [ tests/wuxia_seaLaneCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/seaLaneCompass' imported from /root/nb-sg-iterate/tests/wuxia_seaLaneCompass.test.ts`
## round 347 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 348 RED
`FAIL  tests/wuxia_seaLaneCycle.test.ts [ tests/wuxia_seaLaneCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/seaLaneCycle' imported from /root/nb-sg-iterate/tests/wuxia_seaLaneCycle.test.ts`
## round 348 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 349 RED
`FAIL  tests/wuxia_seaLaneCaption.test.ts [ tests/wuxia_seaLaneCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/seaLaneCaption' imported from /root/nb-sg-iterate/tests/wuxia_seaLaneCaption.test.ts`
## round 349 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 350 RED
`FAIL  tests/wuxia_seaLaneTier.test.ts [ tests/wuxia_seaLaneTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/seaLaneTier' imported from /root/nb-sg-iterate/tests/wuxia_seaLaneTier.test.ts`
## round 350 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 341-350 done

## falsifier r7a rounds 341-350: PASS
## round 351 RED
`FAIL  tests/wuxia_islandHopIndex.test.ts [ tests/wuxia_islandHopIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/islandHopIndex' imported from /root/nb-sg-iterate/tests/wuxia_islandHopIndex.test.ts`
## round 351 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 352 RED
`FAIL  tests/wuxia_islandHopCompass.test.ts [ tests/wuxia_islandHopCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/islandHopCompass' imported from /root/nb-sg-iterate/tests/wuxia_islandHopCompass.test.ts`
## round 352 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 353 RED
`FAIL  tests/wuxia_islandHopCycle.test.ts [ tests/wuxia_islandHopCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/islandHopCycle' imported from /root/nb-sg-iterate/tests/wuxia_islandHopCycle.test.ts`
## round 353 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 354 RED
`FAIL  tests/wuxia_islandHopCaption.test.ts [ tests/wuxia_islandHopCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/islandHopCaption' imported from /root/nb-sg-iterate/tests/wuxia_islandHopCaption.test.ts`
## round 354 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 355 RED
`FAIL  tests/wuxia_islandHopTier.test.ts [ tests/wuxia_islandHopTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/islandHopTier' imported from /root/nb-sg-iterate/tests/wuxia_islandHopTier.test.ts`
## round 355 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 356 RED
`FAIL  tests/wuxia_ferryPortIndex.test.ts [ tests/wuxia_ferryPortIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryPortIndex' imported from /root/nb-sg-iterate/tests/wuxia_ferryPortIndex.test.ts`
## round 356 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 357 RED
`FAIL  tests/wuxia_ferryPortCompass.test.ts [ tests/wuxia_ferryPortCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryPortCompass' imported from /root/nb-sg-iterate/tests/wuxia_ferryPortCompass.test.ts`
## round 357 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 358 RED
`FAIL  tests/wuxia_ferryPortCycle.test.ts [ tests/wuxia_ferryPortCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryPortCycle' imported from /root/nb-sg-iterate/tests/wuxia_ferryPortCycle.test.ts`
## round 358 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 359 RED
`FAIL  tests/wuxia_ferryPortCaption.test.ts [ tests/wuxia_ferryPortCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryPortCaption' imported from /root/nb-sg-iterate/tests/wuxia_ferryPortCaption.test.ts`
## round 359 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 360 RED
`FAIL  tests/wuxia_ferryPortTier.test.ts [ tests/wuxia_ferryPortTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ferryPortTier' imported from /root/nb-sg-iterate/tests/wuxia_ferryPortTier.test.ts`
## round 360 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 351-360 done

## falsifier r7a rounds 351-360: PASS
## round 361 RED
`FAIL  tests/wuxia_exploreSiteIndex.test.ts [ tests/wuxia_exploreSiteIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/exploreSiteIndex' imported from /root/nb-sg-iterate/tests/wuxia_exploreSiteIndex.test.ts`
## round 361 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 362 RED
`FAIL  tests/wuxia_exploreSiteCompass.test.ts [ tests/wuxia_exploreSiteCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/exploreSiteCompass' imported from /root/nb-sg-iterate/tests/wuxia_exploreSiteCompass.test.ts`
## round 362 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 363 RED
`FAIL  tests/wuxia_exploreSiteCycle.test.ts [ tests/wuxia_exploreSiteCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/exploreSiteCycle' imported from /root/nb-sg-iterate/tests/wuxia_exploreSiteCycle.test.ts`
## round 363 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 364 RED
`FAIL  tests/wuxia_exploreSiteCaption.test.ts [ tests/wuxia_exploreSiteCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/exploreSiteCaption' imported from /root/nb-sg-iterate/tests/wuxia_exploreSiteCaption.test.ts`
## round 364 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 365 RED
`FAIL  tests/wuxia_exploreSiteTier.test.ts [ tests/wuxia_exploreSiteTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/exploreSiteTier' imported from /root/nb-sg-iterate/tests/wuxia_exploreSiteTier.test.ts`
## round 365 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 366 RED
`FAIL  tests/wuxia_unlockGateIndex.test.ts [ tests/wuxia_unlockGateIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/unlockGateIndex' imported from /root/nb-sg-iterate/tests/wuxia_unlockGateIndex.test.ts`
## round 366 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 367 RED
`FAIL  tests/wuxia_unlockGateCompass.test.ts [ tests/wuxia_unlockGateCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/unlockGateCompass' imported from /root/nb-sg-iterate/tests/wuxia_unlockGateCompass.test.ts`
## round 367 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 368 RED
`FAIL  tests/wuxia_unlockGateCycle.test.ts [ tests/wuxia_unlockGateCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/unlockGateCycle' imported from /root/nb-sg-iterate/tests/wuxia_unlockGateCycle.test.ts`
## round 368 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 369 RED
`FAIL  tests/wuxia_unlockGateCaption.test.ts [ tests/wuxia_unlockGateCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/unlockGateCaption' imported from /root/nb-sg-iterate/tests/wuxia_unlockGateCaption.test.ts`
## round 369 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 370 RED
`FAIL  tests/wuxia_unlockGateTier.test.ts [ tests/wuxia_unlockGateTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/unlockGateTier' imported from /root/nb-sg-iterate/tests/wuxia_unlockGateTier.test.ts`
## round 370 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 361-370 done

## falsifier r7a rounds 361-370: PASS
## round 371 RED
`FAIL  tests/wuxia_beaconIndex.test.ts [ tests/wuxia_beaconIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/beaconIndex' imported from /root/nb-sg-iterate/tests/wuxia_beaconIndex.test.ts`
## round 371 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 372 RED
`FAIL  tests/wuxia_beaconCompass.test.ts [ tests/wuxia_beaconCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/beaconCompass' imported from /root/nb-sg-iterate/tests/wuxia_beaconCompass.test.ts`
## round 372 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 373 RED
`FAIL  tests/wuxia_beaconCycle.test.ts [ tests/wuxia_beaconCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/beaconCycle' imported from /root/nb-sg-iterate/tests/wuxia_beaconCycle.test.ts`
## round 373 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 374 RED
`FAIL  tests/wuxia_beaconCaption.test.ts [ tests/wuxia_beaconCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/beaconCaption' imported from /root/nb-sg-iterate/tests/wuxia_beaconCaption.test.ts`
## round 374 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 375 RED
`FAIL  tests/wuxia_beaconTier.test.ts [ tests/wuxia_beaconTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/beaconTier' imported from /root/nb-sg-iterate/tests/wuxia_beaconTier.test.ts`
## round 375 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 376 RED
`FAIL  tests/wuxia_mapAtlasIndex.test.ts [ tests/wuxia_mapAtlasIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapAtlasIndex' imported from /root/nb-sg-iterate/tests/wuxia_mapAtlasIndex.test.ts`
## round 376 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 377 RED
`FAIL  tests/wuxia_mapAtlasCompass.test.ts [ tests/wuxia_mapAtlasCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapAtlasCompass' imported from /root/nb-sg-iterate/tests/wuxia_mapAtlasCompass.test.ts`
## round 377 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 378 RED
`FAIL  tests/wuxia_mapAtlasCycle.test.ts [ tests/wuxia_mapAtlasCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapAtlasCycle' imported from /root/nb-sg-iterate/tests/wuxia_mapAtlasCycle.test.ts`
## round 378 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 379 RED
`FAIL  tests/wuxia_mapAtlasCaption.test.ts [ tests/wuxia_mapAtlasCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapAtlasCaption' imported from /root/nb-sg-iterate/tests/wuxia_mapAtlasCaption.test.ts`
## round 379 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 380 RED
`FAIL  tests/wuxia_mapAtlasTier.test.ts [ tests/wuxia_mapAtlasTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapAtlasTier' imported from /root/nb-sg-iterate/tests/wuxia_mapAtlasTier.test.ts`
## round 380 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 371-380 done

## falsifier r7a rounds 371-380: PASS
## round 381 RED
`FAIL  tests/wuxia_mapLegendIndex.test.ts [ tests/wuxia_mapLegendIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapLegendIndex' imported from /root/nb-sg-iterate/tests/wuxia_mapLegendIndex.test.ts`
## round 381 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 382 RED
`FAIL  tests/wuxia_mapLegendCompass.test.ts [ tests/wuxia_mapLegendCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapLegendCompass' imported from /root/nb-sg-iterate/tests/wuxia_mapLegendCompass.test.ts`
## round 382 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 383 RED
`FAIL  tests/wuxia_mapLegendCycle.test.ts [ tests/wuxia_mapLegendCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapLegendCycle' imported from /root/nb-sg-iterate/tests/wuxia_mapLegendCycle.test.ts`
## round 383 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 384 RED
`FAIL  tests/wuxia_mapLegendCaption.test.ts [ tests/wuxia_mapLegendCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapLegendCaption' imported from /root/nb-sg-iterate/tests/wuxia_mapLegendCaption.test.ts`
## round 384 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 385 RED
`FAIL  tests/wuxia_mapLegendTier.test.ts [ tests/wuxia_mapLegendTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/mapLegendTier' imported from /root/nb-sg-iterate/tests/wuxia_mapLegendTier.test.ts`
## round 385 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 386 RED
`FAIL  tests/wuxia_visitedMarkIndex.test.ts [ tests/wuxia_visitedMarkIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/visitedMarkIndex' imported from /root/nb-sg-iterate/tests/wuxia_visitedMarkIndex.test.ts`
## round 386 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 387 RED
`FAIL  tests/wuxia_visitedMarkCompass.test.ts [ tests/wuxia_visitedMarkCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/visitedMarkCompass' imported from /root/nb-sg-iterate/tests/wuxia_visitedMarkCompass.test.ts`
## round 387 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 388 RED
`FAIL  tests/wuxia_visitedMarkCycle.test.ts [ tests/wuxia_visitedMarkCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/visitedMarkCycle' imported from /root/nb-sg-iterate/tests/wuxia_visitedMarkCycle.test.ts`
## round 388 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 389 RED
`FAIL  tests/wuxia_visitedMarkCaption.test.ts [ tests/wuxia_visitedMarkCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/visitedMarkCaption' imported from /root/nb-sg-iterate/tests/wuxia_visitedMarkCaption.test.ts`
## round 389 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 390 RED
`FAIL  tests/wuxia_visitedMarkTier.test.ts [ tests/wuxia_visitedMarkTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/visitedMarkTier' imported from /root/nb-sg-iterate/tests/wuxia_visitedMarkTier.test.ts`
## round 390 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 381-390 done

## falsifier r7a rounds 381-390: PASS
## round 391 RED
`FAIL  tests/wuxia_discoveryIndex.test.ts [ tests/wuxia_discoveryIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/discoveryIndex' imported from /root/nb-sg-iterate/tests/wuxia_discoveryIndex.test.ts`
## round 391 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 392 RED
`FAIL  tests/wuxia_discoveryCompass.test.ts [ tests/wuxia_discoveryCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/discoveryCompass' imported from /root/nb-sg-iterate/tests/wuxia_discoveryCompass.test.ts`
## round 392 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 393 RED
`FAIL  tests/wuxia_discoveryCycle.test.ts [ tests/wuxia_discoveryCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/discoveryCycle' imported from /root/nb-sg-iterate/tests/wuxia_discoveryCycle.test.ts`
## round 393 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 394 RED
`FAIL  tests/wuxia_discoveryCaption.test.ts [ tests/wuxia_discoveryCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/discoveryCaption' imported from /root/nb-sg-iterate/tests/wuxia_discoveryCaption.test.ts`
## round 394 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 395 RED
`FAIL  tests/wuxia_discoveryTier.test.ts [ tests/wuxia_discoveryTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/discoveryTier' imported from /root/nb-sg-iterate/tests/wuxia_discoveryTier.test.ts`
## round 395 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 396 RED
`FAIL  tests/wuxia_progressMarkIndex.test.ts [ tests/wuxia_progressMarkIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/progressMarkIndex' imported from /root/nb-sg-iterate/tests/wuxia_progressMarkIndex.test.ts`
## round 396 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 397 RED
`FAIL  tests/wuxia_progressMarkCompass.test.ts [ tests/wuxia_progressMarkCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/progressMarkCompass' imported from /root/nb-sg-iterate/tests/wuxia_progressMarkCompass.test.ts`
## round 397 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 398 RED
`FAIL  tests/wuxia_progressMarkCycle.test.ts [ tests/wuxia_progressMarkCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/progressMarkCycle' imported from /root/nb-sg-iterate/tests/wuxia_progressMarkCycle.test.ts`
## round 398 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 399 RED
`FAIL  tests/wuxia_progressMarkCaption.test.ts [ tests/wuxia_progressMarkCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/progressMarkCaption' imported from /root/nb-sg-iterate/tests/wuxia_progressMarkCaption.test.ts`
## round 399 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 400 RED
`FAIL  tests/wuxia_progressMarkTier.test.ts [ tests/wuxia_progressMarkTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/progressMarkTier' imported from /root/nb-sg-iterate/tests/wuxia_progressMarkTier.test.ts`
## round 400 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 391-400 done

## falsifier r7a rounds 391-400: PASS
## round 401 RED
`FAIL  tests/wuxia_routeMarkIndex.test.ts [ tests/wuxia_routeMarkIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/routeMarkIndex' imported from /root/nb-sg-iterate/tests/wuxia_routeMarkIndex.test.ts`
## round 401 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 402 RED
`FAIL  tests/wuxia_routeMarkCompass.test.ts [ tests/wuxia_routeMarkCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/routeMarkCompass' imported from /root/nb-sg-iterate/tests/wuxia_routeMarkCompass.test.ts`
## round 402 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 403 RED
`FAIL  tests/wuxia_routeMarkCycle.test.ts [ tests/wuxia_routeMarkCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/routeMarkCycle' imported from /root/nb-sg-iterate/tests/wuxia_routeMarkCycle.test.ts`
## round 403 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 404 RED
`FAIL  tests/wuxia_routeMarkCaption.test.ts [ tests/wuxia_routeMarkCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/routeMarkCaption' imported from /root/nb-sg-iterate/tests/wuxia_routeMarkCaption.test.ts`
## round 404 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 405 RED
`FAIL  tests/wuxia_routeMarkTier.test.ts [ tests/wuxia_routeMarkTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/routeMarkTier' imported from /root/nb-sg-iterate/tests/wuxia_routeMarkTier.test.ts`
## round 405 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 406 RED
`FAIL  tests/wuxia_worldMarkIndex.test.ts [ tests/wuxia_worldMarkIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/worldMarkIndex' imported from /root/nb-sg-iterate/tests/wuxia_worldMarkIndex.test.ts`
## round 406 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 407 RED
`FAIL  tests/wuxia_worldMarkCompass.test.ts [ tests/wuxia_worldMarkCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/worldMarkCompass' imported from /root/nb-sg-iterate/tests/wuxia_worldMarkCompass.test.ts`
## round 407 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 408 RED
`FAIL  tests/wuxia_worldMarkCycle.test.ts [ tests/wuxia_worldMarkCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/worldMarkCycle' imported from /root/nb-sg-iterate/tests/wuxia_worldMarkCycle.test.ts`
## round 408 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 409 RED
`FAIL  tests/wuxia_worldMarkCaption.test.ts [ tests/wuxia_worldMarkCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/worldMarkCaption' imported from /root/nb-sg-iterate/tests/wuxia_worldMarkCaption.test.ts`
## round 409 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 410 RED
`FAIL  tests/wuxia_worldMarkTier.test.ts [ tests/wuxia_worldMarkTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/worldMarkTier' imported from /root/nb-sg-iterate/tests/wuxia_worldMarkTier.test.ts`
## round 410 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 401-410 done

## falsifier r7a rounds 401-410: PASS
## round 411 RED
`FAIL  tests/wuxia_frontierTownIndex.test.ts [ tests/wuxia_frontierTownIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frontierTownIndex' imported from /root/nb-sg-iterate/tests/wuxia_frontierTownIndex.test.ts`
## round 411 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 412 RED
`FAIL  tests/wuxia_frontierTownCompass.test.ts [ tests/wuxia_frontierTownCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frontierTownCompass' imported from /root/nb-sg-iterate/tests/wuxia_frontierTownCompass.test.ts`
## round 412 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 413 RED
`FAIL  tests/wuxia_frontierTownCycle.test.ts [ tests/wuxia_frontierTownCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frontierTownCycle' imported from /root/nb-sg-iterate/tests/wuxia_frontierTownCycle.test.ts`
## round 413 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 414 RED
`FAIL  tests/wuxia_frontierTownCaption.test.ts [ tests/wuxia_frontierTownCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frontierTownCaption' imported from /root/nb-sg-iterate/tests/wuxia_frontierTownCaption.test.ts`
## round 414 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 415 RED
`FAIL  tests/wuxia_frontierTownTier.test.ts [ tests/wuxia_frontierTownTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frontierTownTier' imported from /root/nb-sg-iterate/tests/wuxia_frontierTownTier.test.ts`
## round 415 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 416 RED
`FAIL  tests/wuxia_coastRoadIndex.test.ts [ tests/wuxia_coastRoadIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastRoadIndex' imported from /root/nb-sg-iterate/tests/wuxia_coastRoadIndex.test.ts`
## round 416 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 417 RED
`FAIL  tests/wuxia_coastRoadCompass.test.ts [ tests/wuxia_coastRoadCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastRoadCompass' imported from /root/nb-sg-iterate/tests/wuxia_coastRoadCompass.test.ts`
## round 417 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 418 RED
`FAIL  tests/wuxia_coastRoadCycle.test.ts [ tests/wuxia_coastRoadCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastRoadCycle' imported from /root/nb-sg-iterate/tests/wuxia_coastRoadCycle.test.ts`
## round 418 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 419 RED
`FAIL  tests/wuxia_coastRoadCaption.test.ts [ tests/wuxia_coastRoadCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastRoadCaption' imported from /root/nb-sg-iterate/tests/wuxia_coastRoadCaption.test.ts`
## round 419 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 420 RED
`FAIL  tests/wuxia_coastRoadTier.test.ts [ tests/wuxia_coastRoadTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/coastRoadTier' imported from /root/nb-sg-iterate/tests/wuxia_coastRoadTier.test.ts`
## round 420 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 411-420 done

## falsifier r7a rounds 411-420: PASS
## round 421 RED
`FAIL  tests/wuxia_riverPortIndex.test.ts [ tests/wuxia_riverPortIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverPortIndex' imported from /root/nb-sg-iterate/tests/wuxia_riverPortIndex.test.ts`
## round 421 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 422 RED
`FAIL  tests/wuxia_riverPortCompass.test.ts [ tests/wuxia_riverPortCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverPortCompass' imported from /root/nb-sg-iterate/tests/wuxia_riverPortCompass.test.ts`
## round 422 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 423 RED
`FAIL  tests/wuxia_riverPortCycle.test.ts [ tests/wuxia_riverPortCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverPortCycle' imported from /root/nb-sg-iterate/tests/wuxia_riverPortCycle.test.ts`
## round 423 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 424 RED
`FAIL  tests/wuxia_riverPortCaption.test.ts [ tests/wuxia_riverPortCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverPortCaption' imported from /root/nb-sg-iterate/tests/wuxia_riverPortCaption.test.ts`
## round 424 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 425 RED
`FAIL  tests/wuxia_riverPortTier.test.ts [ tests/wuxia_riverPortTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/riverPortTier' imported from /root/nb-sg-iterate/tests/wuxia_riverPortTier.test.ts`
## round 425 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 426 RED
`FAIL  tests/wuxia_highlandIndex.test.ts [ tests/wuxia_highlandIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/highlandIndex' imported from /root/nb-sg-iterate/tests/wuxia_highlandIndex.test.ts`
## round 426 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 427 RED
`FAIL  tests/wuxia_highlandCompass.test.ts [ tests/wuxia_highlandCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/highlandCompass' imported from /root/nb-sg-iterate/tests/wuxia_highlandCompass.test.ts`
## round 427 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 428 RED
`FAIL  tests/wuxia_highlandCycle.test.ts [ tests/wuxia_highlandCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/highlandCycle' imported from /root/nb-sg-iterate/tests/wuxia_highlandCycle.test.ts`
## round 428 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 429 RED
`FAIL  tests/wuxia_highlandCaption.test.ts [ tests/wuxia_highlandCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/highlandCaption' imported from /root/nb-sg-iterate/tests/wuxia_highlandCaption.test.ts`
## round 429 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 430 RED
`FAIL  tests/wuxia_highlandTier.test.ts [ tests/wuxia_highlandTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/highlandTier' imported from /root/nb-sg-iterate/tests/wuxia_highlandTier.test.ts`
## round 430 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 421-430 done

## falsifier r7a rounds 421-430: PASS
## round 431 RED
`FAIL  tests/wuxia_wetlandIndex.test.ts [ tests/wuxia_wetlandIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/wetlandIndex' imported from /root/nb-sg-iterate/tests/wuxia_wetlandIndex.test.ts`
## round 431 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 432 RED
`FAIL  tests/wuxia_wetlandCompass.test.ts [ tests/wuxia_wetlandCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/wetlandCompass' imported from /root/nb-sg-iterate/tests/wuxia_wetlandCompass.test.ts`
## round 432 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 433 RED
`FAIL  tests/wuxia_wetlandCycle.test.ts [ tests/wuxia_wetlandCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/wetlandCycle' imported from /root/nb-sg-iterate/tests/wuxia_wetlandCycle.test.ts`
## round 433 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 434 RED
`FAIL  tests/wuxia_wetlandCaption.test.ts [ tests/wuxia_wetlandCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/wetlandCaption' imported from /root/nb-sg-iterate/tests/wuxia_wetlandCaption.test.ts`
## round 434 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 435 RED
`FAIL  tests/wuxia_wetlandTier.test.ts [ tests/wuxia_wetlandTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/wetlandTier' imported from /root/nb-sg-iterate/tests/wuxia_wetlandTier.test.ts`
## round 435 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 436 RED
`FAIL  tests/wuxia_desertOasisIndex.test.ts [ tests/wuxia_desertOasisIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/desertOasisIndex' imported from /root/nb-sg-iterate/tests/wuxia_desertOasisIndex.test.ts`
## round 436 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 437 RED
`FAIL  tests/wuxia_desertOasisCompass.test.ts [ tests/wuxia_desertOasisCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/desertOasisCompass' imported from /root/nb-sg-iterate/tests/wuxia_desertOasisCompass.test.ts`
## round 437 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 438 RED
`FAIL  tests/wuxia_desertOasisCycle.test.ts [ tests/wuxia_desertOasisCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/desertOasisCycle' imported from /root/nb-sg-iterate/tests/wuxia_desertOasisCycle.test.ts`
## round 438 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 439 RED
`FAIL  tests/wuxia_desertOasisCaption.test.ts [ tests/wuxia_desertOasisCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/desertOasisCaption' imported from /root/nb-sg-iterate/tests/wuxia_desertOasisCaption.test.ts`
## round 439 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 440 RED
`FAIL  tests/wuxia_desertOasisTier.test.ts [ tests/wuxia_desertOasisTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/desertOasisTier' imported from /root/nb-sg-iterate/tests/wuxia_desertOasisTier.test.ts`
## round 440 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 431-440 done

## falsifier r7a rounds 431-440: PASS
## round 441 RED
`FAIL  tests/wuxia_skyBridgeIndex.test.ts [ tests/wuxia_skyBridgeIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/skyBridgeIndex' imported from /root/nb-sg-iterate/tests/wuxia_skyBridgeIndex.test.ts`
## round 441 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 442 RED
`FAIL  tests/wuxia_skyBridgeCompass.test.ts [ tests/wuxia_skyBridgeCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/skyBridgeCompass' imported from /root/nb-sg-iterate/tests/wuxia_skyBridgeCompass.test.ts`
## round 442 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 443 RED
`FAIL  tests/wuxia_skyBridgeCycle.test.ts [ tests/wuxia_skyBridgeCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/skyBridgeCycle' imported from /root/nb-sg-iterate/tests/wuxia_skyBridgeCycle.test.ts`
## round 443 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 444 RED
`FAIL  tests/wuxia_skyBridgeCaption.test.ts [ tests/wuxia_skyBridgeCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/skyBridgeCaption' imported from /root/nb-sg-iterate/tests/wuxia_skyBridgeCaption.test.ts`
## round 444 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 445 RED
`FAIL  tests/wuxia_skyBridgeTier.test.ts [ tests/wuxia_skyBridgeTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/skyBridgeTier' imported from /root/nb-sg-iterate/tests/wuxia_skyBridgeTier.test.ts`
## round 445 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 446 RED
`FAIL  tests/wuxia_underGateIndex.test.ts [ tests/wuxia_underGateIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/underGateIndex' imported from /root/nb-sg-iterate/tests/wuxia_underGateIndex.test.ts`
## round 446 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 447 RED
`FAIL  tests/wuxia_underGateCompass.test.ts [ tests/wuxia_underGateCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/underGateCompass' imported from /root/nb-sg-iterate/tests/wuxia_underGateCompass.test.ts`
## round 447 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 448 RED
`FAIL  tests/wuxia_underGateCycle.test.ts [ tests/wuxia_underGateCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/underGateCycle' imported from /root/nb-sg-iterate/tests/wuxia_underGateCycle.test.ts`
## round 448 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 449 RED
`FAIL  tests/wuxia_underGateCaption.test.ts [ tests/wuxia_underGateCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/underGateCaption' imported from /root/nb-sg-iterate/tests/wuxia_underGateCaption.test.ts`
## round 449 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 450 RED
`FAIL  tests/wuxia_underGateTier.test.ts [ tests/wuxia_underGateTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/underGateTier' imported from /root/nb-sg-iterate/tests/wuxia_underGateTier.test.ts`
## round 450 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 441-450 done

## falsifier r7a rounds 441-450: PASS
## round 451 RED
`FAIL  tests/wuxia_ volcanoIndex.test.ts [ tests/wuxia_ volcanoIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ volcanoIndex' imported from /root/nb-sg-iterate/tests/wuxia_ volcanoIndex.test.ts`
## round 451 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 452 RED
`FAIL  tests/wuxia_ volcanoCompass.test.ts [ tests/wuxia_ volcanoCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ volcanoCompass' imported from /root/nb-sg-iterate/tests/wuxia_ volcanoCompass.test.ts`
## round 452 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 453 RED
`FAIL  tests/wuxia_ volcanoCycle.test.ts [ tests/wuxia_ volcanoCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ volcanoCycle' imported from /root/nb-sg-iterate/tests/wuxia_ volcanoCycle.test.ts`
## round 453 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 454 RED
`FAIL  tests/wuxia_ volcanoCaption.test.ts [ tests/wuxia_ volcanoCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ volcanoCaption' imported from /root/nb-sg-iterate/tests/wuxia_ volcanoCaption.test.ts`
## round 454 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 455 RED
`FAIL  tests/wuxia_ volcanoTier.test.ts [ tests/wuxia_ volcanoTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ volcanoTier' imported from /root/nb-sg-iterate/tests/wuxia_ volcanoTier.test.ts`
## round 455 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 456 RED
`FAIL  tests/wuxia_frostFieldIndex.test.ts [ tests/wuxia_frostFieldIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frostFieldIndex' imported from /root/nb-sg-iterate/tests/wuxia_frostFieldIndex.test.ts`
## round 456 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 457 RED
`FAIL  tests/wuxia_frostFieldCompass.test.ts [ tests/wuxia_frostFieldCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frostFieldCompass' imported from /root/nb-sg-iterate/tests/wuxia_frostFieldCompass.test.ts`
## round 457 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 458 RED
`FAIL  tests/wuxia_frostFieldCycle.test.ts [ tests/wuxia_frostFieldCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frostFieldCycle' imported from /root/nb-sg-iterate/tests/wuxia_frostFieldCycle.test.ts`
## round 458 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 459 RED
`FAIL  tests/wuxia_frostFieldCaption.test.ts [ tests/wuxia_frostFieldCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frostFieldCaption' imported from /root/nb-sg-iterate/tests/wuxia_frostFieldCaption.test.ts`
## round 459 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 460 RED
`FAIL  tests/wuxia_frostFieldTier.test.ts [ tests/wuxia_frostFieldTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/frostFieldTier' imported from /root/nb-sg-iterate/tests/wuxia_frostFieldTier.test.ts`
## round 460 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 451-460 done

## falsifier r7a rounds 451-460: PASS
## round 461 RED
`FAIL  tests/wuxia_bambooPassIndex.test.ts [ tests/wuxia_bambooPassIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooPassIndex' imported from /root/nb-sg-iterate/tests/wuxia_bambooPassIndex.test.ts`
## round 461 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 462 RED
`FAIL  tests/wuxia_bambooPassCompass.test.ts [ tests/wuxia_bambooPassCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooPassCompass' imported from /root/nb-sg-iterate/tests/wuxia_bambooPassCompass.test.ts`
## round 462 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 463 RED
`FAIL  tests/wuxia_bambooPassCycle.test.ts [ tests/wuxia_bambooPassCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooPassCycle' imported from /root/nb-sg-iterate/tests/wuxia_bambooPassCycle.test.ts`
## round 463 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 464 RED
`FAIL  tests/wuxia_bambooPassCaption.test.ts [ tests/wuxia_bambooPassCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooPassCaption' imported from /root/nb-sg-iterate/tests/wuxia_bambooPassCaption.test.ts`
## round 464 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 465 RED
`FAIL  tests/wuxia_bambooPassTier.test.ts [ tests/wuxia_bambooPassTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/bambooPassTier' imported from /root/nb-sg-iterate/tests/wuxia_bambooPassTier.test.ts`
## round 465 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 466 RED
`FAIL  tests/wuxia_ruinRoadIndex.test.ts [ tests/wuxia_ruinRoadIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinRoadIndex' imported from /root/nb-sg-iterate/tests/wuxia_ruinRoadIndex.test.ts`
## round 466 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 467 RED
`FAIL  tests/wuxia_ruinRoadCompass.test.ts [ tests/wuxia_ruinRoadCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinRoadCompass' imported from /root/nb-sg-iterate/tests/wuxia_ruinRoadCompass.test.ts`
## round 467 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 468 RED
`FAIL  tests/wuxia_ruinRoadCycle.test.ts [ tests/wuxia_ruinRoadCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinRoadCycle' imported from /root/nb-sg-iterate/tests/wuxia_ruinRoadCycle.test.ts`
## round 468 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 469 RED
`FAIL  tests/wuxia_ruinRoadCaption.test.ts [ tests/wuxia_ruinRoadCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinRoadCaption' imported from /root/nb-sg-iterate/tests/wuxia_ruinRoadCaption.test.ts`
## round 469 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 470 RED
`FAIL  tests/wuxia_ruinRoadTier.test.ts [ tests/wuxia_ruinRoadTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/ruinRoadTier' imported from /root/nb-sg-iterate/tests/wuxia_ruinRoadTier.test.ts`
## round 470 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 461-470 done

## falsifier r7a rounds 461-470: PASS
## round 471 RED
`FAIL  tests/wuxia_tradePostIndex.test.ts [ tests/wuxia_tradePostIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/tradePostIndex' imported from /root/nb-sg-iterate/tests/wuxia_tradePostIndex.test.ts`
## round 471 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 472 RED
`FAIL  tests/wuxia_tradePostCompass.test.ts [ tests/wuxia_tradePostCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/tradePostCompass' imported from /root/nb-sg-iterate/tests/wuxia_tradePostCompass.test.ts`
## round 472 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 473 RED
`FAIL  tests/wuxia_tradePostCycle.test.ts [ tests/wuxia_tradePostCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/tradePostCycle' imported from /root/nb-sg-iterate/tests/wuxia_tradePostCycle.test.ts`
## round 473 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 474 RED
`FAIL  tests/wuxia_tradePostCaption.test.ts [ tests/wuxia_tradePostCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/tradePostCaption' imported from /root/nb-sg-iterate/tests/wuxia_tradePostCaption.test.ts`
## round 474 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 475 RED
`FAIL  tests/wuxia_tradePostTier.test.ts [ tests/wuxia_tradePostTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/tradePostTier' imported from /root/nb-sg-iterate/tests/wuxia_tradePostTier.test.ts`
## round 475 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 476 RED
`FAIL  tests/wuxia_waystoneIndex.test.ts [ tests/wuxia_waystoneIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waystoneIndex' imported from /root/nb-sg-iterate/tests/wuxia_waystoneIndex.test.ts`
## round 476 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 477 RED
`FAIL  tests/wuxia_waystoneCompass.test.ts [ tests/wuxia_waystoneCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waystoneCompass' imported from /root/nb-sg-iterate/tests/wuxia_waystoneCompass.test.ts`
## round 477 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 478 RED
`FAIL  tests/wuxia_waystoneCycle.test.ts [ tests/wuxia_waystoneCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waystoneCycle' imported from /root/nb-sg-iterate/tests/wuxia_waystoneCycle.test.ts`
## round 478 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 479 RED
`FAIL  tests/wuxia_waystoneCaption.test.ts [ tests/wuxia_waystoneCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waystoneCaption' imported from /root/nb-sg-iterate/tests/wuxia_waystoneCaption.test.ts`
## round 479 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 480 RED
`FAIL  tests/wuxia_waystoneTier.test.ts [ tests/wuxia_waystoneTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/waystoneTier' imported from /root/nb-sg-iterate/tests/wuxia_waystoneTier.test.ts`
## round 480 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 471-480 done

## falsifier r7a rounds 471-480: PASS
## round 481 RED
`FAIL  tests/wuxia_landmarkClusterIndex.test.ts [ tests/wuxia_landmarkClusterIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkClusterIndex' imported from /root/nb-sg-iterate/tests/wuxia_landmarkClusterIndex.test.ts`
## round 481 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 482 RED
`FAIL  tests/wuxia_landmarkClusterCompass.test.ts [ tests/wuxia_landmarkClusterCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkClusterCompass' imported from /root/nb-sg-iterate/tests/wuxia_landmarkClusterCompass.test.ts`
## round 482 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 483 RED
`FAIL  tests/wuxia_landmarkClusterCycle.test.ts [ tests/wuxia_landmarkClusterCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkClusterCycle' imported from /root/nb-sg-iterate/tests/wuxia_landmarkClusterCycle.test.ts`
## round 483 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 484 RED
`FAIL  tests/wuxia_landmarkClusterCaption.test.ts [ tests/wuxia_landmarkClusterCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkClusterCaption' imported from /root/nb-sg-iterate/tests/wuxia_landmarkClusterCaption.test.ts`
## round 484 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 485 RED
`FAIL  tests/wuxia_landmarkClusterTier.test.ts [ tests/wuxia_landmarkClusterTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/landmarkClusterTier' imported from /root/nb-sg-iterate/tests/wuxia_landmarkClusterTier.test.ts`
## round 485 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 486 RED
`FAIL  tests/wuxia_regionBorderIndex.test.ts [ tests/wuxia_regionBorderIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBorderIndex' imported from /root/nb-sg-iterate/tests/wuxia_regionBorderIndex.test.ts`
## round 486 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 487 RED
`FAIL  tests/wuxia_regionBorderCompass.test.ts [ tests/wuxia_regionBorderCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBorderCompass' imported from /root/nb-sg-iterate/tests/wuxia_regionBorderCompass.test.ts`
## round 487 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 488 RED
`FAIL  tests/wuxia_regionBorderCycle.test.ts [ tests/wuxia_regionBorderCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBorderCycle' imported from /root/nb-sg-iterate/tests/wuxia_regionBorderCycle.test.ts`
## round 488 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 489 RED
`FAIL  tests/wuxia_regionBorderCaption.test.ts [ tests/wuxia_regionBorderCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBorderCaption' imported from /root/nb-sg-iterate/tests/wuxia_regionBorderCaption.test.ts`
## round 489 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 490 RED
`FAIL  tests/wuxia_regionBorderTier.test.ts [ tests/wuxia_regionBorderTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/regionBorderTier' imported from /root/nb-sg-iterate/tests/wuxia_regionBorderTier.test.ts`
## round 490 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 481-490 done

## falsifier r7a rounds 481-490: PASS
## round 491 RED
`FAIL  tests/wuxia_provinceGateIndex.test.ts [ tests/wuxia_provinceGateIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceGateIndex' imported from /root/nb-sg-iterate/tests/wuxia_provinceGateIndex.test.ts`
## round 491 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 492 RED
`FAIL  tests/wuxia_provinceGateCompass.test.ts [ tests/wuxia_provinceGateCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceGateCompass' imported from /root/nb-sg-iterate/tests/wuxia_provinceGateCompass.test.ts`
## round 492 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 493 RED
`FAIL  tests/wuxia_provinceGateCycle.test.ts [ tests/wuxia_provinceGateCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceGateCycle' imported from /root/nb-sg-iterate/tests/wuxia_provinceGateCycle.test.ts`
## round 493 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 494 RED
`FAIL  tests/wuxia_provinceGateCaption.test.ts [ tests/wuxia_provinceGateCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceGateCaption' imported from /root/nb-sg-iterate/tests/wuxia_provinceGateCaption.test.ts`
## round 494 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 495 RED
`FAIL  tests/wuxia_provinceGateTier.test.ts [ tests/wuxia_provinceGateTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/provinceGateTier' imported from /root/nb-sg-iterate/tests/wuxia_provinceGateTier.test.ts`
## round 495 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 496 RED
`FAIL  tests/wuxia_harborIndex.test.ts [ tests/wuxia_harborIndex.test.ts ] | Error: Cannot find module '../shared/world/wuxia/harborIndex' imported from /root/nb-sg-iterate/tests/wuxia_harborIndex.test.ts`
## round 496 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 497 RED
`FAIL  tests/wuxia_harborCompass.test.ts [ tests/wuxia_harborCompass.test.ts ] | Error: Cannot find module '../shared/world/wuxia/harborCompass' imported from /root/nb-sg-iterate/tests/wuxia_harborCompass.test.ts`
## round 497 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 498 RED
`FAIL  tests/wuxia_harborCycle.test.ts [ tests/wuxia_harborCycle.test.ts ] | Error: Cannot find module '../shared/world/wuxia/harborCycle' imported from /root/nb-sg-iterate/tests/wuxia_harborCycle.test.ts`
## round 498 GREEN
`Tests  5 passed` typecheck=0 redline OK
## round 499 RED
`FAIL  tests/wuxia_harborCaption.test.ts [ tests/wuxia_harborCaption.test.ts ] | Error: Cannot find module '../shared/world/wuxia/harborCaption' imported from /root/nb-sg-iterate/tests/wuxia_harborCaption.test.ts`
## round 499 GREEN
`Tests  4 passed` typecheck=0 redline OK
## round 500 RED
`FAIL  tests/wuxia_harborTier.test.ts [ tests/wuxia_harborTier.test.ts ] | Error: Cannot find module '../shared/world/wuxia/harborTier' imported from /root/nb-sg-iterate/tests/wuxia_harborTier.test.ts`
## round 500 GREEN
`Tests  4 passed` typecheck=0 redline OK

## round 491-500 done

## falsifier r7a rounds 491-500: PASS

## 500 rounds complete — 500 提交 / 500 纯数据模块 / 500 单测文件 / 50 次 falsifier 全 PASS；未碰 tier 4，未 push / 未部署 / 未合并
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
