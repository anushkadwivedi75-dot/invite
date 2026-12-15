import { getStore } from '@netlify/blobs';

const STORE_NAME = 'wedding-invite-store';
const PLEDGED_KEY = 'pledged-gifts';
const RSVPS_KEY = 'rsvp-submissions';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

const UNLIMITED_GIFT_LABELS = new Set([
  'Nykaa / IKEA Gift Card',
  'Amazon Gift Card',
  'Shagun ka Lifafa (Cold Hard Cash)',
]);

function parseGiftLabels(giftSelection, selectedGifts) {
  if (Array.isArray(selectedGifts) && selectedGifts.length > 0) {
    return selectedGifts
      .map((item) => String(item || '').trim())
      .filter((label) => label && !label.startsWith('Custom:') && !UNLIMITED_GIFT_LABELS.has(label));
  }

  if (typeof giftSelection !== 'string' || !giftSelection.trim()) {
    return [];
  }

  return giftSelection
    .split(' | ')
    .map((part) => part.trim())
    .filter((label) => label && !label.startsWith('Custom:') && !UNLIMITED_GIFT_LABELS.has(label));
}

export default async (req) => {
  try {
    const store = getStore(STORE_NAME, { consistency: 'strong' });

    if (req.method === 'GET') {
      const pledgedMap = (await store.get(PLEDGED_KEY, { type: 'json' })) || {};
      const submissions = (await store.get(RSVPS_KEY, { type: 'json' })) || [];
      return new Response(
        JSON.stringify({
          ok: true,
          count: Array.isArray(submissions) ? submissions.length : 0,
          pledgedGifts: Object.keys(pledgedMap).filter((gift) => !UNLIMITED_GIFT_LABELS.has(gift)),
        }),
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
    const submissionId = String(body?.id || `RSVP-${Date.now()}`).trim();
    const requestedGifts = parseGiftLabels(body?.giftSelection, body?.selectedGifts);

    const pledgedMap = (await store.get(PLEDGED_KEY, { type: 'json' })) || {};
    const alreadyPledged = requestedGifts.filter(
      (gift) => pledgedMap[gift] && pledgedMap[gift].rsvpId !== submissionId
    );

    if (alreadyPledged.length > 0) {
      return new Response(
        JSON.stringify({
          ok: false,
          conflict: true,
          alreadyPledged,
          pledgedGifts: Object.keys(pledgedMap),
          message: 'OH! someone already pledged to get our fav couple this!',
        }),
        { status: 409, headers: JSON_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    // Clear any previous pledges tied solely to this exact RSVP ID before saving current selection
    for (const [gift, holder] of Object.entries(pledgedMap)) {
      if (holder && holder.rsvpId === submissionId && !requestedGifts.includes(gift)) {
        delete pledgedMap[gift];
      }
    }

    for (const gift of requestedGifts) {
      pledgedMap[gift] = {
        rsvpId: submissionId,
        guestName: String(body?.guestName || 'Guest').trim(),
        pledgedAt: nowIso,
      };
    }

    await store.setJSON(PLEDGED_KEY, pledgedMap);

    const existingList = (await store.get(RSVPS_KEY, { type: 'json' })) || [];
    const submissions = Array.isArray(existingList) ? existingList : [];
    const entryMeta = {
      id: submissionId,
      guestName: String(body?.guestName || '').trim(),
      guestCount: String(body?.guestCount || '1').trim(),
      attendance: String(body?.attendance || '').trim(),
      songRequest: String(body?.songRequest || '').trim(),
      giftSelection: String(body?.giftSelection || '').trim(),
      aadharFileName: String(body?.aadharFileName || '').trim(),
      updatedAt: nowIso,
    };

    const idx = submissions.findIndex((item) => item && item.id === submissionId);
    if (idx >= 0) {
      submissions[idx] = entryMeta;
    } else {
      submissions.push(entryMeta);
    }

    await store.setJSON(RSVPS_KEY, submissions);

    return new Response(
      JSON.stringify({
        ok: true,
        id: submissionId,
        count: submissions.length,
        pledgedGifts: Object.keys(pledgedMap),
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
};
