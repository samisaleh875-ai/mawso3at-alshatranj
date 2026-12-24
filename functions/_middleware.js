/* _middleware.js — CORS للـAPI بتاع موسوعة الشطرنج.
   الصفحات بقت على https://samisaleh875-ai.github.io/shatranj/ والـAPI هنا.
   بيسمح بالأصل الجديد بس (ومعاه أصل الموقع نفسه)، وبيخلي الكوكي SameSite=None عشان تتقرا عبر الأصل. */

const ALLOWED = [
  'https://samisaleh875-ai.github.io',
  'https://mawso3at-alshatranj.pages.dev'
];

export async function onRequest(context) {
  const req = context.request;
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
