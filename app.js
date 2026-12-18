/* 经济指标月度评分 — 原生 JS 静态站（无依赖、无构建） */
(() => {
  'use strict';

  const root = document.getElementById('app');
  const topbar = document.getElementById('topbar');
  const state = { index: null, scale: null };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const safeUrl = (u) => /^https?:\/\//.test(u || '') ? u : '#';
  const detailHref = (code, month) => 'index.html?country=' + encodeURIComponent(code) + '&month=' + encodeURIComponent(month);
  const latestMonthFor = (code) => {
    const ms = state.index.months.filter((x) => x.country === code).map((x) => x.month).sort();
    return ms.length ? ms[ms.length - 1] : '';
  };
  const fmtNum = (n) => typeof n === 'number' ? n.toLocaleString('zh-CN', { maximumFractionDigits: 2 }) : n;
  const fmtRange = (r) => Array.isArray(r) ? Number(r[0]).toFixed(1) + ' — ' + Number(r[1]).toFixed(1) : '—';
  const scoreTone = (s) => s >= 8 ? 'strong' : s >= 5.5 ? 'mid' : s >= 4.5 ? 'weak' : 'bad';
  const toneClass = (t) => ({ pos: 'up', neg: 'down', warn: 'amber', neutral: 'blue' }[t] || 'blue');

  async function getJSON(url) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(url + ' → HTTP ' + res.status);
    return res.json();
  }

  function topbarHtml(activeCode) {
    const c = state.index.countries.map((x) =>
      `<a href="${detailHref(x.code, latestMonthFor(x.code))}" class="${x.code === activeCode ? 'active' : ''}">${esc(x.flag)} ${esc(x.name)}</a>`
    ).join('');
    return `
      <a class="brand" href="index.html"><span class="brand-mark">E</span><span>经济指标月度评分<small>ECON SCORE</small></span></a>
      <nav class="topnav" aria-label="国家筛选">${c}</nav>
      <div class="topbar-right">
        <a href="methodology.md">评分方法</a>
        <a href="https://github.com/Dao1023/econ-score" target="_blank" rel="noopener">GitHub ↗</a>
      </div>`;
  }

  function sparkline(points) {
    const total = points.length;
    if (total > 24) {
      const step = (total - 1) / 23;
      points = Array.from({ length: 24 }, (_, i) => points[Math.round(i * step)]);
    }
    const w = 176, h = 44, x0 = 10, x1 = w - 10, y0 = 6, y1 = h - 6;
    const n = points.length;
    const xs = (i) => n === 1 ? w / 2 : x0 + (x1 - x0) * i / (n - 1);
    const ys = (s) => y1 - (Math.max(0, Math.min(10, s)) / 10) * (y1 - y0);
    const dots = points.map((p, i) => `<circle cx="${xs(i)}" cy="${ys(p.score)}" r="${n === 1 ? 4 : 3}" fill="#2563eb"></circle>`).join('');
    const line = n > 1 ? `<polyline fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${points.map((p, i) => xs(i) + ',' + ys(p.score)).join(' ')}"></polyline>` : '';
    const vals = total > 24
      ? `${Number(points[0].score).toFixed(1)} → ${Number(points[points.length - 1].score).toFixed(1)}（${total} 个月）`
      : points.map((p) => Number(p.score).toFixed(1)).join(' → ');
    return `<div class="sparkline-wrap"><span class="sparkline-label">同国十年分位轨迹</span><svg class="sparkline" viewBox="0 0 ${w} ${h}" role="img" aria-label="同国十年分位轨迹 ${esc(vals)}">${line}${dots}</svg><span class="sparkline-vals">${esc(vals)}</span></div>`;
  }

  function radarSvg(dims, opts = {}) {
    const detail = opts.detail === true;
    const n = dims.length || 5;
    const cx = 200, cy = detail ? 200 : 165, R = detail ? 152 : 143;
    const viewBox = detail ? '0 0 400 400' : '0 0 400 330';
    const angle = (i) => -Math.PI / 2 + i * 2 * Math.PI / n;
    const pt = (i, r) => [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r];
    const pointsAt = (r) => dims.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    const rings = [2, 4, 6, 8, 10].map((level) => `<polygon points="${pointsAt(R * level / 10)}" fill="none" stroke="${level === 10 ? '#cbd5e1' : '#e6e9ef'}" stroke-width="${level === 10 ? 1.4 : 1}"${level === 10 ? '' : ' stroke-dasharray="3 4"'} />`).join('');
    const axes = dims.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" />`; }).join('');
    const dataPts = dims.map((d, i) => pt(i, Math.max(0, Math.min(10, Number(d.score))) / 10 * R).map((v) => v.toFixed(1)).join(',')).join(' ');
    const dots = dims.map((d, i) => { const [x, y] = pt(i, Math.max(0, Math.min(10, Number(d.score))) / 10 * R); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#fff" stroke="#2563eb" stroke-width="2.2" />`; }).join('');
    const labels = (detail || opts.labels === false) ? '' : dims.map((d, i) => {
      const [x, y] = pt(i, R + 22);
      const c = Math.cos(angle(i));
      const anchor = Math.abs(c) < 0.15 ? 'middle' : c > 0 ? 'start' : 'end';
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" class="radar-label">${esc(d.name)} <tspan class="radar-label-score">${Number(d.score).toFixed(1)}</tspan></text>`;
    }).join('');
    const aria = `${dims.length}维评分雷达图：` + dims.map((d) => `${d.name} ${Number(d.score).toFixed(1)}`).join('，');
    return `<svg class="radar-svg" viewBox="${viewBox}" role="img" aria-label="${esc(aria)}">${rings}${axes}<polygon points="${dataPts}" fill="rgba(37,99,235,.13)" stroke="#2563eb" stroke-width="2.5" stroke-linejoin="round" />${dots}${labels}</svg>`;
  }

  function renderOverview(focusCode) {
    const idx = state.index;
    const focus = focusCode ? idx.countries.find((c) => c.code === focusCode) : null;
    if (focusCode && !focus) return renderError('没有这个国家', '可用：' + idx.countries.map((c) => c.name).join('、'));
    const order = (code) => idx.countries.findIndex((c) => c.code === code);
    const latest = idx.months.reduce((a, m) => (m.month > a ? m.month : a), '');
    const wantMonth = focusCode ? latestMonthFor(focusCode) : latest;
    const entries = idx.months.filter((m) => (!focusCode || m.country === focusCode) && m.month === wantMonth).slice().sort((a, b) => b.month.localeCompare(a.month) || order(a.country) - order(b.country));
    const heading = focus ? `${focus.flag} ${focus.name} · ${wantMonth}` : `${wantMonth.slice(0, 4)} 年 ${Number(wantMonth.slice(5))} 月 · ${entries.length} 个经济体`;
    const cards = entries.map((m) => {
      const c = idx.countries.find((x) => x.code === m.country);
      const points = idx.months.filter((x) => x.country === m.country && x.scale !== 'absolute').slice().sort((a, b) => a.month.localeCompare(b.month)).map((x) => ({ month: x.month, score: x.overall }));
      return `<a class="card country-card" href="${detailHref(m.country, m.month)}">
        <div class="country-top"><span class="country-flag">${esc(c.flag)}</span><span class="country-name">${esc(c.name)}</span><span class="country-month">${esc(m.month)}</span></div>
        <div class="country-score-line"><span class="country-score">${Number(m.overall).toFixed(1)}</span><span class="country-denom">/10</span><span class="country-tier">${esc(m.tier)}</span></div>
        <div class="country-gut">${esc(m.gut)}</div>
        <div class="radar-overview">${radarSvg(m.dimensions, { labels: false })}</div>
        <div class="radar-legend">${m.dimensions.map((d) => `<span>${esc(d.name)} <b>${Number(d.score).toFixed(1)}</b></span>`).join('')}</div>
        ${sparkline(points)}
        <span class="country-link">查看评分卡 →</span>
      </a>`;
    }).join('');

    document.title = focus ? `${focus.name} · 经济指标月度评分` : '经济指标月度评分';
    topbar.innerHTML = topbarHtml(focus ? focusCode : '');
    root.innerHTML = `
      <header class="hero home-hero">
        <div>
          <div class="eyebrow">ECON SCORE · 月度主观评分</div>
          <h1>把一个月，读成一个分数。</h1>
          <div class="subtitle">0—10 分 · 五维 · 每月一张主观评分卡</div>
        </div>
        <div class="hero-meta">
          <div class="meta-badge">AI 初评</div>
          <div>更新于 ${esc(idx.updatedAt)}</div>
        </div>
      </header>
      <div class="section-title"><h2>${esc(heading)}</h2><span>点击卡片进入详情</span></div>
      <section class="country-grid" aria-label="月度评分卡列表">${cards}</section>
      <section class="card about-box">
        <h2>这是什么？</h2>
        <p>每月一次，把已公布的数据读成一张卡：五个维度的分数、证据与一条「综合感觉」。</p>
        <p class="about-links"><a href="methodology.md">读评分方法与 0—10 标尺 →</a> · <a href="https://github.com/Dao1023/econ-score" target="_blank" rel="noopener">数据与源码（GitHub）↗</a></p>
      </section>
      <footer class="site-footer"><div>主观评分，非投资建议。</div></footer>`;
  }

  function evidenceFor(ids, monthly) {
    const by = Object.fromEntries(monthly.map((m) => [m.series, m]));
    return ids.map((id) => by[id]).filter(Boolean);
  }

  function evidenceList(ids, monthly) {
    const ev = evidenceFor(ids, monthly);
    if (!ev.length) return '<p class="dim-evidence-empty">本期无对应数值证据（见备注）。</p>';
    return '<ul class="evidence-list">' + ev.map((m) => `<li><strong>${esc(m.name)}</strong> ${esc(fmtNum(m.value))} ${esc(m.unit)} <a href="#ledger" class="evidence-jump">底账</a></li>`).join('') + '</ul>';
  }

  function monthHeatmapHtml(data, idx, code) {
    const mine = idx.months.filter((m) => m.country === code).slice().sort((a, b) => a.month.localeCompare(b.month));
    const years = Array.from(new Set(mine.map((m) => m.month.slice(0, 4)))).sort();
    const by = {};
    mine.forEach((m) => { by[m.month] = m; });
    const colorFor = (s, scale) => {
      const x = Math.max(0, Math.min(10, Number(s)));
      if (scale === 'percentile') return 'hsl(214 55% ' + Math.round(92 - x * 3.6) + '%)';
      return 'hsl(' + Math.round(x * 12) + ' 72% 78%)';
    };
    const cols = years.map((y) => `<span class="heat-year">${y} 年</span>`).join('');
    const rows = [];
    for (let i = 1; i <= 12; i++) {
      const mm = String(i).padStart(2, '0');
      const cells = years.map((y) => {
        const m = by[y + '-' + mm];
        if (!m) return '<span class="heat-cell heat-empty" aria-hidden="true">·</span>';
        const pct = m.scale === 'percentile';
        const lbl = pct ? '同国十年分位' : '综合感觉';
        return `<a class="heat-cell${m.month === data.month ? ' active' : ''}" href="${detailHref(code, m.month)}" style="background:${colorFor(m.overall, m.scale)}" title="${y}年${i}月 · ${lbl} ${Number(m.overall).toFixed(1)} 分 · 点击查看" aria-label="${y}年${i}月，${lbl} ${Number(m.overall).toFixed(1)} 分" aria-current="${m.month === data.month ? 'page' : 'false'}">${Number(m.overall).toFixed(1)}</a>`;
      }).join('');
      rows.push(`<div class="heat-row"><span class="heat-month">${i} 月</span>${cells}</div>`);
    }
    return `<section class="card month-heatmap" aria-label="月份评分热力图">
      <div class="heatmap-head"><div><div class="heatmap-kicker">月份热力图</div><h3>月度评分一览</h3></div><div class="heatmap-tip">纵轴月份 · 横轴年份 · 蓝色＝同国十年分位（相对，非绝对分） · 绿红＝2026-11 绝对初评 · 点击月份切换</div></div>
      <div class="heatmap-grid" style="--heat-years:${years.length}"><div class="heat-row heat-header"><span class="heat-month"></span>${cols}</div>${rows.join('')}</div>
      <div class="heat-legend"><span>同国十年分位：低 → 高（蓝）</span><span class="heat-legend-bar"></span><span>2026-11 绝对分：绿 → 红</span></div>
    </section>`;
  }

  function dimensionsHtml(data) {
    const dims = data.score.dimensions;
    const rows = dims.map((d, i) => {
      const small = Array.isArray(d.range) ? Number(d.range[0]).toFixed(1) + '—' + Number(d.range[1]).toFixed(1) : '约 ' + Number(d.score).toFixed(1);
      return `<div class="dim-vertex dim-vertex-${i}" id="dim-${esc(d.key)}">
        <div class="dim-vertex-head">
          <div class="dim-name">${esc(d.name)}</div>
          <div class="dim-score">${Number(d.score).toFixed(1)}<small>${small}</small></div>
        </div>
        ${d.note ? `<div class="dim-vertex-note">${esc(d.note)}</div>` : ''}
        <details class="dim-detail"><summary>依据 ${(d.evidence || []).length} 条 ▾</summary>
          ${evidenceList(d.evidence || [], data.monthly)}
        </details>
      </div>`;
    }).join('');
    return `<article class="card dimension-card">
      <div class="dimension-head"><h3>${dims.length} 维评分</h3></div>
      <div class="dimension-wheel">
        <div class="dimension-radar">${radarSvg(dims, { detail: true })}</div>
        ${rows}
      </div>
      ${data.score.dimensionNote ? `<div class="dim-note"><strong>结构解读：</strong>${esc(data.score.dimensionNote)}</div>` : ''}
    </article>`;
  }

  function gaugeHtml(score) {
    const C = 515;
    const full = 386;
    const fg = Math.max(0, Math.min(10, score)) / 10 * full;
    return `<div class="gauge-wrap" aria-label="综合感觉 ${Number(score).toFixed(1)} 分，满分 10 分">
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs>
        <circle cx="110" cy="110" r="82" fill="none" stroke="#eef1f6" stroke-width="16" stroke-linecap="round" stroke-dasharray="${full} ${C}"></circle>
        <circle cx="110" cy="110" r="82" fill="none" stroke="url(#scoreGrad)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${fg.toFixed(1)} ${C}"></circle>
      </svg>
      <div class="gauge-center"><div class="score-number">${Number(score).toFixed(1)}<small>/10</small></div><div class="score-range">区间 ${fmtRange(state.currentRange)}</div></div>
    </div>`;
  }

  function scoreCardHtml(data) {
    const o = data.score.overall;
    state.currentRange = o.range;
    return `<article class="card score-card">
      <div class="score-top"><div class="score-label">${data.meta && data.meta.scale === 'percentile' ? '同国十年分位' : '综合感觉'}</div><div class="score-tier">${esc(o.tier)}</div></div>
      ${gaugeHtml(o.score)}
      <div class="score-summary"><strong>${esc(o.gut)}</strong>${o.rationale ? `<p>${esc(o.rationale)}</p>` : ''}</div>
    </article>`;
  }

  function metricCards(s) {
    const items = s.items.map((x) => `<article class="card core-card">
      <div class="miss-tag ${x.tone === 'pos' ? 'good' : ''}">${esc(x.tag || '指标')}</div>
      <div class="core-label">${esc(x.label)}</div>
      <div class="core-value ${esc(x.tone || 'neutral')}">${esc(x.display)}</div>
      <div class="compare-row"><div>前值 <b>${esc(x.prior == null ? '—' : x.prior)}</b></div><div>路透预期 <b>${esc(x.consensus == null ? '—' : x.consensus)}</b></div></div>
    </article>`).join('');
    return `<div class="section-title"><h2>${esc(s.title)}</h2><span>${esc(s.subtitle || '')}</span></div>
      <section class="core-grid">${items}</section>`;
  }

  function detailCards(s) {
    const cards = s.cards.map((c) => {
      const bars = c.bars.map((b) => {
        const pct = Math.min(100, Math.max(0, Math.abs(b.value) / (c.max || 10) * 100));
        const neg = Number(b.value) < 0;
        return `<div class="bar-item"><div class="name">${esc(b.name)}</div><div class="mini-bar diverging"><i class="${toneClass(b.tone)} ${neg ? 'neg-fill' : 'pos-fill'}" style="width:${(pct / 2).toFixed(1)}%;"></i></div><div class="val ${esc(b.tone || 'neutral')}">${esc(b.display)}</div></div>`;
      }).join('');
      return `<article class="card detail-card">
        <div class="detail-head"><h3><span class="num-tag">${esc(c.num)}</span>${esc(c.title)}</h3><div class="detail-sub">${esc(c.sub || '')}</div></div>
        <div class="bar-list">${bars}</div>
        <div class="detail-foot">${esc(c.foot || '')}</div>
      </article>`;
    }).join('');
    return `<div class="section-title"><h2>${esc(s.title)}</h2><span>${esc(s.subtitle || '')}</span></div>
      <section class="detail-grid">${cards}</section>`;
  }

  function sectionHtml(s) {
    if (s.type === 'metric_cards') return metricCards(s);
    if (s.type === 'detail_cards') return detailCards(s);
    return '';
  }

  function ledgerTrendHtml(data) {
    const monthly = data.monthly || [];
    const count = monthly.filter((m) => typeof m.value === 'number' && typeof m.prior === 'number').length;
    const cards = monthly.map((m) => {
      const has = typeof m.value === 'number' && typeof m.prior === 'number';
      let cls = 'trend-only';
      let chartHtml;
      let footHtml;
      if (has) {
        const lo = Math.min(m.prior, m.value);
        const hi = Math.max(m.prior, m.value);
        const pad = Math.max((hi - lo) * 0.28, Math.abs(hi) * 0.03, 0.1);
        const y = (v) => (58 - ((v - (lo - pad)) / (hi - lo + pad * 2)) * 44).toFixed(1);
        const diff = m.value - m.prior;
        const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
        const delta = Math.abs(diff) < 1e-9 ? '持平' : (dir === 'up' ? '↑ ' : '↓ ') + fmtNum(Math.abs(diff));
        cls = 'trend-' + dir;
        const aria = `${m.name}：前值 ${fmtNum(m.prior)}，本月 ${fmtNum(m.value)}，${delta}`;
        chartHtml = `<svg class="trend-svg" viewBox="0 0 240 64" role="img" aria-label="${esc(aria)}">
          <line x1="20" y1="58" x2="220" y2="58" stroke="#e6e9ef" stroke-width="1"></line>
          <line x1="20" y1="14" x2="220" y2="14" stroke="#e6e9ef" stroke-width="1" stroke-dasharray="3 4"></line>
          <line x1="38" y1="${y(m.prior)}" x2="202" y2="${y(m.value)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"></line>
          <circle cx="38" cy="${y(m.prior)}" r="4.5" fill="#fff" stroke="currentColor" stroke-width="2.5"></circle>
          <circle cx="202" cy="${y(m.value)}" r="4.5" fill="#fff" stroke="currentColor" stroke-width="2.5"></circle>
        </svg>`;
        footHtml = `<div class="trend-foot"><span class="trend-side"><small>前值</small><b>${fmtNum(m.prior)}</b></span><span class="trend-delta ${dir}">${delta}</span><span class="trend-side trend-side-right"><small>本月</small><b>${fmtNum(m.value)}</b></span></div>`;
      } else {
        chartHtml = `<svg class="trend-svg trend-svg-single" viewBox="0 0 240 64" role="img" aria-label="${esc(m.name)}：本月 ${fmtNum(m.value)} ${esc(m.unit)}，无前值">
          <line x1="20" y1="58" x2="220" y2="58" stroke="#e6e9ef" stroke-width="1"></line>
          <circle cx="120" cy="30" r="4.5" fill="#fff" stroke="currentColor" stroke-width="2.5"></circle>
        </svg>`;
        footHtml = `<div class="trend-foot"><span class="trend-side"><small>本月值</small><b>${fmtNum(m.value)}</b></span><span class="trend-delta only">仅本月值</span></div>`;
      }
      const cons = m.consensus == null ? '' : `<span class="trend-cons">预期 ${esc(fmtNum(m.consensus))}</span>`;
      const src = `<details class="ledger-src trend-src"><summary>${esc(m.source_name || '来源')}${m.period && m.period !== data.month ? ' · ' + esc(m.period) : ''} · 原文</summary>${m.quote ? `<blockquote>${esc(m.quote)}</blockquote>` : ''}${m.source_url ? `<a href="${esc(safeUrl(m.source_url))}" target="_blank" rel="noopener">来源链接 ↗</a>` : '<span class="no-url">无公开链接（图/表引用）</span>'}<div class="ledger-meta">${esc(m.series)} · 访问于 ${esc(String(m.accessed_at || '').slice(0, 10))}</div></details>`;
      return `<article class="trend-card ${cls}">
        <div class="trend-head"><span class="trend-name">${esc(m.name)}</span><span class="trend-unit">${esc(m.unit)}</span></div>
        ${chartHtml}
        ${footHtml}
        ${cons ? `<div class="trend-meta">${cons}</div>` : ''}
        ${src}
      </article>`;
    }).join('');
    return `<section class="card ledger-trend-panel" aria-label="本月数据底账折线图">
      <div class="ledger-trend-head">
        <div><div class="ledger-trend-kicker">数据底账 · 折线图</div><h3>每条指标，一张折线图</h3></div>
        <div class="ledger-trend-sub">共 ${monthly.length} 条月度指标 · ${count} 条有前值可比（折线）· ${monthly.length - count} 条仅本月值（单点）<br>点「来源」可看原文摘句与链接</div>
      </div>
      <div class="ledger-trend-grid">${cards}</div>
    </section>`;
  }

  function ledgerHtml(data) {
    const monthly = data.monthly || [];
    const sup = data.supplement || [];
    const supHtml = sup.length ? `<div class="supplement-list">${sup.map((x) => `<article class="card supplement-item">
      <div class="sup-top"><span class="reliability rel-${esc(x.reliability || 'low')}">${esc(x.reliability || 'low')}</span><span>${esc(x.as_of || '')}</span><span>${esc(x.linked_dimension || '')}</span></div>
      <p>${esc(x.text)}</p>
      <div class="sup-source">${esc(x.source_name || '')}${x.source_url ? ` · <a href="${esc(safeUrl(x.source_url))}" target="_blank" rel="noopener">来源 ↗</a>` : ''}</div>
      <blockquote>${esc(x.quote || '')}</blockquote>
      <div class="sup-id">${esc(x.id)}</div>
    </article>`).join('')}</div>` : '<p class="dim-evidence-empty">本期无补充条目。</p>';
    return `<div class="section-title" id="ledger"><h2>本月数据底账</h2><span>${monthly.length} 条月度指标${sup.length ? ` · ${sup.length} 条补充观察` : ''}</span></div>
      ${ledgerTrendHtml(data)}
      <div class="section-title"><h2>补充观察</h2><span>不定期 · 口径不稳 · 不进主序列</span></div>
      ${supHtml}`;
  }

  function scaleHtml(data) {
    if (data.meta && data.meta.scale === 'percentile') {
      return `<div class="section-title"><h2>同国十年分位</h2><span>相对位置，不是绝对 0—10 分</span></div>
      <section class="card scale-card"><div class="scale-note">此卡为同国十年分位（0.5—9.5）：把本月与本国 2016-12 起截至当月的月度分布相比（expanding 分位，无前视）。它不是绝对标准，不能与 2026-11 的 0—10 初评直接比较。</div></section>`;
    }
    const active = Math.round(data.score.overall.score);
    const scale = state.scale || [];
    const cells = scale.map((x) => `<div class="scale-cell ${x.score === active ? 'active' : ''}">${x.score}</div>`).join('');
    const activeRow = scale.find((x) => x.score === active);
    return `<div class="section-title"><h2>0—10 分标尺定位</h2><span>当前综合感觉落在 ${active} 分档</span></div>
      <section class="card scale-card">
        <div class="scale-track" aria-label="0 到 10 分标尺">${cells}</div>
        <div class="scale-desc">
          <div class="scale-note"><strong>${active} 分档：</strong>${esc(activeRow ? activeRow.label : '')}</div>
        </div>
      </section>`;
  }

  function detailPage(data, idx, code) {
    document.title = data.title + ' · 经济指标月度评分';
    topbar.innerHTML = topbarHtml(code);
    const meta = data.meta || {};
    const peers = idx.months.filter((m) => m.country === code).slice().sort((a, b) => a.month < b.month ? -1 : 1);
    const i = peers.findIndex((p) => p.month === data.month);
    const prev = i > 0 ? peers[i - 1] : null, next = i >= 0 && i < peers.length - 1 ? peers[i + 1] : null;
    const switchHtml = `<div class="detail-controls">
      <a class="backlink" href="index.html">← 总览</a>
      <span class="month-nav">${prev ? `<a href="${detailHref(code, prev.month)}">← ${esc(prev.month)}</a>` : '<span class="disabled">← 上一月</span>'} <span class="sep">·</span> ${next ? `<a href="${detailHref(code, next.month)}">${esc(next.month)} →</a>` : '<span class="disabled">下一月 →</span>'}</span>
    </div>`;
    const h1 = String(data.headline || '').split(/\n/).map((x) => esc(x)).join('<br>');
    root.innerHTML = `${switchHtml}
      <header class="hero">
        <div><div class="eyebrow">${esc(data.eyebrow)}</div><h1>${h1}</h1><div class="subtitle">${esc(data.subtitle)}</div></div>
        <div class="hero-meta"><div class="meta-badge">${esc(meta.badge)}</div><div>${esc(meta.sourceLine)}</div><div>${esc(meta.dateLabel)}</div>${(meta.status || meta.scoredAt) ? `<div>${esc(meta.status || '')}${meta.status && meta.scoredAt ? ' · ' : ''}${esc(meta.scoredAt || '')}</div>` : ''}</div>
      </header>
      ${monthHeatmapHtml(data, idx, code)}
      <section class="overview-grid">${scoreCardHtml(data)}${dimensionsHtml(data)}</section>
      ${(data.sections || []).map(sectionHtml).join('')}
      ${scaleHtml(data)}
      ${ledgerHtml(data)}
      <div class="research-note">${(data.research || []).map((r) => `<a href="${esc(r)}">AI 调研原文 →</a>`).join(' · ')}${(data.research || []).length ? ' · ' : ''}<a href="methodology.md">评分方法 →</a> · <a href="https://github.com/Dao1023/econ-score" target="_blank" rel="noopener">GitHub ↗</a></div>
      <footer class="site-footer"><div>${esc(data.disclaimer || '')}</div></footer>`;
  }

  function renderError(title, detail) {
    topbar.innerHTML = topbarHtml('');
    root.innerHTML = `<header class="hero"><div><div class="eyebrow">ECON SCORE</div><h1>${esc(title)}</h1><div class="subtitle">${esc(detail || '')}</div></div></header>
      <p><a class="backlink" href="index.html">← 回到总览</a></p>`;
    document.title = title + ' · 经济指标月度评分';
  }

  let navSeq = 0;
  async function loadRoute(opts = {}) {
    const seq = ++navSeq;
    document.documentElement.classList.add('route-loading');
    try {
      if (!state.index) state.index = await getJSON('data/index.json');
      const params = new URLSearchParams(location.search);
      let month = params.get('month');
      const country = params.get('country') || '';
      if (!month && country) {
        const lm = latestMonthFor(country);
        if (lm) { history.replaceState(null, '', detailHref(country, lm)); month = lm; }
      }
      if (seq !== navSeq) return;
      if (month) {
        const code = country || state.index.defaults.country;
        const entry = state.index.months.find((x) => x.country === code && x.month === month);
        if (!entry) return renderError('没有找到这张评分卡', '可用的月份请回总览查看。');
        const [data, scale] = await Promise.all([getJSON('data/' + encodeURIComponent(code) + '/' + encodeURIComponent(month) + '.json'), getJSON('data/scale.json')]);
        if (seq !== navSeq) return;
        state.scale = scale;
        detailPage(data, state.index, code);
      } else {
        renderOverview(null);
      }
      if (!opts.pop) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (e) {
      console.error(e);
      if (seq === navSeq) renderError('数据加载失败', String(e && e.message || e));
    } finally {
      if (seq === navSeq) document.documentElement.classList.remove('route-loading');
    }
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest && event.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const raw = a.getAttribute('href');
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    const isApp = url.pathname.endsWith('/index.html') || url.pathname.endsWith('/econ-score/') || url.pathname.endsWith('/econ-score');
    if (!isApp) return;
    event.preventDefault();
    if (url.href === location.href) { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); return; }
    history.pushState(null, '', url.href);
    loadRoute();
  });
  window.addEventListener('popstate', () => loadRoute({ pop: true }));

  (async function init() {
    try {
      state.index = await getJSON('data/index.json');
    } catch (e) {
      console.error(e);
      return renderError('数据加载失败', String(e && e.message || e));
    }
    await loadRoute();
  })();
})();
