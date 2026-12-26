// Runs automatically every time the website form is submitted.
// Sends the lead to your Google Apps Script (Sheet + email alert + auto-reply).
export default async (req) => {
  const { payload } = await req.json();
  if (payload?.form_name !== 'enquiry') return new Response('skipped');
  const url = Netlify.env.get('LEADS_WEBHOOK');
  if (!url) return new Response('LEADS_WEBHOOK not set');
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: Netlify.env.get('LEADS_SECRET'), data: payload.data || {}, page: payload.data?.referrer || '' }),
  });
  return new Response('sent ' + r.status);
};
