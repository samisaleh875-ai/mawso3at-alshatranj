/* _middleware.js — موسوعة الشطرنج
   ١) الصفحات اتنقلت لـ https://samisaleh875-ai.github.io/shatranj/ — أي طلب لصفحة هنا يتحوّل هناك (301).
   ٢) /api/* فاضل هنا: بيسمح للأصل الجديد (CORS) وبيخلي الكوكي SameSite=None.
   ٣) نسخ المعاينة على نطاق Pages الفرعي بتتخدم مباشرة، بينما النطاق الإنتاجي يواصل التحويل للموقع الأساسي. */

const TARGET = 'https://samisaleh875-ai.github.io/shatranj';
const ALLOWED = [
  'https://samisaleh875-ai.github.io',
  'https://mawso3at-alshatranj.pages.dev',
  'https://shatranj-pro.pages.dev',
  'https://sami-vip-admin.netlify.app'
];

export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);
  const host = url.hostname;
  const isApi = url.pathname === '/api' || url.pathname.indexOf('/api/') === 0;
  const isProjectPreview = host.endsWith('.mawso3at-alshatranj.pages.dev') && host !== 'mawso3at-alshatranj.pages.dev';
  const isPreview = host.indexOf('preflight-') === 0 || host.indexOf('preview') === 0 || isProjectPreview;

  if (!isApi && !isPreview) {
    return Response.redirect(TARGET + url.pathname + url.search, 301);
  }

  const origin = req.headers.get('origin') || '';
  const allow = ALLOWED.indexOf(origin) !== -1;

  const cors = {
    'vary': 'Origin',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type,x-requested-with',
    'access-control-max-age': '86400'
  };
  if (allow) {
    cors['access-control-allow-origin'] = origin;
    cors['access-control-allow-credentials'] = 'true';
  }

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  const res = await context.next();
  const out = new Response(res.body, res);
  for (const k in cors) out.headers.set(k, cors[k]);

  const sc = out.headers.get('set-cookie');
  if (sc && sc.indexOf('SameSite=Lax') !== -1) {
    out.headers.set('set-cookie', sc.split('SameSite=Lax').join('SameSite=None'));
  }
  return out;
}
