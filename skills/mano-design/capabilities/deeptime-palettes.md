# 深时：10 套四色竖向渐变

来源是 [@Breajklo 的 10 张效果卡](https://x.com/Breajklo/status/2128452358619484545)（2026-12-03）。系列名是 “deep time, one planet, ten earths”。每张卡一个地球时刻，4 个色标，角度都是 180°。

数据在 `visual/deeptime-palettes.json`。查询：

```bash
python3 scripts/theme.py --deeptime
python3 scripts/theme.py --deeptime-pick "冰期"
python3 scripts/theme.py --deeptime molten
```

`--swatch-from` / `--swatch-via-1` / `--swatch-via-2` / `--swatch-to` 是卡片上的原色。`--gradient` 是 `linear-gradient(180deg, FROM, VIA1, VIA2, TO)`，色标均匀分布，没有去描照片里的停靠位置。`--background` 用 TO，因为卡上的名字就坐在这一层。

## 和传统色不是一套
中国传统色是面积比（背景 42 / 文本 16 / 主色 20 / 强调 13 / 辅助 9）。深时是一条从上到下的渐变。叙事、电影感、地球史、夜间城市用深时。茶、瓷、园林、节气、文博、国潮用传统色。潜水、珊瑚、水下用深潜（`capabilities/ocean-palettes.md`）。一页只用其中一套。

## 怎么铺
- FROM 在顶，TO 在底。两个 VIA 只给中间那一张画面（行星、浅滩、田、一盏灯），不要拆成四个按钮。
- 正文坐在 TO 上。底已经很暗时字用浅色；底是冰或麦田时字用深色。脚本会选过 AA 的那一个。
- 渐变是画面，不为了对比度去改这四个色。按钮从 FROM 和两个 VIA 里挑还能当控件的那个。熔融的按钮是中段的橙色，不是岩浆底本身。
- 板上没有的色相，语义色退回正文色，状态靠图标和文字。

## 10 个时刻
| 套 | 时刻 | 世界 | 底色 TO |
|---|---|---|---|
| 熔融 Molten | −4.5 B yr | 冥古宙岩浆海，一天 4–6 小时 | `#2a0f0f` |
| 初生 First Life | −3.5 B yr | 太古宙叠层石，还没有游离氧 | `#92bba2` |
| 氧气 Oxygen | −2.4 B yr | 元古宙，第一次有氧，铁开始锈 | `#c26248` |
| 雪球 Snowball | −650 M yr | 成冰纪，冰到赤道，平均约 −50 °C | `#7faad3` |
| 初眼 First Eyes | −520 M yr | 寒武纪生命爆发，三叶虫 | `#2e98b0` |
| 煤林 Coal Forest | −300 M yr | 石炭纪，氧约 35%，巨型昆虫 | `#141f14` |
| 末次日落 Last Sunset | −66 M yr | 白垩纪，10 km 小行星，一天 23.5 小时 | `#3a1e3c` |
| 冰期 Ice Age | −20 K yr | 更新世，海平面 −120 m，冷 6 °C | `#7884a6` |
| 收获 Harvest | −10 K yr | 全新世，最初的田，约 500 万人 | `#c9784a` |
| 今夜 Tonight | 0 yr | 今天，83 亿人，一天 24 小时 | `#16142c` |
