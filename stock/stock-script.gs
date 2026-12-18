/**
 * On The Rocks – stock sheet script.
 * 1. Paste this whole file into Extensions → Apps Script in a NEW Google Sheet.
 * 2. Change SECRET below to your own word (same word goes in Vercel as STOCK_SECRET).
 * 3. Choose "setup" in the toolbar and click Run once. It builds the "Stock" tab for you.
 *
 * Stock tab columns:  A: id (never change)  B: name  C: in_stock (tick box)  D: quantity (EMPTY = no limit)
 */
const SECRET = 'CHANGE-ME-to-a-long-random-word';

const PRODUCTS = [
  ['otr1kg', 'On The Rocks 1 kg pack', 100],
  ['cube', 'The Cube', 50],
  ['globe', 'The Globe', 50],
  ['pillar', 'The Pillar', 50],
  ['diamond', 'The Diamond', 30],
  ['stamp', 'Branded Ice', ''],
];

// Run this ONCE from the toolbar (choose "setup", then click Run). Safe to run again: it never overwrites your numbers.
function setup() {
  const sheet = stockSheet_();
  SpreadsheetApp.getActive().setActiveSheet(sheet);
  Logger.log('Stock tab is ready with ' + (sheet.getLastRow() - 1) + ' products. Go back to your sheet to see it.');
}

// Finds the "Stock" tab, or creates it with your products if it doesn't exist yet.
function stockSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName('Stock');
  if (!sheet) {
    sheet = ss.insertSheet('Stock', 0);
    sheet.appendRow(['id', 'name', 'in_stock', 'quantity']);
    PRODUCTS.forEach(function (p) { sheet.appendRow([p[0], p[1], true, p[2]]); });
    sheet.getRange(2, 3, PRODUCTS.length, 1).insertCheckboxes();
    sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(2, 220);
  }
  return sheet;
}

function readStock_() {
  const sheet = stockSheet_();
  const rows = sheet.getDataRange().getValues();
  const items = {};
  for (let i = 1; i < rows.length; i++) {
    const id = String(rows[i][0]).trim();
    if (!id) continue;
    const tick = rows[i][2];
    const qty = rows[i][3];
    items[id] = {
      available: tick === true || ['TRUE', 'YES', 'Y'].indexOf(String(tick).trim().toUpperCase()) >= 0,
      stock: qty === '' || qty === null ? null : Number(qty),
    };
  }
  return items;
}

// The website reads stock from here.
function doGet() {
  return json_({ items: readStock_() });
}

// After a PAID order, the website sends { secret, order, items:[{id,qty}] } here.
// Quantities are reduced and the order is written to a "Sales log" tab (only once per order number).
function doPost(e) {
  let body = {};
  try { body = JSON.parse(e.postData.contents || '{}'); } catch (err) { return json_({ error: 'bad request' }); }
  if (body.secret !== SECRET) return json_({ error: 'unauthorized' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    const log = ss.getSheetByName('Sales log') || ss.insertSheet('Sales log');
    if (log.getLastRow() === 0) log.appendRow(['Time', 'Order', 'Items']);
    const done = log.getRange(1, 2, log.getLastRow(), 1).getValues().map(r => String(r[0]));
    if (done.indexOf(String(body.order)) >= 0) return json_({ ok: true, duplicate: true });

    const sheet = stockSheet_();
    const rows = sheet.getDataRange().getValues();
    (body.items || []).forEach(function (it) {
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]).trim() === it.id && rows[i][3] !== '' && rows[i][3] !== null) {
          const left = Math.max(0, Number(rows[i][3]) - Number(it.qty));
          sheet.getRange(i + 1, 4).setValue(left);
          rows[i][3] = left;
        }
      }
    });
    log.appendRow([new Date(), body.order, (body.items || []).map(it => it.qty + ' x ' + it.id).join(', ')]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
