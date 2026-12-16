// Fallback path when n8n has no Google Sheets credential.
// Paste into the journal spreadsheet: Extensions → Apps Script. Deploy as a web app.
// SECRET lives in Script Properties, never in code.
// n8n sends POST JSON {secret, rows:[{...keys = sheet headers...}]}.
function doPost(e) {
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  var body = JSON.parse(e.postData.contents || '{}');
  if (!secret || body.secret !== secret) return ContentService.createTextOutput('forbidden');
  var sh = SpreadsheetApp.getActive().getSheetByName('Журнал');
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var rows = (body.rows || []).map(function (r) { return head.map(function (h) { return r[h] == null ? '' : r[h]; }); });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, head.length).setValues(rows);
  return ContentService.createTextOutput('ok ' + rows.length);
}
