# T300：胡了卜正式级音频合成替换

- 任务编号：T300
- 负责人：Lee
- 日期：2026-10-10
- 优先级：P1
- 状态：进行中
- 背景：T299 落地的 13 个音频为占位级正弦叠加，听感单薄。HANDOFF 明确口径"音色为临时合成，可替换同名 WAV 并更新 manifest/hash 后重新验收"。本轮在完全不动音频服务、驱动、事件接线、时长和资源布局的前提下，把合成质量升级到正式可上线水平。
- 允许修改文件：
  - apps/game/mahjong-roguelike/scripts/generate-hulebu-m2-audio.cjs
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/audio/m2/*.wav
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/audio/m2/manifest.json
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/audio/m2/LICENSE.md
  - T300 任务/领取/进展文档与 docs:sync 自动摘要
- 不修改文件：
  - assets/scripts/audio/**（HulebuAudioService、CocosAudioDriver、HULEBU_AUDIO_CUES 一律不动）
  - GameSceneController.ts、玩法、存档、UI 资源
- 实现方式：
  1. BGM（table）改用 Karplus-Strong 拨弦合成：D 宫五声旋律 + 低音 + 软和声垫，8 秒无缝循环。
  2. SFX 改为分层合成：木质瞬态噪声 + 音高包络正弦谐波，组合音用小琶音，shuffle 用牌洗牌噪声簇。
  3. 全部 clip 峰值归一化（无削波），首尾样本归零，双次生成 SHA-256 一致。
  4. manifest 只更新 sha256；时长、gain、bus、loop、license 不变。
- 验收标准：
  - `hulebu-cocos-m2-audio` 全部通过（含"可解码、非静音、无削波"契约）。
  - 生成器连续两次运行输出字节一致。
  - 正式包 build 通过（音频资源 hash 进入 smoke 路径）。
- 验证方式：
  - node apps/game/mahjong-roguelike/scripts/generate-hulebu-m2-audio.cjs（×2 + hash 对比）
  - npm exec -w packages/shared vitest -- run hulebu-cocos-m2-audio hulebu-cocos-audio-driver
  - Cocos production build
  - npm run docs:sync；git diff --check
