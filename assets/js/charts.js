/* trAIner — lightweight SVG chart helpers (no dependencies) */
(function () {
  const T = window.T;
  let uid = 0;

  function path(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '); }
  function smooth(pts) {
    if (pts.length < 3) return path(pts);
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  /** Multi-series line/area chart.
   * series: [{data:[numbers], color, name, area, dash}]  opts: {w,h,min,max,labels,threshold,markers:[{i,color,label}], vlines:[{i,color,label}], yFmt}
   */
  T.lineChart = function (series, o = {}) {
    const w = o.w || 600, h = o.h || 200, pl = o.pl ?? 34, pr = o.pr ?? 10, pt = o.pt ?? 12, pb = o.pb ?? 22;
    const all = series.flatMap((s) => s.data);
    const min = o.min ?? Math.min(...all), max = o.max ?? Math.max(...all);
    const n = o.n || Math.max(...series.map((s) => s.data.length));
    const X = (i) => pl + (n <= 1 ? 0 : (i / (n - 1)) * (w - pl - pr));
    const Y = (v) => pt + (1 - (v - min) / (max - min || 1)) * (h - pt - pb);
    const id = 'g' + uid++;
    let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs>`;
    series.forEach((se, k) => { s += `<linearGradient id="${id}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${se.color}" stop-opacity=".35"/><stop offset="1" stop-color="${se.color}" stop-opacity="0"/></linearGradient>`; });
    s += '</defs>';
    const ticks = o.ticks || 4;
    for (let i = 0; i <= ticks; i++) {
      const v = min + ((max - min) * i) / ticks, y = Y(v);
      s += `<line class="grid-line" x1="${pl}" x2="${w - pr}" y1="${y}" y2="${y}"/>`;
      s += `<text class="axis" x="${pl - 6}" y="${y + 3}" text-anchor="end">${o.yFmt ? o.yFmt(v) : Math.round(v)}</text>`;
    }
    if (o.labels) {
      const step = Math.ceil(o.labels.length / (o.maxLabels || 8));
      o.labels.forEach((l, i) => { if (i % step === 0 || i === o.labels.length - 1) s += `<text class="axis" x="${X(i)}" y="${h - 6}" text-anchor="middle">${l}</text>`; });
    }
    (o.vlines || []).forEach((v) => {
      s += `<line x1="${X(v.i)}" x2="${X(v.i)}" y1="${pt}" y2="${h - pb}" stroke="${v.color}" stroke-dasharray="3 3" stroke-width="1.5"/>`;
      if (v.label) s += `<text x="${X(v.i) + 4}" y="${pt + 10}" style="fill:${v.color};font-size:10px;font-weight:600">${v.label}</text>`;
    });
    if (o.threshold != null) {
      const y = Y(o.threshold);
      s += `<line class="thresh" x1="${pl}" x2="${w - pr}" y1="${y}" y2="${y}"/><text class="axis thresh-t" x="${w - pr}" y="${y - 4}" text-anchor="end">${o.thresholdLabel || 'threshold ' + o.threshold}</text>`;
    }
    series.forEach((se, k) => {
      if (!se.data.length) return;
      const pts = se.data.map((v, i) => [X(i), Y(v)]);
      const d = se.straight ? path(pts) : smooth(pts);
      if (se.area) s += `<path d="${d} L${pts[pts.length - 1][0]} ${h - pb} L${pts[0][0]} ${h - pb} Z" fill="url(#${id}${k})"/>`;
      s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="${se.width || 2}" ${se.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
      if (se.endDot) { const p = pts[pts.length - 1]; s += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${se.color}" class="pulse-dot"/>`; }
    });
    (o.markers || []).forEach((m) => {
      const se = series[m.s || 0]; const v = se.data[m.i]; if (v == null) return;
      s += `<circle cx="${X(m.i)}" cy="${Y(v)}" r="4" fill="${m.color}" stroke="#070910" stroke-width="2"/>`;
    });
    return s + '</svg>';
  };

  T.spark = function (data, color = '#7c5cff', w = 84, h = 30) {
    return T.lineChart([{ data, color, area: true, width: 1.6 }], { w, h, pl: 1, pr: 3, pt: 3, pb: 2, ticks: 0, min: Math.min(...data) * 0.95, max: Math.max(...data) * 1.03 }).replace('<text', '<text style="display:none"');
  };

  T.donut = function (parts, o = {}) {
    const size = o.size || 150, r = size / 2 - 12, c = size / 2, sw = o.sw || 16, C = 2 * Math.PI * r;
    const tot = parts.reduce((a, p) => a + p.value, 0);
    let off = 0, s = `<svg viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px;flex-shrink:0"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="${sw}"/>`;
    parts.forEach((p) => {
      const len = (p.value / tot) * C;
      s += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${p.color}" stroke-width="${sw}" stroke-dasharray="${Math.max(len - 2, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 ${c} ${c})"/>`;
      off += len;
    });
    s += `<text x="${c}" y="${c - 2}" text-anchor="middle" style="fill:#fff;font-size:22px;font-weight:700">${o.center ?? ''}</text>`;
    s += `<text x="${c}" y="${c + 15}" text-anchor="middle" style="fill:#8b93a7;font-size:10px">${o.sub ?? ''}</text>`;
    return s + '</svg>';
  };

  T.radar = function (axes, sets, o = {}) {
    const size = o.size || 240, c = size / 2, R = size / 2 - 42, n = axes.length;
    const pt = (i, v) => { const a = -Math.PI / 2 + (i / n) * 2 * Math.PI; return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v]; };
    let s = `<svg viewBox="0 0 ${size} ${size}" style="width:100%;max-width:${size}px;display:block;margin:auto">`;
    [0.25, 0.5, 0.75, 1].forEach((k) => { s += `<polygon class="radar-ring" points="${axes.map((_, i) => pt(i, k).join(',')).join(' ')}"/>`; });
    axes.forEach((a, i) => {
      const [x, y] = pt(i, 1); const [lx, ly] = pt(i, 1.2);
      s += `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,.06)"/>`;
      s += `<text class="radar-l" x="${lx}" y="${ly + 3}" text-anchor="${Math.abs(lx - c) < 8 ? 'middle' : lx > c ? 'start' : 'end'}">${a}</text>`;
    });
    sets.forEach((st) => {
      s += `<polygon points="${st.values.map((v, i) => pt(i, v / 100).join(',')).join(' ')}" fill="${st.color}" fill-opacity="${st.fill ?? 0.18}" stroke="${st.color}" stroke-width="2" ${st.dash ? 'stroke-dasharray="4 4"' : ''}/>`;
    });
    return s + '</svg>';
  };

  T.gauge = function (v, th) {
    const r = 80, cx = 100, cy = 100, L = Math.PI * r;
    const color = T.cdColor(v, th);
    const a = Math.PI * (1 - th / 100), tx = cx + Math.cos(a) * r, ty = cy - Math.sin(a) * r;
    const tx2 = cx + Math.cos(a) * (r - 22), ty2 = cy - Math.sin(a) * (r - 22);
    return `<svg class="gauge" viewBox="0 0 200 122">
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="14" stroke-linecap="round"/>
      <path class="gauge-fg" d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(v / 100) * L} ${L}" style="filter:drop-shadow(0 0 6px ${color}88)"/>
      <line class="gauge-th" x1="${tx2}" y1="${ty2}" x2="${tx + (tx - cx) * 0.12}" y2="${ty + (ty - cy) * 0.12}"/>
      <text class="gauge-val" x="100" y="92" text-anchor="middle">${Math.round(v)}</text>
      <text class="gauge-sub" x="100" y="114" text-anchor="middle">THRESHOLD ${th}</text></svg>`;
  };

  T.hbars = function (items, o = {}) {
    return `<div class="hlist">${items.map((it) => `<div class="hr"><span>${it.label}</span><b>${it.text ?? it.value + (o.unit || '')}</b><div class="bar"><i style="width:${(it.value / (o.max || 100)) * 100}%;${it.color ? 'background:' + it.color : ''}"></i></div></div>`).join('')}</div>`;
  };

  T.bars = function (groups, o = {}) {
    // groups: [{label, values:[...]}], colors
    const w = o.w || 600, h = o.h || 200, pl = 34, pb = 24, pt = 10, max = o.max || Math.max(...groups.flatMap((g) => g.values)) * 1.1;
    const gw = (w - pl - 10) / groups.length, k = groups[0].values.length, bw = Math.min(26, (gw * 0.7) / k);
    let s = `<svg class="chart" viewBox="0 0 ${w} ${h}">`;
    for (let i = 0; i <= 4; i++) { const y = pt + (i / 4) * (h - pt - pb); s += `<line class="grid-line" x1="${pl}" x2="${w - 10}" y1="${y}" y2="${y}"/><text class="axis" x="${pl - 6}" y="${y + 3}" text-anchor="end">${Math.round(max * (1 - i / 4))}${o.unit || ''}</text>`; }
    groups.forEach((g, gi) => {
      const x0 = pl + gi * gw + (gw - bw * k - 4 * (k - 1)) / 2;
      g.values.forEach((v, vi) => {
        const bh = (v / max) * (h - pt - pb), x = x0 + vi * (bw + 4), y = h - pb - bh;
        s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${o.colors[vi]}"><title>${v}</title></rect>`;
        if (o.showVals) s += `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" class="axis" style="fill:#cfd4e3">${v}${o.unit || ''}</text>`;
      });
      s += `<text class="axis" x="${pl + gi * gw + gw / 2}" y="${h - 7}" text-anchor="middle">${g.label}</text>`;
    });
    return s + '</svg>';
  };
})();
