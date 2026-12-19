/* ============================================================
   恭喜发财 · 烟花进销存管理平台 — 数据层 store.js
   数据保存在浏览器 localStorage（key: gxfc_store_v1）
   首次打开会写入一套烟花演示数据，之后所有操作实时落盘
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'gxfc_store_v1';

  /* 烟花品类只有三类：爆竹 / 烟花 / 组合烟花 */
  var CATEGORIES = ['烟花', '鞭炮', '双响'];
  /* 旧数据（九分类）与导入数据的自动归并规则 */
  var CAT_ALIAS = {
    '爆竹': '鞭炮', '爆竹类': '鞭炮', '组合烟花': '烟花', '组合烟花类': '烟花',
    '喷花类': '烟花', '旋转类': '烟花', '升空类': '烟花', '吐珠类': '烟花',
    '玩具类': '烟花', '礼花弹类': '烟花', '其他': '烟花'
  };
  function normalizeCategory(c) {
    c = String(c || '').trim();
    if (CATEGORIES.indexOf(c) >= 0) return c;
    if (CAT_ALIAS[c]) return CAT_ALIAS[c];
    if (c.indexOf('爆竹') >= 0) return '爆竹';
    if (c.indexOf('组合') >= 0) return '组合烟花';
    return '烟花';
  }
  /* 根据产品名推断品类 */
  function inferCategory(name) {
    name = String(name || '');
    if (/双响/.test(name)) return '双响';
    if (/鞭炮/.test(name)) return '鞭炮';
    return '烟花';
  }
  var LEVELS = ['A级', 'B级', 'C级', 'D级'];
  var UNITS = ['箱', '挂', '包', '支', '捆', '盒', '组', '个', '件'];

  /* ---------------- 工具 ---------------- */
  function pad(n, w) {
    var s = String(n);
    while (s.length < w) s = '0' + s;
    return s;
  }
  function dateStr(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
  }
  function ago(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return dateStr(d);
  }
  function today() { return dateStr(new Date()); }
  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  /* ---------------- 种子数据 ---------------- */
  var SEED_SUPPLIERS = [
    { id: 's1', name: '湖南省浏阳市花炮集团有限公司', contact: '周建平', phone: '0731-83612788', address: '湖南省浏阳市大瑶镇花炮大道 1 号', note: '爆竹类、组合烟花主力厂家' },
    { id: 's2', name: '江西省上栗县金安烟花爆竹厂', contact: '黄志强', phone: '0799-3668290', address: '江西省萍乡市上栗县金山镇工业园', note: '组合烟花、吐珠类' },
    { id: 's3', name: '湖南省醴陵市红霞烟花制作有限公司', contact: '张丽华', phone: '0731-23225877', address: '湖南省醴陵市白兔潭镇', note: '旋转类、升空类' },
    { id: 's4', name: '广西北流市吉祥烟花厂', contact: '李国强', phone: '0775-6382233', address: '广西北流市陶瓷工业园区', note: '喷花类、升空类' }
  ];

  var SEED_PRODUCTS = [
    { id: 'p1', sku: 'YH-1001', name: '30公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '件', price: 0, cost: 80, costPiece: 80, pcsPerCase: 1, stock: 4, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p2', sku: 'YH-1002', name: '50公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '件', price: 0, cost: 106, costPiece: 106, pcsPerCase: 1, stock: 7, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p3', sku: 'YH-1003', name: '60公分鞭炮', category: '鞭炮', level: 'C级', spec: '', unit: '件', price: 0, cost: 140, costPiece: 28, pcsPerCase: 1, stock: 10, safetyStock: 0, supplierId: '', note: '' },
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
    { id: 'p31', sku: 'YH-1031', name: '24双响', category: '双响', level: 'C级', spec: '', unit: '个', price: 0, cost: 150, costPiece: 0.75, pcsPerCase: 140, stock: 281, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p32', sku: 'YH-1032', name: '0.8的100发花', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 165, costPiece: 41.25, pcsPerCase: 4, stock: 20, safetyStock: 0, supplierId: '', note: '' },
    { id: 'p33', sku: 'YH-1033', name: '0.8的100发雷', category: '烟花', level: 'C级', spec: '', unit: '个', price: 0, cost: 120, costPiece: 30, pcsPerCase: 4, stock: 8, safetyStock: 0, supplierId: '', note: '' }
  ];

  /* [日期, productId, qty(库存数量), 每个单价, 备注] */
  var SEED_INBOUND = [
    [ '2026-10-01', 'p1', 2, 86, '' ],
    [ '2026-10-01', 'p2', 5, 115, '' ],
    [ '2026-10-01', 'p3', 7, 145, '' ],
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
    [ '2026-10-02', 'p1', 2, 80, '' ],
    [ '2026-10-02', 'p15', 2, 120, '' ],
    [ '2026-10-01', 'p2', 2, 106, '' ],
    [ '2026-10-02', 'p3', 2, 132, '' ],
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
    [ '2026-12-04', 'p31', 280, 0.75, '' ],
    [ '2026-12-04', 'p31', 1, 0.75, '' ],
    [ '2026-12-04', 'p32', 20, 41.25, '' ],
    [ '2026-12-04', 'p33', 8, 30, '' ],
    [ '2026-12-04', 'p3', 1, 28, '' ]
  ];

  /* 出库：清单仅含进货，默认无出库记录 */
  var SEED_OUTBOUND = [];

  function payOf(customer) {
    if (customer.indexOf('王家') >= 0) return '微信';
    if (customer.indexOf('李记') >= 0) return '现金';
    return '支付宝';
  }

  function buildSeed() {
    var db = {
      v: 2,
      suppliers: JSON.parse(JSON.stringify(SEED_SUPPLIERS)),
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
    var smap = {};
    db.suppliers.forEach(function (s) { smap[s.id] = s; });

    SEED_INBOUND.forEach(function (r) {
      var p = pmap[r[1]];
      var sup = smap[p.supplierId] || {};
      var rec = {
        id: uid('in'),
        no: 'RK-' + pad(db.seq.inbound++, 4),
        date: r[0],
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        qty: r[2],
        unitPrice: r[3],
        amount: round2(r[2] * r[3]),
        supplierId: p.supplierId,
        supplierName: sup.name || '',
        operator: '管理员',
        note: r[4] || '',
        createdAt: Date.now() - (SEED_INBOUND.length - db.inbound.length) * 60000
      };
      /* 产品 stock 已在种子数据中按清单算好，这里不再累加 */
      if (!p.lastInboundAt || r[0] > p.lastInboundAt) p.lastInboundAt = r[0];
      db.inbound.push(rec);
    });

    SEED_OUTBOUND.forEach(function (r) {
      var p = pmap[r[1]];
      var amount = round2(r[2] * num(p.price));
      var rec = {
        id: uid('out'),
        no: 'CK-' + pad(db.seq.outbound++, 4),
        date: ago(r[0]),
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        qty: r[2],
        unitPrice: p.price,
        amount: amount,
        recipient: r[3],
        purpose: r[4],
        payMethod: payOf(r[3]),
        settleNo: '',
        operator: '管理员',
        note: '',
        createdAt: Date.now() - r[0] * 86400000
      };
      p.stock -= r[2];
      p.lastOutboundAt = rec.date;
      db.outbound.push(rec);
    });

    db.products.forEach(function (p) {
      p.createdAt = Date.now() - 30 * 86400000;
      p.updatedAt = Date.now();
    });

    return db;
  }

  /* ---------------- 持久化 ---------------- */
  var db = null;

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.v === 2 && Array.isArray(d.products)) {
          if (!Array.isArray(d.settlements)) d.settlements = [];
          if (!Array.isArray(d.finance)) d.finance = [];
          /* 兼容旧数据：补齐 每件几个 / 每个采购价 */
          d.products.forEach(function (p) {
            if (!(num(p.pcsPerCase) > 0)) p.pcsPerCase = 1;
            if (p.costPiece === undefined || p.costPiece === null) {
              p.costPiece = round2(num(p.cost) / (num(p.pcsPerCase) || 1));
            }
            p.category = normalizeCategory(p.category);
          });
          /* 防止新 SKU 与已有 YH-xxxx 撞号 */
          if (!d.seq) d.seq = {};
          var maxSku = 1000;
          d.products.forEach(function (p) {
            var m = /^YH-(\d+)$/.exec(String(p.sku || ''));
            if (m) maxSku = Math.max(maxSku, Number(m[1]));
          });
          if (!(Number(d.seq.sku) > maxSku)) d.seq.sku = maxSku + 1;
          return d;
        }
      }
    } catch (e) { /* ignore */ }
    var seed = buildSeed();
    try { localStorage.setItem(KEY, JSON.stringify(seed)); } catch (e) { /* ignore */ }
    return seed;
  }

  function ensure() { if (!db) db = loadDb(); return db; }

  function reset() {
    db = buildSeed();
    persist();
    return db;
  }

  function resetEmpty() {
    db = {
      v: 2,
      suppliers: [],
      products: [],
      inbound: [],
      outbound: [],
      settlements: [],
      finance: [],
      adjustments: [],
      seq: { inbound: 1, outbound: 1, sku: 1015, settle: 1 }
    };
    persist();
    return db;
  }

  /* ---------------- 状态 ---------------- */
  function statusOf(p) {
    if (num(p.stock) <= 0) return { key: 'danger', label: '缺货' };
    if (num(p.stock) <= num(p.safetyStock)) return { key: 'warn', label: '库存偏低' };
    return { key: 'ok', label: '库存充足' };
  }

  function supplierName(id) {
    var s = findById(ensure().suppliers, id);
    return s ? s.name : '';
  }
  function findById(arr, id) {
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  /* ---------------- 产品 CRUD ---------------- */
  function listProducts() { return ensure().products.slice(); }
  function getProduct(id) { return findById(ensure().products, id); }

  function nextSku() {
    var d = ensure();
    d.seq.sku = d.seq.sku || 1001;
    return 'YH-' + pad(d.seq.sku++, 4);
  }

  function addProduct(data) {
    var d = ensure();
    var name = String(data.name || '').trim();
    if (!name) throw new Error('请填写产品名称');
    var p = {
      id: uid('p'),
      sku: String(data.sku || '').trim() || nextSku(),
      name: name,
      category: normalizeCategory(data.category),
      level: LEVELS.indexOf(data.level) >= 0 ? data.level : 'C级',
      spec: String(data.spec || '').trim(),
      unit: data.unit || '件',
      price: round2(num(data.price)),
      cost: round2(num(data.cost)),
      costPiece: round2(num(data.costPiece)),
      pcsPerCase: num(data.pcsPerCase) > 0 ? num(data.pcsPerCase) : 1,
      stock: num(data.stock),
      safetyStock: num(data.safetyStock),
      supplierId: data.supplierId || '',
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
    ['sku', 'category', 'spec', 'unit', 'supplierId', 'note'].forEach(function (k) {
      if (data[k] !== undefined) p[k] = String(data[k]).trim();
    });
    if (data.category !== undefined) p.category = normalizeCategory(data.category);
    if (data.level !== undefined) p.level = LEVELS.indexOf(data.level) >= 0 ? data.level : p.level;
    if (data.price !== undefined) p.price = round2(num(data.price));
    if (data.cost !== undefined) p.cost = round2(num(data.cost));
    if (data.costPiece !== undefined) p.costPiece = round2(num(data.costPiece));
    if (data.pcsPerCase !== undefined) p.pcsPerCase = num(data.pcsPerCase) > 0 ? num(data.pcsPerCase) : 1;
    if (data.stock !== undefined) p.stock = num(data.stock);
    if (data.safetyStock !== undefined) p.safetyStock = num(data.safetyStock);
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

  /* ---------------- 供应商 CRUD ---------------- */
  function listSuppliers() { return ensure().suppliers.slice(); }
  function getSupplier(id) { return findById(ensure().suppliers, id); }

  function addSupplier(data) {
    var d = ensure();
    var name = String(data.name || '').trim();
    if (!name) throw new Error('请填写供应商名称');
    var s = {
      id: uid('s'),
      name: name,
      contact: String(data.contact || '').trim(),
      phone: String(data.phone || '').trim(),
      address: String(data.address || '').trim(),
      note: String(data.note || '').trim()
    };
    d.suppliers.push(s);
    persist();
    return s;
  }

  function updateSupplier(id, data) {
    var s = getSupplier(id);
    if (!s) throw new Error('供应商不存在');
    if (data.name !== undefined) {
      var nm = String(data.name).trim();
      if (!nm) throw new Error('供应商名称不能为空');
      s.name = nm;
    }
    ['contact', 'phone', 'address', 'note'].forEach(function (k) {
      if (data[k] !== undefined) s[k] = String(data[k]).trim();
    });
    persist();
    return s;
  }

  function deleteSupplier(id) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.suppliers.length; i++) if (d.suppliers[i].id === id) { idx = i; break; }
    if (idx < 0) throw new Error('供应商不存在');
    d.suppliers.splice(idx, 1);
    d.products.forEach(function (p) { if (p.supplierId === id) p.supplierId = ''; });
    persist();
  }

  function supplierProductCount(id) {
    return ensure().products.filter(function (p) { return p.supplierId === id; }).length;
  }

  /* ---------------- 入库 / 出库 / 结算 ---------------- */
  function addInbound(data) {
    var d = ensure();
    var p = getProduct(data.productId);
    if (!p) throw new Error('请选择产品');
    var qty = num(data.qty);
    if (!(qty > 0)) throw new Error('入库数量必须大于 0');
    var price = round2(num(data.unitPrice));
    if (price < 0) throw new Error('单价不能为负数');
    var supplierId = data.supplierId || p.supplierId || '';
    var rec = {
      id: uid('in'),
      no: 'RK-' + pad(d.seq.inbound++, 4),
      date: data.date || today(),
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      qty: qty,
      unitPrice: price,
      amount: round2(qty * price),
      supplierId: supplierId,
      supplierName: supplierName(supplierId),
      operator: String(data.operator || '').trim() || '管理员',
      note: String(data.note || '').trim(),
      createdAt: Date.now()
    };
    d.inbound.push(rec);
    p.stock = num(p.stock) + qty;
    if (price > 0) p.cost = price;
    p.lastInboundAt = rec.date;
    p.updatedAt = Date.now();
    persist();
    return rec;
  }

  function undoInbound(recordId) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.inbound.length; i++) if (d.inbound[i].id === recordId) { idx = i; break; }
    if (idx < 0) throw new Error('入库记录不存在');
    var rec = d.inbound[idx];
    var p = getProduct(rec.productId);
    if (p && num(p.stock) < rec.qty) throw new Error('当前库存不足 ' + rec.qty + '，无法撤销该入库单');
    if (p) { p.stock = num(p.stock) - rec.qty; p.updatedAt = Date.now(); }
    d.inbound.splice(idx, 1);
    persist();
  }

  function addOutbound(data) {
    var d = ensure();
    var p = getProduct(data.productId);
    if (!p) throw new Error('请选择产品');
    var qty = num(data.qty);
    if (!(qty > 0)) throw new Error('出库数量必须大于 0');
    if (qty > num(p.stock)) throw new Error('库存不足：当前可用 ' + num(p.stock) + ' ' + (p.unit || ''));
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
      recipient: String(data.recipient || '').trim(),
      purpose: String(data.purpose || '').trim(),
      payMethod: String(data.payMethod || '').trim(),
      settleNo: '',
      operator: String(data.operator || '').trim() || '管理员',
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

  function undoOutbound(recordId) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.outbound.length; i++) if (d.outbound[i].id === recordId) { idx = i; break; }
    if (idx < 0) throw new Error('出库记录不存在');
    var rec = d.outbound[idx];
    if (rec.settleNo) throw new Error('该出库属于结算单 ' + rec.settleNo + '，不支持单条撤销');
    var p = getProduct(rec.productId);
    if (p) { p.stock = num(p.stock) + rec.qty; p.updatedAt = Date.now(); }
    d.outbound.splice(idx, 1);
    persist();
  }

  /** 手机端出库结算：多产品一次结算，生成结算单 JS-xxxx + 多条出库记录 */
  function settleCart(data) {
    var d = ensure();
    var items = data.items || [];
    if (!items.length) throw new Error('请先选择要出库的产品');

    var lines = items.map(function (it) {
      var p = getProduct(it.productId);
      if (!p) throw new Error('产品不存在');
      var qty = num(it.qty);
      if (!(qty > 0)) throw new Error(p.name + ' 数量无效');
      if (qty > num(p.stock)) throw new Error(p.name + ' 库存不足（可用 ' + num(p.stock) + ' ' + p.unit + '）');
      var isGift = !!it.isGift;
      var price = isGift ? 0 : (it.unitPrice !== undefined && it.unitPrice !== '' ? round2(num(it.unitPrice)) : round2(num(p.price)));
      return { p: p, qty: qty, isGift: isGift, unitPrice: price, amount: round2(qty * price) };
    });

    var date = data.date || today();
    var settleNo = 'JS-' + pad(d.seq.settle++, 4);
    var totalQty = 0, totalAmount = 0;
    lines.forEach(function (it) {
      totalQty += it.qty;
      totalAmount += it.amount;
    });
    totalAmount = round2(totalAmount);

    var payMethod = String(data.payMethod || '').trim() || '现金';
    var received = data.received !== undefined && data.received !== '' ? round2(num(data.received)) : totalAmount;
    if (payMethod !== '现金') received = totalAmount;
    var change = payMethod === '现金' ? Math.max(0, round2(received - totalAmount)) : 0;
    var customer = String(data.customer || '').trim();
    var operator = String(data.operator || '').trim() || '管理员';
    var note = String(data.note || '').trim();

    lines.forEach(function (it) {
      var rec = {
        id: uid('out'),
        no: 'CK-' + pad(d.seq.outbound++, 4),
        date: date,
        productId: it.p.id,
        productName: it.p.name,
        sku: it.p.sku,
        qty: it.qty,
        unitPrice: it.unitPrice,
        amount: it.amount,
        isGift: it.isGift,
        recipient: customer,
        purpose: '销售出库',
        payMethod: payMethod,
        settleNo: settleNo,
        operator: operator,
        note: note,
        createdAt: Date.now()
      };
      d.outbound.push(rec);
      it.p.stock = num(it.p.stock) - it.qty;
      it.p.lastOutboundAt = date;
      it.p.updatedAt = Date.now();
    });

    var settle = {
      id: uid('js'),
      no: settleNo,
      date: date,
      customer: customer,
      payMethod: payMethod,
      items: lines.map(function (it) {
        return { productId: it.p.id, productName: it.p.name, sku: it.p.sku, qty: it.qty, unitPrice: it.unitPrice, amount: it.amount, isGift: it.isGift };
      }),
      totalQty: totalQty,
      totalAmount: totalAmount,
      received: received,
      change: change,
      operator: operator,
      note: note,
      createdAt: Date.now()
    };
    if (!Array.isArray(d.settlements)) d.settlements = [];
    d.settlements.push(settle);
    persist();
    return settle;
  }

  function adjustStock(productId, newStock, note) {
    var d = ensure();
    var p = getProduct(productId);
    if (!p) throw new Error('产品不存在');
    var after = num(newStock);
    if (after < 0) throw new Error('库存不能为负数');
    var before = num(p.stock);
    if (after === before) return p;
    d.adjustments.push({
      id: uid('adj'),
      date: today(),
      productId: p.id,
      productName: p.name,
      before: before,
      after: after,
      note: String(note || '').trim(),
      operator: '管理员'
    });
    p.stock = after;
    p.updatedAt = Date.now();
    persist();
    return p;
  }

  function listInbound() { return ensure().inbound.slice(); }
  function listOutbound() { return ensure().outbound.slice(); }
  function listSettlements() { return (ensure().settlements || []).slice(); }

  /* ---------------- 收支明细 ---------------- */
  var FINANCE_TYPES = ['支出', '收入'];
  var FINANCE_CATEGORIES = ['进货', '鞭炮', '油费', '高速费', '吃饭', '零售收入', '其他'];

  function listFinance() { return (ensure().finance || []).slice(); }

  function addFinance(data) {
    var d = ensure();
    if (!Array.isArray(d.finance)) d.finance = [];
    var type = FINANCE_TYPES.indexOf(data.type) >= 0 ? data.type : '支出';
    var amount = round2(num(data.amount));
    if (!amount) throw new Error('请填写金额');
    var rec = {
      id: uid('fin'),
      date: data.date || today(),
      type: type,
      category: String(data.category || '其他').trim() || '其他',
      amount: amount,
      note: String(data.note || '').trim(),
      operator: String(data.operator || '').trim() || '管理员',
      createdAt: Date.now()
    };
    d.finance.push(rec);
    persist();
    return rec;
  }

  function deleteFinance(id) {
    var d = ensure();
    var idx = -1;
    for (var i = 0; i < d.finance.length; i++) if (d.finance[i].id === id) { idx = i; break; }
    if (idx < 0) throw new Error('记录不存在');
    d.finance.splice(idx, 1);
    persist();
  }

  function financeSummary() {
    var d = ensure();
    var income = 0, expense = 0;
    (d.finance || []).forEach(function (r) {
      if (r.type === '收入') income += num(r.amount); else expense += num(r.amount);
    });
    return { income: round2(income), expense: round2(expense), balance: round2(income - expense) };
  }

  /* ---------------- 汇总 / 统计 ---------------- */
  function summary() {
    var d = ensure();
    var totalQty = 0, totalValue = 0, warn = 0, danger = 0;
    d.products.forEach(function (p) {
      totalQty += num(p.stock);
      totalValue += num(p.stock) * num(p.cost);
      var st = statusOf(p);
      if (st.key === 'warn') warn++;
      if (st.key === 'danger') danger++;
    });
    var todaySales = 0;
    var td = today();
    d.outbound.forEach(function (r) { if (r.date === td) todaySales += num(r.amount); });
    return {
      productCount: d.products.length,
      supplierCount: d.suppliers.length,
      totalQty: totalQty,
      totalValue: round2(totalValue),
      warnCount: warn,
      dangerCount: danger,
      alertCount: warn + danger,
      todaySales: round2(todaySales)
    };
  }

  function lowStockList() {
    return ensure().products
      .filter(function (p) { return statusOf(p).key !== 'ok'; })
      .map(function (p) { return { p: p, st: statusOf(p) }; })
      .sort(function (a, b) {
        if (a.st.key !== b.st.key) return a.st.key === 'danger' ? -1 : 1;
        return (num(a.p.stock) - num(a.p.safetyStock)) - (num(b.p.stock) - num(b.p.safetyStock));
      });
  }

  function inventoryRows() {
    return ensure().products.map(function (p) {
      return { p: p, st: statusOf(p), value: round2(num(p.stock) * num(p.cost)) };
    });
  }

  /** 最近 days 天（含今天）每天的出入库数量/金额 */
  function trend(days) {
    var d = ensure();
    days = days || 14;
    var rows = [];
    var map = {};
    for (var i = days - 1; i >= 0; i--) {
      var ds = ago(i);
      var row = { date: ds, label: ds.slice(5), inQty: 0, outQty: 0, inAmt: 0, outAmt: 0 };
      rows.push(row);
      map[ds] = row;
    }
    d.inbound.forEach(function (r) { var m = map[r.date]; if (m) { m.inQty += num(r.qty); m.inAmt += num(r.amount); } });
    d.outbound.forEach(function (r) { var m = map[r.date]; if (m) { m.outQty += num(r.qty); m.outAmt += num(r.amount); } });
    return rows;
  }

  function categoryStock() {
    var d = ensure();
    var map = {};
    d.products.forEach(function (p) {
      var c = normalizeCategory(p.category);
      if (!map[c]) map[c] = { name: c, qty: 0, value: 0, count: 0 };
      map[c].qty += num(p.stock);
      map[c].value += num(p.stock) * num(p.cost);
      map[c].count += 1;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.value - a.value; });
  }

  function topOutbound(n, days) {
    var d = ensure();
    n = n || 8;
    var from = days ? ago(days - 1) : '0000-00-00';
    var map = {};
    d.outbound.forEach(function (r) {
      if (r.date < from) return;
      var k = r.productId;
      if (!map[k]) map[k] = { productId: k, name: r.productName, qty: 0, amount: 0 };
      map[k].qty += num(r.qty);
      map[k].amount += num(r.amount);
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return b.amount - a.amount; })
      .slice(0, n);
  }

  function supplierInbound(days) {
    var d = ensure();
    var from = days ? ago(days - 1) : '0000-00-00';
    var map = {};
    d.inbound.forEach(function (r) {
      if (r.date < from) return;
      var k = r.supplierId || 'none';
      if (!map[k]) map[k] = { name: r.supplierName || '未指定供应商', amount: 0, qty: 0 };
      map[k].amount += num(r.amount);
      map[k].qty += num(r.qty);
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.amount - a.amount; });
  }

  /** 最近动态：出入库合并按日期倒序 */
  function recentFeed(n) {
    var d = ensure();
    n = n || 8;
    var all = [];
    d.inbound.forEach(function (r) {
      all.push({ type: 'in', date: r.date, createdAt: r.createdAt || 0, no: r.no, productName: r.productName, qty: r.qty, unit: unitOf(r.productId), amount: r.amount });
    });
    d.outbound.forEach(function (r) {
      all.push({ type: 'out', date: r.date, createdAt: r.createdAt || 0, no: r.no, productName: r.productName, qty: r.qty, unit: unitOf(r.productId), amount: r.amount });
    });
    all.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return all.slice(0, n);
  }

  function unitOf(productId) {
    var p = getProduct(productId);
    return p ? (p.unit || '') : '';
  }

  /* ---------------- 导出到全局 ---------------- */
  window.Store = {
    KEY: KEY,
    CATEGORIES: CATEGORIES,
    LEVELS: LEVELS,
    UNITS: UNITS,
    normalizeCategory: normalizeCategory,
    inferCategory: inferCategory,
    reset: reset,
    resetEmpty: resetEmpty,
    today: today,
    // 产品 / 供应商
    listProducts: listProducts,
    getProduct: getProduct,
    addProduct: addProduct,
    updateProduct: updateProduct,
    deleteProduct: deleteProduct,
    listSuppliers: listSuppliers,
    getSupplier: getSupplier,
    addSupplier: addSupplier,
    updateSupplier: updateSupplier,
    deleteSupplier: deleteSupplier,
    supplierProductCount: supplierProductCount,
    // 入库 / 出库 / 结算 / 盘点
    listInbound: listInbound,
    listOutbound: listOutbound,
    listSettlements: listSettlements,
    listFinance: listFinance,
    addFinance: addFinance,
    deleteFinance: deleteFinance,
    financeSummary: financeSummary,
    FINANCE_TYPES: FINANCE_TYPES,
    FINANCE_CATEGORIES: FINANCE_CATEGORIES,
    addInbound: addInbound,
    undoInbound: undoInbound,
    addOutbound: addOutbound,
    undoOutbound: undoOutbound,
    settleCart: settleCart,
    adjustStock: adjustStock,
    // 计算
    statusOf: statusOf,
    summary: summary,
    lowStockList: lowStockList,
    inventoryRows: inventoryRows,
    trend: trend,
    categoryStock: categoryStock,
    topOutbound: topOutbound,
    supplierInbound: supplierInbound,
    recentFeed: recentFeed
  };
})();