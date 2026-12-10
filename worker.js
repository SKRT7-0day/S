// SKRT7 site Worker. Static files are served by Cloudflare itself (this code does NOT run for them).
// It only runs for addresses that are not a file, e.g. https://s.skrt7.workers.dev/jojo :
//   - if "jojo" is a member, it returns the profile page WITH link-preview tags (Discord, Telegram, WhatsApp... show a small card)
//   - anything else returns the normal 404 page.
const SB = 'https://agorksddnpwhysojsmtu.supabase.co';
const KEY = 'sb_publishable_6j06PssSHe4wTsv5PXp2JA_fKVS4DKa';
const UP = 'https://skrt7-upload.xdbronah.workers.dev';
const NAME = /^[A-Za-z0-9_]{3,20}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function hex(h) {                                   // hsl(h, 75%, 42%) -> #rrggbb
  h = Number.isFinite(Number(h)) && h !== null ? ((Number(h) % 360) + 360) % 360 : 217; const s = .75, l = .42, a = s * Math.min(l, 1 - l);
  const f = n => { const k = (n + h / 30) % 12, c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(255 * c).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}
async function getAsset(env, url, path) {
  let r = await env.ASSETS.fetch(new Request(new URL(path, url)));
  for (let i = 0; i < 3 && r.status >= 300 && r.status < 400 && r.headers.get('Location'); i++) r = await env.ASSETS.fetch(new Request(new URL(r.headers.get('Location'), url)));
  return r;
}
async function notFound(env, url) {
  const r = await getAsset(env, url, '/404.html');
  return new Response(r.ok ? r.body : 'Not found', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
function inject(html, tags, title) {
  html = html.replace(/<meta\s+(?:name|property)="(?:description|og:[^"]*|twitter:[^"]*)"[^>]*>\s*/g, '')
             .replace(/<meta\s+name="theme-color"[^>]*>\s*/g, '')
             .replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>');
  return html.replace('</head>', tags + '\n</head>');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('method not allowed', { status: 405 });
    const m = /^\/([^/]+)\/?$/.exec(url.pathname);
    if (!m || !NAME.test(m[1])) return notFound(env, url);

    const shell = await getAsset(env, url, '/profile.html');
    if (!shell.ok) return notFound(env, url);
    let html = await shell.text();

    let p = null;
    try {
      const r = await fetch(SB + '/rest/v1/rpc/get_profile', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ u: m[1] }), cf: { cacheTtl: 30, cacheEverything: false } });
      if (r.ok) p = await r.json();
    } catch (e) {}
    const H = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
    if (!p || p.found === false) return new Response(html, { status: 404, headers: Object.assign({ 'Cache-Control': 'no-store' }, H) });   // the page itself shows "Page not found"

    const name = p.username, page = url.origin + '/' + name, hidden = !!p.hidden;
    let desc = hidden ? 'This page is private.' : (typeof p.bio === 'string' && p.bio.trim() ? p.bio.trim().slice(0, 160) : 'A SKRT7 member page.');
    if (!hidden && Array.isArray(p.games) && p.games.length) {
      const g = p.games.map(x => x && typeof x.n === 'string' ? x.n.slice(0, 40) : '').filter(Boolean).slice(0, 3).join(', ');
      if (g) desc = (desc === 'A SKRT7 member page.' ? '' : desc + '\n') + 'Plays: ' + g;
    }
    desc = desc.replace(/[\u0000-\u001f]+/g, ' ').trim();
    const img = (Number.isSafeInteger(p.ver) && p.ver > 0 && UUID.test(p.id || '')) ? UP + '/a/' + p.id + '.jpg?v=' + p.ver : '';
    const title = '@' + name + ' · SKRT7';
    const tags = [
      '<meta name="description" content="' + esc(desc) + '">',
      '<meta name="theme-color" content="' + hex(p.hue) + '">',
      '<meta property="og:type" content="profile">',
      '<meta property="og:site_name" content="SKRT7">',
      '<meta property="og:title" content="' + esc(title) + '">',
      '<meta property="og:description" content="' + esc(desc) + '">',
      '<meta property="og:url" content="' + esc(page) + '">',
      img ? '<meta property="og:image" content="' + esc(img) + '">' : '',
      '<meta name="twitter:card" content="summary">',          // "summary" = small square card, not a big banner
      '<meta name="twitter:title" content="' + esc(title) + '">',
      '<meta name="twitter:description" content="' + esc(desc) + '">',
      img ? '<meta name="twitter:image" content="' + esc(img) + '">' : ''
    ].filter(Boolean).join('\n');
    return new Response(request.method === 'HEAD' ? null : inject(html, tags, title), { status: 200, headers: Object.assign({ 'Cache-Control': 'public, max-age=60' }, H) });
  }
};
