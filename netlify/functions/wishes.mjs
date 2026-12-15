import { getStore } from '@netlify/blobs';

const STORE_NAME = 'wedding-invite-store';
const WISHES_KEY = 'wishes-wall';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

export default async (req) => {
  try {
    const store = getStore(STORE_NAME, { consistency: 'strong' });

    if (req.method === 'GET') {
      const stored = (await store.get(WISHES_KEY, { type: 'json' })) || [];
      const wishes = Array.isArray(stored) ? stored : [];
      return new Response(
        JSON.stringify({ ok: true, wishes }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
        status: 405,
        headers: JSON_HEADERS,
      });
    }

    const body = await req.json();
    const name = String(body?.name || '').trim();
    const message = String(body?.message || '').trim();
    if (!name || !message) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Name and message are required.' }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const formattedNow = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });

    const newWish = {
      id: String(body?.id || `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`),
      name: name.slice(0, 80),
      relation: String(body?.relation || 'Well-Wisher').trim().slice(0, 60),
      message: message.slice(0, 280),
      timestamp: formattedNow,
      createdAt: new Date().toISOString(),
      isRoast: Boolean(body?.isRoast),
    };

    const existing = (await store.get(WISHES_KEY, { type: 'json' })) || [];
    const wishesList = Array.isArray(existing) ? existing : [];
    const deduped = wishesList.filter((item) => item && item.id !== newWish.id);
    const updated = [newWish, ...deduped].slice(0, 500);

    await store.setJSON(WISHES_KEY, updated);

    return new Response(
      JSON.stringify({ ok: true, wish: newWish, wishes: updated }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};
