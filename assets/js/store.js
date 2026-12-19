/* ============================================================
   采办台账 · 数据层 store.js
   数据保存在浏览器 localStorage（key: cgz_store_v1）
   首次打开会写入一套演示种子数据，之后所有操作实时落盘
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'cgz_store_v1';
  var CATEGORIES = ['五金工具', '电气材料', '劳保用品', '办公耗材', '包装材料', '其他'];
  var UNITS = ['个', '件', '盒', '包', '箱', '套', '卷', '米', '桶', '台', '对', '顶', '盏'];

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
    { id: 's1', name: '襄阳恒通五金机电有限公司', contact: '王建军', phone: '0710-3552188', address: '襄阳市樊城区前进路机电市场 12 号', note: '五金工具、包装材料主力供应商' },
    { id: 's2', name: '湖北安泰劳保用品有限公司', contact: '李敏', phone: '0710-3216677', address: '襄阳市襄城区檀溪路 88 号', note: '劳保用品' },
    { id: 's3', name: '武汉正泰电气经销处', contact: '陈志强', phone: '027-85770123', address: '武汉市江汉区前进四路电子市场', note: '电气元件' },
    { id: 's4', name: '襄阳晨光办公用品商行', contact: '赵晓燕', phone: '0710-3023344', address: '襄阳市樊城区长虹路 22 号', note: '办公耗材' }
  ];

  var SEED_PRODUCTS = [
    { id: 'p1', sku: 'CG-1001', name: '热镀锌膨胀螺栓 M10×80', category: '五金工具', spec: 'M10×80 · 100支/盒', unit: '盒', price: 28.5, safetyStock: 20, supplierId: 's1', note: '常用紧固件' },
    { id: 'p2', sku: 'CG-1002', name: '角磨机切割片 125mm', category: '五金工具', spec: '125×1.2mm · 50片/包', unit: '包', price: 22, safetyStock: 15, supplierId: 's1', note: '切割耗材' },
    { id: 'p3', sku: 'CG-1003', name: '手电钻批头套装', category: '五金工具', spec: '32件套', unit: '套', price: 45, safetyStock: 10, supplierId: 's1', note: '' },
    { id: 'p4', sku: 'DQ-2001', name: 'RVV 电缆 3×2.5mm²', category: '电气材料', spec: '100米/卷', unit: '卷', price: 286, safetyStock: 10, supplierId: 's3', note: '' },
    { id: 'p5', sku: 'DQ-2002', name: '漏电断路器 DZ47LE 2P 32A', category: '电气材料', spec: '2P 32A', unit: '个', price: 42.5, safetyStock: 20, supplierId: 's3', note: '临电箱用' },
    { id: 'p6', sku: 'DQ-2003', name: 'LED 投光灯 50W', category: '电气材料', spec: '50W · 6500K', unit: '盏', price: 78, safetyStock: 8, supplierId: 's3', note: '夜间施工照明' },
    { id: 'p7', sku: 'LB-3001', name: '安全帽（国标 ABS）', category: '劳保用品', spec: '均码 · 白色', unit: '顶', price: 24, safetyStock: 60, supplierId: 's2', note: '' },
    { id: 'p8', sku: 'LB-3002', name: '防尘口罩 KN95', category: '劳保用品', spec: '50只/盒', unit: '盒', price: 35, safetyStock: 20, supplierId: 's2', note: '' },
    { id: 'p9', sku: 'LB-3003', name: '线手套（加厚棉纱）', category: '劳保用品', spec: '12双/包', unit: '包', price: 18, safetyStock: 25, supplierId: 's2', note: '' },
    { id: 'p10', sku: 'BG-4001', name: 'A4 复印纸 70g', category: '办公耗材', spec: '500张/包 · 8包装', unit: '箱', price: 116, safetyStock: 15, supplierId: 's4', note: '' },
    { id: 'p11', sku: 'BG-4002', name: '中性签字笔 0.5mm 黑色', category: '办公耗材', spec: '12支/盒', unit: '盒', price: 15, safetyStock: 30, supplierId: 's4', note: '' },
    { id: 'p12', sku: 'BZ-5001', name: '打包胶带 60mm×100m', category: '包装材料', spec: '6卷/组', unit: '组', price: 19, safetyStock: 12, supplierId: 's1', note: '' },
    { id: 'p13', sku: 'BZ-5002', name: '缠绕膜 50cm', category: '包装材料', spec: '4kg/卷', unit: '卷', price: 38, safetyStock: 15, supplierId: 's1', note: '' },
    { id: 'p14', sku: 'DQ-2004', name: '配电箱 PZ30 12回路', category: '电气材料', spec: '12回路 · 暗装', unit: '个', price: 95, safetyStock: 5, supplierId: 's3', note: '' }
  ];

  /* [daysAgo, productId, qty, unitPrice] —— 按时间从早到晚排好 */
  var SEED_INBOUND = [
    [26, 'p4', 10, 286], [24, 'p7', 60, 24], [22, 'p1', 40, 28.5], [20, 'p10', 15, 116],
    [18, 'p11', 40, 15], [16, 'p5', 20, 42.5], [15, 'p2', 25, 22], [13, 'p8', 30, 35],
    [12, 'p12', 20, 19], [10, 'p3', 12, 45], [8, 'p6', 10, 78], [8, 'p3', 8, 45],
    [7, 'p9', 15, 18], [6, 'p4', 14, 286], [5, 'p13', 8, 38], [4, 'p14', 6, 95],
    [2, 'p1', 18, 29], [1, 'p7', 50, 24], [0, 'p10', 10, 116]
  ];

  /* [daysAgo, productId, qty, recipient, purpose] */
  var SEED_OUTBOUND = [
    [25, 'p7', 20, '一工区', '劳保发放'], [23, 'p1', 12, '二工区', '现场安装'],
    [21, 'p4', 4, '机电班', '线路敷设'], [19, 'p10', 6, '综合办', '办公用纸'],
    [17, 'p11', 15, '综合办', '办公领用'], [16, 'p5', 8, '项目部', '临电改造'],
    [14, 'p2', 15, '钢筋班', '切割作业'], [13, 'p8', 12, '一工区', '防护用品'],
    [11, 'p12', 6, '仓库', '打包发货'], [10, 'p3', 6, '机修班', '设备维修'],
    [9, 'p6', 10, '二工区', '夜间照明'], [6, 'p9', 6, '一工区', '劳保发放'],
    [2, 'p7', 10, '一工区', '新员工补发'], [1, 'p11', 6, '综合办', '办公领用'],
    [1, 'p12', 4, '仓库', '打包发货'], [0, 'p4', 2, '机电班', '线路敷设'],
    [0, 'p1', 3, '二工区', '现场安装'], [0, 'p2', 5, '钢筋班', '切割作业']
  ];

  function buildSeed() {
    var db = {
      v: 1,
      suppliers: JSON.parse(JSON.stringify(SEED_SUPPLIERS)),
      products: JSON.parse(JSON.stringify(SEED_PRODUCTS)),
      inbound: [],
      outbound: [],
      adjustments: [],
      seq: { inbound: 1, outbound: 1, sku: 1001 }
    };

    var pmap = {};
    db.products.forEach(function (p) { p.stock = 0; pmap[p.id] = p; });
    var smap = {};
    db.suppliers.forEach(function (s) { smap[s.id] = s; });

    SEED_INBOUND.forEach(function (r) {
      var p = pmap[r[1]];
      var sup = smap[p.supplierId] || {};
      var rec = {
        id: uid('in'),
        no: 'RK-' + pad(db.seq.inbound++, 4),
        date: ago(r[0]),
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        qty: r[2],
        unitPrice: r[3],
        amount: round2(r[2] * r[3]),
        supplierId: p.supplierId,
        supplierName: sup.name || '',
        operator: '管理员',
        note: '',
        createdAt: Date.now() - r[0] * 86400000
      };
      p.stock += r[2];
      p.price = r[3];
      p.lastInboundAt = rec.date;
      db.inbound.push(rec);
    });

    SEED_OUTBOUND.forEach(function (r) {
      var p = pmap[r[1]];
      var rec = {
        id: uid('out'),
        no: 'CK-' + pad(db.seq.outbound++, 4),
        date: ago(r[0]),
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        qty: r[2],
        recipient: r[3],
        purpose: r[4],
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
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* 存储满了也不让页面崩 */ }
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.v === 1 && Array.isArray(d.products)) return d;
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
    return 'SKU-' + pad(d.seq.sku++, 4);
  }

  function addProduct(data) {
    var d = ensure();
    var name = String(data.name || '').trim();
    if (!name) throw new Error('请填写产品名称');
    var p = {
      id: uid('p'),
      sku: String(data.sku || '').trim() || nextSku(),
      name: name,
      category: data.category || '其他',
      spec: String(data.spec || '').trim(),
      unit: data.unit || '个',
      price: round2(num(data.price)),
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
    var d = ensure();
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
    if (data.price !== undefined) p.price = round2(num(data.price));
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

  /* ---------------- 入库 / 出库 ---------------- */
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
    if (price > 0) p.price = price;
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
    var rec = {
      id: uid('out'),
      no: 'CK-' + pad(d.seq.outbound++, 4),
      date: data.date || today(),
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      qty: qty,
      recipient: String(data.recipient || '').trim(),
      purpose: String(data.purpose || '').trim(),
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
    var p = getProduct(rec.productId);
    if (p) { p.stock = num(p.stock) + rec.qty; p.updatedAt = Date.now(); }
    d.outbound.splice(idx, 1);
    persist();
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

  /* ---------------- 汇总 / 统计 ---------------- */
  function summary() {
    var d = ensure();
    var totalQty = 0, totalValue = 0, warn = 0, danger = 0;
    d.products.forEach(function (p) {
      totalQty += num(p.stock);
      totalValue += num(p.stock) * num(p.price);
      var st = statusOf(p);
      if (st.key === 'warn') warn++;
      if (st.key === 'danger') danger++;
    });
    return {
      productCount: d.products.length,
      supplierCount: d.suppliers.length,
      totalQty: totalQty,
      totalValue: round2(totalValue),
      warnCount: warn,
      dangerCount: danger,
      alertCount: warn + danger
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
      return { p: p, st: statusOf(p), value: round2(num(p.stock) * num(p.price)) };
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
    d.outbound.forEach(function (r) { var m = map[r.date]; if (m) { m.outQty += num(r.qty); } });
    return rows;
  }

  function categoryStock() {
    var d = ensure();
    var map = {};
    d.products.forEach(function (p) {
      var c = p.category || '其他';
      if (!map[c]) map[c] = { name: c, qty: 0, value: 0, count: 0 };
      map[c].qty += num(p.stock);
      map[c].value += num(p.stock) * num(p.price);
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
      if (!map[k]) map[k] = { productId: k, name: r.productName, qty: 0 };
      map[k].qty += num(r.qty);
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return b.qty - a.qty; })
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
      all.push({ type: 'out', date: r.date, createdAt: r.createdAt || 0, no: r.no, productName: r.productName, qty: r.qty, unit: unitOf(r.productId), amount: null });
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
    UNITS: UNITS,
    reset: reset,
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
    // 入库 / 出库 / 盘点
    listInbound: listInbound,
    listOutbound: listOutbound,
    addInbound: addInbound,
    undoInbound: undoInbound,
    addOutbound: addOutbound,
    undoOutbound: undoOutbound,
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