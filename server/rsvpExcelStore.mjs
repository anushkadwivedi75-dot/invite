import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, 'rsvp-data');
export const AADHAR_DIR = path.join(DATA_DIR, 'aadhar-uploads');
export const JSON_STORE_PATH = path.join(DATA_DIR, 'rsvp-responses.json');
export const EXCEL_OUTPUT_PATH = path.join(ROOT_DIR, 'rsvp-responses.xlsx');
export const EXCEL_FALLBACK_PATH = path.join(DATA_DIR, 'rsvp-responses-latest.xlsx');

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

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x5421, 12);
    localHeader.writeUInt32LE(fileCrc, 14);
    localHeader.writeUInt32LE(compressedBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressedBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(fileCrc, 16);
    centralHeader.writeUInt32LE(compressedBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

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

function getEmbeddedImageInfo(row) {
  // Check base64 stored in row first, then fallback to disk file
  let mime = '';
  let buf = null;

  if (row.aadharEmbedBase64) {
    const match = row.aadharEmbedBase64.match(/^data:(image\/(?:png|jpeg|jpg));base64,(.+)$/i);
    if (match) {
      mime = match[1].toLowerCase();
      buf = Buffer.from(match[2], 'base64');
    }
  } else if (row.aadharBase64) {
    const match = row.aadharBase64.match(/^data:(image\/(?:png|jpeg|jpg));base64,(.+)$/i);
    if (match) {
      mime = match[1].toLowerCase();
      buf = Buffer.from(match[2], 'base64');
    }
  }

  if (!buf && row.aadharSavedPath) {
    const abs = path.join(ROOT_DIR, row.aadharSavedPath);
    if (fs.existsSync(abs)) {
      const ext = path.extname(abs).toLowerCase();
      if (ext === '.png') {
        mime = 'image/png';
        buf = fs.readFileSync(abs);
      } else if (ext === '.jpg' || ext === '.jpeg') {
        mime = 'image/jpeg';
        buf = fs.readFileSync(abs);
      }
    }
  }

  if (!buf) return null;
  const ext = mime === 'image/png' ? 'png' : 'jpeg';
  return { ext, buf };
}

export function buildXlsxBuffer(rows) {
  const columns = [
    { header: 'RSVP ID', width: 18 },
    { header: 'Submitted / Updated At', width: 23 },
    { header: 'Guest / Family Name', width: 26 },
    { header: 'Guest Count', width: 13 },
    { header: 'Ceremony Attendance', width: 30 },
    { header: 'Sangeet Song Request', width: 28 },
    { header: 'Gift Choice / Wishlist', width: 38 },
    { header: 'Aadhar Card (Embedded Image)', width: 34 },
    { header: 'Aadhar File Reference', width: 34 },
  ];

  const attendanceLabel = (val) => {
    if (val === 'both') return 'Both Days (30th & 31st Jan)';
    if (val === 'day1') return 'Day 1 Only (Mehendi & Sangeet)';
    if (val === 'day2') return 'Day 2 Only (Wedding & Pheras)';
    return String(val || '');
  };

  const sheetRowsXml = [];
  const embeddedImages = []; // { rowZeroIdx, colZeroIdx, ext, buf, relId, mediaName }

  // Header Row (Row 1)
  const headerCells = columns
    .map((col, cIdx) => {
      const ref = `${colIndexToLetter(cIdx)}1`;
      return `<c r="${ref}" s="1" t="inlineStr"><is><t>${escapeXml(col.header)}</t></is></c>`;
    })
    .join('');
  sheetRowsXml.push(`<row r="1" ht="28" customHeight="1">${headerCells}</row>`);

  // Data Rows
  rows.forEach((row, rIdx) => {
    const excelRowNum = rIdx + 2;
    const imgInfo = getEmbeddedImageInfo(row);
    const hasImage = Boolean(imgInfo);

    if (hasImage) {
      const idx = embeddedImages.length + 1;
      embeddedImages.push({
        rowZeroIdx: rIdx + 1, // 0-based Excel row index (row 2 => 1)
        colZeroIdx: 7, // Column H (0-based 7)
        ext: imgInfo.ext,
        buf: imgInfo.buf,
        relId: `rId${idx}`,
        mediaName: `aadhar_${idx}.${imgInfo.ext}`,
      });
    }

    const rowHeight = hasImage ? 105 : 26;
    const values = [
      row.id || '',
      row.updatedAt || '',
      row.guestName || '',
      row.guestCount || '',
      attendanceLabel(row.attendance),
      row.songRequest || '-',
      row.giftSelection || 'Surprise / Just Blessings',
      hasImage ? '' : row.aadharFileName ? `PDF / File: ${row.aadharFileName}` : 'Not attached',
      row.aadharFileName ? `${row.aadharFileName} (${row.aadharSavedPath || 'embedded'})` : '-',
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

    sheetRowsXml.push(`<row r="${excelRowNum}" ht="${rowHeight}" customHeight="1">${cellsXml}</row>`);
  });

  const colsXml = columns
    .map(
      (col, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${col.width}" customWidth="1"/>`
    )
    .join('');

  const lastCol = colIndexToLetter(columns.length - 1);
  const lastRow = Math.max(1, rows.length + 1);
  const hasDrawings = embeddedImages.length > 0;

  const worksheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <dimension ref="A1:${lastCol}${lastRow}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetRowsXml.join('')}</sheetData>
  ${hasDrawings ? '<drawing r:id="rId1"/>' : ''}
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
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Default Extension="jpeg" ContentType="image/jpeg"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${hasDrawings ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : ''}
</Types>`;

  const entries = [
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: rootRelsXml },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { name: 'xl/styles.xml', content: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', content: worksheetXml },
  ];

  if (hasDrawings) {
    const sheetRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>
</Relationships>`;

    const drawingRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${embeddedImages
    .map(
      (img) =>
        `<Relationship Id="${img.relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${img.mediaName}"/>`
    )
    .join('\n  ')}
</Relationships>`;

    const anchorsXml = embeddedImages
      .map((img, i) => {
        const picId = i + 1;
        return `<xdr:twoCellAnchor editAs="oneCell">
    <xdr:from>
      <xdr:col>${img.colZeroIdx}</xdr:col>
      <xdr:colOff>57150</xdr:colOff>
      <xdr:row>${img.rowZeroIdx}</xdr:row>
      <xdr:rowOff>57150</xdr:rowOff>
    </xdr:from>
    <xdr:to>
      <xdr:col>${img.colZeroIdx + 1}</xdr:col>
      <xdr:colOff>-57150</xdr:colOff>
      <xdr:row>${img.rowZeroIdx + 1}</xdr:row>
      <xdr:rowOff>-57150</xdr:rowOff>
    </xdr:to>
    <xdr:pic>
      <xdr:nvPicPr>
        <xdr:cNvPr id="${picId}" name="Aadhar_${picId}"/>
        <xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr>
      </xdr:nvPicPr>
      <xdr:blipFill>
        <a:blip r:embed="${img.relId}"/>
        <a:stretch><a:fillRect/></a:stretch>
      </xdr:blipFill>
      <xdr:spPr>
        <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
      </xdr:spPr>
    </xdr:pic>
    <xdr:clientData/>
  </xdr:twoCellAnchor>`;
      })
      .join('\n  ');

    const drawingXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  ${anchorsXml}
</xdr:wsDr>`;

    entries.push(
      { name: 'xl/worksheets/_rels/sheet1.xml.rels', content: sheetRelsXml },
      { name: 'xl/drawings/drawing1.xml', content: drawingXml },
      { name: 'xl/drawings/_rels/drawing1.xml.rels', content: drawingRelsXml }
    );

    for (const img of embeddedImages) {
      entries.push({ name: `xl/media/${img.mediaName}`, content: img.buf });
    }
  }

  return createZipBuffer(entries);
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

  // Always save fallback inside rsvp-data/ and update root rsvp-responses.xlsx if not locked by Excel
  fs.writeFileSync(EXCEL_FALLBACK_PATH, xlsxBuf);
  let lockedInRoot = false;
  try {
    fs.writeFileSync(EXCEL_OUTPUT_PATH, xlsxBuf);
  } catch (err) {
    if (err && (err.code === 'EBUSY' || err.code === 'EPERM' || err.code === 'EACCES')) {
      lockedInRoot = true;
    } else {
      throw err;
    }
  }
  return { xlsxBuf, lockedInRoot };
}

export function initializeExcelWorkbook() {
  const rows = loadRsvpRows();
  if (!fs.existsSync(EXCEL_OUTPUT_PATH) || !fs.existsSync(JSON_STORE_PATH)) {
    writeRsvpStoreAndExcel(rows);
  }
}

async function normalizeImageForExcel(rawBuf, mime) {
  try {
    const sharpMod = await import('sharp');
    const sharp = sharpMod.default || sharpMod;
    const jpegBuf = await sharp(rawBuf)
      .rotate()
      .resize({ width: 720, height: 480, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 84 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpegBuf.toString('base64')}`;
  } catch {
    // Fallback if sharp conversion unavailable
    if (mime === 'image/png' || mime === 'image/jpeg' || mime === 'image/jpg') {
      return `data:${mime};base64,${rawBuf.toString('base64')}`;
    }
    return '';
  }
}

export async function upsertRsvpEntry(payload) {
  ensureDirectories();
  const rows = loadRsvpRows();

  let rsvpId =
    payload.id && typeof payload.id === 'string'
      ? payload.id.trim()
      : `RSVP-${Date.now().toString(36).toUpperCase()}`;

  // Guarantee unique ID per submission so successive entries never overwrite prior rows
  if (rows.some((r) => r.id === rsvpId)) {
    rsvpId = `${rsvpId}-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;
  }

  const safeGuestSlug =
    String(payload.guestName || 'guest')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'guest';

  const incomingAadhars = [];
  if (Array.isArray(payload.aadharFiles) && payload.aadharFiles.length > 0) {
    for (let i = 0; i < payload.aadharFiles.length; i++) {
      const f = payload.aadharFiles[i];
      if (f && typeof f.base64 === 'string' && f.base64) {
        incomingAadhars.push({
          fileName: String(f.fileName || `aadhar-card-${i + 1}.jpg`),
          base64: f.base64,
        });
      }
    }
  } else if (payload.aadharBase64 && typeof payload.aadharBase64 === 'string') {
    incomingAadhars.push({
      fileName: payload.aadharFileName || 'aadhar-card.jpg',
      base64: payload.aadharBase64,
    });
  }

  const savedNames = [];
  const savedPaths = [];
  let aadharEmbedBase64 = '';

  for (let idx = 0; idx < incomingAadhars.length; idx++) {
    const entry = incomingAadhars[idx];
    const match = entry.base64.match(/^data:([^;]+);base64,(.+)$/);
    const mime = match ? match[1].toLowerCase() : 'image/jpeg';
    const base64Data = match ? match[2] : entry.base64;
    const rawBuf = Buffer.from(base64Data, 'base64');

    const origName = path.basename(entry.fileName || `aadhar-card-${idx + 1}.jpg`);
    const ext = path.extname(origName) || '.jpg';
    const suffix = incomingAadhars.length > 1 ? `-${idx + 1}` : '';
    const diskFileName = `${safeGuestSlug}-${rsvpId}${suffix}${ext}`;
    const absDiskPath = path.join(AADHAR_DIR, diskFileName);

    fs.writeFileSync(absDiskPath, rawBuf);
    savedNames.push(origName);
    savedPaths.push(`rsvp-data/aadhar-uploads/${diskFileName}`);

    if (!aadharEmbedBase64 && mime.startsWith('image/')) {
      aadharEmbedBase64 = await normalizeImageForExcel(rawBuf, mime);
    }
  }

  const savedFileName = savedNames.join(', ') || payload.aadharFileName || '';
  const savedRelPath = savedPaths.join(', ');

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
    aadharEmbedBase64,
  };

  // Always append every entry to the next successive row in chronological order
  rows.push(record);

  const { lockedInRoot } = writeRsvpStoreAndExcel(rows);
  return {
    record: { ...record, aadharEmbedBase64: undefined },
    totalCount: rows.length,
    excelPath: lockedInRoot ? 'rsvp-data/rsvp-responses-latest.xlsx' : 'rsvp-responses.xlsx',
    lockedInRoot,
  };
}
