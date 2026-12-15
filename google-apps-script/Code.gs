/**
 * ALL-IN-ONE WEDDING RSVP + AADHAR STORAGE (Google Sheets + Google Drive)
 * =========================================================================
 * Vaishali Shukla & Rishabh Agrawal · Jim Corbett 2027
 *
 * IMPORTANT: After pasting or updating Code.gs in Google Apps Script,
 * click Deploy -> Manage deployments -> Edit (pencil) -> New version -> Deploy
 * so your Web App URL runs the latest code.
 */

var SHEET_NAME = 'RSVP Guests';
var WISHES_SHEET_NAME = 'Wishes & Roasts';
var AADHAR_FOLDER_ID = '1be7S17G76H7EeYBhGqV1qfzo4V_qthsw';
var AADHAR_FOLDER_NAME = 'Vaishali & Rishabh RSVP Aadhar Cards';

var HEADERS = [
  'RSVP ID',
  'Submitted / Updated At',
  'Guest / Family Name',
  'Guest Count',
  'Ceremony Attendance',
  'Sangeet Song Request',
  'Gift Choice / Wishlist',
  'Aadhar File Name',
  'Aadhar Card Link',
  'Aadhar Preview',
];

var WISHES_HEADERS = [
  'Wish ID',
  'Posted At',
  'Name',
  'Gang / Relation',
  'Type',
  'Message',
];

var UNLIMITED_GIFTS = {
  'Nykaa / IKEA Gift Card': true,
  'Amazon Gift Card': true,
  'Shagun ka Lifafa (Cold Hard Cash)': true,
};

function extractPledgedGiftsFromSheet(sheet) {
  var pledged = {};
  if (!sheet) return pledged;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return pledged;
  var giftCol = sheet.getRange(2, 7, lastRow - 1, 1).getValues();
  var idCol = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < giftCol.length; i++) {
    var raw = String(giftCol[i][0] || '').trim();
    if (!raw || raw === 'Surprise / Just Blessings') continue;
    var parts = raw.split(' | ');
    for (var j = 0; j < parts.length; j++) {
      var label = String(parts[j] || '').trim();
      if (label && label.indexOf('Custom:') !== 0 && !UNLIMITED_GIFTS[label]) {
        pledged[label] = String(idCol[i][0] || '').trim();
      }
    }
  }
  return pledged;
}

function getWishesFromSheet(ss) {
  var sheet = ss.getSheetByName(WISHES_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, WISHES_HEADERS.length).getValues();
  var wishes = [];
  for (var i = values.length - 1; i >= 0; i--) {
    var row = values[i];
    if (!String(row[2] || '').trim() || !String(row[5] || '').trim()) continue;
    wishes.push({
      id: String(row[0] || ('wish-' + i)),
      timestamp: String(row[1] || ''),
      name: String(row[2] || ''),
      relation: String(row[3] || 'Well-Wisher'),
      isRoast: String(row[4] || '').toUpperCase() === 'ROAST',
      message: String(row[5] || ''),
    });
  }
  return wishes;
}

function doGet() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var rsvpSheet = ss ? ss.getSheetByName(SHEET_NAME) : null;
    var pledgedMap = extractPledgedGiftsFromSheet(rsvpSheet);
    var wishes = ss ? getWishesFromSheet(ss) : [];
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        message: 'Wedding RSVP & Wishes Google Sheet Webhook is active.',
        pledgedGifts: Object.keys(pledgedMap),
        wishes: wishes,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err), pledgedGifts: [], wishes: [] })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(rawBody);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      throw new Error(
        'No active Google Sheet found. Open your Google Sheet -> Extensions -> Apps Script to bind this script.'
      );
    }

    if (payload && (payload.action === 'wish' || payload.type === 'wish')) {
      var wishSheet = getOrSetupWishesSheet(ss);
      var wishId = String(payload.id || ('wish-' + Date.now())).trim();
      var wishTime = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');
      wishSheet.appendRow([
        wishId,
        wishTime,
        String(payload.name || 'Guest').trim(),
        String(payload.relation || 'Well-Wisher').trim(),
        payload.isRoast ? 'ROAST' : 'BLESSING',
        String(payload.message || '').trim(),
      ]);
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, id: wishId, wishes: getWishesFromSheet(ss) })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = getOrSetupSheet(ss);

    var rsvpId = String(payload.id || ('RSVP-' + Date.now())).trim();
    var guestName = String(payload.guestName || 'Guest').trim();
    var guestCount = Number(payload.guestCount || 1);
    var attendance = formatAttendance(payload.attendance);
    var songRequest = String(payload.songRequest || '-').trim() || '-';
    var giftSelection = String(payload.giftSelection || 'Surprise / Just Blessings').trim();
    var aadharFileName = String(payload.aadharFileName || '').trim();
    var aadharBase64 = String(payload.aadharBase64 || '').trim();

    var existingPledged = extractPledgedGiftsFromSheet(sheet);
    var requestedGifts = [];
    if (giftSelection && giftSelection !== 'Surprise / Just Blessings') {
      var giftParts = giftSelection.split(' | ');
      for (var gp = 0; gp < giftParts.length; gp++) {
        var gLabel = String(giftParts[gp] || '').trim();
        if (gLabel && gLabel.indexOf('Custom:') !== 0 && !UNLIMITED_GIFTS[gLabel]) {
          requestedGifts.push(gLabel);
        }
      }
    }
    var alreadyPledged = [];
    for (var rg = 0; rg < requestedGifts.length; rg++) {
      var gName = requestedGifts[rg];
      if (existingPledged[gName] && existingPledged[gName] !== rsvpId) {
        alreadyPledged.push(gName);
      }
    }
    if (alreadyPledged.length > 0) {
      return ContentService.createTextOutput(
        JSON.stringify({
          ok: false,
          conflict: true,
          alreadyPledged: alreadyPledged,
          pledgedGifts: Object.keys(existingPledged),
          message: 'OH! someone already pledged to get our fav couple this!',
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var timestamp = Utilities.formatDate(
      new Date(),
      'Asia/Kolkata',
      'dd MMM yyyy, hh:mm a'
    );

    // Save all uploaded Aadhar Cards to Google Drive folder (non-fatal if Drive upload hits a quirk so guest RSVP row is never lost)
    var incomingAadhars = [];
    if (Array.isArray(payload.aadharFiles) && payload.aadharFiles.length > 0) {
      for (var af = 0; af < payload.aadharFiles.length; af++) {
        var fItem = payload.aadharFiles[af];
        if (fItem && fItem.base64) {
          incomingAadhars.push({
            fileName: String(fItem.fileName || ('aadhar-' + (af + 1) + '.jpg')).trim(),
            base64: String(fItem.base64).trim(),
          });
        }
      }
    } else if (aadharBase64) {
      incomingAadhars.push({
        fileName: aadharFileName || 'aadhar.jpg',
        base64: aadharBase64,
      });
    }

    var driveUrls = [];
    var uploadedFileNames = [];
    var previewFormula = '';
    for (var ai = 0; ai < incomingAadhars.length; ai++) {
      var item = incomingAadhars[ai];
      var suffixId = incomingAadhars.length > 1 ? (rsvpId + '_' + (ai + 1)) : rsvpId;
      uploadedFileNames.push(item.fileName);
      try {
        var saved = saveAadharToDrive(guestName, suffixId, item.fileName, item.base64);
        driveUrls.push(saved.url);
        if (!previewFormula && saved.isImage && saved.fileId) {
          previewFormula = '=IMAGE("https://drive.google.com/uc?export=view&id=' + saved.fileId + '", 1)';
        }
      } catch (driveErr) {
        driveUrls.push('Upload skipped for ' + item.fileName + ' (' + String(driveErr) + ')');
      }
    }
    if (uploadedFileNames.length > 0) {
      aadharFileName = uploadedFileNames.join(', ');
    }
    var driveUrl = driveUrls.join('\n');

    // Check if this RSVP ID already exists (so "Modify RSVP" updates instead of duplicating)
    var lastRow = sheet.getLastRow();
    var existingRowIndex = -1;
    if (lastRow >= 2) {
      var idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < idValues.length; i++) {
        if (String(idValues[i][0]).trim() === rsvpId) {
          existingRowIndex = i + 2;
          break;
        }
      }
    }

    if (existingRowIndex > 0 && !driveUrl) {
      driveUrl = sheet.getRange(existingRowIndex, 9).getValue();
      previewFormula = sheet.getRange(existingRowIndex, 10).getFormula() || '';
      if (!aadharFileName) {
        aadharFileName = sheet.getRange(existingRowIndex, 8).getValue();
      }
    }

    var rowValues = [
      rsvpId,
      timestamp,
      guestName,
      guestCount,
      attendance,
      songRequest,
      giftSelection,
      aadharFileName || 'Not attached',
      driveUrl || '-',
      previewFormula || (driveUrl ? 'PDF / Document (Click Link)' : '-'),
    ];

    var targetRow = existingRowIndex > 0 ? existingRowIndex : lastRow + 1;
    sheet.getRange(targetRow, 1, 1, HEADERS.length).setValues([rowValues]);

    if (previewFormula) {
      sheet.setRowHeight(targetRow, 95);
    } else {
      sheet.setRowHeight(targetRow, 28);
    }

    sheet.getRange(targetRow, 1, 1, HEADERS.length).setVerticalAlignment('middle').setWrap(true);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        id: rsvpId,
        row: targetRow,
        driveUrl: driveUrl,
        pledgedGifts: Object.keys(extractPledgedGiftsFromSheet(sheet)),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function getOrSetupSheet(ss) {
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    // If default Sheet1 is blank, rename it cleanly so rows appear on the first visible tab!
    var firstSheet = ss.getSheets()[0];
    if (firstSheet && firstSheet.getLastRow() === 0) {
      firstSheet.setName(SHEET_NAME);
      sheet = firstSheet;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setBackground('#992B50')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);

    var widths = [130, 165, 190, 100, 210, 200, 250, 180, 260, 160];
    for (var c = 0; c < widths.length; c++) {
      sheet.setColumnWidth(c + 1, widths[c]);
    }
  }

  return sheet;
}

function getOrSetupWishesSheet(ss) {
  var sheet = ss.getSheetByName(WISHES_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(WISHES_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(WISHES_HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, WISHES_HEADERS.length);
    headerRange
      .setBackground('#992B50')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);
    var widths = [140, 175, 160, 160, 110, 420];
    for (var c = 0; c < widths.length; c++) {
      sheet.setColumnWidth(c + 1, widths[c]);
    }
  }
  return sheet;
}

function saveAadharToDrive(guestName, rsvpId, origFileName, dataUrlOrBase64) {
  var folder = null;
  if (AADHAR_FOLDER_ID) {
    try {
      folder = DriveApp.getFolderById(AADHAR_FOLDER_ID);
    } catch (folderErr) {
      folder = null;
    }
  }
  if (!folder) {
    var folderIter = DriveApp.getFoldersByName(AADHAR_FOLDER_NAME);
    folder = folderIter.hasNext()
      ? folderIter.next()
      : DriveApp.createFolder(AADHAR_FOLDER_NAME);
  }

  var mime = 'image/jpeg';
  var base64Data = dataUrlOrBase64;
  var match = dataUrlOrBase64.match(/^data:([^;]+);base64,(.+)$/);
  if (match) {
    mime = match[1];
    base64Data = match[2];
  }

  var safeName = guestName.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_|_$/g, '') || 'Guest';
  var extMatch = origFileName.match(/\.[a-zA-Z0-9]+$/);
  var ext = extMatch ? extMatch[0] : (mime === 'application/pdf' ? '.pdf' : '.jpg');
  var finalName = safeName + '_' + rsvpId + ext;

  var bytes = Utilities.base64Decode(String(base64Data || '').replace(/\s+/g, ''));
  var blob = Utilities.newBlob(bytes, mime, finalName);
  var file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {
    // Keep file URL even if domain policy restricts link sharing
  }

  return {
    fileId: file.getId(),
    url: file.getUrl(),
    isImage: mime.indexOf('image/') === 0,
  };
}

function formatAttendance(val) {
  if (val === 'both') return 'Both Days (30th & 31st Jan)';
  if (val === 'day1') return 'Day 1 Only (Mehendi & Sangeet)';
  if (val === 'day2') return 'Day 2 Only (Wedding & Pheras)';
  return String(val || '');
}
