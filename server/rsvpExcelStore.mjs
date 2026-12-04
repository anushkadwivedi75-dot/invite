import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, 'rsvp-data');
export const AADHAR_DIR = path.join(DATA_DIR, 'aadhar-uploads');
export const JSON_STORE_PATH = path.join(DATA_DIR, 'rsvp-responses.json');
export const EXCEL_OUTPUT_PATH = path.join(ROOT_DIR, 'rsvp-responses.xlsx');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(AADHAR_DIR)) fs.mkdirSync(AADHAR_DIR, { recursive: true });
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}

function colIndexToLetter(colIndex) {
  let temp = colIndex + 1;
  let letter = '';
  while (temp > 0) {
    const rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - 1) / 26);
  }
  return letter;
}

// Standard CRC32 table for ZIP archive creation
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = CRC32_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawBuf = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf8');
    const compressedBuf = zlib.deflateRawSync(rawBuf);
    const fileCrc = crc32(rawBuf);

    // Local file header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(8, 8); // compression method: 8 = deflate
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0x5421, 12); // mod date
    localHeader.writeUInt32LE(fileCrc, 14);
    localHeader.writeUInt32LE(compressedBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra length

    localParts.push(localHeader, nameBuf, compressedBuf);

    // Central directory header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(8, 10); // compression: deflate
    centralHeader.writeUInt16LE(0, 12); // mod time
    centralHeader.writeUInt16LE(0x5421, 14); // mod date
    centralHeader.writeUInt32LE(fileCrc, 16);
    centralHeader.writeUInt32LE(compressedBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // relative offset

    centralParts.push(centralHeader, nameBuf);

    offset += localHeader.length + nameBuf.length + compressedBuf.length;
  }

  const centralDirBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}

export function buildXlsxBuffer(rows) {
  const columns = [
    { header: 'RSVP ID', width: 18 },
    { header: 'Submitted / Updated At', width: 24 },
    { header: 'Guest / Family Name', width: 28 },
    { header: 'Guest Count', width: 14 },
    { header: 'Ceremony Attendance', width: 32 },
    { header: 'Sangeet Song Request', width: 32 },
    { header: 'Gift Choice / Wishlist', width: 42 },
    { header: 'Aadhar Card File', width: 32 },
    { header: 'Aadhar Saved Path', width: 48 },
  ];

  const attendanceLabel = (val) => {
    if (val === 'both') return 'Both Days (30th & 31st Jan)';
    if (val === 'day1') return 'Day 1 Only (Mehendi & Sangeet)';
    if (val === 'day2') return 'Day 2 Only (Wedding & Pheras)';
    return String(val || '');
  };

  const sheetRowsXml = [];

  // Header Row (Row 1)
  const headerCells = columns
    .map((col, cIdx) => {
      const ref = `${colIndexToLetter(cIdx)}1`;
      return `<c r="${ref}" s="1" t="inlineStr"><is><t>${escapeXml(col.header)}</t></is></c>`;
    })
    .join('');
  sheetRowsXml.push(`<row r="1" ht="26" customHeight="1">${headerCells}</row>`);

  // Data Rows
  rows.forEach((row, rIdx) => {
    const excelRowNum = rIdx + 2;
    const values = [
      row.id || '',
      row.updatedAt || '',
      row.guestName || '',
      row.guestCount || '',
      attendanceLabel(row.attendance),
      row.songRequest || '-',
      row.giftSelection || 'Surprise / Just Blessings',
      row.aadharFileName || 'Not attached',
      row.aadharSavedPath || '-',
    ];

    const cellsXml = values
      .map((val, cIdx) => {
        const ref = `${colIndexToLetter(cIdx)}${excelRowNum}`;
        if (cIdx === 3 && /^\d+$/.test(String(val).trim())) {
          return `<c r="${ref}" s="2"><v>${Number(val)}</v></c>`;
        }
        return `<c r="${ref}" s="2" t="inlineStr"><is><t xml:space="preserve">${escapeXml(val)}</t></is></c>`;
      })
      .join('');

    sheetRowsXml.push(`<row r="${excelRowNum}" ht="22" customHeight="1">${cellsXml}</row>`);
  });

  const colsXml = columns
    .map(
      (col, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${col.width}" customWidth="1"/>`
    )
    .join('');

  const lastCol = colIndexToLetter(columns.length - 1);
  const lastRow = Math.max(1, rows.length + 1);

  const worksheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastCol}${lastRow}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetRowsXml.join('')}</sheetData>
</worksheet>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/><color rgb="FF2A1E22"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF992B50"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFEBA8BE"/></left>
      <right style="thin"><color rgb="FFEBA8BE"/></right>
      <top style="thin"><color rgb="FFEBA8BE"/></top>
      <bottom style="thin"><color rgb="FFEBA8BE"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1">
      <alignment vertical="center" wrapText="1"/>
    </xf>
  </cellXfs>
</styleSheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="RSVP Guests" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  return createZipBuffer([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: rootRelsXml },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { name: 'xl/styles.xml', content: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', content: worksheetXml },
  ]);
}

export function loadRsvpRows() {
  ensureDirectories();
  if (!fs.existsSync(JSON_STORE_PATH)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(JSON_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeRsvpStoreAndExcel(rows) {
  ensureDirectories();
  fs.writeFileSync(JSON_STORE_PATH, JSON.stringify(rows, null, 2), 'utf8');
  const xlsxBuf = buildXlsxBuffer(rows);
  fs.writeFileSync(EXCEL_OUTPUT_PATH, xlsxBuf);
  return xlsxBuf;
}

export function initializeExcelWorkbook() {
  const rows = loadRsvpRows();
  if (!fs.existsSync(EXCEL_OUTPUT_PATH) || !fs.existsSync(JSON_STORE_PATH)) {
    writeRsvpStoreAndExcel(rows);
  }
}

export function upsertRsvpEntry(payload) {
  ensureDirectories();
  const rows = loadRsvpRows();

  const rsvpId =
    payload.id && typeof payload.id === 'string'
      ? payload.id.trim()
      : `RSVP-${Date.now().toString(36).toUpperCase()}`;

  const safeGuestSlug = String(payload.guestName || 'guest')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'guest';

  let savedFileName = payload.aadharFileName || '';
  let savedRelPath = '';

  // Persist uploaded Aadhar file bytes if provided
  if (payload.aadharBase64 && typeof payload.aadharBase64 === 'string') {
    const match = payload.aadharBase64.match(/^data:([^;]+);base64,(.+)$/);
    const base64Data = match ? match[2] : payload.aadharBase64;
    const origName = path.basename(payload.aadharFileName || 'aadhar-card.jpg');
    const ext = path.extname(origName) || '.jpg';
    const diskFileName = `${safeGuestSlug}-${rsvpId}${ext}`;
    const absDiskPath = path.join(AADHAR_DIR, diskFileName);

    fs.writeFileSync(absDiskPath, Buffer.from(base64Data, 'base64'));
    savedFileName = origName;
    savedRelPath = `rsvp-data/aadhar-uploads/${diskFileName}`;
  } else {
    // Preserve previous Aadhar file path if updating existing RSVP without re-uploading
    const existing = rows.find((r) => r.id === rsvpId);
    if (existing) {
      if (!savedFileName) savedFileName = existing.aadharFileName || '';
      savedRelPath = existing.aadharSavedPath || '';
    }
  }

  const nowStr = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const record = {
    id: rsvpId,
    updatedAt: nowStr,
    guestName: String(payload.guestName || '').trim(),
    guestCount: String(payload.guestCount || '1').trim(),
    attendance: String(payload.attendance || 'both').trim(),
    songRequest: String(payload.songRequest || '').trim(),
    giftSelection: String(payload.giftSelection || '').trim(),
    aadharFileName: savedFileName,
    aadharSavedPath: savedRelPath,
  };

  const existingIdx = rows.findIndex((r) => r.id === rsvpId);
  if (existingIdx >= 0) {
    rows[existingIdx] = record;
  } else {
    rows.push(record);
  }

  writeRsvpStoreAndExcel(rows);
  return { record, totalCount: rows.length, excelPath: 'rsvp-responses.xlsx' };
}
