# 深潜：10 套四色竖向渐变

来源是 [@yasirahmadnoori 的 10 张效果卡](https://x.com/yasirahmadnoori/status/2128422484319838301)（2026-12-03）。系列名是 “ocean_depth, one dive, ten depths”。每张卡一个深度，4 个色标，角度都是 180°，停靠在 0% / 33% / 67% / 100%。

数据在 `visual/ocean-palettes.json`。查询：

```bash
python3 scripts/theme.py --ocean
python3 scripts/theme.py --ocean-pick "珊瑚"
python3 scripts/theme.py --ocean coral-reef
```

`--swatch-from` / `--swatch-via-1` / `--swatch-via-2` / `--swatch-to` 是卡片上的原色。`--gradient` 是 `linear-gradient(180deg, FROM 0%, VIA1 33%, VIA2 67%, TO 100%)`。`--background` 用 TO，因为卡上的名字就坐在这一层。

## 和另外两套不是一回事
中国传统色是面积比。深时是地球时刻，停靠点均匀，不标百分比。深潜是一次下潜的 10 个深度，停靠点按卡片写成 0 / 33 / 67 / 100。潜水、珊瑚、水母、鲸、海岸、水族、水下摄影用深潜。地球史里的浅海仍用深时。茶、瓷、园林、节气、文博、国潮用传统色。一页只用其中一套。

只说「海洋」时先 `--ocean` 看 10 个深度，再按深度选，不要把 10 套叠成一条彩虹。

## 怎么铺
- FROM 在顶，TO 在底。两个 VIA 只给中间那一张画面（礁、鲸、水母、烟囱），不要拆成四个按钮。
- 正文坐在 TO 上。日光和浅水的底是亮的，字用深色；千米以下的底已经很暗，字用浅色。脚本会选过 AA 的那一个。
- 渐变是水，不为了对比度去改这四个色。按钮从 FROM 和两个 VIA 里挑还能当控件的那个。
- 板上没有的色相，语义色退回正文色，状态靠图标和文字。
- 温度、气压和光写在 `conditions` 里，可以当这一深度的一行说明，不要改成另一套颜色。

## 10 个深度
| 套 | 深度 | 状况 | 底色 TO |
|---|---|---|---|
| 日光 Sunlit | 0 m | 27 °C · 1 atm · 100% light | `#95edd8` |
| 浅水 Shallows | 10 m | 26 °C · 2 atm · 45% light | `#5ce4f0` |
| 珊瑚礁 Coral Reef | 30 m | 24 °C · 4 atm · 15% light | `#15baf1` |
| 开阔蓝 Open Blue | 100 m | 18 °C · 11 atm · 1% light | `#137ce1` |
| 鲸潜 Whale Dive | 300 m | 12 °C · 31 atm · 0.1% light | `#0248b9` |
| 水母漂 Jelly Drift | 600 m | 7 °C · 61 atm · 0.01% light | `#0e2484` |
| 午夜 Midnight | 1,000 m | 4 °C · 101 atm · 0% light | `#101462` |
| 深渊 Abyss | 2,000 m | 3 °C · 201 atm · 0% light | `#07144b` |
| 黑烟囱 Black Smokers | 3,500 m | 2 °C · 351 atm · 400 °C vents | `#00113a` |
| 挑战者深渊 Challenger Deep | 10,935 m | 1 °C · 1,094 atm · 0% light | `#000b26` |
