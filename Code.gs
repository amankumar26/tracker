/**
 * January 2027 Job Prep Tracker — Google Apps Script backend
 * Creates and maintains four tabs in the spreadsheet bound to this script.
 * Deploy as a Web App. The static frontend reads with JSONP and writes with POST.
 */
const SPREADSHEET_ID = ""; // Leave blank if this script is bound to your Google Sheet.
const TABS = {
  days: "Daily Logs",
  dsa: "DSA Tracker",
  weekly: "Weekly Reviews",
  interviews: "Interview Notes"
};

function getSpreadsheet_() {
  if (SPREADSHEET_ID) return SpreadsheetApp.openById(SPREADSHEET_ID);
  return SpreadsheetApp.getActiveSpreadsheet();
}
function getSheet_(name, headers) {
  const ss = getSpreadsheet_();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}
function jsonOut_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "load";
  const callback = e && e.parameter && e.parameter.callback;
  if (action !== "load") return jsonOut_({ok:false, error:"Unknown action"}, callback);
  try {
    const data = loadAll_();
    data.ok = true;
    return jsonOut_(data, callback);
  } catch (err) {
    return jsonOut_({ok:false, error:String(err)}, callback);
  }
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const payload = JSON.parse(e.postData.contents || "{}");
    const type = payload.type;
    if (type === "saveDay") saveByKey_(TABS.days, ["Date","Updated At","Payload"], payload.date, payload.record);
    else if (type === "saveDsa") saveByKey_(TABS.dsa, ["Index","Updated At","Payload"], String(payload.index), payload.record);
    else if (type === "saveWeekly") saveByKey_(TABS.weekly, ["Week Index","Updated At","Payload"], String(payload.index), payload.record);
    else if (type === "saveInterview") appendPayload_(TABS.interviews, ["ID","Date","Updated At","Payload"], String(payload.record.id), payload.record.date, payload.record);
    else throw new Error("Unsupported save type: " + type);
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(err)})).setMimeType(ContentService.MimeType.JSON);
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
function saveByKey_(tab, headers, key, record) {
  const sh = getSheet_(tab, headers);
  const last = sh.getLastRow();
  let row = 0;
  if (last >= 2) {
    const keys = sh.getRange(2,1,last-1,1).getDisplayValues().flat();
    const idx = keys.indexOf(String(key));
    if (idx >= 0) row = idx + 2;
  }
  const values = [key, new Date(), JSON.stringify(record)];
  if (row) sh.getRange(row,1,1,values.length).setValues([values]);
  else sh.appendRow(values);
}
function appendPayload_(tab, headers, id, date, record) {
  const sh = getSheet_(tab, headers);
  const last = sh.getLastRow();
  if (last >= 2) {
    const ids = sh.getRange(2,1,last-1,1).getDisplayValues().flat();
    const idx = ids.indexOf(String(id));
    if (idx >= 0) {
      sh.getRange(idx+2,1,1,4).setValues([[id,date,new Date(),JSON.stringify(record)]]);
      return;
    }
  }
  sh.appendRow([id,date,new Date(),JSON.stringify(record)]);
}
function loadAll_() {
  const out = {days:{},dsa:{},weekly:{},interviews:[]};
  readPayloadTab_(TABS.days, ["Date","Updated At","Payload"]).forEach(r => out.days[String(r[0])] = parse_(r[2]));
  readPayloadTab_(TABS.dsa, ["Index","Updated At","Payload"]).forEach(r => out.dsa[String(r[0])] = parse_(r[2]));
  readPayloadTab_(TABS.weekly, ["Week Index","Updated At","Payload"]).forEach(r => out.weekly[String(r[0])] = parse_(r[2]));
  readPayloadTab_(TABS.interviews, ["ID","Date","Updated At","Payload"]).forEach(r => out.interviews.push(parse_(r[3])));
  out.interviews.sort((a,b) => (b.id||0)-(a.id||0));
  return out;
}
function readPayloadTab_(name, headers) {
  const ss = getSpreadsheet_();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); return []; }
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues();
}
function parse_(value) {
  try { return JSON.parse(value); } catch (_) { return {}; }
}
function setup() {
  getSheet_(TABS.days, ["Date","Updated At","Payload"]);
  getSheet_(TABS.dsa, ["Index","Updated At","Payload"]);
  getSheet_(TABS.weekly, ["Week Index","Updated At","Payload"]);
  getSheet_(TABS.interviews, ["ID","Date","Updated At","Payload"]);
  SpreadsheetApp.getUi().alert("Tracker tabs are ready. Deploy this Apps Script as a Web App.");
}