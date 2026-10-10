# 音频素材说明

- 本目录 WAV 由项目内 `apps/game/mahjong-roguelike/scripts/generate-hulebu-m2-audio.cjs` 确定性合成，无外部采样、歌曲或人声输入，可随项目修改、打包和发布。
- BGM（table.wav，8 秒无缝循环）：D 宫五声拨弦（Karplus-Strong 合成）旋律，配低音线条与软和声垫，茶馆静场氛围。
- 音效：木质瞬态 + 音高包络正弦谐波分层合成；吃/碰/杠/补杠为上行音组，胡/通关为五声琶音加和声尾，洗牌为牌洗噪声簇，失败为下行柔音。
- 来源标记：project-original。文件摘要、时长、总线和资源路径见 manifest.json。
- 替换正式录制素材时保持同名 WAV、manifest 键和时长契约不变，并更新 sha256。
- 生成器必须保持在游戏 scripts 目录，不得复制到 Cocos assets 中。
