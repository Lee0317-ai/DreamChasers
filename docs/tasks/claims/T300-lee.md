# T300：胡了卜正式级音频合成替换

- 任务：胡了卜正式级音频合成替换
- 领取人：Lee
- 领取时间：2026-10-10
- 状态：进行中
- 边界：只动生成器与生成的 WAV/manifest/LICENSE；音频服务、驱动、CUES、Controller、玩法、存档一律不动。
- 计划：Karplus-Strong 拨弦 BGM（D 宫五声、8 秒无缝循环）+ 分层合成 SFX（木质感瞬态、音高包络、洗牌噪声簇），峰值归一化，双次生成哈希一致。
- 验证：生成器双跑 hash 对比；hulebu-cocos-m2-audio / hulebu-cocos-audio-driver 全绿；production build；docs:sync。
