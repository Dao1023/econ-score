# 中国历史月度缺口补齐（v0.3.0 · 2026-12-18）

2026-12-18，用户指出 2016-12—2026-11 中国历史卡的五维雷达图「每个月多边形都不一样」。
原因不是采集噪声，而是 v0.2.2 的 4 条指标只能支撑 3 个维度：120 个月里 87 个月 3 维、12 个月 2 维、20 个月 1 维（只有 2026-11 是 5 维）。
本轮改为 5 个分领域 subagent 并行补数，再合并重建。

## 补齐结果

`scratch/cn_history_series.json` v0.3.0 共 17 条序列，全部 quote 可回源到 stats.gov.cn（逐字子串断言）。

| indicator_key | 覆盖 | 缺月 |
|---|---:|---|
| cn_cpi_yoy | 118/120 | 2017-05、2017-08 |
| cn_ppi_yoy | 117/120 | 2018-05、2019-02、2021-05 |
| cn_industrial_va_yoy | 120/120 | —（gap-repair 补 20，10 篇 1—2 月合稿） |
| cn_retail_sales_yoy | 120/120 | —（gap-repair 补 32） |
| cn_manufacturing_pmi | 120/120 | — |
| cn_non_manufacturing_pmi | 120/120 | — |
| cn_non_manufacturing_business_expectation | 119/120 | 2022-12 |
| cn_composite_pmi | 107/120 | 2016-12—2017-12（2018-01 首发） |
| cn_trade_total_yoy | 119/120 | 2026-11 |
| cn_trade_exports_yoy | 119/120 | 2026-11 |
| cn_trade_imports_yoy | 119/120 | 2026-11 |
| cn_fai_yoy | 111/120 | 2017-03、2017-05、2017-06、2017-07、2018-04、2018-05、2018-10、2020-04、2021-03 |
| cn_fai_mom | 101/120 | 19 个月 |
| cn_property_dev_investment_yoy | 60/120 | 2016-12—2021-11（最新索引只到 2021-12） |
| cn_property_sales_area_yoy | 60/120 | 同上 |
| cn_property_sales_value_yoy | 60/120 | 同上 |
| cn_urban_survey_unemployment_rate | 99/120 | 2016-12—2017-12、2019/2020/2022/2023/2024/2025/2026 的 1 月、2022-06 |

## v0.3.0 维度权重（RULES["cn"]）

- `production_trade`: `cn_industrial_va_yoy` higher 1.0 + `cn_trade_total_yoy` higher 0.6
- `employment_prices`: `cn_cpi_yoy` target 1.0 + `cn_ppi_yoy` target 0.5 + `cn_urban_survey_unemployment_rate` lower 0.8
- `expectations_resilience`: `cn_manufacturing_pmi` higher 1.0 + `cn_non_manufacturing_pmi` higher 0.6 + `cn_non_manufacturing_business_expectation` higher 0.4 + `cn_composite_pmi` higher 0.4
- `consumption`: `cn_retail_sales_yoy` higher 1.0
- `investment_property`: `cn_fai_yoy` higher 1.0 + `cn_property_dev_investment_yoy` higher 0.4 + `cn_property_sales_area_yoy` higher 0.2 + `cn_property_sales_value_yoy` higher 0.2

结果（120 张中国历史卡）：**111 张 5 维；9 张 4 维（缺 `investment_property`，因 FAI 9 个缺月无原文）**；不再有 1—3 维卡。
9 个 4 维月：2017-03、2017-05、2017-06、2017-07、2018-04、2018-05、2018-10、2020-04、2021-03。
其余四维（生产与外贸、就业与物价、预期与韧性、消费）均 120/120 可算。所有缺失不估算、不插值。

## 证据与口径提醒

- gap-repair：52 条 = cn_retail_sales_yoy 32（12 个单月稿 + 10 篇 1—2 月合稿同值用于1、2月）+ cn_industrial_va_yoy 20（10 篇 1—2 月合稿）。
  - 1—2 月合稿候选均带 `scope: 1—2月合并口径`、`shared_months`；不是独立单月同比，不要把累计同比当单月同比，不做环比时等权。
  - 2020-01/02 的 3 个页面 urllib 返回空文本，用 Chrome browser-use 渲染后取正文。
- gap-expectation：466 条 PMI 候选（制造业PMI120、非制造业PMI120、非制造业业务活动预期119、综合PMI107），quote 来自《中国采购经理指数运行情况》月稿正文原句（high）。
- gap-trade：主 `cn_trade_total_yoy`119/120 来自国家统计局「国家数据」esData API 的原单元格 JSON（high），页面注入口径为海关总署、美元计价、当月同比；2026-11 该表空。人民币新闻稿只有散点，不与 USD 混用、不补。
- gap-investment：`cn_fai_yoy`111/120（101 条独立稿 high + 10 个 1 月用 1—2 月合稿 shared，medium）；房地产三条各 60/120（只覆盖 2021-12 起）。`cn_fai_mom` 101 未用于评分（与 `cn_fai_yoy` 同日缺9月、缺1月）。
- gap-labor：`cn_urban_survey_unemployment_rate`99/120（2018-01 起连续到 2026-11；缺 2016-12—2017-12、7 个 1 月、2022-06）。2018-01~03 由一季度稿一句分列，2019-12/2020-12/2025-12 取年度稿句；quote 均原文逐字子串。

## 文件

- `scratch/gap-repair/`、`gap-expectation/`、`gap-trade/`、`gap-investment/`、`gap-labor/`：每个有 `candidates.json`、`REPORT.md` 及抓取原文缓存。
- `scratch/cn_history_series.json`：v0.3.0 合并后 17 条序列（备份 `cn_history_series_v0.2.2_backup.json`）。
- `merge_cn_gapfill.py`（上级目录）：一次性合并脚本。
- `build_history.py`：更新 RULES["cn"] 与 `meta.methodologyVersion=0.3.0-history`，重新生成 480 张。


> v0.4.0（2026-12-18）：`cn_retail_sales_yoy` 2019-03/04/06 三条原误引 2021 年同月稿，已更正为 2019 原文（8.7/7.2/9.8）；`cn_industrial_va_yoy` 2026-04 原 quote/source 为 2021 旧稿，已换 2026-05-18 原文。另 `cn_ppi_yoy` 方向 target→higher，`meta.scale=percentile`，缺指标 5.0 中性分原权重计入（`imputed_indicators`）。
