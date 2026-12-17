> **2026-12-18 v0.3.0 后续**：中国历史缺口已补齐（新增 13 条序列、补回 52 缺月）。此文档保留 v0.2.2 口径；最新覆盖、权重与缺口见 [data/history-gapfill-2026-12-18.md](history-gapfill-2026-12-18.md)。

> ⚠️ **2026-12-17 v0.2.1 更正 / v0.2.2 中国月度重做**：v0.2 的「中国年度代理按年平铺」与「季度 GDP 季内套用」已废止，季度 GDP 不再计入月度评分。v0.2.1 曾撤回全部中国历史卡（仅留 2026-11）；**v0.2.2 起中国 119 张历史卡改用国家统计局 2016-12—2026-11 逐月发布原文（4 条，423/480，缺月留空；按当月可得 1—3 维，3/2/1 维 = 87/12/20 张）**。下文「中国（CN，5 条 · 年度代理）」一节是已作废的 v0.2 记录，v0.2.2 口径见该节后的「中国（CN，4 条 · 国家统计局月度原文，v0.2.2）」。

# 经济指标月度评分 · 十年历史回填说明

**回填日期：2026-12-17**  
**区间：2016-12 → 2026-11（四国 × 120 个月）**

本文件说明 `data/<国家>/<YYYY-MM>.json` 中 2016-12 至 2026-10 各期的来源与口径。2026-11 仍保留原来的第一期 AI 初评（含用户示例分），不改分、不改 evidence。

## 这是什么

- 每国 120 个月、每月一张「历史回填 · 机械初评」卡，共 480 期。
- 历史分数**不是当时的主观判断**，是只用公开指标做出来的机械分位参考：同一个指标，在同一个国家 2016-12—2026-11 自身的 120 个月分布里算百分位，折算为 0.5—9.5 分；维度内按指标权重平均、保留 1 位小数；综合分是五个维度等权平均；range 固定 ±0.5。
- `meta.methodologyVersion` = `0.2-history`，`meta.status` = `历史回填 · 机械初评`，`score.overall.tier` = 同一字样。
- 这些卡片没有 `sections` / `supplement`（`[]`），`monthly` 为支撑评分的指标摘录（`series` 是归一化的指标 key）。遇到发布滞后的月份，沿用最近 3 个月内已公布值：`period` 是值实际所属月份，`carried_from` 标明沿用自哪个月（如 `2025-09`），不是本月新值。没有做当期的文字调研，不能用「当时真实观点」引用。

## 数据来源与指标

数据下载日期均为 2026-12-17，`accessed_at` = `2026-12-17T19:00:00+08:00`。原始值另存于项目上级的 `scratch/`（不入站）。

### 美国（US，10 条）

FRED 系列（fredgraph.csv）：

| 指标 key | FRED 系列 | 说明 |
|---|---|---|
| us_industrial_production_yoy | INDPRO | 同比，% |
| us_gdp_qoq_annualized | A191RL1Q225SBEA | 实际 GDP 折年季环比，% |
| us_unemployment_rate | UNRATE | 失业率，% |
| us_payroll_change | PAYEMS | 非农就业：本月比上月，+ 千个岗位 |
| us_cpi_yoy | CPIAUCSL | CPI 同比，% |
| us_core_cpi_yoy | CPILFESL | 核心 CPI 同比，% |
| us_retail_sales_yoy | RSXFS | 零售销售同比，% |
| us_housing_starts_yoy | HOUST | 住房开工同比，% |
| us_consumer_sentiment | UMCSENT | 消费者信心指数（1966=100） |
| us_fed_funds | FEDFUNDS | 联邦基金有效利率，% |

### 欧元区（EU，10 条）

Eurostat / DBnomics：

`eu_unemployment_rate`、`eu_real_gdp_qoq`、`eu_industrial_production_mom`、`eu_industrial_production_index`、`eu_industrial_production_yoy`、`eu_retail_trade_mom`、`eu_retail_trade_index`、`eu_retail_trade_yoy`、`eu_ppi_yoy`、`eu_consumer_confidence`。

其中 HICP 涨跌（`prc_hicp_manr`）维度码没有一次取对（尝试返回空集），本轮未纳入欧元区 CPI 证据；不以其他口径顶替。

### 日本（JP，8 条）

FRED：`JPNPRINTO01GYSAM`（工业生产同比）、`JPNPRINTO01GPSAM`（工业生产环比）、`JPNSLRTTO01GYSAM`（零售销售同比）、`JPNSLRTTO01GPSAM`（零售销售环比）、`NAEXKP01JPQ657S`（实际 GDP 季环比）。
Eurostat / DBnomics：`jp_cpi_index`、`jp_unemployment_rate`；`jp_cpi_yoy_calc` 是用 `jp_cpi_index` 自算的同比（原 pack 的 `jp_cpi_yoy` 只有 107 个月，不用）。

### 中国（CN，5 条 · 年度代理）【已作废】

（v0.2 原记录：World Bank WDI 年度值按年平铺 12 个月 —— 见 v0.2.1 更正。现行中国口径见下节。）

### 中国（CN，4 条 · 国家统计局月度原文，v0.2.2）

2016-12—2026-11 逐月从国家统计局月度发布标题/正文核出（`scratch/cn_history_series.json`；逐月 `value/unit/source_url/quote/confidence`）：

| 指标 key | 覆盖 | 缺月 |
|---|---:|---|
| cn_industrial_va_yoy | 100/120 | 20 个 1—2 月合稿（不拆） |
| cn_cpi_yoy | 118/120 | 2017-05、2017-08 |
| cn_ppi_yoy | 117/120 | 2018-05、2019-02、2021-05 |
| cn_retail_sales_yoy | 88/120 | 32 个月（20 个 1—2 月合稿 + 12 个无可靠当月数） |

合计 423/480（88.1%）。高置信=统计局标题原文直取；中置信=官方正文/摘要原句；缺月为 null 并带 gap_reason。1—N 月累计值不能当单月（例：2022-04 工业当月 -2.9%，1—4 月累计 +4.0%）。未纳入：失业率、PMI、固定资产投资（只有累计，无合格月频）。`scratch/cn_history_coverage.md` 有缺口原因与维度使用建议。缺月不沿用前值：119 张历史卡中 3 维 87 张、2 维 12 张（仅 production_trade + employment_prices）、1 维 20 张（1—2 月合稿缺工业与社零，只剩 employment_prices）。

## 缺口与处理

- 美国 BLS 月度序列经 DBnomics 只到 2025-01；BLS/Census 官方 API 403，FRED 直连本机曾超时。用 FRED fredgraph.csv 的最终值补齐到 2026-11。US 工业生产缺 2026-11（到 2026-10），BEA GDP 到 2026Q3。FRED 的 `UNRATE` / `CPIAUCSL` / `CPILFESL` 在 2025-10 原值为空：该月 `us_unemployment_rate`、`us_cpi_yoy`、`us_core_cpi_yoy` 沿用 2025-09 已公布值（`period: 2025-09`，`carried_from: 2025-09`）；`us_cpi_yoy` / `us_core_cpi_yoy` 在 2026-10 也沿用 2026-09。
- 日本：GDP 用最近已公布季度（2026Q3）向前套用；`jp_retail` 只到 2026-09，2026-10 的 `jp_retail_trade_yoy` / `jp_retail_trade_mom` 沿用 2026-09 值（`period: 2026-09`，`carried_from: 2026-09`）。其余缺时向回借最近值最多 3 个月。
- 欧元区：GDP 为季度数据（最近 2026Q3），季内用当季值；月度指标大部分到 2026-10/11。
- 美国 HOUST、UMCSENT 最新到 2026-10；FEDFUNDS、CPI 等有 2026-11。`monthly` 中所有 `evidence` 引用的 `series` 都有对应行；缺月沿用行带 `carried_from`。
- 分数只做同国纵向比较：不同国家不共用分布，也不是横向排名；历史机械分不能和 2026-11 的 AI 初评分直接当同一把尺。
- 所有缺失都不猜；该月没有某指标时，该维只用可用指标，若某月完全没有数据就不生成。美国、欧元区、日本历史卡均 5 维；中国 119 张历史卡按当月可得为 1—3 维（3/2/1 维 = 87/12/20 张），`expectations_resilience` / `investment_property` 因无合格月度序列恒缺省。

## 主要来源链接

- FRED：<https://fred.stlouisfed.org/series/INDPRO>（其他系列换 id 同理）
- Eurostat：<https://ec.europa.eu/eurostat/web/main/data/database>
- World Bank WDI：<https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG>
- DBnomics API：<https://api.db.nomics.world/v22>

## 复现

上级目录的 `build_history.py` 是一次性回填脚本（不在 econ-score 站内，不是 build、不是爬虫、没有定时任务）：读 `scratch/history_series_pack.json`、`scratch/fred_extra.json`、`scratch/cn_history_series.json`（v0.2.2 起；`wb_cn_annual.json` 不再用于评分），重建四国 120 期和 `data/index.json`。`python build_history.py` 即可复现。
