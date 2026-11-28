// 小熊思维乐园 · Cloudflare 云端保存
// 放在上传包的最外层（和 xiaoxiong 文件夹并列）。
// XX_DB 保存进度，XX_KV 保存录音并读取尚未迁移的旧进度。
// 数据按“同步码”的哈希值分开存放；同步码本身不会被保存。

const CODE_RE = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const MAX_DATA = 1_000_000;   // 进度 + 贴纸册（JSON）
const MAX_REC = 2_000_000;    // 单条录音

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function hashCode(code) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('xiaoxiong:' + code));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/\/api\/(.+)$/);

    if (!m) {
      // 根网址展示发布导航页（根目录 index.html），/xiaoxiong/ 展示游戏本体
      return env.ASSETS.fetch(request);
    }

    if (!env.XX_KV) return json({ error: 'no_kv' }, 503);

    const code = (request.headers.get('X-Sync-Code') || '').trim().toUpperCase();
    if (!CODE_RE.test(code)) return json({ error: 'bad_code' }, 400);
    const h = await hashCode(code);
    const parts = m[1].split('/');

    try {
      if (parts[0] === 'data' && parts.length === 1) {
        if (!env.XX_DB) return json({ error: 'no_db' }, 503);
        if (request.method === 'GET') {
          const row = await env.XX_DB.prepare('SELECT revision, data FROM progress WHERE sync_key = ?').bind(h).first();
          const raw = row ? row.data : await env.XX_KV.get('d:' + h);
          const progress = { data: raw ? JSON.parse(raw) : null, revision: row ? row.revision : 0 };
          // ?recs=0：只要进度，不列出录音（省免费额度）
          if (url.searchParams.get('recs') === '0') return json(progress);
          const prefix = 'r:' + h + ':';
          const list = await env.XX_KV.list({ prefix });
          const recs = list.keys.map(k => ({ k: decodeURIComponent(k.name.slice(prefix.length)), t: (k.metadata && k.metadata.t) || 1 }));
          return json({ ...progress, recs });
        }
        if (request.method === 'PUT') {
          const match = (request.headers.get('If-Match') || '').match(/^"(\d+)"$/);
          const revision = match ? Number(match[1]) : NaN;
          if (!Number.isSafeInteger(revision)) return json({ error: 'no_sync_revision' }, 428);
          const text = await request.text();
          if (new TextEncoder().encode(text).byteLength > MAX_DATA) return json({ error: 'too_big' }, 413);
          const obj = JSON.parse(text);
          if (!obj || typeof obj !== 'object' || typeof obj.at !== 'number') return json({ error: 'bad_data' }, 400);
          // 版本 0 表示该同步码在 D1 中还没有记录，包含从 KV 读取的旧存档。
          const write = revision === 0
            ? env.XX_DB.prepare('INSERT INTO progress (sync_key, revision, data) VALUES (?, 1, ?) ON CONFLICT (sync_key) DO NOTHING').bind(h, text)
            : env.XX_DB.prepare('UPDATE progress SET revision = revision + 1, data = ? WHERE sync_key = ? AND revision = ?').bind(text, h, revision);
          const { meta } = await write.run();
          if (meta.changes === 0) return json({ error: 'sync_conflict' }, 412);
          return json({ ok: true });
        }
      }

      if (parts[0] === 'rec' && parts.length === 2 && parts[1]) {
        const key = 'r:' + h + ':' + encodeURIComponent(decodeURIComponent(parts[1]));
        if (request.method === 'GET') {
          const { value, metadata } = await env.XX_KV.getWithMetadata(key, { type: 'arrayBuffer' });
          if (!value) return json({ error: 'not_found' }, 404);
          return new Response(value, {
            headers: { 'content-type': (metadata && metadata.type) || 'audio/mp4', 'cache-control': 'no-store', 'X-Rec-Time': String((metadata && metadata.t) || 1) },
          });
        }
        if (request.method === 'PUT') {
          const buf = await request.arrayBuffer();
          if (buf.byteLength > MAX_REC) return json({ error: 'too_big' }, 413);
          if (buf.byteLength < 200) return json({ error: 'bad_data' }, 400);
          const type = (request.headers.get('content-type') || 'audio/mp4').slice(0, 60);
          const t = Math.max(1, Math.min(Number(request.headers.get('X-Rec-Time')) || Date.now(), Date.now() + 864e5));
          await env.XX_KV.put(key, buf, { metadata: { type, t } });
          return json({ ok: true });
        }
        if (request.method === 'DELETE') {
          await env.XX_KV.delete(key);
          return json({ ok: true });
        }
      }
    } catch (e) {
      return json({ error: 'server', detail: String(e && e.message || e).slice(0, 200) }, 500);
    }

    return json({ error: 'not_found' }, 404);
  },
};
