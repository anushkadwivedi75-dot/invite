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

function attachRsvpApiMiddleware(server) {
  initializeExcelWorkbook();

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
      const pledgedSet = new Set<string>();
      for (const row of rows) {
        if (typeof row.giftSelection === 'string' && row.giftSelection.trim()) {
          for (const part of row.giftSelection.split(' | ')) {
            const label = part.trim();
            if (label && !label.startsWith('Custom:')) {
              pledgedSet.add(label);
            }
          }
        }
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: true,
          count: rows.length,
          pledgedGifts: Array.from(pledgedSet),
        }),
      );
      return;
    }

    if (req.method !== 'POST') return next();

    const chunks = [];
    let totalBytes = 0;
    const MAX_BYTES = 12 * 1024 * 1024; // 12MB cap for Aadhar image/PDF upload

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
        const result = await upsertRsvpEntry(body);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, ...result }));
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
