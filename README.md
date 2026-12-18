# 经济指标月度评分

把一个月，读成一个分数。每月一次的 0—10 分主观经济体检卡：中国、美国、欧元区、日本。

**站点：<https://dao1023.github.io/econ-score/>** · **仓库：<https://github.com/Dao1023/econ-score>**

**历史回填（2026-12-17，v0.2.2；中国缺口已由 2026-12-18 v0.3.0 补齐）：** 四国 2016-12 → 2026-11 各 120 个月，共 480 期。2016-12—2026-10 为「历史回填 · 机械初评」（同国十年分位，非当时主观判断）；2026-11 保留原 AI 初评。**中国 119 张历史卡：国家统计局逐月原文 4 条，覆盖 423/480，缺月留空；历史卡维度按当月可得定：87 张 3 维（生产与外贸 / 就业与物价 / 消费）、12 张 2 维、20 张 1 维（仅就业与物价）。** 详见 [`data/history-research-2026-12-17.md`](data/history-research-2026-12-17.md)。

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
- 历史：2016-12 → 2026-11 四国各 120 个月可从热力图直接点开（维度数：美 5、欧 4、日 3；中国按月可得 1—3 维）。2016-12—2026-10 为 `历史回填 · 机械初评`（methodologyVersion `0.2.2-history`）；2026-11 仍是 AI 初评。
- 页面切换是原生 SPA（`history.pushState` + `fetch`），不重载整页，支持浏览器前进/后退。
- 本月数据底账全部是折线小卡：有 `prior` 的画「前值 → 本月」两点线，没有的画「本月值」单点；不再有明细表。
- 五维评分：总览是放大雷达图 + 图例；详情是中央大雷达 + 五个角上的分项卡（可展开依据）。
- 数据：页面直接读 `data/` 的 JSON。改 JSON = 改页面；没有 build、没有后端、没有爬虫、没有定时任务。

## 历史回填（2016-12 → 2026-11）

- `data/<cc>/<YYYY-MM>.json`：四国各 120 期，共 480 期；`data/index.json` 的 `months` 480 条。历史月维度数：美 5、欧 4、日 3；中国按当月可得 1—3 维：3 维 87 张、2 维 12 张、1 维 20 张（1—2 月合稿月缺工业/社零，仅剩就业与物价）；预期与韧性 / 投资与楼市两维恒缺省。
- 规则：同一指标在同国 120 个月自身分布中的百分位 → 0.5—9.5 分；维度内加权平均，综合分等权平均，range ±0.5；`meta.status` = `历史回填 · 机械初评`、`meta.methodologyVersion` = `0.2.2-history`。不是当时的主观判断，只做纵向回看。
- 覆盖与缺口见 [`data/history-research-2026-12-17.md`](data/history-research-2026-12-17.md)。**v0.2.2：中国 119 张历史卡改用国家统计局逐月原文序列（4 条，423/480，缺月留空）——v0.2.1 一度因无月频数据撤回全部中国历史卡，现已重做。季度 GDP 仍不计入月度评分。**

## 2026-12-17 更正（v0.2.1）

用户指出历史回填「大量指标年内重复」。核查属实：v0.2 把中国 5 条 World Bank WDI **年度**代理用 `years.get(m[:4])` 填到全年 12 个月（109–110/118 对相邻月同值），又把美国/欧元区/日本的**季度 GDP**（`us_gdp_qoq_annualized`/`eu_real_gdp_qoq`/`jp_real_gdp_qoq`）用 `fr_q`/`pack_q` 在季内 3 个月平铺（80/84/79 对相邻月同值）。修复：撤回全部 119 张中国历史回填卡（仅留 2026-11）；`build_history.py` 新增 `NON_MONTHLY_KEYS`，把季度 GDP 从 `build_month` 评分和 `build_monthly` 底账中剔除。重生成后 index.months=361（us120/eu120/jp120/cn1），历史维度数 us5/eu4/jp3。失业率、政策利率等真实同值不属此问题，未改。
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

## 2026-12-17 更正（v0.2.2，中国月度序列回填）

- 中国 119 张历史回填卡重做：不再用 World Bank 年度代理。国家统计局（NBS）月度发布逐月原文核出 4 条月度序列：`cn_industrial_va_yoy`（100/120，缺 20 个 1—2 月合稿）、`cn_cpi_yoy`（118/120）、`cn_ppi_yoy`（117/120）、`cn_retail_sales_yoy`（88/120）；合计 423/480（88.1%）。缺月一律 null，不拆分、不猜。
- 评分：`production_trade` = 工业增加值（higher 1.0）；`employment_prices` = CPI（target 1.0）+ PPI（target 0.5）；`consumption` = 社零（higher 1.0）；`expectations_resilience` / `investment_property` 无合格月度数据，缺省。中国 119 张历史卡 `score.dimensions` 按当月可得为 1—3 个（3/2/1 维 = 87/12/20 张），综合分为当月可得维度等权平均。`meta.methodologyVersion` = `0.2.2-history`。
- 每条 `monthly` 带该月的 `source_url` / `quote` / `confidence`（逐月原文）。数据与缺口见 `data/history-research-2026-12-17.md`。


## 2026-12-18 中国历史月度缺口补齐（v0.3.0）

- 用户指出中国历史卡五维雷达图「每个月多边形都不一样」——根因是 v0.2.2 只有 4 条中国序列，120 张历史卡中 87 张 3 维、12 张 2 维、20 张 1 维（只有 2026-11 是 5 维），并非数据噪声。
- 5 个分领域 subagent 并行补数后合并重建：新增中国序列 13 条（PMI 4 条、外贸 3 条、FAI 及地产 4 条、城镇调查失业率 1 条、其他补回），并补回工业增加值与社零的 52 个缺月。**中国 120 张历史卡改为 111 张 5 维、9 张 4 维（仅缺 `investment_property`，FAI 9 个缺月无原文 → 缺省）**；不再有 1—3 维卡。缺月一律留空，不估计。
- 新增 1—2 月合稿值（工业 20 条、社零 10 年）同值用于 1、2 月，`scope: 1—2月合并口径`，不是独立单月同比。其余 quote 均为 stats.gov.cn 原文逐字子串。
- 权重见 `data/history-gapfill-2026-12-18.md` 与 methodology；`meta.methodologyVersion` = `0.3.0-history`。重生成 480 月，`node --check app.js` 通过。

## 2026-12-18 · v0.3.1 文案清理

- 用户指出历史回填卡每维的「历史回填：由 … 同国十年分位得分加权合成…」、`dimensionNote`、`rationale` 等重复解释占空间、无信息量、干扰雷达图 → 已全部清空（`build_history.py` 重建 476 张历史卡）并让前端在空字符串时不渲染。
- 同时清掉总览/详情里的重复套话（「不设权重、不求和、不平均」等）、`monthly[].quote` 的 2599 行占位句，以及空 status 的多余分隔。
- 4 张 2026-11 的 AI 分析原样保留。审计与清单见 `../COPY_CLEANUP.md`。

## 2026-12-18 · v0.4.0 审计修复

- 历史回填与 2026-11 初评两把尺分开：476 张历史卡 `meta.scale=percentile`（`tier=同国十年分位`、`meta.methodologyVersion=0.4.0-history`），4 张 2026-11 `meta.scale=absolute`；热力图 percentile 改蓝色，绝对分仍绿→红；总览标签改「同国十年分位」。
- `pct_scores` 改 expanding 窗口（截至当月，无前视），缺指标以 5.0 中性分按原权重计入（`imputed_indicators`），PPI 方向改 higher；CN 社零 2019-03/04/06 与 2026-04 工业原文串年更正，重建 480 月。
