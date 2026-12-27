# 胡了卜「薄荷海风」设计令牌（T312）

来源：方向 2 概念稿 dir-2-seaside-lobby.png（2026-12-16 Lee 拍板）。
约束：粗深可可描边、高饱和、软阴影、矢量插画风；组件全部无字透明底，中文由引擎 Label 渲染。

## 色板

| 令牌 | 色值 | 用途 |
| --- | --- | --- |
| sea-turquoise | #2FB9CE | 海水主色、btn-blue、入口卡（挑战） |
| sea-deep | #1E8FA8 | 海面暗部、toast 底、深水投影 |
| coral | #FF6B5E | 珊瑚红强调、btn-pink、关闭钮、入口卡（图鉴） |
| coral-deep | #F04A3E | 珊瑚按下态、危险操作 |
| banana | #FFC93C | 香蕉黄主按钮、徽章、入口卡（教学） |
| banana-deep | #F5A623 | 主按钮按下态 |
| cream | #FFF3DC | 卡片/面板/底导航主体 |
| sand | #F2D8A4 | 沙滩、次级底 |
| wood-cream | #F6E3C0 | 木栈道、分隔条 |
| leaf | #7AC74F | btn-green、芽苗图标 |
| jade | #1E9E6A | 牌侧/牌背（沿用 tiles-v3 翡翠绿） |
| jade-deep | #16794F | 牌侧暗部 |
| ink | #3B2A20 | 描边与正文文字（深可可） |
| paper | #FFFFFF | 反白文字、图标高光 |

## 形状与效果

- 描边：ink 3–6px（390 设计宽度下），图标/小钮 3px、按钮/卡片 4px、面板 6px。
- 圆角：主按钮 22px、次按钮/卡片 18px、面板 24px、徽章/胶囊全圆角。
- 阴影：软投影 0 4px 0 rgba(59,42,32,0.25)；悬浮卡 0 6px 12px rgba(30,143,168,0.18)。
- 按钮态：正常高光顶缘 8%；按下整体下移 2px 并用 deep 色；禁用降饱和 40%。
- 文字：标题 28–34px 粗体 ink（深底反白 paper）；正文 15–18px；标签 13–15px。
- 吉祥物：粉色萝卜 + 红白条纹泳圈（登录观赏位与提示气泡用）。
- 牌：Q 版立体厚牌，奶油牌面 + 翡翠绿牌侧，堆叠靠侧边厚度、投影与错位表达，不动 tiles-v3。

## 与组件键的对应

btn-primary=banana、btn-secondary=cream、btn-green=leaf、btn-blue=sea-turquoise、btn-pink=coral、btn-purple=柔紫（保留键位备用）、btn-close=coral 圆钮、btn-back=sea-turquoise 圆钮；card/panel-large/bottom-nav=cream；entry-bar=sea-turquoise；badge=banana；toast=sea-deep。

