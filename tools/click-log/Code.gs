/**
 * Sozemok Stay: counts clicks from www.sozemokstay.com to Airbnb, in this Google Sheet.
 *
 * Paste this whole file into Extensions > Apps Script of the sheet, run setup() once, then deploy it as a
 * web app (Execute as: Me, Who has access: Anyone). The homepage posts one small JSON message per click:
 *   { "stay": "1", "lang": "ko", "button": "book" }
 * No cookies or personal data: only the time, the stay, the page language and the button are kept.
 * The 기록 tab holds one row per click; the 요약 tab totals them with formulas, so it is always current.
 */

var LOG_SHEET = '기록';
var SUMMARY_SHEET = '요약';
var TIME_ZONE = 'Asia/Seoul';
var LOCK_WAIT_MS = 5000;
var WEEK_DAYS = 7;
var EMAIL_HOUR = 9;

var STAYS = { '1': '#1', '2': '#2' };
var LANGS = { ko: '한국어', en: 'English', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文' };
var BUTTONS = { book: '예약하기', reviews: '후기 모두 보기' };

/* Web app entry point: validates the message and adds one row. Anything else is ignored. */
function doPost(e) {
  var click = parseClick(e && e.postData && e.postData.contents);
  if (!click) return reply('ignored');
  if (click.test) return reply('ok');
  var lock = LockService.getScriptLock();
  lock.waitLock(LOCK_WAIT_MS);
  try {
    logSheet().appendRow([new Date(), STAYS[click.stay], LANGS[click.lang], BUTTONS[click.button]]);
  } finally {
    lock.releaseLock();
  }
  return reply('ok');
}

/* Returns { stay, lang, button, test } for a valid message, or null. */
function parseClick(body) {
  var data;
  try { data = JSON.parse(body); } catch (err) { return null; }
  if (!data || !STAYS.hasOwnProperty(data.stay) || !LANGS.hasOwnProperty(data.lang) || !BUTTONS.hasOwnProperty(data.button)) return null;
  return { stay: data.stay, lang: data.lang, button: data.button, test: data.test === true };
}

function reply(text) {
  return ContentService.createTextOutput(text);
}

function logSheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LOG_SHEET);
}

/* Run once from the editor: makes the two tabs, headers and summary formulas. Safe to run again. */
function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  book.setSpreadsheetTimeZone(TIME_ZONE);

  var log = book.getSheetByName(LOG_SHEET) || book.insertSheet(LOG_SHEET, 0);
  log.getRange(1, 1, 1, 4).setValues([['시간', '숙소', '언어', '버튼']]).setFontWeight('bold');
  log.setFrozenRows(1);
  log.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');

  var summary = book.getSheetByName(SUMMARY_SHEET) || book.insertSheet(SUMMARY_SHEET, 1);
  summary.clear();
  var range = "'" + LOG_SHEET + "'!A2:D";
  summary.getRange('A1').setValue('언어별 · 숙소별 (전체 기간)');
  summary.getRange('A2').setFormula('=IFERROR(QUERY(' + range + ',"select C, count(A) where A is not null group by C pivot B label C \'언어\'",0),"아직 기록이 없어요")');
  summary.getRange('E1').setValue('버튼별 · 숙소별 (전체 기간)');
  summary.getRange('E2').setFormula('=IFERROR(QUERY(' + range + ',"select D, count(A) where A is not null group by D pivot B label D \'버튼\'",0),"")');
  summary.getRange('I1').setValue('날짜별 · 언어별 (최근 30일)');
  summary.getRange('I2').setFormula('=IFERROR(QUERY(' + range + ',"select toDate(A), count(A) where A >= date \'"&TEXT(TODAY()-30,"yyyy-mm-dd")&"\' group by toDate(A) pivot C order by toDate(A) desc label toDate(A) \'날짜\' format toDate(A) \'yyyy-mm-dd\'",0),"")');
  summary.getRange('I:I').setNumberFormat('yyyy-mm-dd');
  summary.getRange('A1:I1').setFontWeight('bold');
  summary.setFrozenRows(2);

  var blank = book.getSheetByName('Sheet1') || book.getSheetByName('시트1');
  if (blank && blank.getLastRow() === 0 && book.getSheets().length > 2) book.deleteSheet(blank);
}

/* Optional: run once to get a summary email every Monday at 9:00 (Korea time). */
function installWeeklyEmail() {
  ScriptApp.getProjectTriggers()
    .filter(function (trigger) { return trigger.getHandlerFunction() === 'weeklyEmail'; })
    .forEach(function (trigger) { ScriptApp.deleteTrigger(trigger); });
  ScriptApp.newTrigger('weeklyEmail').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(EMAIL_HOUR).inTimezone(TIME_ZONE).create();
}

/* Emails the sheet owner last week's clicks by language and stay. */
function weeklyEmail() {
  var since = new Date(Date.now() - WEEK_DAYS * 24 * 60 * 60 * 1000);
  var rows = logSheet().getDataRange().getValues().slice(1).filter(function (row) { return row[0] >= since; });
  var lines = Object.keys(LANGS).map(function (code) {
    var name = LANGS[code];
    var counts = Object.keys(STAYS).map(function (id) {
      return STAYS[id] + ' ' + rows.filter(function (row) { return row[2] === name && row[1] === STAYS[id]; }).length;
    });
    return name + ': ' + counts.join(', ');
  });
  var body = '지난 7일 동안 홈페이지에서 에어비앤비로 연결된 횟수: ' + rows.length + '번\n\n' + lines.join('\n') +
    '\n\n자세히 보기: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl();
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), '소제목스테이 주간 에어비앤비 연결 ' + rows.length + '번', body);
}

if (typeof module !== 'undefined' && module.exports) module.exports = { parseClick: parseClick, STAYS: STAYS, LANGS: LANGS, BUTTONS: BUTTONS };
