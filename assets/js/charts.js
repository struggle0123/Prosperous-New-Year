/* ============================================================
   恭喜发财 · 烟花进销存管理平台 · 轻量 Canvas 图表 charts.js
   折线图 / 环形图 / 横向条形图，无第三方依赖
   ============================================================ */
(function () {
  'use strict';

  var PALETTE = ['#c2402b', '#2f5d4f', '#a9701c', '#3d5a80', '#6a5a8c', '#3f7d84', '#b08a4b', '#7c6f5a'];
  var INK = '#1d1a16';
  var MUTED = '#82796a';
  var SANS = '"PingFang SC","Microsoft YaHei",sans-serif';
  var MONO = '"JetBrains Mono",Consolas,monospace';

  function setup(canvas, drawFn) {
    if (!canvas) return null;
    if (canvas._chartCleanup) { try { canvas._chartCleanup(); } catch (e) {} }

    function redraw() {
      var dpr = window.devicePixelRatio || 1;
      var w = canvas.clientWidth || 320;
      var h = canvas.clientHeight || 220;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawFn(ctx, w, h);
    }

    redraw();
    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { redraw(); });
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', redraw);
    }
    canvas._chartCleanup = function () {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', redraw);
    };
    return redraw;
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }

  function emptyText(ctx, w, h) {
    ctx.fillStyle = MUTED;
    ctx.font = '13px ' + SANS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('暂无数据', w / 2, h / 2);
    ctx.textBaseline = 'alphabetic';
  }

  function fmtTick(v) {
    if (Math.abs(v) >= 10000) return (v / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    if (Math.abs(v) >= 1000) return String(Math.round(v));
    if (v % 1 !== 0) return v.toFixed(1).replace(/\.0$/, '');
    return String(v);
  }

  function truncate(ctx, text, maxW) {
    text = String(text || '');
    if (ctx.measureText(text).width <= maxW) return text;
    var t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }

  /* ---------------- 折线图 ---------------- */
  function lineChart(canvas, cfg) {
    return setup(canvas, function (ctx, w, h) {
      var labels = cfg.labels || [];
      var series = cfg.series || [];
      var hasData = false;
      series.forEach(function (s) { (s.data || []).forEach(function (v) { if (Number(v) > 0) hasData = true; }); });
      if (!labels.length || !hasData) { emptyText(ctx, w, h); return; }

      var padL = 44, padR = 14, padT = 28, padB = 26;
      var plotW = Math.max(10, w - padL - padR);
      var plotH = Math.max(10, h - padT - padB);

      /* 图例（左上） */
      ctx.font = '11px ' + SANS;
      ctx.textAlign = 'left';
      var lx = padL;
      series.forEach(function (s) {
        ctx.fillStyle = s.color;
        roundRect(ctx, lx, 8, 10, 10, 2);
        ctx.fillStyle = INK;
        ctx.fillText(s.name, lx + 14, 17);
        lx += 14 + ctx.measureText(s.name).width + 16;
      });

      /* y 轴刻度与网格 */
      var maxV = 0;
      series.forEach(function (s) { (s.data || []).forEach(function (v) { maxV = Math.max(maxV, Number(v) || 0); }); });
      if (maxV <= 0) maxV = 4;
      var top = maxV * 1.12;
      ctx.font = '10px ' + MONO;
      for (var i = 0; i <= 4; i++) {
        var gy = padT + plotH * (1 - i / 4);
        ctx.strokeStyle = 'rgba(29,26,22,.10)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(w - padR, gy);
        ctx.stroke();
        ctx.fillStyle = MUTED;
        ctx.textAlign = 'right';
        ctx.fillText(fmtTick(top * i / 4), padL - 6, gy + 3);
      }

      /* x 轴标签 */
      var n = labels.length;
      var step = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(plotW / 46))));
      ctx.font = '10px ' + MONO;
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'center';
      for (var k = 0; k < n; k += step) {
        var px = n === 1 ? padL + plotW / 2 : padL + (k / (n - 1)) * plotW;
        ctx.fillText(labels[k], px, h - 8);
      }

      /* 折线 */
      series.forEach(function (s) {
        var data = s.data || [];
        if (!data.length) return;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (var j = 0; j < data.length; j++) {
          var x = n === 1 ? padL + plotW / 2 : padL + (j / (n - 1)) * plotW;
          var y = padT + plotH * (1 - (Number(data[j]) || 0) / top);
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        /* 数据点（点不多的时候画） */
        if (n <= 16) {
          for (var m = 0; m < data.length; m++) {
            var x2 = n === 1 ? padL + plotW / 2 : padL + (m / (n - 1)) * plotW;
            var y2 = padT + plotH * (1 - (Number(data[m]) || 0) / top);
            ctx.beginPath();
            ctx.arc(x2, y2, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#fbf8f1';
            ctx.fill();
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      });
    });
  }

  /* ---------------- 环形图 ---------------- */
  function donutChart(canvas, cfg) {
    return setup(canvas, function (ctx, w, h) {
      var items = (cfg.items || []).filter(function (it) { return Number(it.value) > 0; });
      if (!items.length) { emptyText(ctx, w, h); return; }

      var total = 0;
      items.forEach(function (it) { total += Number(it.value) || 0; });

      var legendW = w >= 300 ? Math.min(138, w * 0.4) : 0;
      var cx = (w - legendW) / 2;
      var cy = h / 2;
      var r = Math.min((w - legendW) / 2 - 10, h / 2 - 10);
      if (r < 24) r = Math.max(18, Math.min(w, h) / 2 - 10);
      var inner = r * 0.62;
      var start = -Math.PI / 2;

      items.forEach(function (it, i) {
        var ang = (Number(it.value) / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, start, start + ang);
        ctx.arc(cx, cy, inner, start + ang, start, true);
        ctx.closePath();
        ctx.fillStyle = it.color || PALETTE[i % PALETTE.length];
        ctx.fill();
        ctx.strokeStyle = '#fbf8f1';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        start += ang;
      });

      /* 中间文字 */
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.font = '700 22px ' + SANS;
      ctx.fillText(cfg.centerValue || String(Math.round(total)), cx, cy + 2);
      ctx.fillStyle = MUTED;
      ctx.font = '11px ' + SANS;
      ctx.fillText(cfg.centerLabel || '合计', cx, cy + 20);

      /* 图例 */
      if (legendW) {
        var lx = w - legendW + 8;
        var lineH = Math.min(22, (h - 20) / items.length);
        var ly = Math.max(14, cy - (items.length * lineH) / 2 + 10);
        ctx.textAlign = 'left';
        items.forEach(function (it, i) {
          var yy = ly + i * lineH;
          ctx.fillStyle = it.color || PALETTE[i % PALETTE.length];
          roundRect(ctx, lx, yy - 8, 9, 9, 2);
          ctx.fillStyle = INK;
          ctx.font = '11px ' + SANS;
          var pct = Math.round((Number(it.value) / total) * 100);
          var label = truncate(ctx, it.label || '', legendW - 52);
          ctx.fillText(label, lx + 14, yy);
          ctx.fillStyle = MUTED;
          ctx.textAlign = 'right';
          ctx.fillText(pct + '%', w - 4, yy);
          ctx.textAlign = 'left';
        });
      }
    });
  }

  /* ---------------- 横向条形图 ---------------- */
  function hbarChart(canvas, cfg) {
    return setup(canvas, function (ctx, w, h) {
      var items = (cfg.items || []).filter(function (it) { return Number(it.value) > 0; });
      if (!items.length) { emptyText(ctx, w, h); return; }

      var labelW = Math.min(Math.max(64, w * 0.3), 150);
      var valW = 58;
      var barX = labelW + 10;
      var barW = Math.max(20, w - barX - valW - 6);
      var rowH = Math.min(34, (h - 8) / items.length);
      var maxV = 0;
      items.forEach(function (it) { maxV = Math.max(maxV, Number(it.value) || 0); });
      if (maxV <= 0) maxV = 1;

      items.forEach(function (it, idx) {
        var y = 6 + idx * rowH;
        var mid = y + rowH / 2;

        ctx.font = '11px ' + SANS;
        ctx.fillStyle = '#3b352c';
        ctx.textAlign = 'right';
        ctx.fillText(truncate(ctx, it.label, labelW - 8), labelW, mid + 4);

        ctx.fillStyle = 'rgba(29,26,22,.07)';
        roundRect(ctx, barX, mid - 5, barW, 10, 3);

        ctx.fillStyle = it.color || cfg.color || PALETTE[0];
        var bw = Math.max(3, barW * (Number(it.value) / maxV));
        roundRect(ctx, barX, mid - 5, bw, 10, 3);

        ctx.font = '11px ' + MONO;
        ctx.fillStyle = INK;
        ctx.textAlign = 'left';
        var valText = cfg.valueFmt ? cfg.valueFmt(it.value) : String(it.value);
        ctx.fillText(valText, barX + bw + 6, mid + 4);
      });
    });
  }

  /* 色板 */
  function palette(i) { return PALETTE[i % PALETTE.length]; }

  window.Charts = {
    line: lineChart,
    donut: donutChart,
    hbar: hbarChart,
    palette: palette
  };
})();