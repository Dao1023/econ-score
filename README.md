# 经济指标月度评分

把一个月，读成一个分数。每月一次的 0—10 分主观经济体检卡：中国、美国、欧元区、日本。

**站点：<https://dao1023.github.io/econ-score/>** · **仓库：<https://github.com/Dao1023/econ-score>**

**十年历史回填（2026-12-17）：** 已补齐 2016-12 → 2026-11 的四国月度评分，共 480 期。2016-12—2026-10 为「历史回填 · 机械初评」（同国十年分位，非当时主观判断）；2026-11 保留原 AI 初评。详见 [`data/history-research-2026-12-17.md`](data/history-research-2026-12-17.md)。

## 目录

```
econ-score/
├─ index.html                 # 壳：直接 fetch data/ JSON
├─ app.js                     # 原生 JS，无依赖
├─ style.css
├─ data/
│  ├─ index.json              # 月份/国家列表 + 卡片摘要
│  ├─ scale.json              # 0—10 分标尺全文
│  ├─ cn/2016-12.json … 2026-11.json   # 中国 · 120 个月全部有卡
│  ├─ us/… · eu/… · jp/…               # 各国 120 个月（历史回填 + 2026-11）
│  ├─ research-2026-12-17.md           # 2026-11 的 AI 当次调研原文
│  └─ history-research-2026-12-17.md   # 十年历史回填的来源与口径
├─ methodology.md             # 0—10 标尺、五维度、修订历史
└─ README.md
```

## 怎么看

- 总览：`index.html` —— 四国 2026-11 的评分卡列表（综合感觉分、一句话评语、五维雷达图、综合分轨迹）。
- 详情：`index.html?country=cn&month=2026-11`。顶部国家名直接进该国最新月份（没有单独的国家汇总页）；月份用「月度评分一览」热力图切换：纵轴 1—12 月、横轴年份、0—10 分从红到绿染色，点格子即切换。
- 历史：2016-12 → 2026-11 四国各 120 个月都可以从热力图直接点开。2016-12—2026-10 为 `历史回填 · 机械初评`（methodologyVersion `0.2-history`），综合分/五维也显示在总览热力图里；2026-11 仍是 AI 初评。
- 页面切换是原生 SPA（`history.pushState` + `fetch`），不重载整页，支持浏览器前进/后退。
- 本月数据底账全部是折线小卡：有 `prior` 的画「前值 → 本月」两点线，没有的画「本月值」单点；不再有明细表。
- 五维评分：总览是放大雷达图 + 图例；详情是中央大雷达 + 五个角上的分项卡（可展开依据）。
- 数据：页面直接读 `data/` 的 JSON。改 JSON = 改页面；没有 build、没有后端、没有爬虫、没有定时任务。

## 历史回填（2016-12 → 2026-11）

- `data/<cc>/<YYYY-MM>.json`：每国 120 期，四国共 480 期；`data/index.json` 的 `months` 也是 480 条。`dimensions` 全部 5 维。
- 规则：同一指标在同国 120 个月自身分布中的百分位 → 0.5—9.5 分；维度内加权平均，综合分五维等权平均，range ±0.5；`meta.status` = `历史回填 · 机械初评`、`meta.methodologyVersion` = `0.2-history`。不是当时的主观判断，只做纵向回看。
- 覆盖与缺口（美国 FRED、欧元区 Eurostat/DBnomics、日本 FRED、中国 World Bank 年度代理）见 [`data/history-research-2026-12-17.md`](data/history-research-2026-12-17.md)。中国只有年度代理，**不是月度硬数据**。
- 回填脚本 `build_history.py` 在仓库上级（不入站、不是 build）；`python build_history.py` 可重建。

本地预览（`file://` 会被浏览器拦 fetch，需要 HTTP）：

```bash
cd econ-score
python -m http.server 8000
# 然后打开 http://localhost:8000/
```

## 加一期（手工）

1. 新建 `data/<国家码>/<YYYY-MM>.json`：照现有文件的 `schemaVersion`、`country`、`month`、`title`、`eyebrow`、`headline`、`subtitle`、`meta`、`score`、`sections`、`monthly`、`supplement`、`research`、`disclaimer` 字段写。
2. 在 `data/index.json` 的 `months` 里加一条摘要：`country`、`month`、`overall`、`range`、`tier`、`gut`、`headline`、`dimensions`、`href`。
3. 在 `data/research-<日期>.md` 留一份当次调研原文（搜了什么、看了哪些 URL、原文摘句、值和单位、没找到/矛盾的）。
4. 提交、推送。GitHub Pages 自动从 `main` 分支根目录发布，无生成步骤。

不再有 `build.py`、`site/` 或生成物；`scores` 也是 data，直接写进同一个 JSON。

## 约定

- **monthly**：每月固定公布、口径稳定的主线数据；**supplement**：不定期、口径不稳的补充观察（不进主序列、不插值、不给 0）。
- 综合感觉是看完全部信息后的主观判断，不设权重、不求和、不平均；不是官方统计，也不是投资建议。
- 所有数字都带来源、原文摘句与 `accessed_at`；缺数据写 `—`，不猜。
