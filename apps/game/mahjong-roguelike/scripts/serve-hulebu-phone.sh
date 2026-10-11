#!/bin/sh
# 在局域网内提供胡了卜最新 production web-mobile 正式包，供手机真机验收。
# 用法：sh apps/game/mahjong-roguelike/scripts/serve-hulebu-phone.sh
# 要求：手机与 Mac 连同一 Wi-Fi；如防火墙弹窗请选择"允许"。
set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BUILD="$ROOT/cocos/hulebu-cocos-3.8.8/build/production/web-mobile"
if [ ! -f "$BUILD/index.html" ]; then
  echo "未找到正式包：$BUILD"
  echo "请先构建：env -u ELECTRON_RUN_AS_NODE node apps/game/mahjong-roguelike/scripts/build-hulebu-cocos.cjs"
  exit 1
fi
IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo 127.0.0.1)"
echo ""
echo "  手机（同一 Wi-Fi）浏览器打开：  http://$IP:8770/"
echo "  Ctrl+C 停止服务"
echo ""
cd "$BUILD"
exec python3 -m http.server 8770 --bind 0.0.0.0
