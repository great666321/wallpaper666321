// 同源代理 Picsum 图片，避免手机端直连 picsum.photos 慢/被墙导致空白
export async function onRequest({ request }) {
  const u = new URL(request.url).searchParams.get('u');
  let t;
  try { t = new URL(u); } catch { return new Response('bad url', { status: 400 }); }
  if (!['picsum.photos', 'fastly.picsum.photos'].includes(t.hostname)) return new Response('forbidden', { status: 403 });
  const r = await fetch(t.toString(), { headers: { accept: 'image/avif,image/webp,image/*' }, cf: { cacheEverything: true, cacheTtl: 86400 } });
  if (!r.ok) return new Response('upstream ' + r.status, { status: 502 });
  const h = new Headers(r.headers);
  h.set('cache-control', 'public, max-age=86400, immutable');
  h.delete('set-cookie');
  return new Response(r.body, { status: 200, headers: h });
}
