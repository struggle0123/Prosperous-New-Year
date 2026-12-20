/* ============================================================
   恭喜发财 · 烟花进销存（简易版）— 数据层 store.js
   数据保存在浏览器 localStorage（key: gxfc_store_v1，与旧版兼容）
   首次打开写入《汇总进货清单》解析出的默认数据：33 个产品 + 40 条采买记录
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'gxfc_store_v1';

  /* ---------------- 工具 ---------------- */
  function pad(n, w) {
    var s = String(n);
    while (s.length < w) s = '0' + s;
    return s;
  }
  function dateStr(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
  }
  function today() { return dateStr(new Date()); }
  function uid(prefix) { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  /* ---------------- 默认数据（来自《汇总进货清单》：10月1日 / 10月2日 / 12月4日） ---------------- */
  var SEED_PRODUCTS = [
    { id: 'p1', sku: 'YH-1001', name: '30公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '个', price: 0, cost: 80, costPiece: 7.27, pcsPerCase: 11, stock: 46, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p2', sku: 'YH-1002', name: '50公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '个', price: 0, cost: 106, costPiece: 17.67, pcsPerCase: 6, stock: 42, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p3', sku: 'YH-1003', name: '60公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '个', price: 0, cost: 140, costPiece: 28, pcsPerCase: 5, stock: 50, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p4', sku: 'YH-1004', name: '狼吼火箭', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 100, costPiece: 8.4, pcsPerCase: 12, stock: 12, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p5', sku: 'YH-1005', name: '花炮火箭', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 140, costPiece: 0.7, pcsPerCase: 200, stock: 200, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p6', sku: 'YH-1006', name: '黄金瀑布', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 110, costPiece: 2.75, pcsPerCase: 40, stock: 40, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p7', sku: 'YH-1007', name: '金玉满堂', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 100, costPiece: 1.39, pcsPerCase: 72, stock: 216, safetyStock: 0, supplierId: '', note: '进货进了1件退了80元' },
    { id: 'p8', sku: 'YH-1008', name: '100发紫罗兰', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 128, costPiece: 32, pcsPerCase: 4, stock: 8, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p9', sku: 'YH-1009', name: '100发有钱花', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 128, costPiece: 32, pcsPerCase: 4, stock: 8, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p10', sku: 'YH-1010', name: '100发报喜花', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 128, costPiece: 32, pcsPerCase: 1, stock: 1, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p11', sku: 'YH-1011', name: '49发有钱花', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 126, costPiece: 32, pcsPerCase: 8, stock: 8, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p12', sku: 'YH-1012', name: '酷宝贝', category: '烟花', level: 'C级', spec: '', unit: '盒', price: 0, cost: 4.5, costPiece: 4.5, pcsPerCase: 12, stock: 14, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p13', sku: 'YH-1013', name: '28#仙女棒', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 60, costPiece: 1, pcsPerCase: 60, stock: 60, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p14', sku: 'YH-1014', name: '三分钟三角', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 144, costPiece: 6, pcsPerCase: 24, stock: 24, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p15', sku: 'YH-1015', name: '花王三分钟100发', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 120, costPiece: 120, pcsPerCase: 1, stock: 2, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p16', sku: 'YH-1016', name: '80公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '件', price: 0, cost: 100, costPiece: 50, pcsPerCase: 2, stock: 1, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p17', sku: 'YH-1017', name: '四大神兽', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 192, costPiece: 4.8, pcsPerCase: 40, stock: 40, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p18', sku: 'YH-1018', name: '三分钟', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 175, costPiece: 17.5, pcsPerCase: 10, stock: 10, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p19', sku: 'YH-1019', name: '梅兰竹菊', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 6.5, costPiece: 6.5, pcsPerCase: 1, stock: 15, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p20', sku: 'YH-1020', name: '中西炮', category: '烟花', level: 'C级', spec: '', unit: '包', price: 0, cost: 2, costPiece: 2, pcsPerCase: 1, stock: 20, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p21', sku: 'YH-1021', name: '荧光棒', category: '烟花', level: 'C级', spec: '', unit: '包', price: 0, cost: 1, costPiece: 1, pcsPerCase: 1, stock: 100, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p22', sku: 'YH-1022', name: '雪瀑布', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 12, costPiece: 12, pcsPerCase: 1, stock: 15, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p23', sku: 'YH-1023', name: '微醺', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 7.5, costPiece: 7.5, pcsPerCase: 1, stock: 12, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p24', sku: 'YH-1024', name: '大孔雀', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 170, costPiece: 10.63, pcsPerCase: 16, stock: 32, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p25', sku: 'YH-1025', name: '浪漫花园', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 14, costPiece: 14, pcsPerCase: 1, stock: 6, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p26', sku: 'YH-1026', name: '黄金瀑布/加特林', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 12.5, costPiece: 12.5, pcsPerCase: 1, stock: 8, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p27', sku: 'YH-1027', name: '初心', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 7, costPiece: 7, pcsPerCase: 1, stock: 10, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p28', sku: 'YH-1028', name: '大棒棒糖', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 7.5, costPiece: 7.5, pcsPerCase: 1, stock: 5, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p29', sku: 'YH-1029', name: '穿云箭', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 3, costPiece: 3, pcsPerCase: 1, stock: 10, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p30', sku: 'YH-1030', name: '小黄金书', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 10, costPiece: 10, pcsPerCase: 1, stock: 10, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p31', sku: 'YH-1031', name: '24双响', category: '双响', level: 'C级', spec: '', unit: '个', price: 0, cost: 0.65, costPiece: 0.65, pcsPerCase: 200, stock: 540, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p32', sku: 'YH-1032', name: '0.8的100发花', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 165, costPiece: 41.25, pcsPerCase: 4, stock: 20, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p33', sku: 'YH-1033', name: '0.8的100发雷', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 120, costPiece: 30, pcsPerCase: 4, stock: 8, safetyStock: 0, supplierId: '', note: '' }
  ];

  /* [日期, productId, qty(库存数量), 单价, 备注] */
  var SEED_INBOUND = [
    [ '2026-10-01', 'p1', 2, 86, '', '件', 22 ],
    [ '2026-10-01', 'p2', 5, 115, '', '件', 30 ],
    [ '2026-10-01', 'p3', 7, 145, '', '件', 35 ],
    [ '2026-10-02', 'p4', 12, 8.4, '' ],
    [ '2026-10-02', 'p5', 200, 0.7, '' ],
    [ '2026-10-02', 'p6', 40, 2.75, '' ],
    [ '2026-10-02', 'p7', 72, 1.2, '进货进了1件退了80元' ],
    [ '2026-10-02', 'p8', 8, 32, '' ],
    [ '2026-10-02', 'p9', 8, 32, '' ],
    [ '2026-10-02', 'p10', 1, 32, '' ],
    [ '2026-10-02', 'p11', 8, 32, '' ],
    [ '2026-10-02', 'p12', 2, 4.8, '' ],
    [ '2026-10-02', 'p13', 60, 1, '' ],
    [ '2026-10-02', 'p14', 24, 6, '' ],
    [ '2026-10-02', 'p1', 2, 80, '', '件', 22 ],
    [ '2026-10-02', 'p15', 2, 120, '' ],
    [ '2026-10-02', 'p2', 2, 106, '', '件', 12 ],
    [ '2026-10-02', 'p3', 2, 132, '', '件', 10 ],
    [ '2026-10-02', 'p16', 1, 50, '' ],
    [ '2026-12-04', 'p17', 40, 4.8, '' ],
    [ '2026-12-04', 'p7', 144, 1.39, '' ],
    [ '2026-12-04', 'p18', 10, 17.5, '' ],
    [ '2026-12-04', 'p19', 15, 6.5, '' ],
    [ '2026-12-04', 'p20', 20, 2, '' ],
    [ '2026-12-04', 'p21', 100, 1, '' ],
    [ '2026-12-04', 'p22', 15, 12, '' ],
    [ '2026-12-04', 'p23', 12, 7.5, '' ],
    [ '2026-12-04', 'p12', 12, 4.5, '' ],
    [ '2026-12-04', 'p24', 32, 10.63, '' ],
    [ '2026-12-04', 'p25', 6, 14, '' ],
    [ '2026-12-04', 'p26', 8, 12.5, '' ],
    [ '2026-12-04', 'p27', 10, 7, '' ],
    [ '2026-12-04', 'p28', 5, 7.5, '' ],
    [ '2026-12-04', 'p29', 10, 3, '' ],
    [ '2026-12-04', 'p30', 10, 10, '' ],
    [ '2026-12-04', 'p31', 540, 0.65, '24双响合并：540根共350元', '个', 540, 350 ],
    [ '2026-12-04', 'p32', 20, 41.25, '' ],
    [ '2026-12-04', 'p33', 8, 30, '' ],
    [ '2026-12-04', 'p3', 1, 140, '60公分鞭炮 1件140元', '件', 5 ]
  ];

/* [日期, 类别, 金额, 备注] —— 来自《汇总进货清单》汇总表 */
  var SEED_FINANCE = [
    [ '2026-10-01', '油费', 392, '油费392' ],
    [ '2026-10-01', '吃饭', 145, '吃饭145' ],
    [ '2026-10-02', '吃饭', 56, '吃饭56' ],
    [ '2026-10-02', '油费', 200, '油费200' ],
    [ '2026-12-04', '油费', 269, '油费' ],
    [ '2026-12-04', '高速费', 42.55, '高速费' ],
    [ '2026-12-04', '高速费', 51, '高速费' ]
  ];

  /* [日期, 项目, 数量, 单价, 备注] —— 汇总表收入记为零售收入 */
  var SEED_SALES = [
    [ '2026-10-04', '鞭炮', 1, 360, '' ]
  ];

  function buildSeed() {
    var db = {
      v: 2,
      suppliers: [],
      products: JSON.parse(JSON.stringify(SEED_PRODUCTS)),
      inbound: [],
      outbound: [],
      settlements: [],
      finance: [],
      adjustments: [],
      seq: { inbound: 1, outbound: 1, sku: 1034, settle: 1 }
    };
    var pmap = {};
    db.products.forEach(function (p) { pmap[p.id] = p; });
    SEED_INBOUND.forEach(function (r) {
      var p = pmap[r[1]];
      var recUnit = r[5] || '';
      var qtyTotal = r[6] || r[2];
      var rec = {
        id: uid('in'),
        no: 'RK-' + pad(db.seq.inbound++, 4),
        date: r[0],
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        qty: r[2],
        unit: recUnit,
        qtyTotal: qtyTotal,
        unitPrice: r[3],
        amount: r[7] !== undefined ? round2(r[7]) : round2(r[2] * r[3]),
        operator: '管理员',
        note: r[4] || '',
        createdAt: Date.now()
      };
      if (!p.lastInboundAt || r[0] > p.lastInboundAt) p.lastInboundAt = r[0];
      db.inbound.push(rec);
    });

    SEED_FINANCE.forEach(function (r) {
      db.finance.push({
        id: uid('fin'),
        date: r[0],
        type: '支出',
        category: r[1],
        amount: round2(r[2]),
        note: r[3] || '',
        operator: '管理员',
        createdAt: Date.now()
      });
    });

    SEED_SALES.forEach(function (r) {
      db.outbound.push({
        id: uid('out'),
        no: 'CK-' + pad(db.seq.outbound++, 4),
        date: r[0],
        productId: '',
        productName: r[1],
        sku: '',
        qty: r[2],
        unitPrice: r[3],
        amount: round2(r[2] * r[3]),
        isGift: false,
        recipient: '',
        purpose: '',
        payMethod: '',
        settleNo: '',
        operator: '管理员',
        note: r[4] || '',
        createdAt: Date.now()
      });
    });

    return db;
  }

  /* ---------------- 持久化 ---------------- */
  var db = null;

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
    /* 云端保存钩子：简易版接入 Cloudflare 后由页面注入 */
    if (typeof window !== 'undefined' && typeof window.__remoteSave === 'function') {
      try { window.__remoteSave(db); } catch (e) { /* ignore */ }
    }
  }

  /** 用云端数据替换本机数据（结构校验 + 兜底字段） */
  function loadFromRemote(obj) {
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.products)) return false;
    db = obj;
    if (db.v !== 2) db.v = 2;
    ['suppliers', 'inbound', 'outbound', 'settlements', 'finance', 'adjustments'].forEach(function (k) {
      if (!Array.isArray(db[k])) db[k] = [];
    });
    if (!db.seq || typeof db.seq !== 'object') db.seq = { inbound: 1, outbound: 1, sku: 1001, settle: 1 };
    persist();
    return true;
  }

  /** 当前整份数据的快照（推送到云端用） */
  function snapshot() {
    ensure();
    return JSON.parse(JSON.stringify(db));
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.v === 2 && Array.isArray(d.products)) {
          if (!Array.isArray(d.inbound)) d.inbound = [];
          if (!Array.isArray(d.outbound)) d.outbound = [];
          if (!Array.isArray(d.finance)) d.finance = [];
          if (!d.seq) d.seq = { inbound: 1, outbound: 1, sku: 1034, settle: 1 };
          return d;
        }
      }
    } catch (e) { /* ignore */ }
    var seed = buildSeed();
    try { localStorage.setItem(KEY, JSON.stringify(seed)); } catch (e) { /* ignore */ }
    return seed;
  }

  function ensure() { if (!db) db = loadDb(); return db; }

  function reset() { db = buildSeed(); persist(); return db; }

  function resetEmpty() {
    db = {
      v: 2, suppliers: [], products: [], inbound: [], outbound: [],
      settlements: [], finance: [], adjustments: [],
      seq: { inbound: 1, outbound: 1, sku: 1001, settle: 1 }
    };
    persist();
    return db;
  }

  /** 按 Excel 四表整体覆盖导入：products/purchases/sales/expenses */
  function importAll(data) {
    var products = data.products || [];
    var purchases = data.purchases || [];
    var sales = data.sales || [];
    var expenses = data.expenses || [];
    var d = ensure();

    var maxSku = 1000;
    var productsOut = products.map(function (x) {
      var sku = String(x.sku || '').trim();
      var m = /^YH-(\d+)$/.exec(sku);
      if (m) maxSku = Math.max(maxSku, Number(m[1]));
      var pcs = num(x.pcs) > 0 ? num(x.pcs) : 1;
      var cost = round2(num(x.cost));
      return {
        id: uid('p'),
        sku: sku || ('YH-' + pad(++maxSku, 4)),
        name: String(x.name || '').trim() || '未命名',
        category: String(x.category || '烟花').trim() || '烟花',
        level: 'C级', spec: '',
        unit: String(x.unit || '个').trim() || '个',
        price: round2(num(x.price)),
        cost: cost,
        costPiece: pcs > 1 ? round2(cost / pcs) : cost,
        pcsPerCase: pcs,
        stock: num(x.stock),
        safetyStock: 0, supplierId: '',
        note: String(x.note || '').trim(),
        createdAt: Date.now(), updatedAt: Date.now()
      };
    });
    var idBySku = {};
    productsOut.forEach(function (p) { idBySku[p.sku] = p.id; });
    var idByName = {};
    productsOut.forEach(function (p) { if (!idByName[p.name]) idByName[p.name] = p.id; });

    var maxIn = 0, maxOut = 0, maxSet = 0;
    var inboundOut = purchases.map(function (r) {
      var m = /^RK-(\d+)$/.exec(String(r.no || ''));
      if (m) maxIn = Math.max(maxIn, Number(m[1]));
      var qty = num(r.qty);
      var unit = String(r.unit || '').trim();
      var qtyTotal = num(r.qtyTotal) || qty;
      var price = round2(num(r.price));
      var amount = round2(num(r.amount) || qty * price);
      return {
        id: uid('in'), no: String(r.no || '').trim() || 'RK-0001',
        date: String(r.date || today()).slice(0, 10),
        productId: idByName[String(r.name || '').trim()] || idBySku[String(r.sku || '').trim()] || '',
        productName: String(r.name || '').trim(), sku: String(r.sku || '').trim(),
        qty: qty, unit: unit, qtyTotal: qtyTotal, unitPrice: price, amount: amount,
        operator: '管理员', note: String(r.note || '').trim(), createdAt: Date.now()
      };
    });

    var settleIds = {};
    var outboundOut = sales.map(function (r) {
      var m = /^CK-(\d+)$/.exec(String(r.no || ''));
      if (m) maxOut = Math.max(maxOut, Number(m[1]));
      var settleNo = String(r.settleNo || '').trim();
      if (settleNo) {
        var sm = /^XS-(\d+)$/.exec(settleNo);
        if (sm) maxSet = Math.max(maxSet, Number(sm[1]));
        if (!settleIds[settleNo]) settleIds[settleNo] = [];
      }
      var qty = num(r.qty);
      var price = round2(num(r.price));
      var rec = {
        id: uid('out'), no: String(r.no || '').trim() || 'CK-0001',
        date: String(r.date || today()).slice(0, 10),
        productId: idByName[String(r.name || '').trim()] || '',
        productName: String(r.name || '').trim(), sku: '',
        qty: qty, unitPrice: price, amount: round2(num(r.amount) || qty * price),
        isGift: String(r.gift || '否').trim() === '是',
        recipient: '', purpose: '', payMethod: '', settleNo: settleNo,
        operator: '管理员', note: String(r.note || '').trim(), createdAt: Date.now()
      };
      if (settleNo) settleIds[settleNo].push(rec);
      return rec;
    });

    var settlementsOut = Object.keys(settleIds).map(function (no) {
      var items = settleIds[no];
      return {
        id: uid('stl'), no: no, date: items[0].date,
        items: items.map(function (x) {
          return { productId: x.productId, productName: x.productName, sku: x.sku, qty: x.qty, unitPrice: x.unitPrice, amount: x.amount, isGift: x.isGift };
        }),
        total: round2(items.reduce(function (s, x) { return s + num(x.amount); }, 0)),
        note: items[0].note || '', createdAt: Date.now()
      };
    });

    var financeOut = expenses.map(function (r) {
      return {
        id: uid('fin'), date: String(r.date || today()).slice(0, 10), type: '支出',
        category: String(r.category || '其他').trim() || '其他',
        amount: round2(num(r.amount)), note: String(r.note || '').trim(),
        operator: '管理员', createdAt: Date.now()
      };
    });

    d.products = productsOut;
    d.inbound = inboundOut;
    d.outbound = outboundOut;
    d.settlements = settlementsOut;
    d.finance = financeOut;
    d.adjustments = [];
    d.seq = {
      inbound: maxIn + 1, outbound: maxOut + 1,
      sku: maxSku + 1, settle: maxSet + 1
    };
    persist();
    return { products: productsOut.length, inbound: inboundOut.length, outbound: outboundOut.length, expenses: financeOut.length };
  }

  /* ---------------- 产品 ---------------- */
  function listProducts() { return ensure().products.slice(); }
  function getProduct(id) {
    var arr = ensure().products;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  function nextSku() {
    var d = ensure();
    d.seq.sku = d.seq.sku || 1001;
    return 'YH-' + pad(d.seq.sku++, 4);
  }

  function addProduct(data) {
    var d = ensure();
    var name = String(data.name || '').trim();
    if (!name) throw new Error('请填写产品名称');
    var pcs = num(data.pcsPerCase) > 0 ? num(data.pcsPerCase) : 1;
    var cost = round2(num(data.cost));
    var p = {
      id: uid('p'),
      sku: String(data.sku || '').trim() || nextSku(),
      name: name,
      category: /双响/.test(name) ? '双响' : (/鞭炮/.test(name) ? '鞭炮' : '烟花'),
      level: 'C级',
      spec: '',
      unit: String(data.unit || '个').trim() || '个',
      price: round2(num(data.price)),
      cost: cost,
      costPiece: pcs > 1 ? round2(cost / pcs) : cost,
      pcsPerCase: pcs,
      stock: num(data.stock),
      safetyStock: 0,
      supplierId: '',
      note: String(data.note || '').trim(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    d.products.push(p);
    persist();
    return p;
  }

  function updateProduct(id, data) {
    var p = getProduct(id);
    if (!p) throw new Error('产品不存在');
    if (data.name !== undefined) {
      var nm = String(data.name).trim();
      if (!nm) throw new Error('产品名称不能为空');
      p.name = nm;
    }
    if (data.unit !== undefined) p.unit = String(data.unit).trim() || p.unit;
    if (data.pcsPerCase !== undefined) {
      var pcs = num(data.pcsPerCase);
      p.pcsPerCase = pcs > 0 ? pcs : 1;
    }
    if (data.stock !== undefined) p.stock = num(data.stock);
    if (data.cost !== undefined) {
      p.cost = round2(num(data.cost));
      p.costPiece = p.pcsPerCase > 1 ? round2(p.cost / p.pcsPerCase) : p.cost;
    }
    if (data.price !== undefined) p.price = round2(num(data.price));
    if (data.note !== undefined) p.note = String(data.note).trim();
    p.updatedAt = Date.now();
    persist();
    return p;
  }

  function deleteProduct(id) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.products.length; i++) if (d.products[i].id === id) { idx = i; break; }
    if (idx < 0) throw new Error('产品不存在');
    d.products.splice(idx, 1);
    persist();
  }

  /* ---------------- 采买（进货） ---------------- */
  function listPurchases() { return ensure().inbound.slice(); }

  /** 采买：mode='case' 按整件录入（数量=件数，单价=整件价）；mode='unit' 按个录入（数量=个数，单价=每个价）*/
  function addPurchase(data) {
    var d = ensure();
    var p = getProduct(data.productId);
    if (!p) throw new Error('请选择产品');
    var pcs = num(p.pcsPerCase) > 0 ? num(p.pcsPerCase) : 1;
    var mode = data.mode === 'unit' ? 'unit' : 'case';
    var qty = num(data.qty);
    if (!(qty > 0)) throw new Error('数量必须大于 0');
    var price = round2(num(data.unitPrice));
    if (price < 0) throw new Error('单价不能为负数');
    /* 换算成入库个数 */
    var qtyIn = mode === 'case' ? qty * pcs : qty;
    var amount = round2(qty * price);
    var rec = {
      id: uid('in'),
      no: 'RK-' + pad(d.seq.inbound++, 4),
      date: data.date || today(),
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      qty: qty,
      unit: mode === 'case' ? '件' : '个',
      qtyTotal: qtyIn,
      unitPrice: price,
      amount: amount,
      operator: '管理员',
      note: String(data.note || '').trim(),
      createdAt: Date.now()
    };
    d.inbound.push(rec);
    p.stock = num(p.stock) + qtyIn;
    if (price > 0) {
      if (mode === 'case') {
        p.cost = price;
        p.costPiece = pcs > 1 ? round2(price / pcs) : price;
      } else {
        p.costPiece = price;
      }
    }
    p.lastInboundAt = rec.date;
    p.updatedAt = Date.now();
    persist();
    return rec;
  }

  function undoPurchase(recordId) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.inbound.length; i++) if (d.inbound[i].id === recordId) { idx = i; break; }
    if (idx < 0) throw new Error('采买记录不存在');
    var rec = d.inbound[idx];
    var qtyBack = num(rec.qtyTotal) || num(rec.qty);
    var p = getProduct(rec.productId);
    if (p && num(p.stock) < qtyBack) throw new Error('当前库存不足 ' + qtyBack + '，无法撤销这笔采买');
    if (p) { p.stock = num(p.stock) - qtyBack; p.updatedAt = Date.now(); }
    d.inbound.splice(idx, 1);
    persist();
  }

  /* ---------------- 零售卖出（出库） ---------------- */
  function listSales() { return ensure().outbound.slice(); }

  function addSale(data) {
    var d = ensure();
    var p = getProduct(data.productId);
    if (!p) throw new Error('请选择产品');
    var qty = num(data.qty);
    if (!(qty > 0)) throw new Error('数量必须大于 0');
    if (qty > num(p.stock) + 1e-9) throw new Error('库存不足：当前库存 ' + num(p.stock) + ' ' + (p.unit || ''));
    var isGift = !!data.isGift;
    var price = isGift ? 0 : (data.unitPrice !== undefined && data.unitPrice !== '' ? round2(num(data.unitPrice)) : round2(num(p.price)));
    if (price < 0) throw new Error('单价不能为负数');
    var rec = {
      id: uid('out'),
      no: 'CK-' + pad(d.seq.outbound++, 4),
      date: data.date || today(),
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      qty: qty,
      unitPrice: price,
      amount: round2(qty * price),
      isGift: isGift,
      recipient: '',
      purpose: '',
      payMethod: '',
      settleNo: '',
      operator: '管理员',
      note: String(data.note || '').trim(),
      createdAt: Date.now()
    };
    d.outbound.push(rec);
    p.stock = num(p.stock) - qty;
    p.lastOutboundAt = rec.date;
    p.updatedAt = Date.now();
    persist();
    return rec;
  }

  /** 批量卖出：一次结算多个产品，共享结算单号 */
  function addSales(data) {
    var d = ensure();
    var items = data.items || [];
    if (!items.length) throw new Error('请先添加要卖出的产品');

    /* 先按产品汇总数量并校验，避免超卖 */
    var merged = {};
    items.forEach(function (it) {
      var id = it.productId;
      if (!merged[id]) merged[id] = { productId: id, qty: 0, gift: false, unitPrice: it.unitPrice };
      merged[id].qty += num(it.qty);
      if (it.isGift) merged[id].gift = true;
    });

    var lines = [];
    Object.keys(merged).forEach(function (id) {
      var p = getProduct(id);
      if (!p) throw new Error('产品不存在');
      var it = merged[id];
      if (!(it.qty > 0)) throw new Error(p.name + ' 数量无效');
      if (it.qty > num(p.stock) + 1e-9) throw new Error(p.name + ' 库存不足：当前库存 ' + num(p.stock) + ' ' + (p.unit || ''));
      var price = it.gift ? 0 : (it.unitPrice !== undefined && it.unitPrice !== '' ? round2(num(it.unitPrice)) : round2(num(p.price)));
      lines.push({ p: p, qty: it.qty, gift: it.gift, price: price, amount: round2(it.qty * price) });
    });

    var date = data.date || today();
    var settleNo = 'XS-' + pad(d.seq.settle++, 4);
    var total = 0;
    lines.forEach(function (it) {
      total += it.amount;
      var rec = {
        id: uid('out'),
        no: 'CK-' + pad(d.seq.outbound++, 4),
        date: date,
        productId: it.p.id,
        productName: it.p.name,
        sku: it.p.sku,
        qty: it.qty,
        unitPrice: it.price,
        amount: it.amount,
        isGift: it.gift,
        recipient: '',
        purpose: '',
        payMethod: '',
        settleNo: settleNo,
        operator: '管理员',
        note: String(data.note || '').trim(),
        createdAt: Date.now()
      };
      d.outbound.push(rec);
      it.p.stock = num(it.p.stock) - it.qty;
      it.p.lastOutboundAt = date;
      it.p.updatedAt = Date.now();
    });

    /* 保留整张卖出明细单 */
    if (!Array.isArray(d.settlements)) d.settlements = [];
    d.settlements.push({
      id: uid('stl'),
      no: settleNo,
      date: date,
      items: lines.map(function (it) {
        return { productId: it.p.id, productName: it.p.name, sku: it.p.sku, qty: it.qty, unitPrice: it.price, amount: it.amount, isGift: it.gift };
      }),
      total: round2(total),
      note: String(data.note || '').trim(),
      createdAt: Date.now()
    });
    persist();
    return { settleNo: settleNo, total: round2(total), count: lines.length };
  }

  function listSettlements() { return (ensure().settlements || []).slice(); }

  function undoSale(recordId) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.outbound.length; i++) if (d.outbound[i].id === recordId) { idx = i; break; }
    if (idx < 0) throw new Error('卖出记录不存在');
    var rec = d.outbound[idx];
    var p = getProduct(rec.productId);
    if (p) { p.stock = num(p.stock) + rec.qty; p.updatedAt = Date.now(); }
    d.outbound.splice(idx, 1);
    /* 同步更新保留的明细单 */
    if (rec.settleNo && Array.isArray(d.settlements)) {
      var si = -1;
      for (var j = 0; j < d.settlements.length; j++) if (d.settlements[j].no === rec.settleNo) { si = j; break; }
      if (si >= 0) {
        var st = d.settlements[si];
        st.items = st.items.filter(function (it) {
          return !(it.productId === rec.productId && Math.abs(num(it.qty) - num(rec.qty)) < 1e-9);
        });
        st.total = round2(st.items.reduce(function (s, it) { return s + num(it.amount); }, 0));
        if (!st.items.length) d.settlements.splice(si, 1);
      }
    }
    persist();
  }

  /* ---------------- 其他开支 ---------------- */
  function listExpenses() { return (ensure().finance || []).slice(); }

  function addExpense(data) {
    var d = ensure();
    if (!Array.isArray(d.finance)) d.finance = [];
    var amount = round2(num(data.amount));
    if (!(amount > 0)) throw new Error('请填写大于 0 的金额');
    var rec = {
      id: uid('fin'),
      date: data.date || today(),
      type: '支出',
      category: String(data.category || '其他').trim() || '其他',
      amount: amount,
      note: String(data.note || '').trim(),
      operator: '管理员',
      createdAt: Date.now()
    };
    d.finance.push(rec);
    persist();
    return rec;
  }

  function deleteExpense(id) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.finance.length; i++) if (d.finance[i].id === id) { idx = i; break; }
    if (idx < 0) throw new Error('记录不存在');
    d.finance.splice(idx, 1);
    persist();
  }

  /* ---------------- 汇总 ---------------- */
  function summary() {
    var d = ensure();
    var totalStock = 0, stockCost = 0;
    d.products.forEach(function (p) {
      var cp = num(p.costPiece) || num(p.cost);
      totalStock += num(p.stock);
      stockCost += num(p.stock) * cp;
    });
    var purchaseTotal = 0; d.inbound.forEach(function (r) { purchaseTotal += num(r.amount); });
    var saleTotal = 0; d.outbound.forEach(function (r) { saleTotal += num(r.amount); });
    var expenseTotal = 0; (d.finance || []).forEach(function (r) { expenseTotal += num(r.amount); });
    return {
      productCount: d.products.length,
      totalStock: totalStock,
      stockCost: round2(stockCost),
      purchaseTotal: round2(purchaseTotal),
      saleTotal: round2(saleTotal),
      expenseTotal: round2(expenseTotal)
    };
  }

  /* ---------------- 导出 ---------------- */
  window.Store = {
    KEY: KEY,
    today: today,
    reset: reset,
    resetEmpty: resetEmpty,
    importAll: importAll,
    loadFromRemote: loadFromRemote,
    snapshot: snapshot,
    importAll: importAll,
    // 产品
    listProducts: listProducts,
    getProduct: getProduct,
    addProduct: addProduct,
    updateProduct: updateProduct,
    deleteProduct: deleteProduct,
    // 采买
    listPurchases: listPurchases,
    addPurchase: addPurchase,
    undoPurchase: undoPurchase,
    // 零售卖出
    listSales: listSales,
    addSale: addSale,
    addSales: addSales,
    undoSale: undoSale,
    listSettlements: listSettlements,
    // 其他开支
    listExpenses: listExpenses,
    addExpense: addExpense,
    deleteExpense: deleteExpense,
    // 汇总
    summary: summary
  };
})();