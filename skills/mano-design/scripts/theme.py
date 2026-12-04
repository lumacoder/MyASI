#!/usr/bin/env python3
"""主题选择与 token 输出（未指定主题时用）。纯标准库。

  python3 scripts/theme.py --list
  python3 scripts/theme.py --pick "商户治理 运营后台 工作流" [--mode Operate]   # 按行业/受众/模式打分推荐，附理由
  python3 scripts/theme.py --css signal-blue                                    # 输出 :root / .dark CSS 变量（shadcn 命名）
  python3 scripts/theme.py --palettes                                           # 16 套中国传统色模板
  python3 scripts/theme.py --palette-pick "国潮 海报"                            # 按气质/用途挑传统色
  python3 scripts/theme.py --palette guo-chao-jin-zhu                           # 面积比 + 原色 + 过 AA 的明暗 token
  python3 scripts/theme.py --deeptime                                           # 10 套深时四色渐变
  python3 scripts/theme.py --deeptime-pick "冰期"                               # 按世界挑一套
  python3 scripts/theme.py --deeptime molten                                    # 180° 渐变 + 坐在 TO 上的明暗 token
  python3 scripts/theme.py --ocean                                              # 10 套深潜四色渐变
  python3 scripts/theme.py --ocean-pick "珊瑚"                                  # 按深度挑一套
  python3 scripts/theme.py --ocean coral-reef                                   # 0/33/67/100 的 180° 渐变
  python3 scripts/theme.py --glass                                              # 10 套液态玻璃五阶
  python3 scripts/theme.py --glass-pick "青柠"                                  # 按色相挑一套
  python3 scripts/theme.py --glass frost                                        # 雾面打底，色核当控件
  python3 scripts/theme.py --check                                              # 主题、传统色、深时、深潜、液态玻璃 WCAG 实测，失败退出 1
"""
import argparse
import json
import sys

sys.dont_write_bytecode = True
from _common import ROOT, utf8_stdio  # noqa: E402

THEMES = ROOT / "visual" / "themes.json"
PALETTES = ROOT / "visual" / "chinese-palettes.json"
DEEPTIME = ROOT / "visual" / "deeptime-palettes.json"
OCEAN = ROOT / "visual" / "ocean-palettes.json"
GLASS = ROOT / "visual" / "liquid-glass.json"
GLASS_STEPS = ("mist", "veil", "glow", "tint", "core")
ROLES = ("background", "ink", "primary", "accent", "auxiliary")
TEXT_PAIRS = [("foreground", "background", 4.5), ("foreground", "card", 4.5), ("muted-foreground", "background", 4.5),
              ("muted-foreground", "card", 4.5), ("muted-foreground", "muted", 4.0), ("primary-foreground", "primary", 4.5),
              ("success", "background", 4.5), ("warning", "background", 4.5), ("danger", "background", 4.5), ("info", "background", 4.5),
              ("primary", "background", 3.0), ("ring", "background", 3.0)]


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(c):
    def ch(x):
        x /= 255
        return x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(v) for v in rgb(c))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)


def load():
    return json.loads(THEMES.read_text(encoding="utf-8"))["themes"]


def check(themes):
    errs = []
    for t in themes:
        for mode in ("light", "dark"):
            tok = t[mode]
            for fg, bg, need in TEXT_PAIRS:
                if fg in tok and bg in tok:
                    r = contrast(tok[fg], tok[bg])
                    if r < need:
                        errs.append(f"{t['id']}.{mode}: {fg} on {bg} = {r:.2f} < {need}")
            for c in tok.get("chart", []):
                if contrast(c, tok["background"]) < 3.0:
                    errs.append(f"{t['id']}.{mode}: chart {c} on background < 3")
    return errs


def pick(themes, text, mode=None):
    text = text.lower()
    rows = []
    for t in themes:
        f = t["fits"]
        hits = [w for w in f["industries"] + f["audiences"] if any(k and k.lower() in text for k in w.replace("/", " ").replace("（", " ").replace("）", " ").split())]
        score = 2 * len(hits) + (2 if mode and mode in f["modes"] else 0)
        if any(k in text for k in t["avoid"].split("（")[0].split("、")):
            score -= 1
        rows.append((score, t["id"], hits, t))
    rows.sort(key=lambda r: -r[0])
    return [{"id": i, "score": s, "matched": h, "metaphor": t["metaphor"], "avoid": t["avoid"]} for s, i, h, t in rows[:3]]


def load_palettes():
    return json.loads(PALETTES.read_text(encoding="utf-8"))


def hexof(c):
    return "#" + "".join("{:02x}".format(max(0, min(255, int(round(v))))) for v in c)


def mix(a, b, t):
    ra, rb = rgb(a), rgb(b)
    return hexof(tuple(x + (y - x) * t for x, y in zip(ra, rb)))


def ensure(color, bg, need, toward):
    """把 color 往 toward 推，直到它和 bg 的对比达到 need。返回 (hex, 混合比例)。"""
    if contrast(color, bg) >= need - 1e-9:
        return color, 0.0
    lo, hi, best = 0.0, 1.0, toward
    for _ in range(20):
        mid = (lo + hi) / 2
        c = mix(color, toward, mid)
        if contrast(c, bg) >= need:
            best, hi = c, mid
        else:
            lo = mid
    return best, hi


def hue_sat(h):
    r, g, b = [v / 255.0 for v in rgb(h)]
    mx, mn = max(r, g, b), min(r, g, b)
    d = mx - mn
    sat = 0 if mx == 0 else d / mx
    if d < 1e-6:
        return None, sat
    if mx == r:
        H = ((g - b) / d) % 6
    elif mx == g:
        H = (b - r) / d + 2
    else:
        H = (r - g) / d + 4
    return H * 60, sat


def role_map(p):
    return {c["role"]: c for c in p["colors"]}


def body_hex(p):
    """正文色：文本色达标就用它；不够就用板上已达标的最深色；再不够就把文本色压暗。"""
    rm = role_map(p)
    bg, ink = rm["background"]["hex"], rm["ink"]["hex"]
    override = p.get("body")
    if override and contrast(override["hex"], bg) >= 4.5:
        return override["hex"], override["name"]
    if contrast(ink, bg) >= 4.5:
        return ink, rm["ink"]["name"]
    passing = [c for c in p["colors"] if c["role"] != "background" and contrast(c["hex"], bg) >= 4.5]
    if passing:
        chosen = min(passing, key=lambda c: lum(c["hex"]))
        return chosen["hex"], chosen["name"]
    return ensure(ink, bg, 4.5, "#000000")[0], rm["ink"]["name"]


def button_fill(rm, bg):
    """按钮填色。主色只要稍压就能过 AA 就留作按钮；浅色主色继续铺面，按钮改强调或辅助。"""
    limits = (("primary", 0.36), ("accent", 0.22), ("auxiliary", 0.22))
    fallback = None
    for key, limit in limits:
        src = rm[key]["hex"]
        pressed, t = ensure(src, "#ffffff", 4.5, "#000000")
        if contrast(pressed, bg) < 3.0:
            pressed, t2 = ensure(pressed, bg, 3.0, "#000000")
            t = max(t, t2)
            if contrast("#ffffff", pressed) < 4.5:
                pressed, t3 = ensure(pressed, "#ffffff", 4.5, "#000000")
                t = max(t, t3)
        if fallback is None or t < fallback[0]:
            fallback = (t, key, pressed)
        # 压完仍发灰的主色是铺面，不当按钮
        if t <= limit and not (key == "primary" and hue_sat(pressed)[1] < 0.25):
            return key, pressed, t
    return fallback[1], fallback[2], fallback[0]


def paint_semantic(rm, bg, foreground, light):
    """成功/警告/危险/信息优先复用板上已有的色相，不另借一套荧光色。板上没有就退回正文色。"""
    groups = {"success": [], "warning": [], "danger": [], "info": []}
    for key in ("primary", "accent", "auxiliary", "ink"):
        hx = rm[key]["hex"]
        H, sat = hue_sat(hx)
        if H is None or sat < 0.25:
            continue
        if 75 <= H < 165:
            groups["success"].append((sat, hx))
        elif 28 <= H < 75:
            groups["warning"].append((sat, hx))
        elif H < 18 or H >= 345:
            groups["danger"].append((sat, hx))
        elif 190 <= H < 270:
            groups["info"].append((sat, hx))
    toward = "#000000" if light else "#ffffff"
    out = {}
    for name, items in groups.items():
        out[name] = ensure(max(items)[1], bg, 4.5, toward)[0] if items else foreground
    return out


def chart_colors(rm, bg, light):
    toward = "#000000" if light else "#ffffff"
    cols = []
    for key in ("primary", "accent", "auxiliary", "ink"):
        c = ensure(rm[key]["hex"], bg, 3.0, toward)[0]
        if c not in cols:
            cols.append(c)
    return cols


def secondary(fg, bg, card, muted):
    best, lo, hi = fg, 0.0, 0.85
    for _ in range(16):
        mid = (lo + hi) / 2
        c = mix(fg, bg, mid)
        if contrast(c, bg) >= 4.5 and contrast(c, card) >= 4.5 and contrast(c, muted) >= 4.0:
            best, lo = c, mid
        else:
            hi = mid
    return best


def derive(p):
    """从五角色原色推出明暗两套可直接用的 token。--swatch-* 永远是卡片上的原色。"""
    rm = role_map(p)
    bg = rm["background"]["hex"]
    fg, fg_name = body_hex(p)
    card = mix(bg, "#ffffff", 0.55)
    muted = mix(bg, fg, 0.07)
    btn_key, primary, shift = button_fill(rm, bg)
    sem = paint_semantic(rm, bg, fg, True)
    light = {
        "background": bg, "foreground": fg, "card": card, "muted": muted,
        "muted-foreground": secondary(fg, bg, card, muted),
        "border": mix(bg, fg, 0.16), "primary": primary, "primary-foreground": "#ffffff",
        "accent": mix(bg, rm["accent"]["hex"], 0.14),
        "ring": primary if contrast(primary, bg) >= 3 else ensure(primary, bg, 3, "#000000")[0],
        "success": sem["success"], "warning": sem["warning"], "danger": sem["danger"], "info": sem["info"],
        "chart": chart_colors(rm, bg, True),
    }
    darkest = min((c["hex"] for c in p["colors"]), key=lum)
    page = ensure(mix(darkest, "#14120f", 0.58), bg, 4.5, "#000000")[0]
    paper = bg if contrast(bg, page) >= 4.5 else ensure(bg, page, 4.5, "#ffffff")[0]
    dcard, dmuted = mix(page, paper, 0.08), mix(page, paper, 0.14)
    src = rm[btn_key]["hex"]
    dprimary = ensure(src, page, 4.5, "#ffffff")[0]
    dpf = page if contrast(page, dprimary) >= 4.5 else ensure("#14120f", dprimary, 4.5, "#000000")[0]
    dsem = paint_semantic(rm, page, paper, False)
    dark = {
        "background": page, "foreground": paper, "card": dcard, "muted": dmuted,
        "muted-foreground": secondary(paper, page, dcard, dmuted),
        "border": mix(page, paper, 0.18), "primary": dprimary, "primary-foreground": dpf,
        "accent": mix(page, rm["accent"]["hex"], 0.28),
        "ring": dprimary if contrast(dprimary, page) >= 3 else ensure(dprimary, page, 3, "#ffffff")[0],
        "success": dsem["success"], "warning": dsem["warning"], "danger": dsem["danger"], "info": dsem["info"],
        "chart": chart_colors(rm, page, False),
    }
    for c in p["colors"]:
        light["swatch-" + c["role"]] = dark["swatch-" + c["role"]] = c["hex"]
    return light, dark, {"body": fg_name, "button": btn_key, "button_shift": round(shift, 2)}


def check_palettes(doc=None):
    doc = doc or load_palettes()
    errs = []
    if sum(r["percent"] for r in doc["ratio"]) != 100:
        errs.append("面积比合计不是 100")
    if len(doc["palettes"]) != 16:
        errs.append("配色应有 16 套，实际 %d" % len(doc["palettes"]))
    if len({p["id"] for p in doc["palettes"]}) != len(doc["palettes"]):
        errs.append("配色 id 重复")
    by = {}
    for p in doc["palettes"]:
        by[p["id"]] = p
        if [c["role"] for c in p["colors"]] != list(ROLES):
            errs.append("%s 角色顺序不对" % p["id"])
        for c in p["colors"]:
            if len(c["hex"]) != 7 or not c["hex"].startswith("#"):
                errs.append("%s %s hex 非法" % (p["id"], c["name"]))
        if p["book"] not in doc["books"]:
            errs.append("%s 未知书目 %s" % (p["id"], p["book"]))
        light, dark, _meta = derive(p)
        errs.extend(check([{"id": p["id"], "light": light, "dark": dark}]))
        for c in p["colors"]:
            if light.get("swatch-" + c["role"]) != c["hex"]:
                errs.append("%s 丢了原色 %s" % (p["id"], c["role"]))
    expect = {
        "qing-chu-yu-lan": "#2b333e",
        "chun-rong": "#4d4030",
        "qiu-shi": "#4d4030",
    }
    for pid, hx in expect.items():
        if pid in by and derive(by[pid])[0]["foreground"] != hx:
            errs.append("%s 正文色应为 %s" % (pid, hx))
    if "guo-chao-jin-zhu" in by:
        light, _dark, meta = derive(by["guo-chao-jin-zhu"])
        if light.get("swatch-primary") != "#ffd111":
            errs.append("国潮金朱应保留藤黄原色")
        if light["primary"] == "#ffd111" or meta["button"] != "accent":
            errs.append("藤黄铺面，国潮金朱的按钮应改用强调色")
    return errs


def palette_pick(doc, text):
    text = text.lower()
    rows = []
    for p in doc["palettes"]:
        hits = [w for w in p["fits"] if w.lower() in text]
        score = 3 * len(hits) + (6 if p["name"] in text else 0) + (4 if p["temperament"] in text else 0)
        rows.append((score, hits, p))
    rows = [r for r in rows if r[0] > 0]
    rows.sort(key=lambda r: -r[0])
    return [{"id": p["id"], "name": p["name"], "score": s, "matched": hits, "temperament": p["temperament"],
             "metaphor": p["metaphor"], "specimen": p["specimen"]} for s, hits, p in rows[:3]]


def palette_css(doc, p):
    light, dark, meta = derive(p)
    book = doc["books"][p["book"]]
    ratio = " / ".join("%s %d" % (r["zh"], r["percent"]) for r in doc["ratio"])
    head = "\n".join([
        "/* %s（%s）%s — %s */" % (p["name"], p["id"], p["temperament"], p["metaphor"]),
        "/* %s · %s */" % (book["series"], book["title"]),
        "/* 面积比 %s。--swatch-* 是卡片原色；--primary 是过 AA 的按钮，浅色主色不一定等于它。 */" % ratio,
        "/* 正文：%s。按钮角色：%s。 */" % (meta["body"], meta["button"]),
        "/* %s %s */" % (p["headline"], p["specimen"]),
    ])
    return head + "\n" + css({"id": p["id"], "metaphor": p["metaphor"], "light": light, "dark": dark})


def load_deeptime():
    return json.loads(DEEPTIME.read_text(encoding="utf-8"))


def deeptime_stops(p):
    return [("from", p["from"]), ("via-1", p["via"][0]), ("via-2", p["via"][1]), ("to", p["to"])]


def ensure_away(color, bg, need):
    """往对比度升高的方向推。浅底不把色标再推向白。"""
    if contrast(color, bg) >= need - 1e-9:
        return color
    options = []
    for toward in ("#000000", "#ffffff"):
        c, t = ensure(color, bg, need, toward)
        if contrast(c, bg) >= need - 1e-9:
            options.append((t, c))
    return min(options)[1] if options else color


def ink_for(bg):
    light, dark = "#f6f3ee", "#16140f"
    if contrast(light, bg) >= 4.5 and contrast(light, bg) >= contrast(dark, bg):
        return light
    if contrast(dark, bg) >= 4.5:
        return dark
    toward = "#ffffff" if contrast(light, bg) >= contrast(dark, bg) else "#000000"
    return ensure(light if toward == "#ffffff" else dark, bg, 4.5, toward)[0]


def fit_button(candidates, bg):
    best = None
    for key, src in candidates:
        dark_fill, t_dark = ensure(src, "#ffffff", 4.5, "#000000")
        if contrast(dark_fill, bg) < 3.0:
            dark_fill, t_more = ensure(dark_fill, bg, 3.0, "#000000")
            t_dark = max(t_dark, t_more)
        light_fill, t_light = ensure(src, "#16140f", 4.5, "#ffffff")
        if contrast(light_fill, bg) < 3.0:
            light_fill, t_more = ensure(light_fill, bg, 3.0, "#ffffff")
            t_light = max(t_light, t_more)
        if t_dark <= t_light:
            fill, shift, label = dark_fill, t_dark, "#ffffff"
        else:
            fill, shift, label = light_fill, t_light, "#16140f"
        if contrast(label, fill) < 4.5 or contrast(fill, bg) < 3.0:
            continue
        if best is None or shift < best[0]:
            best = (shift, key, fill, label)
    return best


def derive_deeptime(p):
    """底色用 TO。渐变保持 180° 原色，不为了对比度改地球的颜色。"""
    named = deeptime_stops(p)
    bg = p["to"]
    fg = ink_for(bg)
    # 卡片比底更靠向字的反方向，避免一抬升就把对比度吃掉
    card = mix(bg, "#000000" if lum(fg) > lum(bg) else "#ffffff", 0.05)
    muted = mix(bg, "#000000" if lum(fg) > lum(bg) else "#ffffff", 0.08)
    fg = ensure_away(fg, card, 4.5)
    fg = ensure_away(fg, muted, 4.5)
    picked = fit_button(named[:3], bg)
    if picked is None:
        picked = (0, "to", ensure(p["to"], "#ffffff", 4.5, "#000000")[0], "#ffffff")
    _shift, btn_key, primary, pfg = picked
    groups = {"success": [], "warning": [], "danger": [], "info": []}
    for _key, hx in named:
        H, sat = hue_sat(hx)
        if H is None or sat < 0.25:
            continue
        if 75 <= H < 165:
            groups["success"].append((sat, hx))
        elif 28 <= H < 75:
            groups["warning"].append((sat, hx))
        elif H < 18 or H >= 345:
            groups["danger"].append((sat, hx))
        elif 190 <= H < 270:
            groups["info"].append((sat, hx))
    sem = {name: ensure(max(items)[1], bg, 4.5, "#000000" if lum(bg) > lum(fg) else "#ffffff")[0] if items else fg
           for name, items in groups.items()}
    charts = []
    for _key, hx in named:
        c = ensure_away(hx, bg, 3.0)
        if c not in charts:
            charts.append(c)
    light = {
        "background": bg, "foreground": fg, "card": card, "muted": muted,
        "muted-foreground": secondary(fg, bg, card, muted),
        "border": mix(bg, fg, 0.18), "primary": primary, "primary-foreground": pfg,
        "accent": mix(bg, p["via"][1], 0.18),
        "ring": primary, "success": sem["success"], "warning": sem["warning"],
        "danger": sem["danger"], "info": sem["info"], "chart": charts,
        "gradient": "linear-gradient(180deg, %s, %s, %s, %s)" % (p["from"], p["via"][0], p["via"][1], p["to"]),
    }
    darkest = min((hx for _k, hx in named), key=lum)
    lightest = max((hx for _k, hx in named), key=lum)
    page = darkest if contrast(lightest, darkest) >= 4.5 else ensure_away(mix(darkest, "#14120f", 0.5), lightest, 4.5)
    paper = lightest if contrast(lightest, page) >= 4.5 else ensure_away(lightest, page, 4.5)
    dcard = mix(page, "#000000" if lum(paper) > lum(page) else "#ffffff", 0.05)
    dmuted = mix(page, "#000000" if lum(paper) > lum(page) else "#ffffff", 0.08)
    paper = ensure_away(paper, dcard, 4.5)
    paper = ensure_away(paper, dmuted, 4.5)
    dpicked = fit_button(named[:3], page) or picked
    _dshift, _dkey, dprimary, dpfg = dpicked
    dsem = {name: ensure(max(items)[1], page, 4.5, "#ffffff")[0] if items else paper for name, items in groups.items()}
    dcharts = []
    for _key, hx in named:
        c = ensure_away(hx, page, 3.0)
        if c not in dcharts:
            dcharts.append(c)
    dark = {
        "background": page, "foreground": paper, "card": dcard, "muted": dmuted,
        "muted-foreground": secondary(paper, page, dcard, dmuted),
        "border": mix(page, paper, 0.2), "primary": dprimary, "primary-foreground": dpfg,
        "accent": mix(page, p["via"][1], 0.3),
        "ring": dprimary, "success": dsem["success"], "warning": dsem["warning"],
        "danger": dsem["danger"], "info": dsem["info"], "chart": dcharts,
        "gradient": light["gradient"],
    }
    for key, hx in named:
        light["swatch-" + key] = dark["swatch-" + key] = hx
    return light, dark, {"button": btn_key}


def check_deeptime(doc=None):
    doc = doc or load_deeptime()
    errs = []
    if doc.get("angle") != 180:
        errs.append("深时渐变角度应为 180")
    if len(doc["palettes"]) != 10:
        errs.append("深时应有 10 套，实际 %d" % len(doc["palettes"]))
    by = {}
    for p in doc["palettes"]:
        by[p["id"]] = p
        hx = [p["from"]] + list(p["via"]) + [p["to"]]
        if len(hx) != 4 or any(len(c) != 7 or not c.startswith("#") for c in hx):
            errs.append("%s 色标不是 4 个 hex" % p["id"])
            continue
        light, dark, _meta = derive_deeptime(p)
        errs.extend(check([{"id": "deeptime-" + p["id"], "light": light, "dark": dark}]))
        if light.get("swatch-to") != p["to"]:
            errs.append("%s 丢了 TO 原色" % p["id"])
        if p["from"] not in light.get("gradient", "") or p["to"] not in light.get("gradient", ""):
            errs.append("%s 渐变没有保住首尾原色" % p["id"])
    if by.get("molten", {}).get("to") != "#2a0f0f":
        errs.append("熔融的底色应为 #2a0f0f")
    if by.get("snowball", {}).get("to") != "#7faad3":
        errs.append("雪球的底色应为 #7faad3")
    return errs


def deeptime_pick(doc, text):
    text = text.lower()
    rows = []
    for p in doc["palettes"]:
        hits = [w for w in p["fits"] if w.lower() in text]
        score = 3 * len(hits)
        if p["name"].lower() in text or p["name_zh"] in text:
            score += 6
        rows.append((score, hits, p))
    rows = [r for r in rows if r[0] > 0]
    rows.sort(key=lambda r: -r[0])
    return [{"id": p["id"], "name": p["name"], "name_zh": p["name_zh"], "score": s, "matched": hits,
             "when": p["when"], "world": p["world"], "metaphor": p["metaphor"]} for s, hits, p in rows[:3]]


def deeptime_css(doc, p):
    light, dark, meta = derive_deeptime(p)
    head = "\n".join([
        "/* %s %s（%s）%s */" % (p["when"], p["name"], p["name_zh"], p["metaphor"]),
        "/* %s · %s */" % (doc["series"], p["world"]),
        "/* 180° 从上到下：%s → %s → %s → %s。渐变是画面，字坐在 TO 上。 */" % (p["from"], p["via"][0], p["via"][1], p["to"]),
        "/* 按钮角色：%s。 */" % meta["button"],
    ])
    return head + "\n" + css({"id": p["id"], "metaphor": p["metaphor"], "light": light, "dark": dark})


def load_ocean():
    return json.loads(OCEAN.read_text(encoding="utf-8"))


def ocean_gradient(p):
    return "linear-gradient(180deg, %s 0%%, %s 33%%, %s 67%%, %s 100%%)" % (
        p["from"], p["via"][0], p["via"][1], p["to"])


def derive_ocean(p):
    """和深时同一套推导：字坐在 TO 上，渐变不改色。停靠点按卡片写成 0/33/67/100。"""
    light, dark, meta = derive_deeptime(p)
    g = ocean_gradient(p)
    light["gradient"] = dark["gradient"] = g
    return light, dark, meta


def check_ocean(doc=None):
    doc = doc or load_ocean()
    errs = []
    if doc.get("angle") != 180:
        errs.append("深潜渐变角度应为 180")
    if doc.get("stops") != [0, 33, 67, 100]:
        errs.append("深潜停靠点应为 0/33/67/100")
    if len(doc["palettes"]) != 10:
        errs.append("深潜应有 10 套，实际 %d" % len(doc["palettes"]))
    by = {}
    for p in doc["palettes"]:
        by[p["id"]] = p
        hx = [p["from"]] + list(p["via"]) + [p["to"]]
        if len(hx) != 4 or any(len(c) != 7 or not c.startswith("#") for c in hx):
            errs.append("%s 色标不是 4 个 hex" % p["id"])
            continue
        light, dark, _meta = derive_ocean(p)
        errs.extend(check([{"id": "ocean-" + p["id"], "light": light, "dark": dark}]))
        if "33%" not in light.get("gradient", "") or "67%" not in light.get("gradient", ""):
            errs.append("%s 渐变没有按 33/67 停靠" % p["id"])
        if p["from"] not in light.get("gradient", "") or p["to"] not in light.get("gradient", ""):
            errs.append("%s 渐变没有保住首尾原色" % p["id"])
    if by.get("sunlit", {}).get("to") != "#95edd8":
        errs.append("日光的底色应为 #95edd8")
    reef = by.get("coral-reef", {})
    if reef.get("via", [None, None])[1] != "#14c1ef" or reef.get("to") != "#15baf1":
        errs.append("珊瑚礁的 67% 应为 #14c1ef，底应为 #15baf1")
    deep = by.get("challenger-deep", {})
    if deep.get("via", [None])[0] != "#00163b" or deep.get("to") != "#000b26":
        errs.append("挑战者深渊的第一个 VIA 应为 #00163b，底应为 #000b26")
    return errs


def ocean_pick(doc, text):
    text = text.lower()
    rows = []
    for p in doc["palettes"]:
        hits = [w for w in p["fits"] if w.lower() in text]
        score = 3 * len(hits)
        if p["name"].lower() in text or p["name_zh"] in text or p["depth"].lower() in text:
            score += 6
        rows.append((score, hits, p))
    rows = [r for r in rows if r[0] > 0]
    rows.sort(key=lambda r: -r[0])
    return [{"id": p["id"], "name": p["name"], "name_zh": p["name_zh"], "score": s, "matched": hits,
             "depth": p["depth"], "conditions": p["conditions"], "metaphor": p["metaphor"]} for s, hits, p in rows[:3]]


def ocean_css(doc, p):
    light, dark, meta = derive_ocean(p)
    head = "\n".join([
        "/* %s %s（%s）%s */" % (p["depth"], p["name"], p["name_zh"], p["metaphor"]),
        "/* %s · %s · %s */" % (doc["series"], p["world"], p["conditions"]),
        "/* 180°：%s 0%% → %s 33%% → %s 67%% → %s 100%%。渐变是水，字坐在 TO 上。 */" % (
            p["from"], p["via"][0], p["via"][1], p["to"]),
        "/* 按钮角色：%s。 */" % meta["button"],
    ])
    return head + "\n" + css({"id": p["id"], "metaphor": p["metaphor"], "light": light, "dark": dark})


def load_glass():
    return json.loads(GLASS.read_text(encoding="utf-8"))


def derive_glass(p):
    """雾面是底。浅的三阶是玻璃，染色和色核才当控件。五阶原色不改。"""
    mist, veil, glow, tint, core = p["stops"]
    named = list(zip(GLASS_STEPS, p["stops"]))
    bg = mist
    hue_ink, t_ink = ensure(core, bg, 4.5, "#000000")
    if t_ink <= 0.62 and contrast(hue_ink, veil) >= 4.5 and contrast(hue_ink, glow) >= 4.5:
        fg = hue_ink
    else:
        fg = ink_for(bg)
    fg = ensure_away(fg, veil, 4.5)
    fg = ensure_away(fg, glow, 4.5)
    picked = fit_button([("tint", tint), ("core", core)], bg)
    if picked is None:
        picked = (0, "core", ensure(core, "#ffffff", 4.5, "#000000")[0], "#ffffff")
    _shift, btn_key, primary, pfg = picked
    groups = {"success": [], "warning": [], "danger": [], "info": []}
    for hx in (tint, core):
        H, sat = hue_sat(hx)
        if H is None or sat < 0.25:
            continue
        if 75 <= H < 165:
            groups["success"].append((sat, hx))
        elif 28 <= H < 75:
            groups["warning"].append((sat, hx))
        elif H < 18 or H >= 345:
            groups["danger"].append((sat, hx))
        elif 190 <= H < 270:
            groups["info"].append((sat, hx))
    sem = {name: ensure(max(items)[1], bg, 4.5, "#000000")[0] if items else fg for name, items in groups.items()}
    charts = []
    for hx in (glow, tint, core):
        c = ensure_away(hx, bg, 3.0)
        if c not in charts:
            charts.append(c)
    light = {
        "background": bg, "foreground": fg, "card": veil, "muted": glow,
        "muted-foreground": secondary(fg, bg, veil, glow),
        "border": mix(bg, core, 0.22), "primary": primary, "primary-foreground": pfg,
        "accent": glow, "ring": primary,
        "success": sem["success"], "warning": sem["warning"],
        "danger": sem["danger"], "info": sem["info"], "chart": charts,
    }
    page = mix(core, "#100e16", 0.82)
    if contrast(mist, page) < 4.5:
        page = ensure(page, mist, 4.5, "#000000")[0]
    paper = mist if contrast(mist, page) >= 4.5 else ensure_away(mist, page, 4.5)
    dcard = mix(page, "#000000" if lum(paper) > lum(page) else "#ffffff", 0.06)
    dmuted = mix(page, "#000000" if lum(paper) > lum(page) else "#ffffff", 0.1)
    paper = ensure_away(paper, dcard, 4.5)
    paper = ensure_away(paper, dmuted, 4.5)
    dpicked = fit_button([("tint", tint), ("core", core)], page) or picked
    _dshift, _dkey, dprimary, dpfg = dpicked
    dsem = {name: ensure(max(items)[1], page, 4.5, "#ffffff")[0] if items else paper for name, items in groups.items()}
    dcharts = []
    for hx in (glow, tint, core):
        c = ensure_away(hx, page, 3.0)
        if c not in dcharts:
            dcharts.append(c)
    dark = {
        "background": page, "foreground": paper, "card": dcard, "muted": dmuted,
        "muted-foreground": secondary(paper, page, dcard, dmuted),
        "border": mix(page, mist, 0.28), "primary": dprimary, "primary-foreground": dpfg,
        "accent": mix(page, tint, 0.35), "ring": dprimary,
        "success": dsem["success"], "warning": dsem["warning"],
        "danger": dsem["danger"], "info": dsem["info"], "chart": dcharts,
    }
    for key, hx in named:
        light["swatch-" + key] = dark["swatch-" + key] = hx
    return light, dark, {"button": btn_key, "ink": "core" if fg == hue_ink else "neutral"}


def check_glass(doc=None):
    doc = doc or load_glass()
    errs = []
    if doc.get("steps") != list(GLASS_STEPS):
        errs.append("液态玻璃的五阶应为 mist/veil/glow/tint/core")
    if len(doc["palettes"]) != 10:
        errs.append("液态玻璃应有 10 套，实际 %d" % len(doc["palettes"]))
    by = {}
    for p in doc["palettes"]:
        by[p["id"]] = p
        hx = p.get("stops") or []
        if len(hx) != 5 or any(len(c) != 7 or not c.startswith("#") for c in hx):
            errs.append("%s 不是 5 个 hex" % p["id"])
            continue
        light, dark, _meta = derive_glass(p)
        errs.extend(check([{"id": "glass-" + p["id"], "light": light, "dark": dark}]))
        if light.get("background") != hx[0] or light.get("swatch-core") != hx[4]:
            errs.append("%s 雾面或色核被改掉了" % p["id"])
    frost = by.get("frost", {}).get("stops") or []
    if frost[:1] != ["#e9f7fe"] or frost[-1:] != ["#01befe"]:
        errs.append("霜的雾面应为 #e9f7fe，色核应为 #01befe")
    aqua = by.get("aqua", {}).get("stops") or ["", "", ""]
    if len(aqua) > 2 and aqua[2] != "#7fc5fe":
        errs.append("水的第三阶应为 #7fc5fe")
    orchid = by.get("orchid", {}).get("stops") or []
    if orchid[-2:] != ["#fe56da", "#fd03cd"]:
        errs.append("兰的染色应为 #fe56da，色核应为 #fd03cd")
    return errs


def glass_pick(doc, text):
    text = text.lower()
    rows = []
    for p in doc["palettes"]:
        hits = [w for w in p["fits"] if w.lower() in text]
        score = 3 * len(hits)
        if p["name"].lower() in text or p["name_zh"] in text:
            score += 6
        rows.append((score, hits, p))
    rows = [r for r in rows if r[0] > 0]
    rows.sort(key=lambda r: -r[0])
    return [{"id": p["id"], "name": p["name"], "name_zh": p["name_zh"], "score": s, "matched": hits,
             "metaphor": p["metaphor"]} for s, hits, p in rows[:3]]


def glass_css(doc, p):
    light, dark, meta = derive_glass(p)
    mist, veil, glow, tint, core = p["stops"]
    head = "\n".join([
        "/* %s（%s）%s */" % (p["name"], p["name_zh"], p["metaphor"]),
        "/* %s · 雾面 %s · 薄纱 %s · 透光 %s · 染色 %s · 色核 %s */" % (doc["series"], mist, veil, glow, tint, core),
        "/* 浅的三阶是玻璃，按钮角色：%s。正文：%s。 */" % (meta["button"], meta["ink"]),
    ])
    return head + "\n" + css({"id": p["id"], "metaphor": p["metaphor"], "light": light, "dark": dark})


def css(t):
    def block(sel, tok):
        lines = [f"{sel} {{"]
        for k, v in tok.items():
            if k == "chart":
                lines += [f"  --chart-{i + 1}: {c};" for i, c in enumerate(v)]
            else:
                lines.append(f"  --{k}: {v};")
        return "\n".join(lines + ["}"])
    return f"/* theme: {t['id']} — {t['metaphor']} */\n" + block(":root", t["light"]) + "\n" + block(".dark", t["dark"])


def main(argv=None):
    utf8_stdio()
    ap = argparse.ArgumentParser(description="主题选择与 token")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--pick")
    ap.add_argument("--mode", choices=("Persuade", "Operate", "Read", "Experience"))
    ap.add_argument("--css")
    ap.add_argument("--palettes", action="store_true")
    ap.add_argument("--palette")
    ap.add_argument("--palette-pick")
    ap.add_argument("--deeptime", nargs="?", const="", default=None)
    ap.add_argument("--deeptime-pick")
    ap.add_argument("--ocean", nargs="?", const="", default=None)
    ap.add_argument("--ocean-pick")
    ap.add_argument("--glass", nargs="?", const="", default=None)
    ap.add_argument("--glass-pick")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args(argv)
    themes = load()
    if a.check:
        errs = check(themes) + check_palettes() + check_deeptime() + check_ocean() + check_glass()
        for e in errs:
            print("✗ " + e)
        n_pal = len(load_palettes()["palettes"])
        n_dt = len(load_deeptime()["palettes"])
        n_oc = len(load_ocean()["palettes"])
        n_gl = len(load_glass()["palettes"])
        print(f"主题 {len(themes)} 个、传统色 {n_pal} 套、深时 {n_dt} 套、深潜 {n_oc} 套、液态玻璃 {n_gl} 套，对比度检查{'通过' if not errs else f'失败 {len(errs)} 处'}")
        return 1 if errs else 0
    if a.glass is not None or a.glass_pick:
        doc = load_glass()
        if a.glass_pick:
            print(json.dumps(glass_pick(doc, a.glass_pick), ensure_ascii=False, indent=1))
            return 0
        if a.glass:
            p = next((p for p in doc["palettes"] if p["id"] == a.glass or p["name"].lower() == a.glass.lower() or p["name_zh"] == a.glass), None)
            if not p:
                print("未知液态玻璃；--glass 查看", file=sys.stderr)
                return 2
            print(glass_css(doc, p))
            return 0
        for p in doc["palettes"]:
            print(f"{p['index']:2} {p['id']:10} {p['name_zh']:4} {p['metaphor']}")
        return 0
    if a.ocean is not None or a.ocean_pick:
        doc = load_ocean()
        if a.ocean_pick:
            print(json.dumps(ocean_pick(doc, a.ocean_pick), ensure_ascii=False, indent=1))
            return 0
        if a.ocean:
            p = next((p for p in doc["palettes"] if p["id"] == a.ocean or p["name"].lower() == a.ocean.lower() or p["name_zh"] == a.ocean), None)
            if not p:
                print("未知深潜配色；--ocean 查看", file=sys.stderr)
                return 2
            print(ocean_css(doc, p))
            return 0
        for p in doc["palettes"]:
            print(f"{p['index']:2} {p['id']:16} {p['name_zh']:6} {p['depth']:8} {p['metaphor']}")
        return 0
    if a.deeptime is not None or a.deeptime_pick:
        doc = load_deeptime()
        if a.deeptime_pick:
            print(json.dumps(deeptime_pick(doc, a.deeptime_pick), ensure_ascii=False, indent=1))
            return 0
        if a.deeptime:
            p = next((p for p in doc["palettes"] if p["id"] == a.deeptime or p["name"].lower() == a.deeptime.lower() or p["name_zh"] == a.deeptime), None)
            if not p:
                print("未知深时配色；--deeptime 查看", file=sys.stderr)
                return 2
            print(deeptime_css(doc, p))
            return 0
        for p in doc["palettes"]:
            print(f"{p['index']:2} {p['id']:14} {p['name_zh']:6} {p['when']:12} {p['metaphor']}")
        return 0
    if a.palettes or a.palette or a.palette_pick:
        doc = load_palettes()
        if a.palette:
            p = next((p for p in doc["palettes"] if p["id"] == a.palette or p["name"] == a.palette), None)
            if not p:
                print("未知配色；--palettes 查看", file=sys.stderr)
                return 2
            print(palette_css(doc, p))
            return 0
        if a.palette_pick:
            print(json.dumps(palette_pick(doc, a.palette_pick), ensure_ascii=False, indent=1))
            return 0
        for p in doc["palettes"]:
            book = doc["books"][p["book"]]["series"]
            print(f"{p['id']:22} {p['name']}  {book}  {p['temperament']}  {p['metaphor']}")
        return 0
    if a.css:
        t = next((t for t in themes if t["id"] == a.css), None)
        if not t:
            print("未知主题；--list 查看", file=sys.stderr)
            return 2
        print(css(t))
        return 0
    if a.pick:
        print(json.dumps(pick(themes, a.pick, a.mode), ensure_ascii=False, indent=1))
        return 0
    for t in themes:
        print(f"{t['id']:15} {t['name_zh']}  {t['metaphor']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
