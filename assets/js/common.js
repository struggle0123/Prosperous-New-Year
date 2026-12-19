/* ============================================================
   恭喜发财 · 烟花进销存管理平台 · 公共脚本 common.js
   顶栏/页脚注入、toast、格式化、小工具
   ============================================================ */
(function () {
  'use strict';

  var NAV = [
    { key: 'index', href: 'index.html', label: '总览' },
    { key: 'products', href: 'products.html', label: '产品预览' },
    { key: 'inbound', href: 'inbound.html', label: '进货入库' },
    { key: 'outbound', href: 'outbound.html', label: '产品出库' },
    { key: 'checkout', href: 'checkout.html', label: '出库结算' },
    { key: 'inventory', href: 'inventory.html', label: '库存管理' },
    { key: 'finance', href: 'finance.html', label: '收支明细' },
    { key: 'suppliers', href: 'suppliers.html', label: '供应商' },
    { key: 'stats', href: 'stats.html', label: '统计报表' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    n = Number(n) || 0;
    return '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function numFmt(n) {
    n = Number(n) || 0;
    return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  }

  function cnDate(iso) {
    if (!iso) return '';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    return Number(parts[1]) + '月' + Number(parts[2]) + '日';
  }

  function todayCn() {
    var d = new Date();
    var wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + wd;
  }

  /* ---------- 顶栏 / 页脚 ---------- */
  function renderHeader(activeKey) {
    var el = document.getElementById('site-header');
    if (!el) return;
    var links = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.key === activeKey ? ' class="active" aria-current="page"' : '') + '>' + n.label + '</a>';
    }).join('');
    el.innerHTML =
      '<div class="topbar-in">' +
        '<a class="brand" href="index.html" aria-label="恭喜发财 首页">' +
          '<span class="brand-seal">财</span>' +
          '<span><span class="brand-name">恭喜发财</span><span class="brand-en">FIREWORKS INVENTORY</span></span>' +
        '</a>' +
        '<nav class="nav" aria-label="主导航">' + links + '</nav>' +
        '<span class="topbar-side">烟花进销存管理平台</span>' +
      '</div>';
  }

  function renderFooter() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    el.innerHTML =
      '<div class="footer-in">' +
        '<span>恭喜发财 · 烟花进销存管理平台 — 进货入库 / 产品出库 / 出库结算 / 库存管理 / 收支明细 / 供应商 / 统计报表</span>' +
        '<span class="mono">DATA · localStorage</span>' +
      '</div>';
  }

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    var wrap = document.getElementById('toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    var t = document.createElement('div');
    t.className = 'toast' + (type ? ' ' + type : '');
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
    }, 2600);
  }

  /* ---------- 弹窗 ---------- */
  function openDlg(id) {
    var d = typeof id === 'string' ? document.getElementById(id) : id;
    if (!d) return;
    if (typeof d.showModal === 'function') {
      try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    } else {
      d.setAttribute('open', '');
    }
  }
  function closeDlg(id) {
    var d = typeof id === 'string' ? document.getElementById(id) : id;
    if (!d) return;
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  }

  function initDialogClose() {
    document.addEventListener('click', function (e) {
      var closer = e.target.closest ? e.target.closest('[data-close]') : null;
      if (closer) {
        var d = closer.closest('dialog');
        if (d) d.close();
      }
      if (e.target && e.target.tagName === 'DIALOG' && e.target.classList.contains('dlg')) {
        e.target.close();
      }
    });
  }

  /* ---------- 其它 ---------- */
  function param(name) {
    try { return new URLSearchParams(location.search).get(name) || ''; } catch (e) { return ''; }
  }

  function statusBadge(st) {
    return '<span class="badge ' + st.key + '">' + st.label + '</span>';
  }

  function fillDateChips() {
    var chips = document.querySelectorAll('[data-today]');
    for (var i = 0; i < chips.length; i++) chips[i].textContent = todayCn();
  }

  function header(activeKey) {
    renderHeader(activeKey);
    renderFooter();
    initDialogClose();
    fillDateChips();
  }

  window.UI = {
    NAV: NAV,
    esc: esc,
    money: money,
    numFmt: numFmt,
    cnDate: cnDate,
    todayCn: todayCn,
    toast: toast,
    openDlg: openDlg,
    closeDlg: closeDlg,
    param: param,
    statusBadge: statusBadge,
    header: header
  };
})();