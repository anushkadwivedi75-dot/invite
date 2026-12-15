import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import {
  initializeExcelWorkbook,
  upsertRsvpEntry,
  loadRsvpRows,
  buildXlsxBuffer,
  EXCEL_OUTPUT_PATH,
} from './server/rsvpExcelStore.mjs';

const WISHES_STORE_PATH = path.join(process.cwd(), 'rsvp-data', 'wishes.json');

function loadWishesRows() {
  try {
    if (!fs.existsSync(WISHES_STORE_PATH)) return [];
    const raw = fs.readFileSync(WISHES_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishesRows(rows) {
  const dir = path.dirname(WISHES_STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(WISHES_STORE_PATH, JSON.stringify(rows, null, 2), 'utf8');
}

const UNLIMITED_GIFT_LABELS = new Set([
  'Nykaa / IKEA Gift Card',
  'Amazon Gift Card',
  'Shagun ka Lifafa (Cold Hard Cash)',
]);

function extractPledgedGiftsMap(rows) {
  const pledgedByGift = new Map<string, string>();
  for (const row of rows) {
    if (typeof row.giftSelection === 'string' && row.giftSelection.trim()) {
      for (const part of row.giftSelection.split(' | ')) {
        const label = part.trim();
        if (label && !label.startsWith('Custom:') && !UNLIMITED_GIFT_LABELS.has(label)) {
          pledgedByGift.set(label, String(row.id || ''));
        }
      }
    }
  }
  return pledgedByGift;
}

function parseIncomingGiftLabels(body) {
  if (Array.isArray(body?.selectedGifts) && body.selectedGifts.length > 0) {
    return body.selectedGifts
      .map((item) => String(item || '').trim())
      .filter((label) => label && !label.startsWith('Custom:') && !UNLIMITED_GIFT_LABELS.has(label));
  }
  if (typeof body?.giftSelection !== 'string' || !body.giftSelection.trim()) {
    return [];
  }
  return body.giftSelection
    .split(' | ')
    .map((part) => part.trim())
    .filter((label) => label && !label.startsWith('Custom:') && !UNLIMITED_GIFT_LABELS.has(label));
}

function attachRsvpApiMiddleware(server) {
  initializeExcelWorkbook();

  server.middlewares.use('/api/wishes', (req, res, next) => {
    if (req.method === 'GET') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: true, wishes: loadWishesRows() }));
      return;
    }

    if (req.method !== 'POST') return next();

    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const name = String(body?.name || '').trim();
        const message = String(body?.message || '').trim();
        if (!name || !message) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Name and message are required.' }));
          return;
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

        const existing = loadWishesRows().filter((item) => item && item.id !== newWish.id);
        const updated = [newWish, ...existing].slice(0, 500);
        saveWishesRows(updated);

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, wish: newWish, wishes: updated }));
      } catch (err) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: String(err) }));
      }
    });
  });

  server.middlewares.use('/api/rsvp/export', (req, res, next) => {
    if (req.method !== 'GET') return next();
    try {
      // Always generate directly from latest canonical JSON store so exports are 100% up-to-date
      // even if rsvp-responses.xlsx is currently open & locked in desktop Excel
      const buf = buildXlsxBuffer(loadRsvpRows());
      res.statusCode = 200;
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="rsvp-responses.xlsx"'
      );
      res.end(buf);
    } catch (err) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, error: String(err) }));
    }
  });

  server.middlewares.use('/api/rsvp', (req, res, next) => {
    if (req.method === 'GET') {
      const rows = loadRsvpRows();
      const pledgedByGift = extractPledgedGiftsMap(rows);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: true,
          count: rows.length,
          pledgedGifts: Array.from(pledgedByGift.keys()),
        }),
      );
      return;
    }

    if (req.method !== 'POST') return next();

    const chunks = [];
    let totalBytes = 0;
    const MAX_BYTES = 25 * 1024 * 1024; // 25MB cap for multi-Aadhar image/PDF uploads

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes <= MAX_BYTES) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      if (totalBytes > MAX_BYTES) {
        res.statusCode = 413;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: 'Uploaded file is too large (max 8MB).' }));
        return;
      }

      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const submissionId = String(body?.id || '').trim();
        const requestedGifts = parseIncomingGiftLabels(body);
        const existingRows = loadRsvpRows();
        const pledgedByGift = extractPledgedGiftsMap(existingRows);

        const alreadyPledged = requestedGifts.filter((gift) => {
          const holderId = pledgedByGift.get(gift);
          return holderId !== undefined && holderId !== submissionId;
        });

        if (alreadyPledged.length > 0) {
          res.statusCode = 409;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              conflict: true,
              alreadyPledged,
              pledgedGifts: Array.from(pledgedByGift.keys()),
              message: 'OH! someone already pledged to get our fav couple this!',
            }),
          );
          return;
        }

        const result = await upsertRsvpEntry(body);
        const updatedPledged = extractPledgedGiftsMap(loadRsvpRows());
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            ok: true,
            ...result,
            pledgedGifts: Array.from(updatedPledged.keys()),
          }),
        );
      } catch (err) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: String(err) }));
      }
    });
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rsvp-excel-persistence',
      configureServer(server) {
        attachRsvpApiMiddleware(server);
      },
      configurePreviewServer(server) {
        attachRsvpApiMiddleware(server);
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    open: true, // Automatically pops open the browser window on npm run dev
    port: 5173,
    host: true,
  },
});
