/* ============================================================
   Pages Function：/api/state
   GET  读取整份数据（JSON）
   POST 保存整份数据（需 x-key 密码头）
   使用 D1 绑定：context.env.DB（表 app_state 单行存储）
   ============================================================ */
const WRITE_KEY = '2026';

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

async function getState(context) {
  if (!context.env.DB) return json({ ok: false, error: 'D1 未绑定' }, 500);
  try {
    const row = await context.env.DB
      .prepare('SELECT data, updated_at FROM app_state WHERE id = 1')
      .first();
    if (!row) return json({ ok: true, data: null, updated_at: null });
    return json({ ok: true, data: JSON.parse(row.data), updated_at: row.updated_at });
  } catch (e) {
    return json({ ok: false, error: String(e && e.message || e) }, 500);
  }
}

async function saveState(context) {
  if (!context.env.DB) return json({ ok: false, error: 'D1 未绑定' }, 500);
  if ((context.request.headers.get('x-key') || '') !== WRITE_KEY) {
    return json({ ok: false, error: '密码错误' }, 401);
  }
  try {
    const body = await context.request.json();
    const raw = typeof body.data === 'string' ? body.data : JSON.stringify(body.data);
    if (!raw || raw.length > 4 * 1024 * 1024) return json({ ok: false, error: '数据为空或过大' }, 400);
    const now = new Date().toISOString();
    await context.env.DB
      .prepare(
        'INSERT INTO app_state (id, data, updated_at) VALUES (1, ?1, ?2) ' +
        'ON CONFLICT(id) DO UPDATE SET data = ?1, updated_at = ?2'
      )
      .bind(raw, now)
      .run();
    return json({ ok: true, saved_at: now });
  } catch (e) {
    return json({ ok: false, error: String(e && e.message || e) }, 500);
  }
}

export async function onRequest(context) {
  switch (context.request.method) {
    case 'GET': return getState(context);
    case 'POST': return saveState(context);
    default: return json({ ok: false, error: 'method not allowed' }, 405);
  }
}