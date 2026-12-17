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
      `<a href="index.html?country=${encodeURIComponent(x.code)}" class="${x.code === activeCode ? 'active' : ''}">${esc(x.flag)} ${esc(x.name)}</a>`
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
    const w = 176, h = 44, x0 = 10, x1 = w - 10, y0 = 6, y1 = h - 6;
    const n = points.length;
    const xs = (i) => n === 1 ? w / 2 : x0 + (x1 - x0) * i / (n - 1);
    const ys = (s) => y1 - (Math.max(0, Math.min(10, s)) / 10) * (y1 - y0);
    const dots = points.map((p, i) => `<circle cx="${xs(i)}" cy="${ys(p.score)}" r="${n === 1 ? 4 : 3}" fill="#2563eb"></circle>`).join('');
    const line = n > 1 ? `<polyline fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${points.map((p, i) => xs(i) + ',' + ys(p.score)).join(' ')}"></polyline>` : '';
    const vals = points.map((p) => Number(p.score).toFixed(1)).join(' → ');
    return `<div class="sparkline-wrap"><span class="sparkline-label">综合分轨迹</span><svg class="sparkline" viewBox="0 0 ${w} ${h}" role="img" aria-label="综合分轨迹 ${esc(vals)}">${line}${dots}</svg><span class="sparkline-vals">${esc(vals)}</span></div>`;
  }

  function miniDims(dims) {
    return `<div class="mini-dims">${dims.map((d) => `
      <div class="mini-dim">
        <span class="mini-dim-name">${esc(d.name)}</span>
        <span class="mini-dim-track"><i class="${scoreTone(d.score)}" style="width:${Math.max(0, Math.min(100, d.score * 10))}%"></i></span>
        <span class="mini-dim-score">${Number(d.score).toFixed(1)}</span>
      </div>`).join('')}</div>`;
  }

  function renderOverview(focusCode) {
    const idx = state.index;
    const focus = focusCode ? idx.countries.find((c) => c.code === focusCode) : null;
    if (focusCode && !focus) return renderError('没有这个国家', '可用：' + idx.countries.map((c) => c.name).join('、'));
    const order = (code) => idx.countries.findIndex((c) => c.code === code);
    const entries = idx.months.filter((m) => !focusCode || m.country === focusCode).slice().sort((a, b) => b.month.localeCompare(a.month) || order(a.country) - order(b.country));
    const heading = focus ? `${focus.flag} ${focus.name} · 全部月份` : '2026 年 11 月 · 四个经济体';
    const cards = entries.map((m) => {
      const c = idx.countries.find((x) => x.code === m.country);
      const points = idx.months.filter((x) => x.country === m.country).slice().sort((a, b) => a.month < b.month ? -1 : 1).map((x) => ({ month: x.month, score: x.overall }));
      return `<a class="card country-card" href="${detailHref(m.country, m.month)}">
        <div class="country-top"><span class="country-flag">${esc(c.flag)}</span><span class="country-name">${esc(c.name)}</span><span class="country-month">${esc(m.month)}</span></div>
        <div class="country-score-line"><span class="country-score">${Number(m.overall).toFixed(1)}</span><span class="country-denom">/10</span><span class="country-tier">${esc(m.tier)}</span></div>
        <div class="country-gut">${esc(m.gut)}</div>
        ${miniDims(m.dimensions)}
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
          <div class="subtitle">0—10 分主观月度评分 · 五个维度 · 每月数据底账 · 主观判断，不是投资建议</div>
        </div>
        <div class="hero-meta">
          <div class="meta-badge">AI 初评 · 持续更新</div>
          <div>更新于 ${esc(idx.updatedAt)}</div>
          <div>数据直接来自 <code>data/</code> JSON</div>
        </div>
      </header>
      <div class="section-title"><h2>${esc(heading)}</h2><span>点击卡片进入详情 · 顶部可切换国家</span></div>
      <section class="country-grid" aria-label="月度评分卡列表">${cards}</section>
      <section class="card about-box">
        <h2>这是什么？</h2>
        <p>每月一次，把已公布的数据读成一张卡：五个维度的分数、证据与一条「综合感觉」。综合感觉是看完全部信息后的主观判断，<strong>不设权重、不求和、不平均</strong>；它不是官方统计，也不是投资建议。</p>
        <p class="about-links"><a href="methodology.md">读评分方法与 0—10 标尺 →</a> · <a href="https://github.com/Dao1023/econ-score" target="_blank" rel="noopener">数据与源码（GitHub）↗</a></p>
      </section>
      <footer class="site-footer"><div>主观评分，非投资建议。</div><div>数据来源见每张评分卡的「数据底账」</div></footer>`;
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

  function dimensionsHtml(data) {
    const dims = data.score.dimensions;
    const rows = dims.map((d) => {
      const tone = scoreTone(d.score);
      const r = Array.isArray(d.range) ? d.range : [d.score - 0.3, d.score + 0.3];
      const left = Math.max(0, Math.min(100, r[0] * 10));
      const w = Math.max(1, Math.min(100, (r[1] - r[0]) * 10));
      const small = Array.isArray(d.range) ? Number(d.range[0]).toFixed(1) + '—' + Number(d.range[1]).toFixed(1) : '约 ' + Number(d.score).toFixed(1);
      return `<div class="dim-block" id="dim-${esc(d.key)}">
        <div class="dim-row">
          <div class="dim-name">${esc(d.name)}</div>
          <div class="track">
            <div class="track-grid"></div>
            <div class="track-zone" style="left:${left.toFixed(0)}%; width:${w.toFixed(0)}%;"></div>
            <div class="track-fill ${tone}" style="width:${Math.min(100, Math.max(0, d.score * 10)).toFixed(1)}%;"></div>
            <div class="track-dot ${tone}" style="left:${Math.min(100, Math.max(0, d.score * 10)).toFixed(1)}%;"></div>
          </div>
          <div class="dim-score">${Number(d.score).toFixed(1)}<small>${small}</small></div>
        </div>
        <details class="dim-detail"><summary>${esc(d.note)} <span class="dim-detail-count">依据 ${(d.evidence || []).length} 条 ▾</span></summary>
          ${evidenceList(d.evidence || [], data.monthly)}
        </details>
      </div>`;
    }).join('');
    return `<article class="card dimension-card">
      <div class="dimension-head"><h3>五维评分</h3><span>0—10 分标尺 · 分数越高表现越强</span></div>
      <div class="dimension-list">${rows}</div>
      <div class="dim-note"><strong>结构解读：</strong>${esc(data.score.dimensionNote)}</div>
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
      <div class="score-top"><div class="score-label">综合感觉</div><div class="score-tier">${esc(o.tier)}</div></div>
      ${gaugeHtml(o.score)}
      <div class="score-summary"><strong>${esc(o.gut)}</strong><p>${esc(o.rationale)}</p></div>
      <div class="score-fine">主观判断 · 不设权重、不求和、不平均</div>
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
        return `<div class="bar-item"><div class="name">${esc(b.name)}</div><div class="mini-bar"><i class="${toneClass(b.tone)}" style="width:${pct.toFixed(1)}%;"></i></div><div class="val ${esc(b.tone || 'neutral')}">${esc(b.display)}</div></div>`;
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

  function ledgerHtml(data) {
    const monthly = data.monthly || [];
    const sup = data.supplement || [];
    const rows = monthly.map((m) => `
      <tr>
        <td><strong>${esc(m.name)}</strong><span class="series-code">${esc(m.series)}</span>${m.period && m.period !== data.month ? `<span class="period-note">${esc(m.period)}</span>` : ''}</td>
        <td class="ledger-num">${esc(fmtNum(m.value))}<span class="ledger-unit">${esc(m.unit)}</span></td>
        <td class="ledger-num">${m.prior == null ? '—' : esc(fmtNum(m.prior))}</td>
        <td class="ledger-num">${m.consensus == null ? '—' : esc(fmtNum(m.consensus))}</td>
        <td><details class="ledger-src"><summary>${esc(m.source_name)}</summary><blockquote>${esc(m.quote || '')}</blockquote>${m.source_url ? `<a href="${esc(safeUrl(m.source_url))}" target="_blank" rel="noopener">来源链接 ↗</a>` : '<span class="no-url">无公开链接（图/表引用）</span>'}<div class="ledger-meta">${esc(m.period || data.month)} · 访问于 ${esc(String(m.accessed_at || '').slice(0, 10))}</div></details></td>
      </tr>`).join('');
    const supHtml = sup.length ? `<div class="supplement-list">${sup.map((x) => `<article class="card supplement-item">
      <div class="sup-top"><span class="reliability rel-${esc(x.reliability || 'low')}">${esc(x.reliability || 'low')}</span><span>${esc(x.as_of || '')}</span><span>${esc(x.linked_dimension || '')}</span></div>
      <p>${esc(x.text)}</p>
      <div class="sup-source">${esc(x.source_name || '')}${x.source_url ? ` · <a href="${esc(safeUrl(x.source_url))}" target="_blank" rel="noopener">来源 ↗</a>` : ''}</div>
      <blockquote>${esc(x.quote || '')}</blockquote>
      <div class="sup-id">${esc(x.id)}</div>
    </article>`).join('')}</div>` : '<p class="dim-evidence-empty">本期无补充条目。</p>';
    return `<div class="section-title" id="ledger"><h2>本月数据底账</h2><span>${monthly.length} 条 monthly · ${sup.length} 条 supplement</span></div>
      <section class="card ledger-card"><div class="ledger-scroll"><table class="ledger-table">
        <thead><tr><th>指标</th><th>${esc(data.month)}</th><th>前值</th><th>预期</th><th>来源 / 原文摘句</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div></section>
      <div class="section-title"><h2>补充观察</h2><span>不定期 · 口径不稳 · 不进主序列</span></div>
      ${supHtml}`;
  }

  function scaleHtml(data) {
    const active = Math.round(data.score.overall.score);
    const scale = state.scale || [];
    const cells = scale.map((x) => `<div class="scale-cell ${x.score === active ? 'active' : ''}">${x.score}</div>`).join('');
    const activeRow = scale.find((x) => x.score === active);
    return `<div class="section-title"><h2>0—10 分标尺定位</h2><span>当前综合感觉落在 ${active} 分档</span></div>
      <section class="card scale-card">
        <div class="scale-track" aria-label="0 到 10 分标尺">${cells}</div>
        <div class="scale-desc">
          <div class="scale-note"><strong>${active} 分档的模板含义</strong>${esc(activeRow ? activeRow.label : '')}</div>
          <div class="scale-note"><strong>为什么不是加权算出来的</strong>综合感觉是看完全部信息后对整张图景的主观判断，不设权重、不求和、不平均；分项分只是展开说明。</div>
          <div class="scale-note"><strong>怎么读分数</strong>0—10 是相对刻度，分数越高不代表精确排名；它描述的是当月已公布数据呈现出的状态，不是预测。</div>
        </div>
      </section>`;
  }

  function detailPage(data, idx, code) {
    document.title = data.title + ' · 经济指标月度评分';
    topbar.innerHTML = topbarHtml(code);
    const peers = idx.months.filter((m) => m.country === code).slice().sort((a, b) => a.month < b.month ? -1 : 1);
    const i = peers.findIndex((p) => p.month === data.month);
    const prev = i > 0 ? peers[i - 1] : null, next = i >= 0 && i < peers.length - 1 ? peers[i + 1] : null;
    const options = peers.map((p) => `<option value="${esc(p.month)}" ${p.month === data.month ? 'selected' : ''}>${esc(p.month)}</option>`).join('');
    const switchHtml = `<div class="detail-controls">
      <a class="backlink" href="index.html${code ? '?country=' + encodeURIComponent(code) : ''}">← 全部月份</a>
      <label class="month-select">月份 <select id="month-select" aria-label="选择月份">${options}</select></label>
      <span class="month-nav">${prev ? `<a href="${detailHref(code, prev.month)}">← ${esc(prev.month)}</a>` : '<span class="disabled">← 上一月</span>'} <span class="sep">·</span> ${next ? `<a href="${detailHref(code, next.month)}">${esc(next.month)} →</a>` : '<span class="disabled">下一月 →</span>'}</span>
    </div>`;
    const h1 = String(data.headline || '').split(/\n/).map((x) => esc(x)).join('<br>');
    root.innerHTML = `${switchHtml}
      <header class="hero">
        <div><div class="eyebrow">${esc(data.eyebrow)}</div><h1>${h1}</h1><div class="subtitle">${esc(data.subtitle)}</div></div>
        <div class="hero-meta"><div class="meta-badge">${esc(data.meta.badge)}</div><div>${esc(data.meta.sourceLine)}</div><div>${esc(data.meta.dateLabel)}</div><div>${esc(data.meta.status || '')} · ${esc(data.meta.scoredAt || '')}</div></div>
      </header>
      <section class="overview-grid">${scoreCardHtml(data)}${dimensionsHtml(data)}</section>
      ${(data.sections || []).map(sectionHtml).join('')}
      ${scaleHtml(data)}
      ${ledgerHtml(data)}
      <div class="research-note"><a href="data/research-2026-12-17.md">AI 调研原文（2026-12-17）→</a> · <a href="methodology.md">评分方法 →</a> · <a href="https://github.com/Dao1023/econ-score" target="_blank" rel="noopener">GitHub ↗</a></div>
      <footer class="site-footer"><div>${esc(data.disclaimer)}</div><div>${esc(data.meta.sourceLine)}</div></footer>`;
    const sel = document.getElementById('month-select');
    if (sel) sel.addEventListener('change', () => { location.href = detailHref(code, sel.value); });
  }

  function renderError(title, detail) {
    topbar.innerHTML = topbarHtml('');
    root.innerHTML = `<header class="hero"><div><div class="eyebrow">ECON SCORE</div><h1>${esc(title)}</h1><div class="subtitle">${esc(detail || '')}</div></div></header>
      <p><a class="backlink" href="index.html">← 回到总览</a></p>`;
    document.title = title + ' · 经济指标月度评分';
  }

  async function init() {
    try {
      state.index = await getJSON('data/index.json');
      const params = new URLSearchParams(location.search);
      const month = params.get('month');
      const country = params.get('country') || '';
      if (month) {
        const code = country || state.index.defaults.country;
        const entry = state.index.months.find((x) => x.country === code && x.month === month);
        if (!entry) return renderError('没有找到这张评分卡', '可用的月份请回总览查看。');
        const [data, scale] = await Promise.all([getJSON('data/' + encodeURIComponent(code) + '/' + encodeURIComponent(month) + '.json'), getJSON('data/scale.json')]);
        state.scale = scale;
        detailPage(data, state.index, code);
      } else {
        renderOverview(country || null);
      }
    } catch (e) {
      console.error(e);
      renderError('数据加载失败', String(e && e.message || e));
    }
  }

  init();
})();
