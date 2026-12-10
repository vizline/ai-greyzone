/**
 * Back end for "AI in academia: where is the line?"
 *
 * Paste this into Extensions > Apps Script of an empty Google Sheet, then
 * Deploy > New deployment > Web app  (Execute as: Me, Who has access: Anyone).
 *
 * Sheet "responses": timestamp | date | id | i01 … i15 | mean | order | lang
 * Codes: 0 = clearly unacceptable, 0.5 = grey zone, 1 = ethically acceptable.
 */

const SHEET_NAME = 'responses';
const TZ = 'Europe/Warsaw';            // "today" is computed in this time zone
const ITEM_IDS = Array.from({ length: 15 }, (_, k) => 'i' + String(k + 1).padStart(2, '0'));
const ALLOWED = [0, 0.5, 1];
const ID_RE = /^[A-Za-z0-9_-]{3,20}$/;
const HEADER = ['timestamp', 'date', 'id'].concat(ITEM_IDS, ['mean', 'order', 'lang']);
const COL = { ts: 0, date: 1, id: 2, firstItem: 3, mean: 3 + ITEM_IDS.length, lang: 5 + ITEM_IDS.length };
const LANGS = ['en', 'pl'];

// ---------- POST: store one response ----------
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const data = JSON.parse(e.postData.contents);
    const id = String(data.id || '').trim();
    if (!ID_RE.test(id)) return json_({ ok: false, error: 'invalid code' });

    const values = ITEM_IDS.map((k) => Number(data.answers && data.answers[k]));
    if (values.some((v) => ALLOWED.indexOf(v) === -1)) return json_({ ok: false, error: 'incomplete answers' });

    const sheet = sheet_();
    const today = dayKey_(new Date());
    if (todaysRows_(sheet, today).some((r) => norm_(r[COL.id]) === norm_(id))) {
      return json_({ ok: false, error: 'this code has already been used today' });
    }

    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const order = Array.isArray(data.order) ? data.order.filter((k) => ITEM_IDS.indexOf(k) > -1).join(' ') : '';
    const lang = LANGS.indexOf(data.lang) > -1 ? data.lang : 'en';
    const now = new Date();
    // leading apostrophe keeps codes such as 0042 as text
    sheet.appendRow([now, today, "'" + id].concat(values, [round_(mean, 4), order, lang]));
    return json_({ ok: true, mean: mean });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------- GET: ?action=check&id=…  |  ?action=results&id=…&scope=today|all ----------
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    const id = String(p.id || '').trim();
    const sheet = sheet_();
    const today = dayKey_(new Date());
    const rows = todaysRows_(sheet, today);

    if (p.action === 'check') {
      return json_({ ok: true, taken: rows.some((r) => norm_(r[COL.id]) === norm_(id)) });
    }
    if (p.action === 'results') {
      // the participant is looked up among today's answers; the comparison group is today or all days
      const scope = p.scope === 'all' ? 'all' : 'today';
      const me = rows.filter((r) => norm_(r[COL.id]) === norm_(id)).pop();
      if (!me) return json_({ ok: true, date: today, scope: scope, found: false, n: rows.length });
      const group = scope === 'all' ? allRows_(sheet) : rows;
      return json_(Object.assign({ ok: true, date: today, scope: scope }, summarise_(group, me)));
    }
    return json_({ ok: true, info: 'AI grey-zone survey back end' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// ---------- statistics (pure function, no sheet access) ----------
function summarise_(rows, meRow) {
  const toPerson = (r) => ({
    id: norm_(r[COL.id]),
    lang: String(r[COL.lang] || 'en'),
    answers: ITEM_IDS.reduce((o, k, j) => { o[k] = Number(r[COL.firstItem + j]); return o; }, {}),
  });
  const withMean = (p) => { p.mean = ITEM_IDS.reduce((s, k) => s + p.answers[k], 0) / ITEM_IDS.length; return p; };
  const people = rows.map(toPerson).map(withMean);
  const me = withMean(toPerson(meRow));
  const n = people.length;

  // percentile rank (mid-rank): % scoring lower + half of those tied (including oneself)
  const below = people.filter((p) => p.mean < me.mean - 1e-9).length;
  const equal = people.filter((p) => Math.abs(p.mean - me.mean) <= 1e-9).length;
  const percentile = (below + 0.5 * equal) / n * 100;

  const means = people.map((p) => p.mean);
  const gMean = means.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(means.reduce((s, m) => s + Math.pow(m - gMean, 2), 0) / (n - 1)) : 0;

  const items = ITEM_IDS.map((k) => {
    const v = people.map((p) => p.answers[k]);
    return {
      id: k,
      n1: v.filter((x) => x === 1).length,
      n05: v.filter((x) => x === 0.5).length,
      n0: v.filter((x) => x === 0).length,
      mean: round_(v.reduce((a, b) => a + b, 0) / n, 4),
    };
  }).sort((a, b) => (b.mean - a.mean) || (b.n1 - a.n1) || (a.id < b.id ? -1 : 1));

  return {
    found: true,
    n: n,
    nByLang: LANGS.reduce((o, l) => { o[l] = people.filter((p) => p.lang === l).length; return o; }, {}),
    user: { mean: me.mean, percentile: percentile, answers: me.answers },
    group: { mean: gMean, sd: sd },
    means: means.map((m) => round_(m, 4)),   // anonymous scores only, no codes
    items: items,
  };
}

// ---------- helpers ----------
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
  } else if (sh.getRange(1, COL.lang + 1).getValue() !== 'lang') {
    sh.getRange(1, COL.lang + 1).setValue('lang').setFontWeight('bold');   // sheets created before the Polish version
  }
  return sh;
}

function allRows_(sheet) {
  const last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, HEADER.length).getValues().filter((r) => isDate_(r[COL.ts]));
}

function todaysRows_(sheet, today) {
  return allRows_(sheet).filter((r) => dayKey_(r[COL.ts]) === today);
}

function isDate_(x) { return Object.prototype.toString.call(x) === '[object Date]' && !isNaN(x); }
function dayKey_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
function norm_(s) { return String(s).replace(/^'/, '').trim().toLowerCase(); }
function round_(x, k) { const f = Math.pow(10, k); return Math.round(x * f) / f; }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

// Run once from the editor to create the sheet and grant permissions.
function setup() { sheet_(); }
